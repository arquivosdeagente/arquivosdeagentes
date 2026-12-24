// Duas abas anônimas, com persistência compartilhada apenas durante o teste.
const { once } = require('node:events');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function run() {
  const { app } = await import('../server/app.mjs');
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' });
  const server = app().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  try {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const errors = [];
    ctx.setDefaultTimeout(5000);
    await ctx.route('**/*', (r) =>
      r.request().url().startsWith(base) ? r.continue() : r.fulfill({ json: { settings: {}, notices: [] } }),
    );
    async function open() {
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(base);
      await page.click('.ctas [data-route=files]');
      return page;
    }
    async function capture(page, selector, file) {
      if (!process.env.CAPTURES) return;
      await page.bringToFront();
      await page.evaluate(() => document.fonts.ready);
      await page.locator(selector).screenshot({
        path: require('node:path').join(process.env.CAPTURES, file + '.png'),
      });
    }
    // Duas janelas abertas sobre a mesma lista de campanhas de visitante.
    const first = await open();
    const second = await open();
    for (const page of [first, second]) {
      await page.click('#goHome');
      await page.click('.tile[data-route=games]');
    }
    const submit = async (page, name) => {
      await page.fill('#campanhas [name=title]', name);
      await page.click('#campanhas form .primary');
      await page.waitForSelector('#campanhas [aria-busy=true]', { state: 'detached' });
    };
    const gameNames = () => first.evaluate(() =>
      JSON.parse(localStorage.getItem('portal-guest')).games.map(g => g.title)
    );
    for (const page of [first,second]) await page.click('[data-mesa=nova]');
    await submit(first, 'Primeira');
    await submit(second, 'Segunda');
    assert.deepEqual(await gameNames(), ['Segunda','Primeira']);
    await first.click('[data-mesa=mestre]');
    await second.click('[data-mesa=lista]');
    await second.click('[data-mesa="abrir:1"]');
    await second.click('[data-mesa=mestre]');
    await second.click('.opcoes-mesa summary');
    await second.click('[data-mesa=excluir]');
    await second.click('[data-mesa="sim-excluir:"]');
    await second.waitForSelector('#campanhas .registro');
    await submit(first, 'Primeira editada');
    assert.deepEqual(await gameNames(), ['Segunda']);
    assert.equal(await first.inputValue('#campanhas [name=title]'), 'Primeira editada');
    assert.match(await first.innerText('#campanhas [role=alert]'), /outra aba/);
    await first.close();
    await second.close();
    const editor = await open();
    const archive = await open();
    await editor.bringToFront();
    await editor.click('#archive [data-a=slotnew]');
    await editor.fill('[data-k=personagem]', 'Agente Revisão');
    await editor.keyboard.press('Tab');
    await editor.waitForFunction(
      () => JSON.parse(localStorage.ficha_op_slots_v3).slots[0].personagem === 'Agente Revisão',
    );
    await editor.locator('[data-a=defwin]').press('Space');
    await editor.waitForSelector('#dlg[open]');
    await editor.keyboard.press('Escape');
    await editor.locator('[data-a=defwin]').press('Enter');
    const defense = await editor.isVisible('#dlg[open]');
    await capture(editor, '#dlg', 'defesa');
    if (defense) await editor.keyboard.press('Escape');
    const nex = editor.locator('.status-progress .csel-btn');
    assert.equal(await nex.getAttribute('aria-label'), 'NEX atual: 0%');
    await nex.press('Enter');
    await editor.keyboard.press('ArrowDown');
    await editor.keyboard.press('ArrowDown');
    await editor.keyboard.press('Enter');
    await editor.waitForSelector('[aria-label="NEX atual: 10%"]');
    await capture(editor, '.status-strip', 'teclado');
    const focused = await nex.evaluate((el) => document.activeElement === el);
    await archive.getByText('Agente Revisão', { exact: true }).waitFor();
    const name = await archive.innerText('.agent-details b');
    const observed = { defense, focused, name };
    console.log(observed);
    assert.deepEqual(observed, { defense: true, focused: true, name: 'Agente Revisão' });
    await archive.bringToFront();
    await archive.click('.agent-identity .portrait');
    assert.equal(await archive.inputValue('[data-k=personagem]'), 'Agente Revisão');
    await archive.fill('[data-k=jogador]', 'Edição em andamento');
    await archive.keyboard.press('Tab');
    await editor.bringToFront();
    await editor.fill('[data-k=personagem]', 'Outro nome');
    await editor.keyboard.press('Tab');
    await archive.waitForFunction(
      () => JSON.parse(localStorage.ficha_op_slots_v3).slots[0].personagem === 'Outro nome',
    );
    assert.equal(await archive.inputValue('[data-k=jogador]'), 'Edição em andamento');
    await archive.click('[data-a=inicio]:visible');
    await archive.getByText('Outro nome', { exact: true }).waitFor();
    // Perfil de teste isolado para conferir os rótulos do cartão inicial.
    const recent = await open();
    await recent.click('#goHome');
    await recent.evaluate(async () => {
      const snapshot = JSON.parse(localStorage.ficha_op_slots_v3);
      Object.assign(snapshot.slots[0], {
        personagem: 'Teste',
        classe: 'Sobrevivente',
        nex: 15,
        noSan: true,
        trilha: '',
      });
      localStorage.ficha_op_slots_v3 = JSON.stringify(snapshot);
    });
    await recent.reload();
    await recent.waitForSelector('.ctas');
    await recent.evaluate(() => {
      window.dispatchEvent(
        new CustomEvent('portal-state', {
          detail: { user: { id: 'fixture' }, scope: 'fixture', status: { settings: {} } },
        }),
      );
    });
    await capture(recent, '#recent', 'recentes');
    const card = await recent.innerText('#recent article');
    assert.match(card, /Estágio 3/i);
    assert.match(card, /Determinação/i);
    assert.doesNotMatch(card, /Sanidade|NEX 15%/i);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
