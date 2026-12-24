import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomInt, randomUUID, randomBytes, createHash, timingSafeEqual} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {readFileSync, readdirSync, mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import valid from '../backup-schema.js';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function code() {
  return Array.from({length:10},()=>alphabet[randomInt(36)]).join('');
}
const hash = key => createHash('sha256').update(key).digest();
function fail(status,erro,extra={}) { throw Object.assign(new Error(erro),{status,extra}); }
const missing = () => fail(404,'Ficha não encontrada ou acesso privado.');
const limit = 16 * 1024 * 1024;
async function body(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) fail(415,'Envie JSON.');
  const parts=[];
  let size=0;
  for await (const buf of req) {
    size+=buf.length;
    if(size>limit) fail(413,'A ficha excede 16 MiB.');
    parts.push(buf);
  }
  let data;
  try {data=JSON.parse(Buffer.concat(parts).toString());}
  catch {fail(400,'JSON inválido.');}
  if(!data || !valid(data.ficha) || (data.publica!==undefined && typeof data.publica!=='boolean'))
    fail(422,'Dados da ficha inválidos. Confira atributos, imagens e itens.');
  return data;
}
export function app({file=':memory:',origins=[],generate=code,rate=120}={}) {
  if(file!==':memory:') mkdirSync(dirname(file),{recursive:true});
  const db=new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;
    PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS fichas (
      id TEXT PRIMARY KEY, codigo TEXT UNIQUE NOT NULL CHECK(length(codigo)=10 AND codigo NOT GLOB '*[^A-Z0-9]*'),
      dono TEXT NOT NULL UNIQUE, chave_hash BLOB UNIQUE NOT NULL,
      publica INTEGER NOT NULL CHECK(publica IN (0,1)), versao INTEGER NOT NULL,
      criada TEXT NOT NULL, atualizada TEXT NOT NULL, ficha TEXT NOT NULL CHECK(json_valid(ficha))
    );
    CREATE TABLE IF NOT EXISTS historico (
      id TEXT NOT NULL REFERENCES fichas(id), versao INTEGER NOT NULL,
      data TEXT NOT NULL, publica INTEGER NOT NULL, json_gzip BLOB NOT NULL,
      PRIMARY KEY(id,versao)
    );`);
  if (!db.prepare('PRAGMA table_info(fichas)').all().some(c => c.name === 'somente_leitura'))
    db.exec('ALTER TABLE fichas ADD COLUMN somente_leitura INTEGER NOT NULL DEFAULT 0 CHECK(somente_leitura IN (0,1))');
  const byCode=db.prepare('SELECT * FROM fichas WHERE codigo=?');
  const resources = new Map([
    ...['assets','sheet','portal','styles','nex/js','nex/css','nex/fontes','nex/imagens'].flatMap(dir =>
      readdirSync(new URL('../'+dir+'/',import.meta.url),{withFileTypes:true})
        .filter(f => f.isFile() && /^[a-z0-9_-]+\.(png|webp|css|js|woff2)$/.test(f.name))
        .map(f => dir+'/'+f.name)),
    'home.js','home.css','index.html','backup-schema.js','backup-config.js','accounts.js','account-config.js','accounts.css',
    'vendor/supabase.min.js','public-state.js','public-state.css','dev.html','recuperar.html',
    'dev/central.css','dev/main.js','dev/transition.js','dev/ui.js','dev/lists.js','dev/controls.js','dev/overview.js',
    'dev/recovery.js','dev/font0.woff2','dev/font1.woff2','dev/font2.woff2','dev/ordem.png',
  ].map(f=>
    ['/'+f,readFileSync(new URL('../'+f,import.meta.url))]));
  const etags = new Map(Array.from(resources, ([file,data])=>[file,'"'+createHash('sha256').update(data).digest('hex')+'"']));
  const policy="default-src 'self'; script-src 'self'; connect-src 'self' https://odwnsrppcdyedcbivdcy.supabase.co; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'";
  function transaction(fn) {
    db.exec('BEGIN IMMEDIATE');
    try {const result=fn();db.exec('COMMIT');return result;}
    catch(err){db.exec('ROLLBACK');throw err;}
  }
  function authorize(id,key) {
    const row=byCode.get(id);
    if(!row) missing();
    const owner=!!key && timingSafeEqual(hash(key),row.chave_hash);
    if(!owner && (!row.publica || key)) missing();
    return {row,owner};
  }
  const meta=(r,owner)=>({codigo:r.codigo,versao:r.versao,publica:!!r.publica,
    somenteLeitura:!!r.somente_leitura,proprietario:owner,criada:r.criada,atualizada:r.atualizada});
  function write(id,key,data) {
    if (data.acesso!==undefined && (!id || data.publica!==undefined || !['leitura','colaborar'].includes(data.acesso)))
      fail(422,'Modo de acesso inválido.');
    const json=JSON.stringify(data.ficha);
    const compressed=gzipSync(json,{level:3});
    return transaction(()=>{
      const now=new Date().toISOString();
      let owner=true,secret;
      if(!id) {
        secret=key || randomBytes(32).toString('base64url');
        const digest=hash(secret);
        const existing=db.prepare('SELECT * FROM fichas WHERE chave_hash=?').get(digest);
        if(existing) {
          if(existing.ficha!==json) fail(409,'O primeiro envio foi salvo. Recupere a versão antes de atualizar.',meta(existing,true));
          return {...meta(existing,true),chaveProprietario:secret};
        }
        const insert=db.prepare('INSERT INTO fichas (id,codigo,dono,chave_hash,publica,versao,criada,atualizada,ficha) VALUES (?,?,?,?,?,1,?,?,?) ON CONFLICT(codigo) DO NOTHING');
        for(let i=0;i<12;i++){
          const candidate=generate();
          if(insert.run(randomUUID(),candidate,randomUUID(),digest,+!!data.publica,now,now,json).changes){id=candidate;break;}
        }
        if(!id) fail(503,'Tente gerar o código novamente.');
      } else {
        const access=authorize(id,key),r=access.row;
        owner=access.owner;
        if(!owner && (data.publica!==undefined || data.acesso!==undefined)) fail(403,'Somente o proprietário pode alterar a privacidade.');
        if(!owner && r.somente_leitura) fail(403,'Somente leitura. Suas alterações ficam na cópia local.',{somenteLeitura:true});
        if(data.versaoBase!==r.versao) fail(409,'Há uma versão mais recente.',{versaoAtual:r.versao});
        const pub=data.acesso ? 1 : +(data.publica ?? r.publica);
        const leitura=data.acesso ? +(data.acesso==='leitura') : pub && r.somente_leitura;
        if(r.ficha===json && r.publica===pub && r.somente_leitura===leitura) return meta(r,owner);
        db.prepare('UPDATE fichas SET ficha=?, publica=?, somente_leitura=?, atualizada=?, versao=versao+1 WHERE id=? AND versao=?')
          .run(json,pub,leitura,now,r.id,r.versao);
      }
      const row=byCode.get(id);
      db.prepare('INSERT INTO historico VALUES (?,?,?,?,?)').run(row.id,row.versao,now,row.publica,compressed);
      return {...meta(row,owner),chaveProprietario:secret};
    });
  }
  const counts=new Map();
  let reset=Date.now()+60000;
  const server=createServer(async(req,res)=>{
    const send=(status,value)=>{
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(value));
    };
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Frame-Options','DENY');
    try {
      const path=req.url.split('?')[0], method=req.method;
      if(method==='GET' && path==='/healthz') return send(200,{ok:true});
      const resource=path==='/'?'/index.html':path;
      const asset=resources.get(resource);
      if(method==='GET' && asset){
        res.setHeader('Content-Security-Policy',policy);
        const tag=etags.get(resource);
        res.setHeader('ETag',tag);
        res.setHeader('Cache-Control','public, max-age=0, must-revalidate');
        if(req.headers['if-none-match']===tag){
          res.writeHead(304);
          return res.end();
        }
        const types={webp:'image/webp',js:'text/javascript',css:'text/css',png:'image/png',woff2:'font/woff2'};
        res.setHeader('Content-Type',types[path.split('.').pop()]||'text/html; charset=utf-8');
        return res.end(asset);
      }
      const match=/^\/api\/fichas(?:\/([A-Z0-9]{10})(?:\/(versoes)(?:\/([1-9]\d{0,8}))?)?)?$/.exec(path);
      if(!match) missing();
      const origin=req.headers.origin;
      if(origin){
        if(!origins.includes(origin) && origin!=='https://'+req.headers.host &&
           !(origin==='http://'+req.headers.host && /^localhost(:|$)|^127\.0\.0\.1(:|$)/.test(req.headers.host))) fail(403,'Origem não permitida.');
        res.setHeader('Access-Control-Allow-Origin',origin);
        res.setHeader('Vary','Origin');
      }
      if(method==='OPTIONS'){
        res.setHeader('Access-Control-Allow-Methods','GET, POST, PUT, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers','Content-Type, X-Chave-Proprietario');
        res.writeHead(204);return res.end();
      }
      if(Date.now()>=reset){counts.clear();reset=Date.now()+60000;}
      const ip=(process.env.RENDER && req.headers['x-forwarded-for']?.split(',').at(-1).trim()) || req.socket.remoteAddress;
      const cost=(counts.get(ip)||0)+(method==='POST'?6:1);
      counts.set(ip,cost);
      if(cost>rate) fail(429,'Aguarde um minuto antes de tentar novamente.');
      const [,id,history,version]=match;
      const key=req.headers['x-chave-proprietario']||'';
      if(key && !/^[a-zA-Z0-9_-]{43}$/.test(key)) fail(400,'Chave inválida.');
      if(method==='GET' && id){
        const {row,owner}=authorize(id,key);
        if(!history)return send(200,{...meta(row,owner),ficha:JSON.parse(row.ficha)});
        if(!owner) missing();
        if(!version)return send(200,{versoes:db.prepare('SELECT versao,data FROM historico WHERE id=? ORDER BY versao DESC LIMIT 50').all(row.id)});
        const old=db.prepare('SELECT json_gzip FROM historico WHERE id=? AND versao=?').get(row.id,+version);
        if(!old) missing();
        return send(200,{versao:+version,ficha:JSON.parse(gunzipSync(old.json_gzip).toString())});
      }
      if(!history && ((!id && method==='POST') || (id && method==='PUT'))){
        if(id)authorize(id,key);
        const data=await body(req);
        return send(id?200:201,write(id,key,data));
      }
      fail(405,'Método não permitido.');
    } catch(err){
      if(!err.status) console.error('Falha interna',err.code || err.name);
      send(err.status||500,{erro:err.status?err.message:'Não foi possível salvar ou recuperar a ficha.',...err.extra});
    }
  });
  server.on('close',()=>db.close());
  return server;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const file=process.env.DB_FILE || './data/fichas.sqlite';
  const origins=(process.env.ALLOWED_ORIGINS||'https://arquivosdeagente.github.io').split(',').map(x=>x.trim());
  app({file,origins}).listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1');
}
