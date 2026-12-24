// Dois navegadores separados, contas de teste e RPCs executadas no PostgreSQL descartável.
const { chromium } = require("playwright");
const { db, setup, login, ids, sql } = require("./postgres.cjs");
const assert = require("node:assert/strict");
let browser,
  fila = Promise.resolve();
const erros = [];
async function participante(n, w) {
  const p = await browser.newPage({ viewport: { width: w, height: 820 } });
  p.setDefaultTimeout(5000);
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
    if (!["op_account_status", "op_account_read", "op_campanhas", "op_account_save"].includes(op))
      return r.abort();
    fila = fila
      .then(async () => {
        await login(n, "aal1");
        const b = req.postDataJSON() || {};
        let data;
        if (op === "op_campanhas")
          data = await sql("select public.op_campanhas($1,$2) data", b.acao, b.pedido);
        else if (op === "op_account_save")
          data = await sql("select public.op_account_save($1,$2) data", b.expected_version, b.archive_data);
        else data = await sql("select public." + op + "() data");
        return r.fulfill({ headers, json: data });
      })
      .catch((e) => {
        erros.push(e.message);
        return r.fulfill({ status: 400, headers, json: { message: e.message, code: e.code } });
      });
    await fila;
  });
  await p.goto("http://localhost/#campanhas");
  await p.waitForSelector("[data-mesa=entrar]");
  return {
    p,
    click: (op) => p.click('[data-mesa="' + op + '"]'),
    fill: (key, val) => p.fill("#panel [name=" + key + "]", val),
    submit: () => p.click("#panel [type=submit]"),
  };
}
async function teste() {
  await setup();
  browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/chromium" });
  const mestre = await participante(2, 1366),
    jogador = await participante(3, 390);
  await mestre.click("nova");
  await mestre.fill("title", "Operação Eclipse");
  await mestre.fill("apelido", "Oráculo");
  await mestre.submit();
  await mestre.click("detalhes");
  await mestre.click("notas");
  await mestre.fill("notas", "Pista confidencial");
  await mestre.submit();
  await mestre.click("agentes");
  await mestre.click("convidar");
  const codigo = await mestre.p.inputValue("#codigo-mesa");
  await jogador.click("entrar");
  await jogador.fill("codigo", codigo);
  await jogador.fill("apelido", "Ana");
  await jogador.submit();
  await jogador.p.getByText("Oráculo", { exact: true }).waitFor();
  await jogador.click("detalhes");
  assert(!/Pista confidencial|Excluir campanha|Notas do mestre/.test(await jogador.p.innerText("#panel")));
  await mestre.click("atualizar:agentes");
  await mestre.p.getByText("Ana", { exact: true }).waitFor();
  await mestre.p.screenshot({ path: "/tmp/camp-1366-online.png" });
  await jogador.click("sair");
  await jogador.click("sim-sair:");
  await jogador.p.waitForSelector(".vazio");
  await mestre.click("atualizar:agentes");
  await mestre.p.getByText("Ana", { exact: true }).waitFor({ state: "detached" });
  assert.deepEqual(erros, []);
  console.log("Mesa online OK");
}
teste()
  .catch((e) => {
    console.log(e.message, erros);
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    await db.close();
  });
