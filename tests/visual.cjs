// Exercita o servidor real com armazenamento descartável e sem chamadas a serviços externos.
// CAPTURES=/diretorio BROWSER=chromium node tests/visual.cjs
const { once } = require('node:events');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const engines = require('playwright');
const engine = process.env.BROWSER || 'chromium';
const out = process.env.CAPTURES;
if (out) fs.mkdirSync(out, { recursive: true });
async function run() {
  const { app } = await import('../server/app.mjs');
  const browser = await engines[engine].launch(
    engine === 'chromium' ? { executablePath: process.env.CHROME || '/usr/bin/chromium' } : {},
  );
  const server = app().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const errors = [];
  try {
    const page = await browser.newPage({
      locale: 'pt-BR',
      timezoneId: 'America/Sao_Paulo',
      viewport: { width: 1440, height: 1200 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(6000);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
    });
    const requests = new Set();
    let status = { settings: { signup: false }, notices: [] };
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base)) {
        requests.add(url.slice(base.length));
        return route.continue();
      }
      if (url.endsWith('/rpc/op_account_status'))
        return route.fulfill({
          json: status,
          headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
        });
      return route.abort();
    });
    async function shot(name) {
      if (!out) return;
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(out, name + '.png'), animations: 'disabled' });
    }
    async function fits(selector) {
      const size = await page.locator(selector).evaluate((el) => [el.clientWidth, el.scrollWidth]);
      assert(size[1] <= size[0] + 1, selector + ' ' + size);
    }
    async function typography(selector) {
      return page
        .locator(selector)
        .first()
        .evaluate((el) => {
          const style = getComputedStyle(el);
          return ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight'].map((k) => style[k]);
        });
    }
    async function windowStyle(selector) {
      return page.locator(selector).evaluate((el) => {
        const style = getComputedStyle(el);
        return ['borderRadius', 'borderTopColor', 'borderTopWidth', 'backgroundColor'].map((k) => style[k]);
      });
    }
    await page.goto(base);
    await page.getByText('Operacional', { exact: true }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(
      await page.locator('#portal').evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
    );
    assert(![...requests].some((url) => url.startsWith('assets/bg-')));
    assert(
      await page
        .locator('.hero-emblem')
        .evaluate(el => getComputedStyle(el).maskImage.includes('data:image/png')),
    );
    assert.equal(await page.locator('.shortcuts .tile').count(), 5);
    const sizes = [
      [1920, 1080],
      [1440, 1200],
      [1280, 720],
      [1024, 768],
      [820, 1180],
      [768, 1024],
      [691, 600],
      [640, 360],
      [568, 320],
      [844, 390],
      [430, 932],
      [412, 915],
      [390, 844],
      [360, 800],
      [320, 640],
    ];
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await fits('#portal');
      await fits('#portal header .wrap');
      assert(await page.locator('.shortcuts .tile:visible').evaluateAll((tiles) =>
        tiles.every((tile) => tile.scrollWidth <= tile.clientWidth + 1 && tile.clientHeight >= 44)
      ), 'Atalhos em ' + width);
      assert(await page.locator('.hero').evaluate((hero) => {
        const seal = hero.querySelector('.hero-emblem').getBoundingClientRect();
        const title = hero.querySelector('h1').getBoundingClientRect();
        return seal.width > 0 && (seal.bottom <= title.top || seal.left >= innerWidth / 2);
      }), 'Emblema em ' + width);
      if (width <= 960 && height <= 480) {
        assert(
          await page.locator('.ctas').evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight),
        );
      }
      await page.click('.ctas [data-route=files]');
      await fits('#archive');
      await fits('#archiveStart');
      assert.equal(await page.locator('.agent-entry').count(), 0);
      for (const action of ['slotnew', 'slotimp', 'arqimportar']) {
        assert(await page.isVisible('#archiveStart [data-a=' + action + ']'));
      }
      assert.equal(await page.evaluate(() => localStorage.getItem('ficha_op_slots_v3')), null);
      if ([390, 1366].includes(width)) await shot('arquivo-vazio-' + width);
      await page.click('#goHome');
      if (width === 1440) await shot('inicio');
      if (width === 820) await shot('tablet');
      if (width === 390) {
        await shot('celular');
        await page.click('.burger');
        await shot('menu');
        const sound = page.locator('.side .menu-sound');
        await sound.locator('svg').click();
        assert.equal(await sound.innerText(), 'Desativar som ambiente');
        await sound.click();
        assert.equal(await sound.innerText(), 'Ativar som ambiente');
        await page.keyboard.press('Escape');
      }
      for (const route of ['games', 'books']) {
        const atalho = page.locator(`#portal [data-route=${route}]:visible`).first();
        if (!await atalho.count()) await page.click('.burger');
        await atalho.click();
        const panel = page.locator(route === 'games' ? '#campanhas:not([hidden])' : '#panel[open]');
        const overflow = await panel.evaluate((el) => {
          el.scrollLeft = 20;
          return [el.scrollWidth - el.clientWidth, el.scrollLeft];
        });
        assert.deepEqual(overflow, [0, 0], `${route} em ${width}×${height}`);
        if (route === 'books') {
          const list = await panel.evaluate(el => ({
            extra: el.scrollHeight - el.clientHeight,
            height: el.querySelector('#results').clientHeight,
          }));
          assert(list.extra <= 1 && list.height >= 100, `Biblioteca em ${width}×${height} ${JSON.stringify(list)}`);
        }
        if (route === 'games') await panel.locator('[data-route=home]').click();
        else await panel.getByRole('button', { name: 'Fechar', exact: true }).click();
        assert.equal(await panel.count(), 0);
      }
      await page.locator('#portal').evaluate((el) => { el.scrollTop = 0; });
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click('#identity [data-route=account]');
    await page.waitForSelector('#op-account-dialog[open]');
    await fits('#op-account-dialog');
    await shot('login');
    const password = page.getByLabel('Senha', { exact: true });
    await password.fill('exemplo');
    await page.getByRole('button', { name: 'Mostrar senha' }).click();
    assert.equal(await password.getAttribute('type'), 'text');
    assert.equal(await password.inputValue(), 'exemplo');
    await page.getByRole('button', { name: 'Ocultar senha' }).click();
    assert.equal(await password.getAttribute('type'), 'password');
    const loginWindow = await windowStyle('#op-account-dialog');
    const loginTitle = await typography('#op-account-title');
    await page.keyboard.press('Escape');
    await page.locator('#portal [data-route=books]:visible').first().click();
    assert.deepEqual(await windowStyle('#panel'), loginWindow);
    assert.deepEqual(await typography('#panelTitle'), loginTitle);
    const searchY = (await page.locator('#panel input').boundingBox()).y;
    await page.selectOption('#panel select', 'Poderes');
    await page.fill('#panel input', 'absORver conhecimento');
    assert(Math.abs((await page.locator('#panel input').boundingBox()).y - searchY) < 1);
    assert.equal(await page.locator('#results details').count(), 1);
    await page.click('#results summary');
    assert((await page.locator('#results p').innerText()).length > 50);
    await fits('#panel');
    await page.fill('#panel input', 'Absorver Conhecimento');
    await page.locator('#results summary').first().click();
    await shot('biblioteca-mobile');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.click('#portal nav [data-route=books]');
    await page.selectOption('#panel select', 'Rituais');
    await page.fill('#panel input', 'amaldicoar arma');
    const varieties = await page.locator('#results summary').allTextContents();
    assert.equal(new Set(varieties).size, 4);
    await page.fill('#panel input', 'cicatrizacao');
    await page.locator('#results summary').first().click();
    await shot('biblioteca');
    await page.keyboard.press('Escape');
    const titleStyle = loginTitle;
    await page.locator('.tile[data-route=games]').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#campanhas h1');
    assert.equal(await page.locator('#panel[open]').count(), 0);
    assert.equal(await page.locator('#campanhas article').count(), 0);
    await page.click('[data-mesa=nova]');
    assert.equal(await page.inputValue('#campanhas [name=title]'), '');
    await shot('campanhas');
    const portalBrand = await typography('#portal header .brand strong');
    await page.click('#campanhas [data-route=home]');
    await page.click('.ctas [data-route=new]');
    await page.waitForSelector('.stage:not([inert])');
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await typography('.sheet-title strong'), portalBrand);
    await shot('ficha');
    // Simula a barra do navegador recolhida com o body ainda na altura anterior.
    await page.setViewportSize({ width: 360, height: 628 });
    const oldHeight = await page.addStyleTag({ content: 'html, body { height: 628px; }' });
    await page.setViewportSize({ width: 360, height: 740 });
    await page.waitForFunction(() => document.querySelector('.stage').offsetHeight === 740);
    // Medir apenas a altura não detecta o corte causado por um ancestral.
    assert(
      await page.locator('.res-list .res-row').evaluateAll(
        (rows) =>
          rows.length === 3 &&
          rows.every((row) => {
            const box = row.getBoundingClientRect();
            return (
              box.bottom <= innerHeight &&
              row.contains(document.elementFromPoint(box.left + box.width / 2, box.bottom - 5))
            );
          }),
      ),
    );
    await shot('recursos-celular');
    await oldHeight.evaluate((el) => el.remove());
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.waitForSelector('.stage[data-view="triple"]');
    // Detectar regressões de geometria mesmo quando a página oculta o excesso.
    assert(await page.locator('.nex-chip').evaluate((el) => el.scrollWidth <= el.clientWidth));
    const dimensions = await page
      .locator('.sub-tabs-sk button')
      .evaluateAll((buttons) => buttons.map((b) => [b.offsetHeight, b.offsetWidth]));
    assert.equal(dimensions.length, 2);
    assert.equal(dimensions[0][0], dimensions[1][0]);
    assert(Math.abs(dimensions[0][1] - dimensions[1][1]) <= 1);
    for (const tab of ['com', 'hab', 'anot', 'rit']) {
      await page.click(`.main-tabs [data-i="${tab}"]`);
      await shot({ com: 'combate', hab: 'habilidades', rit: 'rituais', anot: 'anotacoes' }[tab]);
      if (tab === 'hab' || tab === 'anot') {
        assert.equal((await page.locator('#app .sec-add:visible').first().textContent()).trim(), 'Adicionar');
      }
    }
    assert(
      await page
        .locator('#app .search-box:visible')
        .first()
        .evaluate(
          (el) => el.offsetHeight === parseFloat(getComputedStyle(el).getPropertyValue('--h-search')),
        ),
    );
    await page.click('[data-a=cfg]:visible');
    await shot('configuracoes');
    assert.deepEqual(await typography('#dialogTitle'), titleStyle);
    await page.click('[data-a=settheme][data-i=carmesim]');
    await page.click('[data-a=cfgtab][data-i=tela]');
    await page.click('[data-a=bgpreset][data-i=floresta]');
    await page.click('#dlg [data-a=ok]');
    await page.waitForFunction(() =>
      performance.getEntriesByType('resource').some((r) => r.name.includes('bg-floresta-wide.webp')),
    );
    await page.fill('[data-k=personagem]', 'Zeta');
    await page.click('[data-a=inicio]:visible');
    await page.click('#goHome');
    await page.waitForFunction(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--custom-bg').includes('floresta-wide'),
    );
    await shot('tema');
    await page.click('.ctas [data-route=files]');
    await page.click('#archive [data-a=slotnew]');
    await page.fill('[data-k=personagem]', 'Alfa');
    await page.click('[data-a=inicio]:visible');
    for (const nome of ['Beta', 'Gama']) {
      await page.click('#archive [data-a=slotnew]');
      await page.fill('[data-k=personagem]', nome);
      await page.click('[data-a=inicio]:visible');
    }
    await page.selectOption('#archiveSort', 'name');
    const names = await page.locator('.agent-details b').allTextContents();
    assert(names.indexOf('Alfa') >= 0 && names.indexOf('Zeta') > names.indexOf('Alfa'));
    await page.selectOption('#archiveSort', 'changed');
    await page.fill('#agentSearch', 'sem correspondência');
    await page.click('#goHome');
    await page.click('.ctas [data-route=files]');
    assert.equal(await page.inputValue('#agentSearch'), '');
    await page.fill('#agentSearch', 'zeta');
    assert.equal(await page.locator('.agent-entry').count(), 1);
    await page.fill('#agentSearch', '');
    await page.locator('#agentSearch').blur();
    assert.deepEqual(await typography('.archive-brand strong'), portalBrand);
    assert(
      await page
        .locator('.archive-cover')
        .evaluate((el) => {
          const badge = getComputedStyle(el, '::before');
          const symbol = getComputedStyle(document.querySelector('.archive-brand .arq-sym'));
          return badge.maskImage === symbol.maskImage && badge.backgroundColor === symbol.backgroundColor;
        }),
    );
    assert(!requests.has('assets/dossie.webp'));
    const entries = page.locator('.agent-entry');
    assert.equal(await entries.locator('.attribute-preview').count(), 0);
    assert(await entries.evaluateAll(cards => {
      const [a, b] = cards.map(card => card.querySelector('.agent-actions').getBoundingClientRect());
      return Math.abs(a.top - b.top) <= 1 && Math.abs(a.width - b.width) <= 1;
    }));
    await shot('arquivo');
    for (const [width, height] of [
      [1100, 800],
      [768, 1024],
      [320, 800],
      [390, 844],
      [412, 915],
      [600, 350],
      [640, 360],
      [740, 390],
      [844, 390],
      [360, 800],
    ]) {
      await page.setViewportSize({ width, height });
      await fits('#archive');
      const first = page.locator('.agent-entry').first();
      const meters = first.locator('.meter-face');
      assert.equal(await meters.count(), 3);
      assert(await meters.evaluateAll((bars) => bars.every((bar) => {
        const progress = bar.previousElementSibling;
        const fill = parseFloat(bar.style.getPropertyValue('--fill'));
        return progress instanceof HTMLProgressElement && Math.abs(fill - progress.position * 100) < .01;
      })));
      const a = await first.locator('.agent-record').boundingBox();
      const b = await first.locator('.agent-options').boundingBox();
      assert(a.x + a.width <= b.x && a.y === b.y && a.height === b.height, 'Ações em ' + width + 'px');
      await page.click('#archiveTools summary');
      await fits('.archive-dropdown');
      assert(await page.locator('.archive-dropdown button').evaluateAll(items =>
        items.every(item => item.scrollWidth <= item.clientWidth + 1)));
      await page.keyboard.press('Escape');
    }
    await shot('arquivo-mobile');
    await page.click('#goHome');
    status = { settings: { signup: true }, notices: [] };
    await page.reload();
    await page.click('.burger');
    await page.click('.side [data-route=signup]');
    await page.waitForSelector('#op-account-dialog input[autocomplete=new-password]');
    await page.keyboard.press('Escape');
    await page.click('.ctas [data-route=files]');
    assert.equal(await page.locator('.agent-entry').count(), 4);
    await page.click('#goHome');
    await page.context().setOffline(true);
    await page.waitForFunction(() => document.querySelector('#health').textContent === 'Status indisponível');
    assert.deepEqual(errors, []);
    console.log(
      engine,
      'OK',
      sizes.length,
      'resoluções, cadastro, biblioteca, ordenação, persistência, modo offline, movimento reduzido.',
    );
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
