// Testa o código da função Edge contra a mesma base descartável usada nos testes de permissões.
const { readFileSync } = require('node:fs');
const { stripTypeScriptTypes } = require('node:module');
const { db, setup, sql } = require('./postgres.cjs');
const assert = require('node:assert/strict');
async function teste() {
  await setup();
  await db.exec('set role service_role');
  globalThis.Deno = { env: { get: key => ({ SUPABASE_URL: 'https://teste.invalid', SUPABASE_SERVICE_ROLE_KEY: 'teste' })[key] } };
  globalThis.validarFicha = require('../supabase/functions/fichas/backup-schema.js');
  const source = readFileSync('supabase/functions/fichas/index.ts','utf8').replace('import "./backup-schema.js";','');
  const { handler } = await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source,{mode:"transform"})).toString('base64'));
  globalThis.fetch = async (url, req) => {
    assert.equal(url.href, 'https://teste.invalid/rest/v1/rpc/agentes_backup_v1');
    const p = JSON.parse(req.body);
    const result = await sql('select public.agentes_backup_v1($1,$2,$3,$4,$5,$6,$7,$8) data',
      p.acao,p.codigo_busca,p.hash_dono,p.dados,p.privacidade,p.base_versao,p.revisao,p.candidatos);
    return Response.json(result);
  };
  const ficha = { personagem: 'Alfa',classe: 'Ocultista',nex: 5,attr:{FOR:1,INT:1,VIG:1,PRE:1,AGI:1},hab:[],arm:[],rit:[],inv:[],anot:[] };
  let rota = 'https://teste.invalid/fichas/api/fichas';
  async function call(method, status, data, key) {
    const headers = { 'Content-Type':'application/json' };
    if(key) headers['X-Chave-Proprietario'] = key;
    const res = await handler(new Request(rota,{method,headers,body:JSON.stringify(data)}));
    assert.equal(res.status, status);
    return res.json();
  }
  const owner = await call('POST',201,{ficha});
  rota += '/'+owner.codigo;
  const put = (versaoBase, acesso, status, key) => call('PUT',status,{ficha,versaoBase,acesso},key);
  await call('GET',404);
  await put(1,'invalido',422,owner.chaveProprietario);
  await put(1,'leitura',200,owner.chaveProprietario);
  const copy = await call('GET',200);
  assert.equal(copy.somenteLeitura,true);
  assert.equal(copy.chaveProprietario,undefined);
  assert.deepEqual(copy.ficha,ficha);
  await put(2,undefined,403);
  await put(2,'colaborar',422);
  await put(2,'colaborar',200,owner.chaveProprietario);
  await call('PUT',200,{ficha:{...ficha, personagem:'Beta'},versaoBase:3});
  await call('PUT',200,{ficha,versaoBase:4,publica:false},owner.chaveProprietario);
  await call('GET',404);
  console.log("API e banco descartável OK");
}
teste().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.close());
