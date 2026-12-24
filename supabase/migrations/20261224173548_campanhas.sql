-- O arquivo das fichas continua separado. A mesa recebe apenas resumos explícitos.
create schema agentes_mesas;
revoke all on schema agentes_mesas from public, anon, authenticated;
grant usage on schema agentes_mesas to authenticated;

create table agentes_mesas.campanhas (
  id uuid primary key default gen_random_uuid(),
  mestre uuid not null references auth.users(id) on delete cascade,
  convite text unique,
  versao integer not null default 1,
  dados jsonb not null check (octet_length(dados::text) <= 131072),
  notas text not null default '' check (length(notas)<=16000),
  atualizada timestamptz not null default now()
);
create index campanhas_mestre on agentes_mesas.campanhas(mestre);
create table agentes_mesas.membros (
  campanha uuid not null references agentes_mesas.campanhas(id) on delete cascade,
  conta uuid not null references auth.users(id) on delete cascade,
  id uuid not null unique default gen_random_uuid(),
  apelido text not null check (length(apelido) between 1 and 50),
  agentes jsonb not null default '[]' check (octet_length(agentes::text)<=16384),
  entrada timestamptz not null default now(),
  primary key(campanha,conta)
);
create index membros_conta on agentes_mesas.membros(conta);
alter table agentes_mesas.campanhas enable row level security;
alter table agentes_mesas.membros enable row level security;
revoke all on all tables in schema agentes_mesas from public, anon, authenticated, service_role;

create function agentes_mesas.operar(acao text, pedido jsonb)
returns jsonb language plpgsql security definer set search_path = pg_catalog, agentes_mesas, pg_temp as $$
declare
  usuario uuid := agentes_contas_private.require_account();
  mesa campanhas%rowtype;
  participante membros%rowtype;
  dados jsonb := pedido->'dados';
  item jsonb;
  grupo jsonb;
  apelido text := trim(pedido->>'apelido');
  dono boolean;
