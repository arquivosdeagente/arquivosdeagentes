// Usa somente o banco descartável e as contas fictícias de tests/postgres.cjs.
const assert = require('node:assert/strict');
const { db, setup, login, sql } = require('./postgres.cjs');

async function verificar() {
  await setup();
  for (const role of ['anon', 'authenticated']) {
    const acessos = await sql(`
      select count(*)::int as data
        from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname in ('agentes_private', 'agentes_contas_private')
         and c.relkind in ('r', 'p', 'v', 'm')
         and (has_table_privilege($1, c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
              or has_any_column_privilege($1, c.oid, 'SELECT,INSERT,UPDATE'))`, role);
    assert.equal(acessos, 0, role);
    const backupDireto = await sql(`
      select bool_or(has_function_privilege($1, p.oid, 'EXECUTE')) as data
        from pg_proc p where p.proname = 'agentes_backup_v1'`, role);
    assert.equal(backupDireto, false);
  }

  const ler = () => sql('select public.op_account_read() as data');
  const salvar = (v, id) => sql('select public.op_account_save($1,$2) as data', v,
    { activeId: id, slots: [{ id, personagem: id }] });
  await db.exec('set role anon');
  await assert.rejects(ler(), { code: '42501' });
  await db.exec('reset role');
  for (const usuario of [2, 3]) {
    await login(usuario, 'aal1');
    await db.exec('set role authenticated');
    assert.equal((await ler()).document, null);
    const id = 'agente-' + usuario;
    await salvar(0, id);
    assert.equal((await ler()).document.activeId, id);
    assert.equal((await salvar(0, 'conflito')).conflict, true);
    await db.exec('reset role');
  }
  await login(2, 'aal1');
  assert.equal((await ler()).document.activeId, 'agente-2');
  console.log('Permissões, isolamento entre contas e conflitos verificados.');
}
verificar().catch(err => { console.error(err.message); process.exitCode = 1; }).finally(() => db.close());
