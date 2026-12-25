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
    return sql("select public." + func + "($1,$2) data", acao, {
      conta: ids[n],
      id,
      membro,
      regra: "mestre-v1",
      ...args,
    });
  }
  const ficha = (...a) => chamar("op_ficha_mesa", ...a);
  const mesa = (...a) => chamar("op_campanhas", ...a);
  const negar = async (p) => assert.rejects(p, { code: "42501" });
  const versao = async () => (await mesa(3, "abrir")).version;
  const vincular = async (agentes) => mesa(3, "agentes", { version: await versao(), agentes });

  const salvar = async (v, slots) => {
    await login(3);
    return sql("select public.op_account_save($1,$2) data", v, { activeId: "outra", slots });
  };
  const avisos = async (n = 3, ref = base.id, apos = null, dono = ids[n]) => {
    await login(n, "aal1");
    return sql("select public.op_recados_ficha($1,$2,$3) data", dono, ref, apos);
  };
  const vazio = {vinculada:false, mensagens:[]};
  await db.exec("set role anon");
  await negar(avisos());
  await negar(ficha(2, "ler"));
  await db.exec("reset role;set role authenticated");
  await salvar(0, [outra, base]);
  id = (await mesa(2, "criar", { dados, apelido: "Mestre" })).id;
  const codigo = (await mesa(2, "convidar", { version: 1 })).invite;
  membro = (await mesa(3, "entrar", { codigo, apelido: "Jogador" })).members.find((m) => m.me).id;
  await mesa(4, "entrar", { codigo, apelido: "Outro" });
  await negar(ficha(2, "ler"));
  await negar(ficha(3, "autorizar", { ref: base.id, version: await versao() }));
  await negar(ficha(3, "revogar"));
  await negar(sql("select agentes_mesas.operar('listar',$1) data", { conta: ids[3] }));
  await negar(sql("select agentes_mesas.ficha('autorizar',$1) data", { conta: ids[3] }));
  await assert.rejects(vincular([{ ...resumo, ref: "inexistente" }]), /sincronizar/);
  await assert.rejects(
    mesa(4, "agentes", { version: await versao(), agentes: [resumo], membro }),
    /sincronizar/,
  );
  const evento = () => sql("select revisao as data from public.op_mesa_eventos where campanha=$1", id);
  await login(5);
  assert.equal(await evento(), undefined);
  await login(3);
  const revisao = await evento();
  assert(revisao);
  await negar(sql("update public.op_mesa_eventos set revisao=gen_random_uuid()"));
  await vincular([resumo]);
  assert.notEqual(await evento(), revisao);
  const agenteDe = async n => (await mesa(n, "abrir")).members.find(m => m.id === membro).agents[0];
  assert.deepEqual(await agenteDe(4), {name:"Luna"});
  assert.deepEqual(await agenteDe(3), resumo);
  assert.equal((await agenteDe(2)).stats, resumo.stats);
  assert.equal((await agenteDe(2)).level, resumo.level);
  assert.deepEqual(await avisos(), {vinculada:true, mensagens:[]});
  const enviar = async (texto, todos = false) => mesa(2, "mensagem", {
    version:await versao(), texto, todos, destinos:[membro],
  });
  await enviar("Somente Luna");
  const [privada] = (await avisos()).mensagens;
  assert.equal(privada.texto, "Somente Luna");
  assert.equal(privada.titulo, "Mesa");
  assert.deepEqual(Object.keys(privada).sort(), ["numero","quando","texto","titulo","todos"]);
  assert.deepEqual(await avisos(3, outra.id), vazio);
  assert.deepEqual(await avisos(2), vazio);
  assert.deepEqual(await avisos(4), vazio);
  await negar(avisos(4, base.id, null, ids[3]));
  await enviar("Segundo");
  await enviar("Equipe", true);
  assert.deepEqual((await avisos()).mensagens.map(m=>m.texto), ["Equipe"]);
  const novos = (await avisos(3, base.id, privada.numero)).mensagens;
  assert.deepEqual(novos.map(m=>m.texto), ["Segundo", "Equipe"]);
  assert.deepEqual((await avisos(3, base.id, novos[1].numero)).mensagens, []);
  await negar(ficha(2, "autorizar", { conta: ids[3], ref: base.id, version: await versao() }));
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
  assert.deepEqual(await agenteDe(4), {name:"Luna"});
  await assert.rejects(ficha(2, "salvar", pedido), /conflito/);
  await login(3);
  const { document, version } = await sql("select public.op_account_read() data");
  assert.deepEqual(document, { activeId: "outra", slots: [outra, alterada] });
  assert.equal((await salvar(1, [outra, base])).conflict, true);
  const antiga = await ficha(2, "ler");
  await salvar(version, [outra, base]);
  await assert.rejects(ficha(2, "salvar", { ...antiga, resumo }), /conflito/);
  const vigente = await ficha(2, "ler");
  await vincular([]);
  assert.deepEqual(await avisos(), vazio);
  await negar(ficha(2, "ler"));
  await negar(ficha(2, "salvar", { ...vigente, resumo }));
  await vincular([resumo]);
  await negar(ficha(2, "salvar", { ...vigente, resumo }));
  await vincular([{ ...resumo, ref: outra.id }]);
  assert.deepEqual(await avisos(), vazio);
  assert.deepEqual((await ficha(2, "ler")).ficha, outra);
  await vincular([resumo]);
  await mesa(2, "salvar", { version: await versao(), dados: { ...dados, archived: true }, notas: "" });
  await negar(ficha(2, "ler"));
  assert.deepEqual(await avisos(), vazio);
  await mesa(2, "salvar", { version: await versao(), dados, notas: "" });
  // Como numa participação anterior à migração, o vínculo já existe sem a nova entrada.
  const anterior = await mesa(3, "abrir");
  assert.equal(anterior.retomar, true);
  await negar(ficha(2, "ler"));
  await mesa(2, "retomar", { membro, version: anterior.version });
  await negar(ficha(2, "ler"));
  await assert.rejects(mesa(3, "retomar", { version: anterior.version, regra: null }), /atualizar/);
  await assert.rejects(mesa(3, "retomar", { version: anterior.version - 1 }), /conflito/);
  await assert.rejects(vincular([resumo]), /atualizar/);
  assert.equal((await mesa(3, "retomar", { version: anterior.version })).retomar, false);
  assert.deepEqual((await ficha(2, "ler")).ficha, base);
  await salvar(3, [outra]);
  await salvar(4, [outra, base]);
  assert.deepEqual(await avisos(), vazio);
  await negar(ficha(2, "ler"));
  await vincular([resumo]);
  await mesa(3, "sair", { version: await versao() });
  assert.deepEqual(await avisos(), vazio);
  await negar(ficha(2, "ler"));
  console.log("Entrada, troca de ficha, mestre único, desvinculação e conflitos OK");
}
testar()
  .catch((e) => {
    console.error(e.message, e.where, e.stack);
    process.exitCode = 1;
  })
  .finally(() => db.close());