begin
  if usuario is null or usuario::text is distinct from pedido->>'conta' then
    raise insufficient_privilege;
  end if;
  if acao = 'listar' then
    return coalesce((select jsonb_agg(jsonb_build_object(
      'id', c.id, 'title', c.dados->>'title', 'archived', c.dados->'archived',
      'owner', c.mestre=usuario, 'version', c.versao,
      'count', (select count(*) from membros where campanha=c.id),
      'next', (select min(s->>'when') from jsonb_array_elements(c.dados->'agenda') s
               where s->'done'='false'::jsonb and s->>'when' >= to_char(now() at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
    ) order by c.atualizada desc) from campanhas c join membros m on m.campanha=c.id where m.conta=usuario),'[]');
  end if;
  if acao in ('criar','entrar') then
    if coalesce(length(apelido),0) not between 1 and 50 then raise exception 'apelido'; end if;
    perform pg_advisory_xact_lock(hashtextextended(usuario::text, 1));
    if (select count(*) from membros where conta=usuario)>=60 then raise exception 'limite'; end if;
  end if;
  if acao in ('criar','salvar') then
    if jsonb_typeof(dados) is distinct from 'object' or
       dados - array['title','description','players','sessions','agenda','archived'] <> '{}'::jsonb or
       jsonb_typeof(dados->'title') is distinct from 'string' or
       length(trim(dados->>'title')) not between 1 and 100 or
       length(dados->>'description')>2000 or length(dados->>'players')>500 or length(dados->>'sessions')>4000 or
       jsonb_typeof(dados->'archived') is distinct from 'boolean' or
       jsonb_typeof(dados->'agenda') is distinct from 'array' or jsonb_array_length(dados->'agenda')>100 or
       octet_length(dados::text)>131072 or length(pedido->>'notas')>16000 then raise exception 'limite'; end if;
    for item in select value from jsonb_array_elements(dados->'agenda') loop
      if jsonb_typeof(item) is distinct from 'object' or item - array['title','when','log','done'] <> '{}'::jsonb
         or coalesce(length(trim(item->>'title')),0) not between 1 and 100
         or coalesce(item->>'when','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{3}Z$'
         or length(item->>'log')>4000 or jsonb_typeof(item->'done') is distinct from 'boolean'
      then raise exception 'sessao'; end if;
      perform (item->>'when')::timestamptz;
    end loop;
  end if;
  if acao='criar' then
    insert into campanhas(mestre,dados,notas) values(usuario,dados,coalesce(pedido->>'notas','')) returning * into mesa;
    insert into membros(campanha,conta,apelido) values(mesa.id,usuario,apelido);
  elsif acao='entrar' then
    select * into mesa from campanhas where convite=upper(trim(pedido->>'codigo')) for update;
    if not found or mesa.dados->'archived'='true'::jsonb then raise exception 'convite'; end if;
    if (select count(*) from membros where campanha=mesa.id)>=20 then raise exception 'lotada'; end if;
    insert into membros(campanha,conta,apelido) values(mesa.id,usuario,apelido) on conflict do nothing;
  else
    select c.* into mesa from campanhas c join membros m on m.campanha=c.id
      where c.id=(pedido->>'id')::uuid and m.conta=usuario for update of c;
    if not found then raise insufficient_privilege; end if;
  end if;
  select * into participante from membros where campanha=mesa.id and conta=usuario;
  if not found then raise insufficient_privilege; end if;
  dono := mesa.mestre=usuario;
  if acao not in ('criar','entrar','abrir') then
    if not dono and acao not in ('agentes','sair') then raise insufficient_privilege; end if;
    if mesa.versao is distinct from (pedido->>'version')::integer then raise exception 'conflito'; end if;
    if acao='excluir' then
      delete from campanhas where id=mesa.id;
      return 'null'::jsonb;
    elsif acao='sair' then
      if dono then raise insufficient_privilege; end if;
      delete from membros where id=participante.id;
      return 'null'::jsonb;
    elsif acao='salvar' then
      mesa.dados := dados;
      mesa.notas := coalesce(pedido->>'notas',mesa.notas);
      if dados->'archived'='true'::jsonb then mesa.convite:=null; end if;
    elsif acao='convidar' and mesa.dados->'archived'='false'::jsonb then
      mesa.convite := upper(replace(gen_random_uuid()::text,'-',''));
    elsif acao='revogar' then
      mesa.convite := null;
    elsif acao='remover' then
      delete from membros where campanha=mesa.id and conta<>usuario and id=(pedido->>'membro')::uuid;
      if not found then raise insufficient_privilege; end if;
      mesa.convite := null;
    elsif acao='agentes' and mesa.dados->'archived'='false'::jsonb then
      grupo:=pedido->'agentes';
      if jsonb_typeof(grupo) is distinct from 'array' or
         jsonb_array_length(grupo) > (case when dono then 12 else 1 end) then raise exception 'limite'; end if;
      for item in select value from jsonb_array_elements(grupo) loop
        if jsonb_typeof(item) is distinct from 'object' or
           item - array['ref','name','class','level','stats'] <> '{}'::jsonb or
           not (item ?& array['ref','name','class','level','stats']) or
           exists(select from jsonb_each(item) e where jsonb_typeof(e.value)<>'string' or length(e.value#>>'{}')>180)
        then raise exception 'agente'; end if;
      end loop;
      update membros set agentes=grupo where id=participante.id;
    else
      raise insufficient_privilege;
    end if;
    update campanhas set dados=mesa.dados, notas=mesa.notas, convite=mesa.convite, versao=versao+1,
      atualizada=clock_timestamp() where id=mesa.id returning * into mesa;
  end if;
  select jsonb_agg(jsonb_build_object('id',m.id,'alias',m.apelido,'me',m.conta=usuario,
    'owner',m.conta=mesa.mestre,'agents',case when m.conta=usuario then m.agentes else
      coalesce((select jsonb_agg(a - 'ref') from jsonb_array_elements(m.agentes) a),'[]') end)
    order by (m.conta=mesa.mestre) desc,m.entrada) into grupo from membros m where m.campanha=mesa.id;
  return mesa.dados || jsonb_build_object('id',mesa.id,'version',mesa.versao,'owner',dono,'members',grupo)
    || case when dono then jsonb_build_object('notes',mesa.notas,'invite',mesa.convite) else '{}'::jsonb end;
end;
$$;
revoke all on function agentes_mesas.operar(text,jsonb) from public, anon, service_role;
grant execute on function agentes_mesas.operar(text,jsonb) to authenticated;
create function public.op_campanhas(acao text,pedido jsonb) returns jsonb
language sql security invoker set search_path='' as $$
  select agentes_mesas.operar(acao,pedido)
$$;
revoke all on function public.op_campanhas(text,jsonb) from public, anon, service_role;
grant execute on function public.op_campanhas(text,jsonb) to authenticated;
