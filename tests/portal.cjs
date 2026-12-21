const assert = require('node:assert/strict');
const { db, login, setup, sql, rpc } = require('./postgres.cjs');
async function run() {
  await setup();
  const status = () => sql('select public.op_account_status() data');
  const save = (rev) =>
    sql('select public.op_home_save($1,$2) data', rev, { still: true, games: [{ title: 'Teste' }] });
  assert.equal(await save(0), 1);
  assert.equal(await save(1), 2);
  await assert.rejects(save(1));
  assert.equal((await status()).home.revision, 2);
  await rpc('publish', { kind: 'update', mode: 'toast', title: 'Teste', body: 'Mensagem' });
  const id = (await status()).notices[0].id;
  const change = (remove) => sql("select public.op_home_news($1,'Revisão','Texto',true,$2) data", id, remove);
  await login(4);
  assert.equal((await status()).home, null);
  await assert.rejects(change(true));
  await login(0, 'aal1');
  await assert.rejects(change(false));
  await login(0);
  await change(false);
  const n = (await status()).notices[0];
  assert(n.global && n.pinned && n.title === 'Revisão');
  await change(true);
  assert.equal((await status()).notices.length, 0);
  console.log('OK: isolamento, versões, MFA e publicações');
}
run().finally(() => db.close());
