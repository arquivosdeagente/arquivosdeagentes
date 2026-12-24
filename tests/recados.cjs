const {db, ids, setup, sql, login} = require("./postgres.cjs");
const assert = require("node:assert/strict");

async function testar() {
  await setup();
  await db.exec("set role authenticated");
  let id, version, codigo;
  async function rpc(n, acao, dados = {}) {
    await login(n, "aal1");
    return sql("select public.op_campanhas($1,$2) data", acao,
      {conta:ids[n],id,version,codigo,regra:"mestre-v1",apelido:"Agente "+n,...dados});
  }
  const dados = {title:"Teste",archived:false,agenda:[]};
  const fundo = "data:image/webp;base64,UklGRg==";
  const c = await rpc(2,"criar",{dados,fundo});
  ({id,version}=c);
  assert.equal((await rpc(2,"listar"))[0].fundo,fundo);
  await assert.rejects(rpc(2,"salvar",{dados,fundo:"https://example.org"}), /fundo/);
  codigo=(await rpc(2,"convidar")).invite;
  const a=(await rpc(3,"entrar")).members.find(m=>m.me).id;
  const b=(await rpc(4,"entrar")).members.find(m=>m.me).id;
  const outro=await rpc(5,"entrar");
  version=outro.version;
  await assert.rejects(db.query("select * from agentes_mesas.recados"),{code:"42501"});
  await assert.rejects(rpc(3,"mensagem",{todos:true,texto:"x"}),{code:"42501"});
  await assert.rejects(rpc(2,"mensagem",{destinos:[ids[1]],texto:"x"}),/destinos/);
  await assert.rejects(rpc(3,"iniciativa",{iniciativa:[]}),{code:"42501"});
  await assert.rejects(rpc(2,"iniciativa",{iniciativa:[{id:outro.members[0].id,nome:"Mestre",valor:4}]}),/iniciativa/);
  await rpc(2,"mensagem",{texto:"só A",destinos:[a]});
  await rpc(2,"mensagem",{texto:"dupla",destinos:[a,b]});
  await rpc(2,"mensagem",{texto:"geral",todos:true});
  const partida=await rpc(2,"iniciativa",{iniciativa:[{id:a,nome:"Alfa",valor:15}],turno:a});
  version=partida.version;
  assert.equal(partida.mensagens.length,3);
  const jogador=await rpc(3,"abrir");
  assert.equal(jogador.turno,a);
  assert.equal(jogador.fundo,fundo);
  assert(!("fundo" in await rpc(3,"abrir",{fundoRev:jogador.fundoRev})));
  assert.equal(jogador.mensagens.length,3);
  assert(!("nomes" in jogador.mensagens[1]));
  assert.deepEqual((await rpc(4,"abrir")).mensagens.map(m=>m.texto),["geral","dupla"]);
  assert.deepEqual((await rpc(5,"abrir")).mensagens.map(m=>m.texto),["geral"]);
  await rpc(3,"sair");
  assert.equal((await rpc(3,"entrar")).mensagens.length,0);
  const ativa=await rpc(2,"abrir");
  assert.deepEqual(ativa.iniciativa,[]);
  assert.equal(ativa.turno,null);
  const fim=await rpc(2,"salvar",{dados:{...dados,archived:true},version:ativa.version,fundo:null});
  assert.equal(fim.fundo,null);
  await assert.rejects(rpc(2,"mensagem",{todos:true,texto:"x",version:fim.version}),{code:"42501"});
  console.log("Fundo, iniciativa, envio individual, grupo, todos e reentrada OK");
}
testar().catch(e=>{ console.error(e.message,e.where);process.exitCode=1; }).finally(()=>db.close());
