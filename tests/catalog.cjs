const { once } = require('node:events');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const engine = process.env.BROWSER || 'chromium';
const out = process.env.CAPTURES;

async function run() {
  const { app } = await import('../server/app.mjs');
  const browser = await require('playwright')[engine].launch(
    engine === 'chromium' ? { executablePath: process.env.CHROME || '/usr/bin/chromium' } : {},
  );
  const server = app().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const errors = [];
  try {
    for (const width of [1366, 390, 320, 360, 768, 844]) {
      const touch = width !== 1366;
      const page = await browser.newPage({
        viewport: { width, height: width === 844 ? 390 : 844 },
        hasTouch: touch,
        locale: 'pt-BR',
        reducedMotion: 'reduce',
      });
      page.setDefaultTimeout(4500);
      page.on('pageerror', (e) => errors.push(e.message));
      await page.route('**/*', (r) =>
        r.request().url().startsWith(base)
          ? r.continue()
          : r.fulfill({ json: { settings: {}, notices: [] } }),
      );
      const tap = (selector) => page.locator(selector).first()[touch ? 'tap' : 'click']();
      const saved = (key) =>
        page.evaluate((key) => {
          const data = JSON.parse(localStorage.ficha_op_slots_v3);
          return data.slots.find((s) => s.id === data.activeId)[key].length;
        }, key);
      async function inspect(name) {
        const dialog = page.locator('#dlg[open]');
        assert.equal(await dialog.locator('.dlg-foot').count(), 0);
        assert.equal(await dialog.locator('[data-a=close]').count(), 1);
        assert(await dialog.locator('.dlg-head .dlg-x').isVisible());
        assert.doesNotMatch(await dialog.innerText(), /(?:Toque|Clique) no item para adicionar/i);
        const overflow = await page
          .locator('#dlg, .dlg-body, .cat-top, .cat-list, .preview-row')
          .evaluateAll((nodes) =>
            nodes.filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.className),
          );
        assert.deepEqual(overflow, [], name + ' ' + width);
        const geometry = await dialog.evaluate((el) => {
          const search = el.querySelector('.cat-q').getBoundingClientRect();
          const first = el.querySelector('.preview-card').getBoundingClientRect();
          const filters = [...el.querySelectorAll('.cat-top button')];
          return {
            aligned: Math.abs(search.left - first.left) < 1 && Math.abs(search.right - first.right) < 1,
            fits: filters.every((btn) => btn.scrollWidth <= btn.clientWidth + 1 &&
              btn.scrollHeight <= btn.clientHeight + 1),
            height: Math.min(...filters.map((btn) => btn.getBoundingClientRect().height)),
          };
        });
        assert(geometry.aligned && geometry.fits, name + ' ' + width + JSON.stringify(geometry));
        assert(geometry.height >= (width <= 520 ? 44 : 36), name + ' ' + width);
        assert.equal(await page.locator('.preview-row').getByText('Adicionar', { exact: true }).count(), 0);
        if (!out || ![1366, 390].includes(width)) return;
        fs.mkdirSync(out, { recursive: true });
        await page.mouse.move(0, 0);
        await page.screenshot({ path: path.join(out, name + '-' + width + '.png') });
      }
      await page.goto(base);
      await tap('.ctas [data-route=files]');
      await tap('#archive [data-a=slotnew]');
      await tap('[data-a=inicio]:visible');
      await tap('.attribute-preview summary');
      assert(await page.isVisible('.agent-attributes'));
      await tap('.agent-record');
      if (await page.isVisible('#pnav')) await tap('#pnav [data-i=right]');
      await tap('.main-tabs [data-i=com]');
      await tap('[data-blk=arm] [data-a=cat]');
      const knife = page
        .locator('.preview-card')
        .filter({ has: page.getByText('Faca', { exact: true }) })
        .first();
      await inspect('armas');
      await page.fill('#catQ', 'faca');
      const melee = page.locator('[data-a=catsub][data-l=Luta]');
      await melee.press('Enter');
      await inspect('filtro');
      assert.equal(await page.inputValue('#catQ'), 'faca');
      assert(await melee.evaluate(el => el === document.activeElement));
      assert.deepEqual(await page.locator('#catList .preview-name').allTextContents(), ['Faca', 'Faca tática']);
      await page.fill('#catQ', '');
      await tap('[data-a=catsub][data-l=""]');
      // Ao subir pela lista, a busca fixa não deve cobrir a linha focada.
      if (!touch) {
        const list = page.locator('.cat-list .preview-item');
        await list.nth(10).focus();
        await page.locator('.dlg-body').evaluate((el) => {
          el.scrollTop += 260;
        });
        await page.keyboard.press('Shift+Tab');
        const visible = await page.evaluate(() => {
          const row = document.activeElement.closest('.preview-row');
          const filters = document.querySelector('.cat-top').getBoundingClientRect();
          const bottom = document.querySelector('.dlg-body').getBoundingClientRect().bottom;
          const rect = row?.getBoundingClientRect();
          return rect && rect.top >= filters.bottom && rect.bottom <= bottom;
        });
        assert(visible, 'Foco sob os filtros do catálogo');
        await page.locator('.dlg-body').evaluate((el) => { el.scrollTop = 0; });
      }
      await knife.locator('.preview-toggle').click();
      assert.equal(await saved('arm'), 0);
      assert(await knife.locator('.preview-info').isVisible());
      await inspect('detalhes');
      if (touch) await knife.locator('.preview-name').tap();
      else await knife.locator('.preview-name').dblclick();
      assert.equal(await saved('arm'), 1);
      assert.equal(await knife.locator('.preview-count').textContent(), '×1');
      await inspect('adicionada');
      await tap('#dlg .dlg-x');
      assert(!(await page.isVisible('#dlg')));
      await tap('[data-blk=itens] [data-a=cat]');
      await inspect('itens');
      await tap('[data-a=cattab][data-l=mun]');
      assert.equal(await page.locator('#catList [data-l=ope]').count(), 0);
      await tap('[data-a=cattab][data-l=all]');
      await page.fill('#catQ', 'mochila militar');
      await tap('[data-a=cattab][data-l=mun]');
      assert.equal(await page.inputValue('#catQ'), 'mochila militar');
      await tap('[data-a=cattab][data-l=all]');
      const backpack = page.locator('#catList .preview-item');
      await backpack.press('Enter');
      assert.equal(await saved('inv'), 1);
      assert.equal(await page.inputValue('#catQ'), 'mochila militar');
      await page.keyboard.press('Escape');
      await tap('.main-tabs [data-i=hab]');
      await tap('[data-a=pwrlib]');
      await inspect('poderes');
      const powers = await saved('hab');
      await tap('#ppList [data-a=pwradd]:enabled .preview-name');
      assert.equal(await saved('hab'), powers + 1);
      await tap('[data-a=pwrlib]');
      assert(await page.locator('#ppList [data-a=pwradd]:disabled').count());
      const paranormal = page.locator('[data-a=ppmode][data-i=par]');
      await paranormal.press('Enter');
      assert(await paranormal.evaluate(el => el === document.activeElement));
      await tap('#ppList [data-a=paradd]:enabled .preview-name');
      assert.equal(await saved('hab'), powers + 2);
      await tap('.main-tabs [data-i=rit]');
      await tap('[data-a=lib]');
      await inspect('grimorio');
      for (const filter of ['[data-a=libtab][data-i="1"]', '[data-a=libel][data-i=Morte]']) {
        const chip = page.locator(filter);
        await chip.press('Enter');
        assert(await chip.evaluate(el => el === document.activeElement));
      }
      assert.equal(await page.locator('#dlg').getByRole('button', { name: '1º Círculo', exact: true })
        .getAttribute('aria-pressed'), 'true');
      await tap('[data-a=libtab][data-i="0"]');
      await tap('#dlg .dlg-x');
      assert(!(await page.isVisible('#dlg')));
      await tap('[data-a=lib]');
      const names = await page
        .locator('#libList .preview-item')
        .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('aria-label')));
      assert.equal(new Set(names).size, names.length);
      const rituals = await saved('rit');
      await tap('#libList .preview-element');
      assert.equal(await saved('rit'), rituals + 1);
      await page.close();
      console.log(engine, width, 'OK');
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
