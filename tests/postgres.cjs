const { PGlite } = require('@electric-sql/pglite');
const fs = require('node:fs');
const db = new PGlite();
const ids = Array.from({ length: 8 }, (_, i) => '12345678-1234-1234-1234-12345678900' + i);
async function login(i, aal = 'aal2') {
  await db.query("select set_config('test.jwt',$1,false)", [
    JSON.stringify({ sub: ids[i], session_id: ids[i], aal }),
  ]);
}
async function setup() {
  await db.exec(`create role anon;create role authenticated;create role service_role;
create schema auth;
create table auth.users(id uuid primary key,email text, email_confirmed_at timestamptz default now(),raw_user_meta_data jsonb,created_at timestamptz default now(),last_sign_in_at timestamptz,deleted_at timestamptz,banned_until timestamptz,is_anonymous boolean default false);
create table auth.sessions(id uuid primary key,user_id uuid references auth.users on delete cascade,not_after timestamptz);
create function auth.jwt() returns jsonb language sql as $$select current_setting('test.jwt',true)::jsonb$$;
create function auth.uid() returns uuid language sql as $$select (auth.jwt()->>'sub')::uuid$$;`);
  for (let i = 0; i < ids.length; i++) {
    await db.query('insert into auth.users(id,email,raw_user_meta_data) values ($1,$2,$3)', [
      ids[i],
      i ? 'teste' + i + '@example.org' : 'owner@example.org',
      { name: 'Agente ' + i },
    ]);
    await db.query('insert into auth.sessions values($1,$1)', [ids[i]]);
  }
  for (const f of fs.readdirSync('supabase/migrations').sort()) {
    if (f.endsWith('_central_dev.sql')) {
      await db.query(
        'insert into agentes_contas_private.archives(user_id,version,document) values ($1,7,$2)',
        [
          ids[7],
          {
            activeId: 'legacy',
            slots: [{ id: 'legacy', personagem: 'Arquivo anterior', notas: 'Preservar' }],
          },
        ],
      );
    }
    await db.exec(
      fs
        .readFileSync('supabase/migrations/' + f, 'utf8')
        // A identidade reservada é substituída somente no banco descartável.
        .replace(
          '9e029e72bd9fcdd157867c71b564e257937215964020bf8b32758bfb4a860d34',
          '9057178f1b2d7232db7d0fcdd9688b38a4b73cf86cefa34ef7bb2e990eee5ba2',
        ),
    );
  }
  await db.exec(fs.readFileSync('supabase/tests/backup.sql', 'utf8'));
  await login(0);
}
const sql = async (q, ...args) => (await db.query(q, args)).rows[0]?.data;
const rpc = (op, p = {}) => sql('select public.op_dev($1,$2) data', op, p);
module.exports = { db, ids, login, setup, sql, rpc };
