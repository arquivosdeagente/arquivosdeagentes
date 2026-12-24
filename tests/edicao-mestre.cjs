// Permissões com identidades fictícias no banco descartável.
const { db, setup, login, ids, sql } = require("./postgres.cjs");
const assert = require("node:assert/strict");
async function testar() {
  await setup();
  const dados = { title: "Mesa", description: "", agenda: [], archived: false };
  const base = {
    id: "original",
    personagem: "Luna",
    classe: "Combatente",
    attr: { FOR: 1, AGI: 1, VIG: 1, INT: 1, PRE: 1 },
    nex: 5,
    rit: [],
    inv: [],
    hab: [],
    arm: [],
    anot: [],
    notas: "Teste",
  };
  const outra = { ...base, id: "outra", notas: "Privada" };
  const resumo = { ref: base.id, name: "Luna", class: "Combatente", level: "NEX 5%", stats: "PV 1/10" };
  let id, membro;
  async function chamar(func, n, acao, args = {}) {
    await login(n, "aal1");
    return sql("select public." + func + "($1,$2) data", acao, { conta: ids[n], id, membro, ...args });
  }
  const ficha = (...a) => chamar("op_ficha_mesa", ...a);
  const mesa = (...a) => chamar("op_campanhas", ...a);
  const negar = async (p) => assert.rejects(p, { code: "42501" });
  const versao = async () => (await mesa(3, "abrir")).version;
  const vincular = async (agentes) => mesa(3, "agentes", { version: await versao(), agentes });
  const autorizar = async () => ficha(3, "autorizar", { version: await versao(), ref: base.id });
  const salvar = async (v, slots) => {
    await login(3);
    return sql("select public.op_account_save($1,$2) data", v, { activeId: "outra", slots });
  };
  await db.exec("set role anon");
  await negar(ficha(2, "ler"));
  await db.exec("reset role;set role authenticated");
  await salvar(0, [outra, base]);
  id = (await mesa(2, "criar", { dados, apelido: "Mestre" })).id;
  const codigo = (await mesa(2, "convidar", { version: 1 })).invite;
  membro = (await mesa(3, "entrar", { codigo, apelido: "Jogador" })).members.find((m) => m.me).id;
  await mesa(4, "entrar", { codigo, apelido: "Outro" });
  await vincular([resumo]);
  await negar(ficha(2, "ler"));
  await negar(ficha(2, "autorizar", { ref: base.id, version: await versao() }));
  await negar(ficha(2, "autorizar", { conta: ids[3], ref: base.id, version: await versao() }));
  await assert.rejects(ficha(3, "autorizar", { ref: outra.id, version: await versao() }), /sincronizar/);
  await autorizar();
  assert.deepEqual(await ficha(2, "permissoes"), [membro]);
  assert.deepEqual(await ficha(4, "permissoes"), []);
  await negar(ficha(4, "ler"));
  await negar(ficha(4, "ler", { conta: ids[2] }));
  const lida = await ficha(2, "ler");
  assert.deepEqual(lida.ficha, base);
  assert(!JSON.stringify(lida).includes("Privada"));
  const alterada = { ...base, notas: "Investigação", attr: { ...base.attr, FOR: 3 }, inv: [{ n: "Mapa" }] };
  const pedido = { ...lida, ficha: alterada, resumo };
  await negar(ficha(4, "salvar", pedido));
  await assert.rejects(ficha(2, "salvar", { ...pedido, ficha: outra }), /agente/);
  await assert.rejects(ficha(2, "salvar", { ...pedido, ficha: { ...base, attr: {} } }), /agente/);
  await ficha(2, "salvar", pedido);
  await assert.rejects(ficha(2, "salvar", pedido), /conflito/);
  await login(3);
  const { document, version } = await sql("select public.op_account_read() data");
  assert.deepEqual(document, { activeId: "outra", slots: [outra, alterada] });
  assert.equal((await salvar(1, [outra, base])).conflict, true);
  const antiga = await ficha(2, "ler");
  await salvar(version, [outra, base]);
  await assert.rejects(ficha(2, "salvar", { ...antiga, resumo }), /conflito/);
  const vigente = await ficha(2, "ler");
  await ficha(3, "revogar", { version: 1 });
  await negar(ficha(2, "ler"));
  await negar(ficha(2, "salvar", { ...vigente, resumo }));
  await autorizar();
  await negar(ficha(2, "salvar", { ...vigente, resumo }));
  await vincular([]);
  await vincular([resumo]);
  await negar(ficha(2, "ler"));
  await autorizar();
  await mesa(2, "salvar", { version: await versao(), dados: { ...dados, archived: true }, notas: "" });
  await mesa(2, "salvar", { version: await versao(), dados, notas: "" });
  await negar(ficha(2, "ler"));
  await autorizar();
  await salvar(3, [outra]);
  await salvar(4, [outra, base]);
  await negar(ficha(2, "ler"));
  await autorizar();
  await mesa(3, "sair", { version: await versao() });
  await negar(ficha(2, "ler"));
  console.log("Consentimento, revogação, gravação isolada e conflitos OK");
}
testar()
  .catch((e) => {
    console.error(e.message, e.where, e.stack);
    process.exitCode = 1;
  })
  .finally(() => db.close());
