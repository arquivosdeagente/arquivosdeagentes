const assert = require('node:assert/strict');
const { db, sql, login, setup, rpc, ids } = require('./postgres.cjs');
const status = () => sql('select public.op_account_status() data');
const session = (i) => db.query('insert into auth.sessions values($1,$1) on conflict do nothing', [ids[i]]);
const save = (version, ...slots) =>
  sql('select public.op_account_save($1,$2) data', version, { activeId: slots[0].id, slots });
const mutate = async (op, p) => {
  const x = await rpc(op, p);
  assert.ok(!x.error, op + ' ' + JSON.stringify(x));
  return x;
};
const when = (min) => new Date(Date.now() + min * 60000).toISOString();
async function suite() {
  await setup();
  // O PGlite não carrega a extensão safeupdate do PostgREST hospedado.
  const writes = await sql(`select array_agg(m[1]) data from pg_proc
    cross join lateral regexp_matches(prosrc, '(update site set [^;]+);', 'gi') m
    where oid in ('agentes_contas_private.publish(text,jsonb)'::regprocedure,
      'public.op_dev(text,jsonb)'::regprocedure)`);
  assert.equal(writes.length, 3);
  for (const statement of writes) assert.match(statement, /where singleton$/i);
  await login(7);
  const legacy = await sql('select public.op_account_read() data');
  assert.equal(legacy.version, 7);
  assert.equal(legacy.document.slots[0].notas, 'Preservar');
  await login(0);
  assert.equal((await rpc('sheets', { q: 'Arquivo anterior' })).rows[0].created, null);
  await login(null);
  await db.exec('set role anon');
  assert.equal((await status()).admin, false);
  await assert.rejects(rpc('open'));
  await assert.rejects(db.exec('select * from agentes_contas_private.roles'));
  await db.exec('set role authenticated');
  await assert.rejects(db.exec('select * from agentes_contas_private.archives'));
  await login(0, 'aal1');
  await assert.rejects(rpc('stats'));
  await login(0);
  assert.equal((await rpc('open')).tier, 'dev');
  await db.exec('reset role');
  for (const [days, count] of [
    [1, 24],
    [7, 7],
    [30, 30],
  ])
    assert.equal((await rpc('stats', { days })).chart.length, count);
  assert.equal(
    (await rpc('stats', { since: '2026-10-01T00:00Z', until: '2026-10-01T02:00Z' })).chart.length,
    2,
  );
  const roles = ['dev', 'admin', 'moderator', 'support', 'user'];
  for (let i = 1; i <= 3; i++) {
    await mutate('assign', { id: ids[i], tier: roles[i] });
    await login(i);
    assert.equal((await status()).blocked, true);
    await session(i);
    assert.equal((await rpc('open')).tier, roles[i]);
    await login(0);
  }
  for (let i = 0; i <= 4; i++) {
    await login(i);
    const allowedRoles = {
      accounts: 4,
      stats: 3,
      audit: 2,
      settings: 2,
      news: 2,
      reports: 3,
      roles: 1,
      sheets: 3,
      plan: 2,
    };
    for (const [op, allowed] of Object.entries(allowedRoles)) {
      if (i >= allowed) await assert.rejects(rpc(op));
      else assert(await rpc(op));
    }
    if (i > 0 && i <= 3) assert.equal((await rpc('accounts')).rows[0].email != null, i === 1);
    if (i <= 2)
      for (const op of ['suspend', 'ban', 'release', 'sessions']) {
        assert((await rpc(op, { id: ids[0], until: when(10) })).error);
      }
  }
  await login(1);
  for (const op of ['delete', 'assign', 'reset'])
    assert((await rpc(op, { id: ids[0], tier: 'user', confirm: 'EXCLUIR ' + ids[0] })).error);
  assert((await rpc('assign', { id: ids[3], tier: 'admin' })).error);
  await assert.rejects(rpc('permissions', { id: 'admin', grants: ['permissions'] }));
  await login(0);
  assert((await rpc('permissions', { id: 'support', grants: ['delete'] })).error);
  await mutate('permissions', { id: 'support', grants: ['accounts'] });
  await login(3);
  await assert.rejects(rpc('warn', { id: ids[4], body: 'Test' }));
  console.log('Hierarquia, MFA, revogação, RLS e privacidade OK');
  await login(4);
  await status();
  const a = { id: 'a', personagem: 'Ana', chaveProprietario: 'oculta' },
    b = { id: 'b', personagem: 'Bia' };
  assert.equal((await save(0, a, b)).version, 1);
  assert.equal((await save(0, a)).conflict, true);
  assert.equal((await save(1, b)).version, 2);
  await sql("select public.op_account_event('conflict') data");
  await login(0);
  assert.equal((await rpc('sheets', { filter: 'error' })).total, 1);
  const { id } = (await rpc('sheets', { q: 'Ana', filter: 'removed' })).rows[0];
  assert((await rpc('inspect', { id })).error);
  await login(1);
  assert((await rpc('inspect', { id, reason: 'Consulta de teste' })).error);
  await login(0);
  const item = await mutate('inspect', { id, reason: 'Consulta de teste' });
  assert.equal(item.personagem, 'Ana');
  assert.equal(item.chaveProprietario, undefined);
  await mutate('restore', { id });
  assert((await rpc('restore', { id })).error);
  const active = (await rpc('sheets', { q: 'Ana' })).rows[0];
  assert.equal((await mutate('inspect', { id: active.id, reason: 'Consulta de teste' })).personagem, 'Ana');
  await login(4);
  assert.equal((await save(2, b)).conflict, true);
  const recovered = await sql('select public.op_account_read() data');
  assert.equal(recovered.document.slots.length, 2);
  await sql(
    "select public.agentes_backup_v1('criar',null,repeat('b',64),'{}',true,null,null,array['FICTICIO01']) data",
  );
  await sql("select public.op_account_event('report',$1) data", {
    code: 'FICTICIO01',
    reason: 'Teste de denúncia',
  });
  await login(2);
  const report = (await rpc('reports')).rows[0];
  await mutate('resolve', { id: report.id, decision: 'hide' });
  assert.equal((await rpc('stats')).public, 0);
  console.log('Sincronização, conflitos, inspeção, restauração e moderação OK');
  await login(0);
  const n = { title: 'Aviso', body: 'Teste', kind: 'individual', mode: 'modal', recipient: ids[4] };
  await mutate('publish', n);
  assert.equal((await status()).notices.length, 0);
  await login(4);
  assert.equal((await status()).notices[0].title, n.title);
  await login(0);
  await mutate('cancel', { id: (await rpc('news')).rows[0].id });
  await mutate('schedule', { ...n, starts: when(10), ends: when(20), advance: true });
  assert.equal((await status()).notices[0].kind, 'scheduled');
  await mutate('schedule', { ...n, ends: when(20) });
  assert.equal((await status()).maintenance, true);
  await login(4);
  await assert.rejects(sql('select public.op_account_read() data'));
  assert.equal(
    (await sql("select public.agentes_backup_v1('ler','FICTICIO01',null,null,null,null,null,null) data"))
      .status,
    503,
  );
  await login(2);
  await assert.rejects(rpc('open'));
  await login(0);
  await db.exec("update agentes_contas_private.site set ends=now()-interval '1 second'");
  assert.equal((await status()).maintenance, false);
  await mutate('reopen');
  await assert.rejects(db.exec('insert into auth.users(id) values(gen_random_uuid())'));
  const cfg = await rpc('settings');
  await mutate('configure', { ...cfg, sharing: false, backups: false });
  const disabled = await sql(
    "select public.agentes_backup_v1('criar',null,repeat('c',64),'{}',true,null,null,array['FICTICIO02']) data",
  );
  assert.equal(disabled.status, 503);
  await mutate('publish', {
    title: 'Futuro',
    body: 'Teste',
    kind: 'update',
    mode: 'toast',
    starts: when(30),
    ends: when(60),
  });
  assert.equal((await status()).notices.length, 0);
  await login(4);
  await assert.rejects(rpc('warn', { id: ids[3], body: 'Aviso' }));
  await login(0);
  await mutate('configure', { ...cfg, maximum: 1, signup: true });
  await db.exec('insert into auth.users(id) select gen_random_uuid() from generate_series(1,3000)');
  assert.equal((await rpc('accounts', { offset: 2500 })).rows.length, 25);
  assert.equal((await rpc('accounts', { q: 'teste4@' })).total, 1);
  await login(4);
  await assert.rejects(save(3, ...recovered.document.slots, { id: 'c' }));
  await login(0);
  console.log('Comunicados, manutenção, configurações e paginação OK');
  const user = { id: ids[4] };
  await mutate('warn', { ...user, body: 'Aviso de teste' });
  assert.equal((await mutate('reset', user)).email, 'teste4@example.org');
  await mutate('sessions', user);
  await session(4);
  await mutate('suspend', { ...user, until: when(10) });
  assert.equal((await rpc('stats')).suspended, 1);
  await mutate('release', user);
  await mutate('ban', user);
  assert.equal((await rpc('stats')).banned, 1);
  await mutate('release', user);
  assert((await rpc('delete', user)).error);
  await mutate('delete', { ...user, confirm: 'EXCLUIR ' + user.id });
  assert.equal((await rpc('accounts', user)).total, 0);
  assert.equal(await sql('select count(*)::int data from agentes_contas_private.sealed'), 1);
  assert((await mutate('export', { filter: 'inspect' })).rows.length >= 3);
  console.log('Ações críticas, exclusão confirmada, custódia e histórico OK');
}
suite()
  .catch((e) => {
    console.error(e.message, e.where, e.stack?.slice(0, 600));
    process.exitCode = 1;
  })
  .finally(() => db.close());
