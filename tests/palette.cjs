// Compara a página e os controles com a conversão automática de cores do Chromium.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
async function run() {
  const { app } = await import('../server/app.mjs');
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' });
  const server = app().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = process.env.TEST_URL || 'http://127.0.0.1:' + server.address().port + '/';
  const dir = process.env.CAPTURES;
  if (dir) fs.mkdirSync(dir, { recursive: true });
  try {
    const p = await b.newPage({
      viewport: { width: 360, height: 740 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
      locale: 'pt-BR',
      colorScheme: 'light',
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route('https://**/*', (r) => r.fulfill({ json: { settings: { signup: true }, notices: [] } }));
    const session = await p.context().newCDPSession(p);
    await p.goto(base);
    await p.waitForSelector('.ctas [data-route=files]');
    await p.evaluate(() => document.fonts.ready);
    assert.equal(await p.locator('meta[name=color-scheme]').getAttribute('content'), 'dark');
    const capture = async (name, checkPink = false) => {
      let images = [];
      const colors = [];
      for (let dark of [false, true]) {
        await p.emulateMedia({ colorScheme: dark ? 'dark' : 'light' });
        await session.send('Emulation.setAutoDarkModeOverride', { enabled: dark });
        await p.waitForTimeout(350);
        if (checkPink) {
          const palette = await p.evaluate(() => {
            const bg = (selector) => getComputedStyle(document.querySelector(selector)).backgroundColor;
            const root = getComputedStyle(document.documentElement);
            return [
              root.getPropertyValue('--accent').trim(),
              root.getPropertyValue('--accent-hi').trim(),
              bg('.main-tabs .mt-ind'),
              bg('.wp-card .wp-am-line i'),
              bg('.inv-card .wp-am-line i'),
              ...['pv', 'san', 'pe'].map(k => root.getPropertyValue('--bar-' + k + '-2').trim()),
            ];
          });
          const pink = 'rgb(250, 181, 212)';
          assert.deepEqual(palette, ['#fab5d4', '#ffd6e8', pink, pink, pink, '#b02433', '#862699', '#db7612']);
        }
        colors.push(
          await p.evaluate(() =>
            ['body', '#portal .ctas .primary', '.agent-entry .agent-details em', '.res-bar', '.nex-chip'].map(
              (s) => {
                const el = document.querySelector(s);
                if (!el) return null;
                const c = getComputedStyle(el);
                return [c.color, c.backgroundColor, c.backgroundImage, c.borderColor];
              },
            ),
          ),
        );
        images.push(
          await p.screenshot({
            animations: 'disabled',
            path: dir ? path.join(dir, name + (dark ? '-automatico' : '-normal') + '.png') : undefined,
          }),
        );
      }
      assert.deepEqual(colors[0], colors[1]);
      if (checkPink) assert(images[0].equals(images[1]), 'Cores alteradas em ' + name);
      console.log(name, images[0].equals(images[1]) ? 'pixels idênticos' : 'comparar imagens salvas');
    };
    const widths = [320, 360, 390, 412, 691, 768, 1024, 1211, 1250, 1251, 1280, 1366, 1920];
    async function widthsFit(selector) {
      for (const width of widths) {
        await p.setViewportSize({ width, height: 800 });
        const overflow = await p
          .locator(selector)
          .evaluateAll((els) =>
            els
              .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
              .map((e) => [e.className || e.id, e.scrollWidth - e.clientWidth]),
          );
        assert.deepEqual(overflow, [], String(width) + ' px ' + JSON.stringify(overflow));
      }
      await p.setViewportSize({ width: 360, height: 740 });
    }
    await widthsFit('#portal, #portal header .wrap, #portal nav, #portal .tile, #portal .hero .wrap');
    await capture('inicio');
    assert.equal(await p.locator('html').evaluate(el => getComputedStyle(el).getPropertyValue('--bg').trim()), '#000000');
    await p.tap('.ctas [data-route=files]');
    assert(await p.isVisible('#archiveStart'));
    await p.tap('#archive [data-a=slotnew]');
    await p.tap('[data-a=inicio]:visible');
    await widthsFit(
      '#archive, .archive-masthead, .archive-panel, .agent-entry, .archive-heading-bar, .record-bars',
    );
    await capture('arquivo');
    await p.locator('.agent-record').first().tap();
    await capture('ficha');
    await p.tap('[data-a=cfg]:visible');
    const themes = await p.locator('[data-a=settheme]').evaluateAll((nodes) => nodes.map((e) => e.dataset.i));
    assert(themes.length >= 12);
    for (const key of themes) {
      await p.tap('[data-a=settheme][data-i="' + key + '"]');
      const palette = () =>
        p.evaluate(() => {
          const s = getComputedStyle(document.documentElement);
          return [
            s.colorScheme,
            ...[
              '--accent-hi',
              '--tab-active-bg',
              '--bg',
              '--text',
              '--bar-pv-2',
              '--bar-san-2',
              '--bar-pe-2',
            ].map((x) => s.getPropertyValue(x).trim()),
          ];
        });
      const colors = await palette();
      assert(colors[0].includes('dark') && colors[0].includes('only'));
      await p.tap('#dlg [data-a=ok]');
      await p.tap('[data-a=inicio]:visible');
      assert.deepEqual(await palette(), colors);
      assert.deepEqual(
        await p
          .locator('.agent-entry')
          .first()
          .locator('.record-bars label')
          .evaluateAll((nodes) => nodes.map((el) => getComputedStyle(el).getPropertyValue('--meter').trim())),
        colors.slice(-3),
      );
      if (key === 'energia') await capture('arquivo-energia');
      await p.tap('#goHome');
      const dot = await p.locator('#portal h1 span').evaluate(el => getComputedStyle(el).color);
      const accent = await p.locator('#archive .archive-brand small').evaluate(el => getComputedStyle(el).color);
      assert.equal(dot, accent, key);
      assert.deepEqual(await palette(), colors);
      if (key === 'energia') await capture('inicio-energia');
      await p.tap('.ctas [data-route=files]');
      await p.locator('.agent-record').first().tap();
      await p.tap('[data-a=cfg]:visible');
    }
    // Conferir a paleta na tela de combate com os mesmos itens em ambos os modos.
    const rosa = p.locator('[data-a=settheme][data-i=rosa_isthela]');
    await rosa.tap();
    assert.equal(await rosa.locator('.theme-swatch').evaluate(el => getComputedStyle(el).backgroundColor),
      'rgb(250, 181, 212)');
    await p.tap('#dlg [data-a=ok]');
    await p.reload();
    await p.tap('.ctas [data-route=files]');
    await p.locator('.agent-record').first().tap();
    await p.tap('#pnav [data-i=right]');
    await p.tap('.main-tabs [data-i=com]');
    await p.tap('[data-blk=arm] [data-a=cat]');
    for (const weapon of ['Punhal', 'Revólver']) {
      await p.fill('#catQ', weapon);
      await p.locator('#catList').getByText(weapon, { exact: true }).first().click();
    }
    await p.keyboard.press('Escape');
    await p.tap('[data-blk=itens] [data-a=cat]');
    await p.fill('#catQ', 'balas curtas');
    await p.locator('#catList').getByText('Balas curtas', { exact: true }).first().click();
    await p.fill('#catQ', 'cicatrizante');
    await p.locator('#catList').getByText('Cicatrizante', { exact: true }).first().click();
    await p.keyboard.press('Escape');
    await p.setViewportSize({ width: 390, height: 844 });
    for (const arrow of await p.locator('.wp-card .xp-chev, .inv-card .xp-chev').all()) {
      await arrow.tap();
    }
    await p.tap('.wp-card [data-a=reload]');
    assert.equal(await p.locator('.wp-card .wp-am-line b').innerText(), '6/6');
    await p.waitForSelector('.wp-card .wp-am-line i:visible');
    assert(await p.isVisible('.inv-card .wp-am-line i'));
    await p.locator('[data-blk=arm]').first().evaluate(el => el.scrollIntoView({ block: 'start' }));
    // A contagem deve ficar ao lado da barra também quando ela está cheia.
    for (const selector of ['.wp-card', '.inv-card']) {
      assert(await p.locator(selector + ' .wp-am-line').first().evaluate((meter) => {
        const bar = meter.querySelector('i').getBoundingClientRect();
        const label = meter.querySelector('b').getBoundingClientRect();
        return bar.width > 0 && label.left > bar.right &&
          label.right <= meter.getBoundingClientRect().right + 1;
      }), selector);
    }
    await capture('rosa-celular', true);
    await p.setViewportSize({ width: 1366, height: 860 });
    await p.waitForTimeout(400);
    await capture('rosa-computador', true);
    assert.deepEqual(errors, []);
    console.log('Temas OK', themes.length);
  } finally {
    await b.close();
    server.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
