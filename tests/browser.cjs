// Servir apenas arquivos do checkout e RPCs de um PostgreSQL efêmero. Sem rede externa.
const { chromium } = require('playwright');
const { db, ids, sql, setup, rpc, login } = require('./postgres.cjs');
const fs = require('node:fs');
const assert = require('node:assert/strict');
let browser;
const errors = [];
async function run() {
  await setup();
  await login(0);
  browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' });
  const page = await browser.newPage();
  page.setDefaultTimeout(6500);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (c) => {
    if (c.type() === 'error') console.log('console', c.text().slice(0, 180));
  });
  page.on('dialog', (d) => d.accept());
  await page.route('**/*', async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    if (u.host === 'localhost') {
      const file = '.' + (u.pathname === '/' ? '/index.html' : u.pathname);
      if (!fs.existsSync(file)) {
        errors.push('404 ' + file);
        return route.fulfill({ status: 404 });
      }
      return route.fulfill({ path: file });
    }
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
      'access-control-allow-methods': 'GET,POST,OPTIONS',
    };
    if (req.method() === 'OPTIONS') return route.fulfill({ headers, status: 204 });
    let data;
    try {
      const body = req.postDataJSON() || {};
      switch (u.pathname.split('/').pop()) {
        case 'nex_catalogo':
          data = { itens: null };
          break;
        case 'op_dev':
          data = await rpc(body.op, body.p);
          break;
        case 'op_recados_ficha':
          data = await sql('select public.op_recados_ficha($1,$2,$3) data', body.dono, body.ficha, body.apos);
          break;
        case 'op_campanhas':
          data = await sql('select public.op_campanhas($1,$2) data',body.acao,body.pedido);
          break;
        case 'op_home_save':
          data = await sql('select public.op_home_save($1,$2) data', body.expected, body.payload);
          break;
        case 'op_home_news':
          await sql(
            'select public.op_home_news($1,$2,$3,$4,$5)',
            body.item,
            body.heading,
            body.message,
            body.pin,
            body.remove_item,
          );
          return route.fulfill({ headers, status: 204 });
        case 'op_account_status':
          data = await sql('select public.op_account_status() data');
          break;
        case 'op_account_cached_read':
        case 'op_account_read':
          data = await sql('select public.op_account_read() data');
          break;
        case 'op_account_live':
          data = await sql('select public.op_account_live($1,$2,$3,$4) data', body.expected_version, body.payload, body.parcial, body.resumos);
          break;
        case 'op_account_save':
          data = await sql(
            'select public.op_account_save($1,$2) data',
            body.expected_version,
            body.archive_data,
          );
          break;
        case 'healthz':
          data = { ok: true };
          break;
        case 'user':
          data = { id: ids[0], factors: [] };
          break;
        default:
          throw Error(u.pathname);
      }
      return route.fulfill({ headers, json: data });
    } catch (e) {
      errors.push(e.message);
      return route.fulfill({ headers, status: 400, json: { message: e.message, code: e.code } });
    }
  });
  const encode = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = [
    encode({ alg: 'HS256', typ: 'JWT' }),
    encode({ sub: ids[0], session_id: ids[0], aal: 'aal2', exp, amr: [] }),
    encode('fixture'),
  ].join('.');
  await page.addInitScript((session) => localStorage.setItem('op-account-auth-v1', JSON.stringify(session)), {
    user: { id: ids[0], email: 'owner@example.org', factors: [] },
    access_token: token,
    refresh_token: 'fixture',
    expires_at: exp,
    expires_in: 3600,
    token_type: 'bearer',
  });
  await db.exec('update agentes_contas_private.site set maintenance=true, starts=null, ends=null');
  await page.goto('http://localhost/#conta');
  await page.getByRole('button', { name: 'Reabrir site' }).click();
  await page.getByText('Site reaberto para todos.').waitFor();
  assert.equal((await sql('select public.op_account_status() data')).maintenance, false);
  await db.exec('update agentes_contas_private.site set maintenance=true');
  await page.goto('http://localhost/dev.html#plan');
  await page.click('#stop');
  await page.getByText('Manutenção desativada.').waitFor();
  assert.equal((await sql('select public.op_account_status() data')).maintenance, false);
  await page.goto('http://localhost/');
  await page.waitForSelector('.profile');
  await page.waitForSelector('#recent:empty', { state: 'attached' });
  await page.click('.ctas [data-route=files]');
  assert(await page.isVisible('#archiveStart'));
  assert.equal(await page.locator('.agent-entry').count(), 0);
  await page.click('#goHome');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    assert(await page.locator('#portal').evaluate((el) => el.scrollWidth === el.clientWidth));
    if (width < 1100) {
      await page.click('.burger');
      await page.click('.side [data-route=books]');
      for (const label of ['Origens', 'Classes', 'Trilhas', 'Poderes', 'Rituais']) {
        await page.selectOption('#panel select', { label });
        await page.waitForSelector('#results summary');
      }
      await page.keyboard.press('Escape');
    }
  }
  for (const id of ['terms', 'privacy', 'credits', 'import']) {
    await page.click('[data-route=' + id + ']');
    await page.click('#panel [data-route=close]');
  }
  await page.click('.audio');
  await page.click('.audio');
  await page.click('#portal nav [data-route=settings]');
  await page.fill('#panel input[name=displayName]', 'Perfil de teste');
  await page.click('#panel form button');
  await page.getByText('Perfil de teste', { exact: false }).first().waitFor();
  await page.click('#portal nav [data-route=settings]');
  await page.uncheck('#fx');
  await page.waitForSelector('#portal.still');
  await page.click('.tile[data-route=games]');
  await page.click('[data-mesa=nova]');
  await page.fill('#campanhas [name=title]', 'Operação');
  await page.fill('#campanhas [name=apelido]', 'Mestre');
  await page.click('#campanhas form button[type=submit]');
  await page.click('[data-mesa=mestre]');
  await page.fill('#campanhas [name=notas]', 'Grupo Alfa');
  await page.click('#campanhas form button[type=submit]');
  await page.getByText('Alterações salvas.', { exact: true }).waitFor();
  assert.equal(await page.inputValue('#campanhas [name=notas]'), 'Grupo Alfa');
  await page.click('.opcoes-mesa summary');
  await page.click('[data-mesa=excluir]');
  await page.click('[data-mesa="sim-excluir:"]');
  await page.waitForSelector('#campanhas .vazio');
  await page.click('#campanhas [data-route=home]');
  await page.click('.ctas [data-route=new]');
  await page.click('[data-a=inicio]:visible');
  await page.click('#goHome');
  assert.equal(await page.locator('#recent progress').count(), 3);
  await page.click('#recent article button');
  await page.click('[data-a=inicio]:visible');
  await page.click('#goHome');
  await page.getByRole('button', { name: 'Minha conta' }).click();
  await page.getByText('Abrir central DEV').click();
  await page.waitForSelector('.metrics');
  await page.click('.metric[href="#accounts"]');
  await page.waitForSelector('#records tbody button');
  await page.click('nav a[href="#home"]');
  await page.waitForSelector('.metrics');
  await page.click('#toggle');
  assert(await page.locator('body').evaluate((b) => b.classList.contains('compact')));
  await page.click('#toggle');
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await page.click('#expand');
    await page.waitForFunction(() => !!document.fullscreenElement);
    await page.click('#expand');
    await page.waitForFunction(() => !document.fullscreenElement);
  }
  const sections = {
    home: '.plot',
    accounts: 'tbody button',
    sheets: '#reports table',
    online: 'table',
    plan: '#preview',
    news: '#preview',
    stats: '.plot',
    audit: 'table',
    roles: 'form.panel',
    settings: 'form.panel',
  };
  for (const [width, height] of [
    [1440, 970],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [320, 640],
  ]) {
    await page.setViewportSize({ width, height });
    for (const [key, selector] of Object.entries(sections)) {
      if (width <= 930) await page.click('#toggle');
      await page.click('nav a[href="#' + key + '"]');
      await page.waitForSelector('nav a[href="#' + key + '"][aria-current="page"]', { state: 'attached' });
      await page.waitForSelector(selector);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
        errors.push('overflow ' + width + ' ' + key);
      if (process.env.CAPTURES && key === 'home')
        await page.screenshot({
          path: process.env.CAPTURES + '/' + width + '.png',
          fullPage: true,
          animations: 'disabled',
          style: '#feedback{display:none}',
        });
      if (key === 'accounts') {
        await page.fill('[name=q]', 'conta-inexistente');
        await page.click('button.primary');
        await page.getByText('Nenhum registro encontrado.').waitFor();
        await page.click('#clear-search');
        await page.waitForSelector('tbody button');
        assert.equal(await page.inputValue('[name=q]'), '');
        if (process.env.CAPTURES && width === 390)
          await page.screenshot({ path: process.env.CAPTURES + '/accounts.png', animations: 'disabled' });
        await page.fill('[name=q]', 'teste4@');
        await page.click('button.primary');
        await page.getByText('teste4@example.org').waitFor();
        await page.locator('tbody button').first().click();
        await page.waitForSelector('dialog[open] [data-op=warn]');
        await page.click('[data-op=assign]');
        assert.equal(await page.locator('#operation option[value=user]').count(), 0);
        await page.click('[data-op=warn]');
        await page.fill('#operation textarea', 'Teste do painel');
        await page.click('#operation button');
        await page.waitForSelector('dialog[open]', { state: 'hidden' });
      }
      if (key === 'news' && [1440, 390].includes(width)) {
        await page.selectOption('[name=kind]', 'individual');
        await page.click('#find-account');
        await page.fill('dialog [name=q]', 'teste4@');
        await page.click('dialog form button');
        await page.click('#matches button');
        assert.equal(await page.inputValue('[name=recipient]'), ids[4]);
        await page.selectOption('[name=kind]', 'global');
        assert(await page.isHidden('#recipient-box'));
      }
      if (width === 1440 && key === 'news') {
        await page.fill('[name=title]', 'Publicação verificada');
        await page.fill('[name=body]', '<strong>Teste de texto</strong>');
        await page.click('#preview');
        assert.equal(
          await page.locator('dialog .op-message p').innerText(),
          '<strong>Teste de texto</strong>',
        );
        await page.click('[data-close]');
        await page.click('form button.primary');
        await page.getByText('Publicação verificada').first().waitFor();
        assert.equal(
          (await sql('select public.op_account_status() data')).notices[0].title,
          'Publicação verificada',
        );
        await page.locator('#view tbody button').first().click();
        await page.fill('#editNews [name=title]', 'Edição');
        await page.check('#editNews [name=pin]');
        await page.click('#editNews button:not(#deleteNews)');
        await page.getByText('Edição', { exact: true }).first().waitFor();
        assert((await sql('select public.op_account_status() data')).notices[0].pinned);
        await page.locator('#view tbody button').first().click();
        await page.click('#deleteNews');
        await page.waitForSelector('#drawer', { state: 'hidden' });
      }
      if (width === 1440 && key === 'settings') {
        await page.fill('[name=version]', '1.2.3');
        await page.click('form button.primary');
        await page.getByText('Configurações salvas.').waitFor();
        assert.equal((await rpc('settings')).version, '1.2.3');
      }
      if (width === 1440 && key === 'roles') {
        await page.locator('input[name=submit]').uncheck();
        await page.locator('form.panel').last().locator('button').click();
        await page.getByText('Permissões atualizadas.').waitFor();
        assert.equal((await rpc('roles')).at(-1).permissions.length, 0);
      }
      if (width === 1440 && key === 'sheets') {
        await page
          .locator('#records tbody tr')
          .filter({ hasText: 'Arquivo anterior' })
          .locator('button')
          .click();
        await page.fill('dialog textarea', 'Teste de protocolo');
        await page.click('dialog form button');
        await page.getByText('Preservar', { exact: true }).waitFor();
        await page.click('[data-close]');
      }
      if (width === 1440 && key === 'stats') {
        await page.click('[data-days="1"]');
        await page.waitForSelector('input[type=range][max="23"]');
        const download = page.waitForEvent('download');
        await page.getByText('Exportar JSON').click();
        assert.equal((await download).suggestedFilename(), 'estatisticas.json');
      }
      if (width === 1440 && key === 'audit') {
        await page.fill('[name=q]', 'teste-sem-resultados');
        const download = page.waitForEvent('download');
        await page.click('#tools button');
        const file = await download;
        assert.equal(file.suggestedFilename(), 'historico.json');
        assert.deepEqual(JSON.parse(fs.readFileSync(await file.path(), 'utf8')), []);
      }
      if (key === 'plan') {
        if (process.env.CAPTURES && [1440, 390].includes(width))
          await page.screenshot({
            path: process.env.CAPTURES + '/plan' + width + '.png',
            fullPage: true,
            animations: 'disabled',
            style: '#feedback{display:none}',
          });
        await page.selectOption('[name=returnMode]', 'auto');
        assert(await page.isVisible('[name=ends]'));
        await page.fill('[name=ends]', '2099-02-03T10:10');
        await page.selectOption('[name=returnMode]', 'estimate');
        assert(await page.isHidden('[name=ends]'));
        await page.fill('[name=eta]', '2099-02-02T10:10');
        await page.selectOption('[name=timing]', 'later');
        await page.fill('[name=starts]', '2020-02-01T11:00');
        await page.click('#preview');
        assert(await page.isHidden('dialog[open]'));
        await page.fill('[name=starts]', '2099-02-01T11:00');
        await page.click('form button[type=submit]');
        await page.waitForSelector('#stop');
        assert.equal((await rpc('plan')).paused, false);
        assert.equal((await rpc('plan')).ends, null);
        assert.ok((await rpc('plan')).eta);
        await page.click('#stop');
        await page.waitForSelector('#stop', { state: 'detached' });
        await page.waitForSelector('#preview');
        assert.equal((await rpc('plan')).enabled, false);
        await page.click('#preview');
        await page.waitForSelector('dialog .op-pause');
        await page.click('[data-close]');
      }
    }
    console.log(width, 'x', height, 'OK');
  }
  await page.waitForSelector('#view input[name=version]');
  await login(4);
  await page.goto('http://localhost/dev.html');
  await page.getByText('Sua sessão não tem acesso administrativo.').waitFor();
  await login(0, 'aal1');
  await page.addInitScript(
    (token) => {
      const key = 'op-account-auth-v1';
      const session = JSON.parse(localStorage.getItem(key));
      if (session) localStorage.setItem(key, JSON.stringify({ ...session, access_token: token }));
    },
    [
      encode({ alg: 'HS256', typ: 'JWT' }),
      encode({ sub: ids[0], session_id: ids[0], aal: 'aal1', exp, amr: [] }),
      encode('fixture'),
    ].join('.'),
  );
  await page.goto('http://localhost/dev.html');
  await page.waitForSelector('#enroll');
  assert(await page.locator('#shell').isHidden());
  await rpcAsOwner('schedule', {
    title: 'Pausa de teste',
    body: 'Indisponível',
    countdown: true,
    progress: 30,
    ends: new Date(Date.now() + 120000).toISOString(),
  });
  await page.goto('http://localhost/');
  await page.waitForSelector('#op-maintenance time');
  if (process.env.CAPTURES) await page.screenshot({ path: process.env.CAPTURES + '/pause.png' });
  await rpcAsOwner('reopen', {});
  await page.getByText('Verificar disponibilidade').click();
  await page.waitForSelector('#op-maintenance', { state: 'hidden' });
  assert.deepEqual(errors, []);
  async function rpcAsOwner(op, p) {
    await login(0);
    await rpc(op, p);
    await login(4);
  }
}
run()
  .catch(async (e) => {
    console.log(errors, e.message.slice(0, 800));
    if (browser)
      console.log((await browser.contexts()[0].pages()[0].locator('body').innerText()).slice(0, 900));
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    await db.close();
  });
