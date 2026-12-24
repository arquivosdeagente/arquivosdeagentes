const { db, setup, login, sql, ids } = require("./postgres.cjs");
const assert = require("node:assert/strict");
async function testar() {
  await setup();
  const dados = {
    title: "Operação Véu",
    description: "Ordem",
    agenda: [{ title: "Porto", when: "2027-04-10T12:30:00.000Z", done: false, log: "pista" }],
    archived: false,
  };
  let conta = 2;
  const rpc = (acao, p = {}) =>
    sql("select public.op_campanhas($1,$2) data", acao, { conta: ids[conta], regra: "mestre-v1", ...p });
  const usar = async (n) => {
    conta = n;
    await login(n, "aal1");
  };
  await db.exec("set role anon");
  await assert.rejects(rpc("listar"), { code: "42501" });
  await db.exec("reset role;set role authenticated");
  await usar(2);
  await assert.rejects(sql("select notas as data from agentes_mesas.campanhas"), { code: "42501" });
  await assert.rejects(rpc("criar", { conta: ids[4], dados, apelido: "Inválido" }), { code: "42501" });
  let c = await rpc("criar", { dados, notas: "Segredo", apelido: "Mestre" });
  const id = c.id;
  assert.equal(c.members[0].owner, true);
  c = await rpc("convidar", { id, version: 1 });
  const codigo = c.invite;
  assert.equal(codigo.length, 32);
  await usar(3);
  assert.deepEqual(await rpc("listar"), []);
  await assert.rejects(rpc("abrir", { id }), { code: "42501" });
  await assert.rejects(rpc("entrar", { codigo, apelido: "Alfa", regra: null }), /atualizar/);
  let j = await rpc("entrar", { codigo, apelido: "Alfa", owner: true, mestre: ids[3] });
  assert.equal(j.owner, false);
  assert.equal(j.members.filter((m) => m.owner).length, 1);
  assert.equal(j.members.find((m) => m.me).owner, false);
  assert.equal(j.members.length, 2);
  assert(!("notes" in j || "invite" in j));
  for (const acao of ["salvar", "convidar", "revogar", "remover", "excluir"]) {
    await assert.rejects(rpc(acao, { id, version: j.version, dados }), { code: "42501" });
  }
  const agente = { ref: "local", name: "Maria", class: "Especialista", level: "5%", stats: "PV 10/12" };
  await assert.rejects(rpc("agentes", { id, version: j.version, agentes: [{ ...agente, notas: "não" }] }));
  await sql("select public.op_account_save(0,$1) data", {
    activeId: "local",
    slots: [{ id: "local", personagem: "Maria" }],
  });
  j = await rpc("agentes", { id, version: j.version, agentes: [agente] });
  await usar(2);
  await assert.rejects(rpc("salvar", { id, version: c.version, dados }), /conflito/);
  c = await rpc("abrir", { id });
  assert.equal(c.notes, "Segredo");
  assert(!("ref" in c.members[1].agents[0]));
  assert.equal(c.members[1].agents[0].name, "Maria");
  assert.equal((await rpc("listar"))[0].count, 2);
  c = await rpc("remover", { id, version: c.version, membro: c.members[1].id });
  assert.equal(c.invite, null);
  await usar(3);
  await assert.rejects(rpc("entrar", { codigo, apelido: "Alfa" }), /convite/);
  await assert.rejects(rpc("abrir", { id }), { code: "42501" });
  await usar(2);
  c = await rpc("convidar", { id, version: c.version });
  await usar(4);
  await rpc("entrar", { codigo: c.invite, apelido: "Beta" });
  await rpc("sair", { id, version: c.version });
  await usar(2);
  c = await rpc("salvar", { id, version: c.version, dados: { ...dados, archived: true } });
  assert.equal(c.invite, null);
  await rpc("excluir", { id, version: c.version });
  assert.deepEqual(await rpc("listar"), []);
  console.log("Permissões, convites, agentes, conflito, arquivamento e saída OK");
}
testar()
  .catch((e) => {
    console.error(e.message, e.where);
    process.exitCode = 1;
  })
  .finally(() => db.close());
