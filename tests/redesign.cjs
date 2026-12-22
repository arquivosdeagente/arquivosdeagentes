const assert = require('node:assert/strict');
const { once } = require('node:events');
const { chromium } = require('playwright');
const fs = require('node:fs');

async function run() {
  const { app } = await import('../server/app.mjs');
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' });
  const server = app().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const errors = [];
  try {
    for (const [width, height] of [
      [390, 844],
      [1366, 768],
    ]) {
      const mobile = width < 600;
      const p = await browser.newPage({
        viewport: { width, height },
        hasTouch: mobile,
        isMobile: mobile,
        locale: 'pt-BR',
        reducedMotion: 'reduce',
      });
      p.setDefaultTimeout(4500);
      p.on('pageerror', (e) => errors.push(e.message));
      await p.route('**/*', (r) => {
        if (process.env.HTML && r.request().isNavigationRequest())
          return r.fulfill({ path: process.env.HTML, contentType: 'text/html' });
        if (r.request().url().startsWith(base)) return r.continue();
        return r.fulfill({ json: { settings: {}, notices: [] } });
      });
      const click = (s) => p.locator(s).first()[mobile ? 'tap' : 'click']();
      const saved = () => p.evaluate(() => JSON.parse(localStorage.ficha_op_slots_v3).slots[0]);
      const shot = async (name) => {
        if (!process.env.CAPTURES) return;
        fs.mkdirSync(process.env.CAPTURES, { recursive: true });
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({ path: process.env.CAPTURES + '/' + name + '-' + width + '.png' });
      };
      await p.goto(base);
      await shot('inicio');
      await click('.tile[data-route=import]');
      const choices = await p.locator('#panel .choice-list button').evaluateAll((nodes) =>
        nodes.map((el) => el.getBoundingClientRect().toJSON()));
      assert.equal(choices[0].width, choices[1].width);
      assert(choices[0].bottom < choices[1].top);
      await shot('importar');
      await click('#panel [aria-label=Fechar]');
      await click('.tile[data-route=books]');
      if (mobile) assert.equal(await p.locator('#panel input:focus').count(), 0);
      await click('#panel [aria-label=Fechar]');
      await click('.tile[data-route=games]');
      await p.fill('#panel [name=title]', '   ');
      await click('#panel form button.primary');
      assert.equal(await p.getAttribute('#panel [name=title]', 'aria-invalid'), 'true');
      assert.doesNotMatch(await p.innerText('#panel'), /nenhuma campanha/i);
      for (let title of ['Primeira sessão', 'Segunda sessão']) {
        await p.fill('#panel [name=title]', title);
        if (title === 'Segunda sessão') await p.fill('#panel textarea', 'Descrição da sessão. '.repeat(30));
        await click('#panel form button.primary');
      }
      const sessions = p.locator('.campaign-list details');
      await click('.campaign-list summary');
      assert.equal((await sessions.locator('p').textContent()).trim(), 'Descrição da sessão. '.repeat(30).trim());
      await click('.campaign-list summary');
      await click('[data-route="edit:0"]');
      await shot('edicao');
      await click('#panel [data-route=games]');
      await click('[data-route="delete:1"]');
      await click('#panel [data-route=games]');
      assert.equal(await p.locator('#panel article').count(), 2);
      // Um nome sem espaços não pode ultrapassar os limites da confirmação.
      await p.fill('#panel [name=title]', 'X'.repeat(100));
      await click('#panel form button.primary');
      await click('[data-route="delete:2"]');
      assert(await p.locator('#panel p').first().evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      await click('#panel [data-route="remove:2"]');
      await p.waitForSelector('#panel article:nth-child(2)');
      await click('[data-route="delete:1"]');
      await click('#panel [data-route="remove:1"]');
      await p.waitForSelector('#panel article:nth-child(2)', { state: 'detached' });
      assert.equal(await p.locator('#panel article strong').textContent(), 'Primeira sessão');
      await click('#panel [aria-label=Fechar]');
      await click('.ctas [data-route=new]');
      await shot('ficha');
      const profile = await p.locator('.col-left').evaluate((el) => ({
        overflow: el.scrollHeight - el.clientHeight,
        font: parseFloat(getComputedStyle(el.querySelector('.id-fields input')).fontSize),
        heights: [...el.querySelectorAll('.res-row')].map((row) => row.offsetHeight),
      }));
      assert.equal(profile.overflow, 0);
      if (mobile) assert(profile.font >= 16, 'Identificação sem zoom automático');
      assert.equal(profile.heights.length, 3);
      assert(profile.heights.every(h => h === profile.heights[0] && h >= 44));
      for (const action of ['dec', 'inc']) {
        const button = p.locator(`.res-step[data-i=pv][data-a=${action}]`);
        await button.press('Enter');
        assert(await button.evaluate((el) => el === document.activeElement));
      }
      if (mobile) await click('#pnav [data-i=right]');
      const appearance = (node) => {
        const style = getComputedStyle(node);
        return [style.width, style.height, style.border, style.borderRadius, style.backgroundColor, style.boxShadow];
      };
      let ritualControl;
      for (const [key, action] of [['rit','lib'], ['anot','new'], ['com','cat'], ['hab','pwrlib']]) {
        await click('.main-tabs [data-i=' + key + ']');
        const panel = p.locator('#app .col-right');
        assert.doesNotMatch(await panel.innerText(), /nenhum|nada encontrado|ainda não/i);
        if (key !== 'hab') assert(await panel.locator('[data-a=' + action + ']').first().isVisible());
        const actions = panel.locator('.sec-hd .sec-add:visible');
        assert.equal(await actions.count(), key === 'com' ? 2 : 1);
        if (key === 'rit') ritualControl = await panel.locator('.dt-box').evaluate(appearance);
        for (const button of await actions.all()) {
          assert.deepEqual(await button.evaluate(appearance), ritualControl, key);
        }
        assert(await actions.evaluateAll((buttons) => buttons.every((button) => {
          const title = getComputedStyle(button.parentElement.firstElementChild);
          const style = getComputedStyle(button);
          return !button.children.length && button.getBoundingClientRect().height >= 44 &&
            ['fontFamily', 'fontSize', 'letterSpacing', 'color'].every((k) => title[k] === style[k]);
        })));
        await shot(key);
      }
      await click('.main-tabs [data-i=rit]');
      await click('#app [data-a=lib]');
      await p.fill('#libQ', 'zzzzzzzzz');
      await p.waitForSelector('#dlg .cb-empty');
      await click('#dlg .dlg-x');
      await click('[data-a=inicio]:visible');
      await shot('minhas-fichas');
      await click('.agent-record');
      if (mobile) await click('#pnav [data-i=mid]');
      await click('.sub-tabs-sk [data-a=only]');
      assert.deepEqual(await p.locator('#sc .sk-name strong').allTextContents(), ['Ocultismo', 'Vontade']);
      if (mobile) await click('#pnav [data-i=left]');
      await click('[data-field=classe] .csel-btn');
      await click('#cselMenu [data-l=Combatente]');
      if (mobile) await click('#pnav [data-i=mid]');
      assert.equal((await p.innerText('#sc')).trim(), '');
      await shot('pericias-vazias');
      await click('.sub-tabs-sk [data-a=all]');
      assert(await p.isVisible('#sc .sk-row'));
      await shot('pericias');
      const die = p.getByRole('button', { name: 'Rolar teste de Acrobacia', exact: true });
      assert.equal(await p.locator('#sc .sk-name strong').evaluateAll((names) =>
        names.some((n) => n.closest('button, [data-a]') !== null)), false);
      await click('#sc .sk-name strong');
      assert(!(await p.isVisible('#dlg[open]')));
      await p.locator('#sc .sk-name').first()[mobile ? 'tap' : 'click']({ position: { x: 36, y: 26 } });
      assert(!(await p.isVisible('#dlg[open]')));
      await click('#sc .sk-die-ico');
      assert.equal(await p.textContent('#dialogTitle'), 'Acrobacia');
      await shot('rolagem');
      await click('#dlg .dlg-x');
      const training = p.locator('#sc .star-btn').first();
      await training.press('Space');
      assert(await training.evaluate((el) => el === document.activeElement));
      assert(!(await p.isVisible('#dlg[open]')));
      await click('.sub-tabs-sk [data-a=only]');
      assert.equal(await p.locator('#sc .sk-row').count(), 1);
      assert.equal(await p.locator('#sc .sheet-empty').count(), 0);
      if (mobile) await click('#pnav [data-i=left]');
      await p.fill('[data-k="attr.AGI"]', '3');
      await p.locator('[data-k="attr.AGI"]').blur();
      if (mobile) await click('#pnav [data-i=mid]');
      await die.locator('.sk-die-ico').nth(2).waitFor();
      assert.match(await die.getAttribute('title'), /3d20, maior resultado/);
      await click('#sc .sk-name strong');
      assert(!(await p.isVisible('#dlg[open]')));
      for (const key of ['Enter', 'Space']) {
        await die.press(key);
        const rolls = (await p.innerText('#dlg .dlg-row span >> nth=0')).split(';')[0].split(',').map(Number);
        assert.equal(rolls.length, 3);
        assert.equal(Number(await p.innerText('#dlg .dlg-stat strong')), Math.max(...rolls) + 5);
        await p.keyboard.press('Escape');
      }
      if (mobile) await click('#pnav [data-i=left]');
      for (const close of ['.dlg-foot [data-a=close]', '.dlg-x', 'Escape']) {
        await click('[data-a=cfg]:visible');
        await click('[data-a=settheme][data-i=rosa_isthela]');
        await p.evaluate(() => window.dispatchEvent(new Event('blur')));
        assert.equal((await saved()).theme, 'preto');
        if (close === 'Escape') await p.keyboard.press('Escape');
        else await click(close);
        await p.waitForSelector('#dlg', { state: 'hidden' });
        assert.equal((await saved()).theme, 'preto');
        assert.notEqual(
          await p.evaluate(() =>
            getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),
          ),
          '#fab5d4',
        );
      }
      await click('[data-a=cfg]:visible');
      const rules = p.locator('[data-a=cfgtab][data-i=regras]');
      await rules.press('Enter');
      assert(await rules.evaluate((el) => el === document.activeElement && el.ariaPressed === 'true'));
      await p.fill('#bpv', '7');
      await click('[data-a=cfgtab][data-i=tela]');
      await click('[data-a=cfgtab][data-i=regras]');
      assert.equal(await p.inputValue('#bpv'), '7');
      assert.equal((await saved()).bonusRes.pv, 0);
      await click('[data-a=cfgtab][data-i=cores]');
      await click('[data-a=settheme][data-i=rosa_isthela]');
      await click('#dlg [data-a=ok]');
      assert.equal((await saved()).bonusRes.pv, 7);
      assert.equal((await saved()).theme, 'rosa_isthela');
      await p.reload();
      await click('.ctas [data-route=files]');
      await click('.archive-actions summary');
      await click('.archive-actions [data-a=criar]');
      await click('#dlg [data-a=hbsub]');
      assert(await p.isVisible('.hub-dlg'));
      await click('.dlg-x');
      const old = await saved();
      assert.equal(old.bonusRes.pv, 7);
      assert.equal(old.theme, 'rosa_isthela');
      for (const confirm of [false, true]) {
        await click('.agent-options');
        await click('[data-a=bak]');
        assert(await p.isDisabled('#dlg [data-a=ok]'));
        await p.fill('#bk', '{');
        await click('#dlg [data-a=ok]');
        assert(await p.isVisible('#dlg .load-warning'));
        assert.deepEqual(await saved(), old);
        await p.fill('#bk', JSON.stringify({ ...old, personagem: 'Agente de teste' }));
        await click('#dlg [data-a=ok]');
        assert.equal((await saved()).personagem, old.personagem);
        await shot('confirmacao');
        await click(confirm ? '#dlg [data-a=ok]' : '#dlg .dlg-foot [data-a=close]');
        assert.equal((await saved()).personagem, confirm ? 'Agente de teste' : old.personagem);
        assert.equal((await saved()).id, old.id);
      }
      await shot('arquivo');
      await p.close();
      console.log('OK', width);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
