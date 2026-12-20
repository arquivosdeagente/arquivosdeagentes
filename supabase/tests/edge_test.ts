Deno.env.set("SUPABASE_URL", "https://example.invalid");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "test-only");
const { handler } = await import("../functions/fichas/index.ts");

const ensure = (v: unknown) => { if (!v) throw new Error("asserção falsa"); };
const site = "https://arquivosdeagente.github.io";
const base = "https://example.invalid/functions/v1/fichas";
Deno.test("CORS, ficha válida, criação privada e chave só volta ao dono", async () => {
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async (target, request) => {
    calls++;
    ensure(new URL(String(target)).pathname === "/rest/v1/rpc/agentes_backup_v1");
    const sent = JSON.parse(String(request?.body));
    ensure(sent.acao === "criar" && sent.privacidade === null);
    ensure(/^[a-f0-9]{64}$/.test(sent.hash_dono));
    ensure(sent.candidatos.length === 12 && sent.candidatos.every((code: string) => /^[A-Z0-9]{10}$/.test(code)));
    return Response.json({status:201,body:{codigo:"FICTICIO01",publica:false}});
  };
  try {
    const options = await handler(new Request(base + "/api/fichas", {method:"OPTIONS",headers:{origin:site}}));
    ensure(options.status === 204 && options.headers.get("Access-Control-Allow-Origin") === site);
    const blocked = await handler(new Request(base + "/api/fichas", {headers:{origin:"https://outro.invalid"}}));
    ensure(blocked.status === 403);
    const bad = await handler(new Request(base + "/api/fichas", {method:"POST",body:"{}",headers:{"content-type":"application/json"}}));
    ensure(bad.status === 422 && calls === 0);
    const teste = {classe:"Ocultista", nex:5, attr:{FOR:1,INT:1,VIG:1,PRE:1,AGI:1},rit:[],arm:[],hab:[],inv:[],anot:[]};
    const ok = await handler(new Request(base + "/api/fichas", {
      method:"POST",headers:{"content-type":"application/json",origin:site},body:JSON.stringify({ficha:teste})
    }));
    ensure(ok.status === 201 && calls === 1);
    const body = await ok.json();
    ensure(body.publica === false && /^[a-zA-Z0-9_-]{43}$/.test(body.chaveProprietario));
  } finally {
    globalThis.fetch = original;
  }
});
