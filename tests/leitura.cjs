const assert = require("node:assert/strict");
const { db, setup, sql } = require("./postgres.cjs");

async function testar() {
  await setup();
  await db.exec("set role service_role");
  const chave = "b".repeat(64);
  const original = { personagem: "Exemplo" };
  async function pedir(acao, dono, versao, ficha = original, publica = null) {
    return sql("select public.agentes_backup_v1($1,$2,$3,$4,$5,$6,null,array['TESTE12345']) data",
      acao, "TESTE12345", dono, ficha, publica, versao);
  }
  assert.equal((await pedir("criar", chave, null)).body.publica, false);
  assert.equal((await pedir("ler", null, null)).status, 404);
  const publicado = await pedir("leitura", chave, 1);
  assert.equal(publicado.body.somenteLeitura, true);
  assert.equal(publicado.body.versao, 2);
  assert.deepEqual((await pedir("ler", null, null)).body.ficha, original);
  assert.equal((await pedir("listar", null, null)).status, 404);
  assert.equal((await pedir("editar", null, 2, { personagem: "Outro", somenteLeitura: false })).status, 403);
  assert.equal((await pedir("colaborar", null, 2)).status, 403);
  assert.equal((await pedir("colaborar", "c".repeat(64), 2)).status, 404);
  assert.equal((await pedir("colaborar", chave, 1)).status, 409);
  const mudou = { personagem: "Autor" };
  assert.equal((await pedir("editar", chave, 2, mudou)).body.somenteLeitura, true);
  assert.equal((await pedir("editar", chave, 3, mudou, true)).body.somenteLeitura, true);
  assert.equal((await pedir("colaborar", chave, 3, mudou)).body.somenteLeitura, false);
  assert.equal((await pedir("editar", null, 4)).body.versao, 5);
  assert.equal((await pedir("leitura", chave, 5)).body.versao, 6);
  assert.equal((await pedir("editar", null, 5)).status, 403);
  assert.equal((await pedir("editar", chave, 6, original, false)).body.publica, false);
  assert.equal((await pedir("ler", null, null)).status, 404);
  assert.equal((await pedir("listar", chave, null)).body.versoes.length, 7);
  console.log("Modos de acesso, histórico e conflitos verificados.");
}
testar().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => db.close());
