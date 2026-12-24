import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {app} from './app.mjs';

const ficha={personagem:'Maria',classe:'Ocultista',nex:5,attr:{FOR:1,INT:1,VIG:1,PRE:1,AGI:1},
  theme:'sangue',layoutMode:'retrato',hab:[],arm:[],rit:[],inv:[{n:'Cicatrizante',usesLeft:2,usesMax:3}],anot:[{n:'Notas',desc:'Ação'}]};
async function start(t,opts) {
  const server=app(opts).listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>{if(server.listening) server.close()});
  const base='http://127.0.0.1:'+server.address().port+'/api/fichas';
  const call=async (method,path='',data,key)=>{
    const headers={'Content-Type':'application/json'};
    if(key)headers['X-Chave-Proprietario']=key;
    const r=await fetch(base+path,{method,headers,body:JSON.stringify(data)});
    return {status:r.status,...await r.json()};
  };
  return {call,server};
}
test('privacidade, colaboração, concorrência e histórico',async t=>{
  const {call}=await start(t);
  const a=await call('POST','',{ficha});
  assert.equal(a.status,201);
  assert.match(a.codigo,/^[0-9A-Z]{10}$/);
  const path='/'+a.codigo,key=a.chaveProprietario;
  const get=(k,url=path)=>call('GET',url,undefined,k);
  assert.equal((await get()).status,404);
  assert.equal((await get(randomBytes(32).toString('base64url'))).status,404);
  assert.equal((await call('PUT',path,{ficha,versaoBase:1})).status,404);
  assert.deepEqual((await get(key)).ficha,ficha);
  assert.equal((await call('PUT',path,{ficha,publica:true,versaoBase:1},key)).versao,2);
  const shared=await get();
  assert.deepEqual(shared.ficha,ficha);
  assert.equal(shared.chaveProprietario,undefined);
  assert.equal((await call('PUT',path,{ficha,publica:false,versaoBase:2})).status,403);
  const results=await Promise.all(['A','B'].map(personagem=>call('PUT',path,{ficha:{...ficha,personagem},versaoBase:2})));
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  assert.equal((await get()).versao,3);
  assert.equal((await get(null,path+'/versoes/1')).status,404);
  assert.deepEqual((await get(key,path+'/versoes/1')).ficha,ficha);
  assert.equal((await get(key,path+'/versoes')).versoes.length,3);
  assert.equal((await call('PUT',path,{ficha,publica:false,versaoBase:3},key)).codigo,a.codigo);
  assert.equal((await get()).status,404);
});
test('colisão, reenvio e dados inválidos',async t=>{
  const ids=['AAAAAAAAAA','AAAAAAAAAA','BBBBBBBBBB'];
  const {call}=await start(t,{generate:()=>ids.shift()});
  const key=randomBytes(32).toString('base64url');
  for(let i=0;i<2;i++)assert.equal((await call('POST','',{ficha},key)).codigo,'AAAAAAAAAA');
  assert.equal((await call('POST','',{ficha})).codigo,'BBBBBBBBBB');
  for(const wrong of [null,{}, {...ficha,inv:[null]}, {...ficha,attr:{AGI:2}}, {...ficha,bgImg:'invalid'}])
    assert.equal((await call('POST','',{ficha:wrong})).status,422);
});
test('falha no histórico desfaz a gravação e a ficha sobrevive ao reinício',async t=>{
  const dir=mkdtempSync(tmpdir()+'/op-'),file=dir+'/test.sqlite';
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const {call,server}=await start(t,{file});
  const a=await call('POST','',{ficha,publica:true});
  const db=new DatabaseSync(file);
  db.exec("CREATE TRIGGER falha BEFORE INSERT ON historico BEGIN SELECT RAISE(ABORT,'teste'); END");
  const r=await call('PUT','/'+a.codigo,{ficha:{...ficha,personagem:'Alterado'},versaoBase:1});
  assert.equal(r.status,500);
  db.close();
  await new Promise(resolve=>server.close(resolve));
  const after=await start(t,{file});
  const row=await after.call('GET','/'+a.codigo);
  assert.equal(row.versao,1);assert.deepEqual(row.ficha,ficha);
});
test('Pages autorizado, origens externas bloqueadas e banco fora dos arquivos públicos',async t=>{
  const origin='https://arquivosdeagente.github.io';
  const {server}=await start(t,{origins:[origin]});
  const base='http://127.0.0.1:'+server.address().port;
  const req=site=>fetch(base+'/api/fichas',{method:'OPTIONS',headers:{Origin:site}});
  const ok=await req(origin);
  assert.equal(ok.status,204);
  assert.equal(ok.headers.get('access-control-allow-origin'),origin);
  assert.equal((await req('https://example.com')).status,403);
  for(const asset of ['sheet/storage.js','portal/library.js','assets/bg-floresta-wide.webp','styles/base.css','dev.html','dev/main.js','dev/central.css','dev/ordem.png','accounts.js','recuperar.html']) {
    const response=await fetch(base+'/'+asset);
    assert.equal(response.status,200);
    assert.ok(response.headers.get('content-security-policy').includes('connect-src'));
    const tag=response.headers.get('etag');
    assert.ok(tag);
    const cached=await fetch(base+'/'+asset,{headers:{'If-None-Match':tag}});
    assert.equal(cached.status,304);
  }
  assert.equal((await fetch(base+'/tests/postgres.cjs')).status,404);
  assert.equal((await fetch(base+'/data/fichas.sqlite')).status,404);
  assert.equal((await fetch(base+'/api/fichas',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'})).status,400);
});
test('somente leitura permite cópias e preserva o original', async t => {
  const {call}=await start(t);
  const a=await call('POST','',{ficha});
  const url='/'+a.codigo;
  const ler=await call('PUT',url,{ficha,versaoBase:1,acesso:'leitura'},a.chaveProprietario);
  assert.equal(ler.somenteLeitura,true);
  assert.deepEqual((await call('GET',url)).ficha,ficha);
  assert.equal((await call('PUT',url,{ficha,versaoBase:2})).status,403);
  assert.equal((await call('PUT',url,{ficha,versaoBase:2,acesso:'colaborar'})).status,403);
  const editar=await call('PUT',url,{ficha,versaoBase:2,acesso:'colaborar'},a.chaveProprietario);
  assert.equal(editar.somenteLeitura,false);
  assert.equal((await call('PUT',url,{ficha,versaoBase:3})).status,200);
});
