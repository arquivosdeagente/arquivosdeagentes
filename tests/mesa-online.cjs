// Navegadores separados, contas de teste e RPCs executadas no PostgreSQL descartável.
const { chromium } = require("playwright");
const { db, setup, login, ids, sql } = require("./postgres.cjs");
const assert = require("node:assert/strict");
let revogacaoTestada = false;
let browser,
  fila = Promise.resolve();
const erros = [];
// O banco de testes não traz a RPC de deltas do projeto hospedado.
async function mesclar(payload) {
  const { document } = await sql("select public.op_account_read() data");
  return {
    ...payload.meta,
    slots: payload.order.map((id) => {
      const slot = document.slots.find((s) => s.id === id) || {};
      const patch = payload.updates[id];
      if (patch) {
        for (const k of patch.remove) delete slot[k];
        Object.assign(slot, patch.set);
      }
      return slot;
    }),
  };
}
async function participante(n, w) {
  const p = await browser.newPage({ viewport: { width: w, height: 820 } });
  p.setDefaultTimeout(8000);
  // Exercita a recuperação sem WebSocket, sem acessar o serviço real.
  await p.routeWebSocket("**/*", (ws) => ws.close());
  p.on("pageerror", (e) => erros.push(e.message));
  const user = { id: ids[n], email: "conta" + n + "@example.org", factors: [] };
  const encode = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({ sub: user.id, session_id: user.id, aal: "aal1", exp, amr: [] }),
    encode("fixture"),
  ].join(".");
  await p.addInitScript((s) => localStorage.setItem("op-account-auth-v1", JSON.stringify(s)), {
    user,
    access_token: token,
    refresh_token: "fixture",
    expires_at: exp,
    expires_in: 3600,
    token_type: "bearer",
  });
  await p.route("**/*", async (r) => {
    const req = r.request(),
      u = new URL(req.url());
    if (u.host === "localhost")
      return r.fulfill({ path: u.pathname === "/" ? "index.html" : u.pathname.slice(1) });
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET,POST,OPTIONS",
    };
    if (req.method() === "OPTIONS") return r.fulfill({ headers, status: 204 });
    const op = u.pathname.split("/").pop();
    if (op === "user") return r.fulfill({ json: user, headers });
    if (
      ![
        "op_account_status",
        "op_recados_ficha",
        "op_account_read",
        "op_account_live",
        "op_campanhas",
        "op_ficha_mesa",
        "op_account_save",
      ].includes(op)
    )
      return r.abort();
    fila = fila
      .then(async () => {
        await login(n, "aal1");
        const b = req.postDataJSON() || {};
        let data;
        if (op === "op_campanhas" || op === "op_ficha_mesa")
          data = await sql("select public." + op + "($1,$2) data", b.acao, b.pedido);
        else if (op === "op_recados_ficha")
          data = await sql("select public.op_recados_ficha($1,$2,$3) data", b.dono, b.ficha, b.apos);
        else if (op === "op_account_live")
          data = await sql(
            "select public.op_account_live($1,$2,false,$3) data",
            b.expected_version,
            b.parcial ? await mesclar(b.payload) : b.payload,
            b.resumos,
          );
        else if (op === "op_account_save")
          data = await sql("select public.op_account_save($1,$2) data", b.expected_version, b.archive_data);
        else data = await sql("select public." + op + "() data");
        return r.fulfill({ headers, json: data });
      })
      .catch(async (e) => {
        if (op === "op_ficha_mesa" && e.code === "42501" && req.postDataJSON().acao === "salvar")
          revogacaoTestada = true;
        else erros.push(e.message);
        return r.fulfill({ status: 400, headers, json: { message: e.message, code: e.code } });
      });
    await fila;
  });
  await p.goto("http://localhost/#campanhas");
  await p.waitForSelector("[data-mesa=entrar]");
  return {
    p,
    click: (op) => p.click('[data-mesa="' + op + '"]'),
    fill: (key, val) => p.fill("#campanhas [name=" + key + "]", val),
    submit: () => p.click("#campanhas [type=submit]"),
  };
}
async function teste() {
  await setup();
  await login(3);
  const base = {
    id: "um",
    personagem: "Aurora",
    attr: { FOR: 1, AGI: 1, VIG: 1, INT: 1, PRE: 1 },
    classe: "Especialista",
    nex: 5,
    cur: { pv: 5 },
    notas: "Investigação",
    rit: [],
    arm: [],
    hab: [],
    inv: [{ n: "Caderno" }],
    anot: [],
  };
  const outra = { ...base, id: "dois", personagem: "Outra", notas: "Segredo" };
  await sql("select public.op_account_save(0,$1) data", { activeId: "dois", slots: [base, outra] });
  browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/chromium" });
  const mestre = await participante(2, 1366),
    jogador = await participante(3, 390);
  await mestre.click("nova");
  await mestre.fill("title", "Operação Eclipse");
  await mestre.fill("apelido", "Oráculo");
  await mestre.p.setInputFiles('#campanhas input[type=file]', 'assets/bg-floresta-wide.webp');
  await mestre.p.waitForSelector('.previa-fundo.com-fundo');
  await mestre.p.screenshot({path:"/tmp/criar-online.png"});
  await mestre.submit();
  await mestre.click("mestre");
  await mestre.p.getByText(/Painel do mestre ·/).waitFor();
  const menuMestre = mestre.p.getByRole("tablist", { name: "Painel do mestre" });
  assert.deepEqual(await menuMestre.getByRole("tab").allTextContents(),
    ["Campanha", "Equipe", "Iniciativa", "Mensagens"]);
  await mestre.fill("notas", "Pista confidencial");
  await mestre.submit();
  await mestre.click("agentes");
  assert.equal(await mestre.p.locator("[data-mesa=vincular], .equipe-mesa .jogador").count(), 0);
  await mestre.p.getByText("0 jogadores", {exact:true}).waitFor();
  await mestre.click("convidar");
  const codigo = await mestre.p.inputValue("#codigo-mesa");
  await jogador.click("entrar");
  await jogador.fill("codigo", codigo);
  await jogador.fill("apelido", "Ana");
  assert.match(await jogador.p.innerText("#campanhas"), /Ao entrar, você concorda/);
  await jogador.p.screenshot({ path: "/tmp/camp-390-regra.png" });
  await jogador.submit();
  await jogador.p.getByText("1 jogador", {exact:true}).waitFor();
  assert(!/Oráculo|Sessões|Missão/.test(await jogador.p.innerText("#campanhas")));
  assert.equal(await jogador.p.locator('[data-mesa="mestre"]').count(), 0);
  assert(!/Pista confidencial|Excluir campanha|Notas do mestre/.test(await jogador.p.innerText("#campanhas")));
  await jogador.click("vincular");
  await jogador.submit();
  await jogador.p.waitForSelector('[data-mesa="retirar:0"]');
  assert(
    !/Autorizar mestre|Revogar acesso|Editar ficha|Agendar sessão/.test(await jogador.p.innerText("#campanhas")),
  );
  assert.match(await jogador.p.innerText("#campanhas"), /O mestre pode editar a ficha original/);
  await jogador.p.screenshot({ path: "/tmp/camp-390-jogador.png" });
  await mestre.p.waitForSelector('[data-mesa="ficha:1"]');
  await mestre.p.getByText("Ana", { exact: true }).waitFor();
  await mestre.p.screenshot({ path: "/tmp/camp-1366-online.png" });
  // Duas fichas na conta, somente Aurora vinculada. Os nomes não definem acesso.
  const arquivo = (await participante(3, 390)).p;
  await arquivo.click('#campanhas [data-route=home]');
  await arquivo.click('.ctas [data-route=files]');
  await arquivo.waitForSelector('.agent-entry:nth-child(2)');
  await arquivo.click('#archiveFilter');
  await arquivo.waitForSelector('#archiveGame option:nth-child(2)', {state:"attached"});
  await arquivo.selectOption('#archiveGame', {label:"Operação Eclipse"});
  await arquivo.waitForSelector('.agent-entry:only-child');
  assert.deepEqual(await arquivo.locator('.agent-details b').allTextContents(), ["Aurora"]);
  await arquivo.screenshot({path:"/tmp/fichas-campanha.png"});
  await arquivo.click('#archiveClear');
  assert.equal(await arquivo.locator('.agent-entry').count(), 2);
  await arquivo.locator('.agent-entry[data-id="dois"] .agent-options').click();
  await arquivo.click('#dlg [data-a=agentfavorite]');
  assert.equal(await arquivo.locator('.agent-details b').first().textContent(), 'Outra');
  assert.deepEqual(await arquivo.evaluate(uid => JSON.parse(localStorage.getItem('arquivo-v1:' + uid)).favoritas, ids[3]), ['dois']);
  assert.equal(await arquivo.evaluate(() => localStorage.getItem('arquivo-v1:visitante')), null);
  await arquivo.close();
  const outro = await participante(4, 390);
  await outro.click("entrar");
  await outro.fill("codigo", codigo);
  await outro.fill("apelido", "Bia");
  await outro.submit();
  await outro.p.locator("#campanhas").getByText("Aurora", { exact: true }).waitFor();
  await jogador.p.waitForSelector(".topo-mesa.com-fundo");
  for (const pessoa of [outro, jogador]) {
    assert.equal(await pessoa.p.locator("#campanhas [role=tablist]").count(), 0);
    assert.equal(await pessoa.p.locator(".equipe-mesa .nivel, .equipe-mesa .record-bars, .agente-mesa small").count(), 0);
    assert(!/Especialista|NEX|Sanidade|Esforço|\b(PV|PE|SAN|PD)\b/i.test(await pessoa.p.innerText(".equipe-mesa")));
  }
  await mestre.p.waitForSelector(".equipe-mesa .record-bars");
  assert.equal(await mestre.p.textContent(".equipe-mesa .nivel b"), "5%");
  const recursos = mestre.p.locator(".equipe-mesa progress");
  assert.deepEqual(await recursos.evaluateAll(barras => barras.map(b => b.getAttribute("aria-label"))),
    ["Vida", "Sanidade", "Esforço"]);
  assert.equal(await recursos.first().getAttribute("aria-valuetext"), "5 de 17");
  await outro.p.screenshot({path:"/workspace/equipe-jogador.png"});
  await mestre.p.screenshot({path:"/workspace/equipe-mestre.png"});
  const largura = () => mestre.p.locator(".topo-mesa").evaluate(e => e.clientWidth);
  const larguraEquipe = await largura();
  // O formulário precisa estar disponível no próprio clique, antes da resposta da RPC.
  const abrirAba = (aba) => menuMestre.evaluate((menu, aba) => {
    menu.querySelector('[data-mesa="' + aba + '"]').click();
    const form = document.querySelector("#secao-mestre form");
    if (aba === "mensagens" && form) form.querySelector(".csel-btn").dataset.anterior = "1";
    return form && !form.closest("[inert]") && form.dataset.form;
  }, aba);
  assert.equal(await abrirAba("iniciativa"), "iniciativa");
  const valores=mestre.p.locator(".combatente input[type=number]");
  await valores.nth(1).waitFor();
  await valores.nth(0).fill("13");
  await valores.nth(1).fill("18");
  await mestre.p.click("[data-adicionar]");
  await mestre.p.fill(".combatente input[placeholder=Nome]", "Criatura");
  await valores.nth(2).fill("5");
  assert(await valores.evaluateAll(inputs => new Set(inputs.map(el => el.getBoundingClientRect().right)).size === 1));
  await mestre.submit();
  await jogador.p.locator(".ordem [aria-current]").filter({hasText:"Bia"}).waitFor();
  await outro.p.locator(".ordem [aria-current]").filter({hasText:"Bia"}).waitFor();
  assert.equal(await largura(), larguraEquipe);
  await mestre.p.screenshot({path:"/tmp/ordem.png", fullPage:true});
  await mestre.click("proximo");
  await outro.p.locator(".ordem [aria-current]").filter({hasText:"Aurora"}).waitFor();
  for (const pessoa of [mestre, outro]) {
    assert.equal(await pessoa.p.locator(".ordem .turno-novo[aria-current]").count(), 1);
    assert.equal(await pessoa.p.locator(".ordem .turno-anterior").count(), 1);
  }
  const terceiro = await participante(5, 390);
  await terceiro.click("entrar");
  await terceiro.fill("codigo", codigo);
  await terceiro.fill("apelido", "Caio");
  await terceiro.submit();
  await terceiro.p.getByText("3 jogadores", {exact:true}).waitFor();
  assert.equal(await abrirAba("mensagens"), "mensagem");
  const selecionar = mestre.p.locator(".mensagens-mesa .csel-btn");
  const resumo = selecionar.locator(".csel-val");
  const menu = mestre.p.getByRole("listbox", { name: "Destinatários" });
  const opcao = name => menu.getByRole("option", { name, exact:true });
  await mestre.fill("texto", "Pista para Ana");
  // Caio entrou depois da última leitura. O seletor deve atualizar sem apagar o texto.
  await mestre.p.locator(".csel-btn[data-anterior]").waitFor({ state: "detached" });
  assert.equal(await mestre.p.inputValue('[name="texto"]'), "Pista para Ana");
  assert.equal(await resumo.innerText(), "Selecionar");
  await mestre.submit();
  await mestre.p.getByText(/Selecione pelo menos um jogador/).waitFor();
  await selecionar.click();
  // Um evento pendente da rolagem anterior ao clique não deslocou o seletor.
  await mestre.p.locator("#portal").evaluate(el => el.dispatchEvent(new Event("scroll")));
  assert.equal(await selecionar.getAttribute("aria-expanded"), "true");
  assert.equal(await menu.getAttribute("aria-multiselectable"), "true");
  await opcao("Todos").click();
  assert.equal(await menu.locator(".sel").count(), 4);
  await opcao("Todos").click();
  assert.equal(await menu.locator(".sel").count(), 0);
  await opcao("Ana · Aurora").click();
  await mestre.p.keyboard.press("Escape");
  assert.equal(await resumo.innerText(), "Ana · Aurora");
  await mestre.submit();
  await jogador.p.getByText("Pista para Ana",{exact:true}).waitFor();
  assert.equal(await resumo.innerText(), "Selecionar");
  await selecionar.click();
  await opcao("Ana · Aurora").click();
  await opcao("Bia").click();
  assert.equal(await menu.locator(".sel").count(), 2);
  await mestre.p.screenshot({path:"/tmp/selecao-mesa.png", animations:"disabled"});
  await mestre.p.click(".mensagens-mesa h2 >> nth=0");
  assert.equal(await selecionar.getAttribute("aria-expanded"), "false");
  assert.equal(await resumo.innerText(), "Ana · Aurora, Bia");
  await selecionar.click();
  assert.equal(await opcao("Bia").getAttribute("aria-selected"), "true");
  await mestre.p.keyboard.press("Escape");
  await mestre.fill("texto","Verifiquem a entrada juntos.");
  await mestre.submit();
  for (const pessoa of [jogador, outro])
    await pessoa.p.getByText("Verifiquem a entrada juntos.", {exact:true}).waitFor();
  await selecionar.press("Enter");
  await mestre.p.keyboard.press("Home");
  await mestre.p.keyboard.press("Space");
  await mestre.p.keyboard.press("Escape");
  assert.equal(await resumo.innerText(), "Todos");
  await mestre.fill("texto","Reúnam a equipe.");
  await mestre.submit();
  await outro.p.getByText("Reúnam a equipe.",{exact:true}).waitFor();
  assert(!/Pista para Ana/.test(await outro.p.innerText("#campanhas")));
  await terceiro.p.getByText("Reúnam a equipe.", {exact:true}).waitFor();
  assert(!/Pista para Ana|Verifiquem a entrada/.test(await terceiro.p.innerText("#campanhas")));
  assert.equal(await largura(), larguraEquipe);
  await mestre.p.setViewportSize({width:1366,height:940});
  await mestre.p.screenshot({path:"/tmp/recados.png"});
  await mestre.p.setViewportSize({width:390,height:840});
  await mestre.p.screenshot({path:"/tmp/recados-celular.png"});
  await selecionar.click();
  await opcao("Todos").click();
  await opcao("Caio").click();
  assert.equal(await opcao("Todos").getAttribute("aria-selected"), "false");
  assert.equal(await menu.locator(".sel").count(), 2);
  await mestre.p.screenshot({path:"/tmp/selecao-celular.png", animations:"disabled"});
  await opcao("Ana · Aurora").click();
  await opcao("Bia").click();
  await mestre.p.keyboard.press("Escape");
  assert.equal(await resumo.innerText(), "Selecionar");
  assert(await mestre.p.evaluate(()=>campanhas.scrollWidth<=campanhas.clientWidth+1));
  for (const width of [320, 375, 768, 820, 1366]) {
    await mestre.p.setViewportSize({width,height:820});
    assert(await mestre.p.evaluate(()=>campanhas.scrollWidth<=campanhas.clientWidth+1));
    await selecionar.click();
    await menu.waitFor();
    assert(await menu.evaluate(el => {
      const box = el.getBoundingClientRect();
      return box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight &&
        el.scrollWidth <= el.clientWidth + 1;
    }));
    await mestre.p.keyboard.press("Escape");
  }
  await mestre.click("iniciativa");
  mestre.p.once("dialog",d=>d.accept());
  await mestre.click("encerrar");
  await mestre.p.locator("[data-adicionar]").waitFor();
  await mestre.click("agentes");
  await mestre.p.getByText("3 jogadores", {exact:true}).waitFor();
  for (const width of [1366, 768, 390, 360, 320]) {
    await mestre.p.setViewportSize({width, height: 900});
    assert(await mestre.p.locator("#campanhas").evaluate(e => e.scrollWidth <= e.clientWidth + 1));
    assert(await menuMestre.evaluate(menu => [...menu.children].every(b =>
      b.clientHeight >= 44 && Math.abs(b.clientWidth - menu.firstElementChild.clientWidth) <= 1 &&
      b.scrollWidth <= b.clientWidth + 1)));
    await mestre.p.screenshot({path:`/tmp/equipe-${width}.png`, animations:"disabled"});
  }
  await mestre.p.setViewportSize({width:1366, height:800});
  const remover = mestre.p.locator('[data-mesa="remover:1"]');
  assert(!await remover.isVisible());
  await mestre.p.getByLabel("Opções de Ana").click();
  await remover.click();
  await mestre.p.getByText(/Remover Ana e desativar/).waitFor();
  await mestre.p.getByRole("button", {name:"Cancelar",exact:true}).click();
  await mestre.p.waitForSelector('[data-mesa="ficha:1"]');
  const editor = await participante(3, 1366);
  await editor.click("abrir:0");
  await editor.click("propria:0");
  const aviso = editor.p.locator(".recado-ficha");
  await aviso.getByText("Reúnam a equipe.", {exact:true}).waitFor();
  await aviso.locator("button").click();
  const nome = editor.p.locator('#app [data-k="personagem"]').first();
  await nome.focus();
  await mestre.click("mensagens");
  await selecionar.click();
  await opcao("Ana · Aurora").click();
  await mestre.p.keyboard.press("Escape");
  const pista = "Você ouve passos atrás da porta. Só você percebeu.";
  await mestre.fill("texto", pista);
  await mestre.submit();
  await aviso.getByText(pista, {exact:true}).waitFor();
  assert(await nome.evaluate(el => el === document.activeElement));
  assert.match(await aviso.innerText(), /Operação Eclipse/);
  for (const width of [1366,390,320]) {
    await editor.p.setViewportSize({width,height:820});
    await editor.p.waitForTimeout(300);
    assert(await aviso.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await editor.p.screenshot({path:"/workspace/aviso-"+width+".png"});
  }
  await editor.p.setViewportSize({width:1366,height:820});
  await selecionar.click();
  await opcao("Todos").click();
  await mestre.p.keyboard.press("Escape");
  await mestre.fill("texto", "Esperem o sinal.");
  await mestre.submit();
  await aviso.locator("button").click();
  await aviso.getByText("Esperem o sinal.", {exact:true}).waitFor();
  await mestre.click("agentes");
  await editor.p.locator('#app [data-k="personagem"]').first().fill("Aurora I");
  await editor.p.locator('.res-step[data-a="inc"][data-i="pv"]').first().click();
  for (const pessoa of [mestre, jogador, outro])
    await pessoa.p.locator("#campanhas").getByText("Aurora I", { exact: true }).waitFor();
  await login(3);
  const antes = (await sql("select public.op_account_read() data")).document;
  for (const [k, v] of Object.entries(outra)) assert.deepEqual(antes.slots[1][k], v);
  await mestre.click("ficha:1");
  await mestre.p.waitForSelector(".editor-mesa button.primary:enabled");
  await mestre.p.screenshot({ path: "/tmp/camp-1366-edit.png" });
  const frame = mestre.p.frameLocator(".editor-mesa iframe");
  await frame.locator('#app [data-k="personagem"]').first().fill("Aurora II");
  await frame.locator('.res-step[data-a="dec"][data-i="pv"]').first().click();
  await mestre.p.click(".editor-mesa .primary");
  await mestre.p.getByText("Aurora II", { exact: true }).waitFor();
  await jogador.p.locator("#campanhas").getByText("Aurora II", { exact: true }).waitFor();
  await outro.p.locator("#campanhas").getByText("Aurora II", { exact: true }).waitFor();
  assert.equal(await outro.p.locator('[data-mesa^="ficha:"]').count(), 0);
  await mestre.p.setViewportSize({ width: 390, height: 820 });
  await mestre.click("ficha:1");
  await mestre.p.waitForSelector(".editor-mesa button.primary:enabled");
  await mestre.p.screenshot({ path: "/tmp/camp-390-edit.png" });
  await frame.locator('#app [data-k="personagem"]').first().fill("Não salvar");
  await jogador.click("retirar:0");
  await jogador.click("sim-retirar:0");
  await jogador.p.waitForSelector("[data-mesa=vincular]");
  await aviso.waitFor({state:"detached"});
  await mestre.p.click(".editor-mesa .primary");
  await mestre.p.getByText(/Acesso encerrado/).waitFor();
  assert(revogacaoTestada);
  mestre.p.once("dialog", (d) => d.accept());
  await mestre.p.click(".editor-mesa button:first-child");
  await mestre.p.waitForSelector('[data-mesa="ficha:1"]', { state: "detached" });
  await login(3);
  const { document } = await sql("select public.op_account_read() data");
  assert.deepEqual(document.slots[1], antes.slots[1]);
  assert.equal(document.activeId, "um");
  assert.equal(document.slots[0].personagem, "Aurora II");
  assert.equal(document.slots[0].notas, base.notas);
  assert.equal(document.slots[0].cur.pv, 5);
  assert.equal(document.slots[0].inv[0].n, "Caderno");
  assert.equal(
    await mestre.p.evaluate(() => localStorage.getItem("ficha_op_slots_v3")?.includes("Aurora") || false),
    false,
  );
  // Simula o vínculo anterior à migração no banco descartável.
  await jogador.click("vincular");
  await jogador.submit();
  await jogador.p.waitForSelector('[data-mesa="retirar:0"]');
  await db.query(
    "update agentes_mesas.membros set entrada_com_edicao=null, edicao=null, concessao=null where conta=$1",
    [ids[3]],
  );
  await jogador.click("lista");
  await jogador.click("abrir:0");
  await jogador.p.waitForSelector("[data-mesa=retomar]");
  await jogador.p.screenshot({ path: "/tmp/camp-390-retomar.png" });
  await mestre.p.getByText("Aurora II", { exact: true }).waitFor();
  await mestre.p.waitForSelector('[data-mesa^="ficha:"]', { state: "detached" });
  await jogador.click("retomar");
  await jogador.p.waitForSelector('[data-mesa="retirar:0"]');
  await mestre.p.waitForSelector('[data-mesa="ficha:1"]');
  await jogador.click("sair");
  await jogador.click("sim-sair:");
  await jogador.p.waitForSelector(".vazio");
  await mestre.p.getByText("Ana", { exact: true }).waitFor({ state: "detached" });
  await mestre.p.evaluate(() => window.dispatchEvent(new CustomEvent("portal-state", {detail: { user: null, blocked: false }})));
  await mestre.p.waitForSelector("#campanhas [data-mesa=login]");
  assert(!/Pista confidencial|Operação Eclipse/.test(await mestre.p.innerText("#campanhas")));
  assert.deepEqual(erros, []);
  console.log("Mesa online OK");
}
teste()
  .catch((e) => {
    console.log(e.stack, erros);
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    await db.close();
  });
