begin;
set local search_path = agentes_contas_private, pg_catalog;

-- Não promover por e-mail em tempo de execução. Fixar a identidade uma única vez.
do $$
declare owner_id uuid;
begin
  select id into strict owner_id from auth.users
    where encode(sha256(convert_to(lower(email),'UTF8')),'hex')='9e029e72bd9fcdd157867c71b564e257937215964020bf8b32758bfb4a860d34' and email_confirmed_at is not null
      and deleted_at is null and is_anonymous is not true;
  update site set admin_id=owner_id where admin_id is null or admin_id=owner_id;
  if not found then raise exception 'Proprietário divergente. Confira os UUIDs antes de migrar.'; end if;
exception when no_data_found or too_many_rows then
  raise exception 'É necessária uma única conta confirmada do proprietário.';
end $$;
alter table site alter column admin_id set not null;
alter table site add column starts timestamptz, add column ends timestamptz,
  add column last_pause boolean not null default false, add column plan jsonb not null default '{}',
  add column settings jsonb not null default '{"signup":false,"maximum":500,"sharing":true,"backups":true,"reports":true,"experimental":false,"welcome":"","version":""}';

create table roles (
  name text primary key, priority int unique not null,
  allowed text[] not null, permissions text[] not null,
  check(permissions <@ allowed)
);
insert into roles select name,priority,p,p from (values
  ('dev',5,'{stats,accounts,email,moderate,warn,sessions,reset,delete,assign,sheets,private,restore,reports,maintenance,bypass,news,audit,export,settings,permissions}'::text[]),
  ('admin',4,'{stats,accounts,email,moderate,warn,sessions,reset,delete,assign,sheets,restore,reports,maintenance,bypass,news,audit,export,settings}'),
  ('moderator',3,'{stats,accounts,moderate,warn,sessions,sheets,reports}'),
  ('support',2,'{accounts,warn}'),
  ('user',1,'{submit}')
) t(name,priority,p);
-- O proprietário decide se delega a consulta excepcional e o acesso em manutenção.
update roles set allowed=allowed||array['private'] where name='admin';
update roles set allowed=allowed||array['bypass'] where name in ('moderator','support');
create table members (
  id uuid primary key references auth.users on delete cascade,
  tier text not null default 'user' references roles(name) check(tier<>'dev'),
  seen timestamptz, sync_error timestamptz
);
create index members_seen on members(seen);
create table audit (
  id bigint generated always as identity primary key,
  stamp timestamptz not null default clock_timestamp(), actor uuid default auth.uid(),
  action text not null, target text, result text not null default 'OK', reason text
);
create index audit_time on audit(stamp desc);
create index audit_target on audit(target,stamp desc);
create table visits (stamp timestamptz not null default now());
create index visits_time on visits(stamp);
create table notices (
  id uuid primary key default gen_random_uuid(), author uuid not null default auth.uid(),
  recipient uuid, kind text not null, mode text not null,
  title text not null, body text not null, starts timestamptz not null, ends timestamptz,
  cancelled boolean not null default false, check(ends>starts)
);
create index notices_live on notices(recipient,starts desc) where not cancelled;
create table reports (
  id uuid primary key default gen_random_uuid(), reporter uuid not null default auth.uid(),
  code text not null, reason text not null, stamp timestamptz not null default now(), resolution text
);
create unique index reports_open on reports(reporter,code) where resolution is null;

-- Índice leve. As listagens não percorrem os JSONs completos dos arquivos.
create table slots (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users on delete cascade,
  slot_id text not null, title text, created timestamptz, updated timestamptz not null,
  removed timestamptz, snapshot jsonb
);
create index slots_owner on slots(owner_id,slot_id) where removed is null;
create index slots_created on slots(created);
create table sealed (owner_id uuid primary key, document jsonb, sealed_at timestamptz default now());
insert into slots(owner_id,slot_id,title,updated)
  select user_id,e->>'id',left(e->>'personagem',160),updated_at
  from archives cross join lateral jsonb_array_elements(document->'slots') e;
do $$
declare t text;
begin
  foreach t in array array['roles','members','audit','visits','notices','reports','slots','sealed'] loop
    execute format('alter table %I enable row level security',t);
  end loop;
end $$;
revoke all on all tables in schema agentes_contas_private from public,anon,authenticated,service_role;
revoke all on schema agentes_contas_private from service_role;

create function paused() returns boolean language sql stable as $$
  select maintenance and (starts is null or starts<=now()) and (ends is null or ends>now())
    from agentes_contas_private.site
$$;

create function live() returns boolean language sql stable as $$
  select exists(select from auth.users u join auth.sessions s on s.user_id=u.id
    where u.id=auth.uid() and u.email_confirmed_at is not null and u.deleted_at is null
      and (u.banned_until is null or u.banned_until<=now())
      and s.id=(auth.jwt()->>'session_id')::uuid and (s.not_after is null or s.not_after>now()))
$$;

create function my_role() returns agentes_contas_private.roles language sql stable as $$
  select r from agentes_contas_private.roles r, agentes_contas_private.site s
  where r.name=case when auth.uid()=s.admin_id then 'dev'
    else coalesce((select tier from agentes_contas_private.members where id=auth.uid()),'user') end
$$;
create function can_do(cap text) returns boolean language sql stable as $$
  select coalesce(agentes_contas_private.live() and auth.jwt()->>'aal'='aal2'
    and cap=any((agentes_contas_private.my_role()).permissions),false)
$$;

create or replace function require_account() returns uuid language plpgsql stable security definer
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
begin
  if not live() or (paused() and not can_do('bypass')) then
    raise exception using errcode='42501',message='Conta ou site indisponível';
  end if;
  return auth.uid();
end $$;

-- Bloqueia inclusive cadastros diretos na API Auth quando o cadastro estiver fechado.
create function signup_gate() returns trigger language plpgsql security definer
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
begin
  if not (select (settings->>'signup')::boolean from site) or paused() then
    raise exception 'Cadastro fechado';
  end if;
  return new;
end $$;
create trigger op_signup before insert on auth.users for each row execute function signup_gate();

create function index_archive() returns trigger language plpgsql security definer
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare n int:=jsonb_array_length(new.document->'slots'); old_slots jsonb:=coalesce(old.document->'slots','[]');
  cfg jsonb; prev jsonb; item jsonb; prior jsonb; gone record;
begin
  select settings into cfg from site;
  if n>greatest((cfg->>'maximum')::int,jsonb_array_length(old_slots)) then
    raise exception using errcode='P0001',message='Limite de fichas da conta atingido';
  end if;
  if exists(select from jsonb_array_elements(new.document->'slots') x
     group by x->>'id' having count(*)>1 or length(x->>'id')>256) then
    raise exception using errcode='22023',message='Identificador inválido ou duplicado';
  end if;
  select jsonb_object_agg(x->>'id',x) into prev from jsonb_array_elements(old_slots) x;
  for gone in select * from slots s where owner_id=new.user_id and removed is null and not exists
      (select from jsonb_array_elements(new.document->'slots') x where x->>'id'=s.slot_id)
  loop
    update slots set removed=now(),snapshot=case when (cfg->>'backups')::boolean then prev->gone.slot_id end
      where id=gone.id;
    insert into audit(action,target,reason) values ('sheet.delete',new.user_id,gone.id);
  end loop;
  for item in select * from jsonb_array_elements(new.document->'slots') loop
    prior:=prev->(item->>'id');
    if prior is null then
      insert into slots(owner_id,slot_id,title,created,updated)
        values(new.user_id,item->>'id',left(item->>'personagem',160),now(),now());
    elsif prior is distinct from item then
      update slots set updated=now(),title=left(item->>'personagem',160)
        where owner_id=new.user_id and slot_id=item->>'id' and removed is null;
    end if;
  end loop;
  update members set sync_error=null where id=new.user_id and sync_error is not null;
  return new;
end $$;
create trigger archive_changes after insert or update on archives for each row execute function index_archive();

-- Manter o contrato de código e toda a lógica de quotas e versões da migração inicial.
alter function public.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[]) set schema agentes_private;
revoke execute on function agentes_private.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[]) from service_role;
create function public.agentes_backup_v1(acao text,codigo_busca text,hash_dono text,dados jsonb,
  privacidade boolean,base_versao integer,revisao integer,candidatos text[]) returns jsonb
language plpgsql security definer set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare cfg jsonb; response jsonb;
begin
  select settings into cfg from site;
  if paused() or (not (cfg->>'backups')::boolean and acao in ('criar','editar')) or
     (not (cfg->>'sharing')::boolean and (hash_dono is null or privacidade is true)) then
    return '{"status":503,"body":{"erro":"Serviço pausado pela administração."}}';
  end if;
  response:=agentes_private.agentes_backup_v1(acao,codigo_busca,hash_dono,dados,privacidade,base_versao,revisao,candidatos);
  if response->>'status' in ('409','507') and not exists (select from audit where action='backup.sync' and target is not distinct from codigo_busca and stamp>now()-interval '1 minute') then
    insert into audit(action,target,result) values('backup.sync',codigo_busca,response->>'status');
  end if;
  return response;
end $$;

drop function public.op_account_admin(integer);
drop function public.op_account_maintenance(boolean);

create or replace function public.op_account_status() returns jsonb language plpgsql volatile security definer
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare s site; ok boolean:=live(); r roles:=my_role(); uid uuid:=auth.uid(); last_seen timestamptz;
begin
  select * into s from site;
  -- Registrar a mudança efetiva uma vez, mesmo com verificações concorrentes.
  if s.last_pause is distinct from paused() then
    update site set last_pause=paused() where last_pause is distinct from paused();
    if found then
      insert into audit(actor,action,target) values(null,case when paused() then 'maintenance.on' else 'maintenance.off' end,'site');
    end if;
  end if;
  if ok then
    select seen into last_seen from members where id=uid;
    if last_seen is null or last_seen<now()-interval '20 seconds' then
      insert into members(id,seen) values(uid,now()) on conflict(id) do update set seen=now();
      if last_seen is null or last_seen<now()-interval '90 seconds' then insert into visits default values; end if;
    end if;
  end if;
  return jsonb_build_object('maintenance',paused(),'admin',ok and r.priority>1,
    'bypass',can_do('bypass'),'blocked',uid is not null and not ok,'settings',s.settings||jsonb_build_object('reports',
      (s.settings->>'reports')::boolean and (r.priority>1 or 'submit'=any(r.permissions))),
    'plan',case when s.maintenance and (s.ends is null or s.ends>now()) then
      s.plan||jsonb_build_object('starts',s.starts,'ends',s.ends) end,
    'notices',coalesce((select jsonb_agg(to_jsonb(v)) from
      (select id,title,body,kind,mode,ends from notices where not cancelled and starts<=now()
        and (ends is null or ends>now()) and (recipient is null or (ok and recipient=uid))
        order by starts desc limit 50) v),'[]'));
end $$;

create function public.op_account_event(event_name text,details jsonb default '{}') returns void
language plpgsql security definer set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare uid uuid:=auth.uid();
begin
  if not live() then raise insufficient_privilege; end if;
  if event_name in ('conflict','sync_error') then
    update members set sync_error=now() where id=uid and (sync_error is null or sync_error<now()-interval '1 minute');
    if found then insert into audit(action,target,result) values('account.sync',uid,event_name); end if;
  elsif event_name='report' and not paused() and ((my_role()).priority>1 or 'submit'=any((my_role()).permissions))
      and (select (settings->>'reports')::boolean from site)
      and length(trim(details->>'reason')) between 5 and 1000 and exists
      (select from agentes_private.fichas where codigo=upper(details->>'code') and publica)
      and (select count(*) from reports where reporter=uid and stamp>now()-interval '1 hour')<10 then
    insert into reports(code,reason) values(upper(details->>'code'),details->>'reason');
    insert into audit(action,target) values('report',upper(details->>'code'));
  else raise exception 'Solicitação inválida'; end if;
end $$;

create view directory as
  select u.id,coalesce(nullif(left(u.raw_user_meta_data->>'name',80),''),
    nullif(left(u.raw_user_meta_data->>'full_name',80),''),'Sem nome') as name,
    u.email,u.created_at,u.last_sign_in_at, m.seen, m.sync_error, r.name as tier, r.priority,
    coalesce(m.seen>now()-interval '90 seconds',false) and
      (u.banned_until is null or u.banned_until<=now()) as online,
    case when u.banned_until>now()+interval '100 years' then 'banned'
      when u.banned_until>now() then 'suspended'
      when u.email_confirmed_at is null then 'pending' else 'active' end as state,
    u.banned_until
  from auth.users u left join members m on m.id=u.id cross join site s
  join roles r on true
  where r.name=case when u.id=s.admin_id then 'dev' else coalesce(m.tier,'user') end and u.deleted_at is null;

create view catalog as
  select s.id,s.owner_id,d.name as owner_name,s.title,s.created,s.updated,
    s.removed,s.snapshot is not null as recoverable,d.sync_error,null::text as code,false as shared
    from slots s join directory d on d.id=s.owner_id
  union all
  select f.id,null,null,left(f.ficha->>'personagem',160),f.criada,f.atualizada,
    null,false,(select a.stamp from audit a where a.target=f.codigo and a.action='backup.sync'
      and a.stamp>f.atualizada order by a.stamp desc limit 1),
    f.codigo,f.publica from agentes_private.fichas f;

create function metrics(p jsonb) returns jsonb language plpgsql stable
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare
  stop_at timestamptz:=coalesce((p->>'until')::timestamptz,now());
  from_at timestamptz:=coalesce((p->>'since')::timestamptz,stop_at-(case p->>'days' when '1' then 1 when '30' then 30 else 7 end)*interval '24 hours');
  step interval; n int; counts jsonb; chart jsonb;
begin
  if stop_at<=from_at or stop_at-from_at>interval '366 days' then raise exception 'Período inválido'; end if;
  step:=case when stop_at-from_at<=interval '24 hours' then interval '1 hour'
    when stop_at-from_at<=interval '90 days' then interval '24 hours' else interval '7 days' end;
  n:=ceil(extract(epoch from stop_at-from_at)/extract(epoch from step));
  select jsonb_build_object('accounts',count(*),'online',count(*) filter(where online),
    'today',count(*) filter(where (created_at at time zone 'America/Sao_Paulo')::date=
      (now() at time zone 'America/Sao_Paulo')::date),
    'suspended',count(*) filter(where state='suspended'),'banned',count(*) filter(where state='banned'),
    'staff',count(*) filter(where priority>1)) into counts from directory;
  with events as (
    select created_at as at_time,1 as kind from auth.users where deleted_at is null
    union all select stamp,2 from visits
    union all select created,3 from slots
    union all select criada,3 from agentes_private.fichas
  ), totals as (
    select floor(extract(epoch from at_time-from_at)/extract(epoch from step)) as bucket,
      count(*) filter(where kind=1) as accounts,count(*) filter(where kind=2) as visits,
      count(*) filter(where kind=3) as sheets from events
      where at_time>=from_at and at_time<stop_at group by 1
  )
  select jsonb_agg(jsonb_build_array(from_at+i*step,coalesce(accounts,0),coalesce(visits,0),coalesce(sheets,0)) order by i)
    into chart from generate_series(0,n-1) i left join totals t on t.bucket=i;
  return counts||jsonb_build_object('chart',chart,'paused',paused(),
    'public',(select count(*) from agentes_private.fichas where publica),
    'codes',(select count(*) from agentes_private.fichas),
    'slots',(select count(*) from slots where removed is null),
    'deleted',(select count(*) from slots where snapshot is not null),
    'errors',(select count(*) from members where sync_error is not null),
    'bytes',pg_total_relation_size('archives')+pg_total_relation_size('slots')+pg_total_relation_size('sealed')
      +pg_total_relation_size('agentes_private.fichas')+pg_total_relation_size('agentes_private.historico'));
end $$;

create function listing(op text,p jsonb) returns jsonb language plpgsql stable
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare q text:=lower(left(trim(coalesce(p->>'q','')),140)); f text:=coalesce(p->>'filter','');
  skip int:=greatest(0,(p->>'offset')::int); sort_key text:=p->>'sort';
  pii boolean:=can_do('email'); rows_json jsonb; amount bigint;
begin
  if op='accounts' then
    with matching as (
      select d.id,d.name,case when pii then d.email end as email,d.tier,d.state,d.online,
        d.created_at,d.last_sign_in_at,d.seen,d.sync_error,d.banned_until,d.priority,
        (select count(*) from slots where owner_id=d.id and removed is null) as sheets
      from directory d where
        (q='' or strpos(lower(d.name||' '||d.id::text||' '||case when pii then coalesce(d.email,'') else '' end),q)>0)
        and (f='' or f in (d.state,d.tier) or (f='online' and d.online) or (f='offline' and not d.online))
        and (p->>'id' is null or d.id=(p->>'id')::uuid)
    ), page as (
      select * from matching order by
        case when sort_key='name' then lower(name) end,
        case when sort_key='access' then greatest(seen,last_sign_in_at) end desc nulls last,
        case when sort_key='sheets' then sheets end desc,
        case when sort_key='old' then created_at end,created_at desc,id limit 25 offset skip
    ) select (select count(*) from matching),jsonb_agg(to_jsonb(page)) into amount,rows_json from page;
  elsif op='sheets' then
    with matching as (
      select c.* from catalog c where
        (q='' or strpos(lower(concat_ws(' ',title,owner_id,owner_name,code,id)),q)>0
          or (pii and exists(select from auth.users u where u.id=c.owner_id and strpos(lower(u.email),q)>0)))
        and case when f='removed' then removed is not null and recoverable
          else removed is null and (f='' or (f='public' and shared) or (f='private' and not shared)
            or (f='error' and sync_error is not null)) end
    ), page as (
      select * from matching order by case when sort_key='name' then lower(title) end,
        case when sort_key='created' then created end desc nulls last,coalesce(removed,updated) desc,id limit 25 offset skip
    ) select (select count(*) from matching),jsonb_agg(to_jsonb(page)) into amount,rows_json from page;
  elsif op='audit' then
    with matching as (
      select * from audit a where (q='' or strpos(lower(concat_ws(' ',actor,action,target,result)),q)>0)
        and (f='' or (f='error' and result<>'OK') or action=f)
        and (p->>'since' is null or stamp>=(p->>'since')::timestamptz)
        and (p->>'until' is null or stamp<(p->>'until')::timestamptz)
        and (p->>'target' is null or target=p->>'target' or actor::text=p->>'target')
        and (p->>'ceiling' is null or id<=(p->>'ceiling')::bigint)
    ), page as (select * from matching order by id desc limit 25 offset skip)
    select (select count(*) from matching),jsonb_agg(to_jsonb(page)) into amount,rows_json from page;
  elsif op='news' then
    select count(*) into amount from notices;
    select jsonb_agg(to_jsonb(v)) into rows_json from
      (select * from notices order by starts desc,id limit 25 offset skip) v;
  elsif op='reports' then
    select count(*) into amount from reports;
    select jsonb_agg(to_jsonb(v)) into rows_json from
      (select * from reports order by resolution is null desc,stamp desc,id limit 25 offset skip) v;
  end if;
  return jsonb_build_object('total',amount,'rows',coalesce(rows_json,'[]'));
end $$;


create function change_member(op text,p jsonb,me roles) returns jsonb language plpgsql
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare who uuid:=(p->>'id')::uuid; victim directory; new_role roles; until_at timestamptz;
begin
  perform 1 from auth.users where id=who for update;
  select * into victim from directory where id=who;
  if not found or victim.priority>=me.priority or who=auth.uid() then raise insufficient_privilege; end if;
  if op='assign' then
    select * into new_role from roles where name=p->>'tier';
    if not found or new_role.priority>=me.priority or victim.state='pending'
      or not array_remove(new_role.permissions,'submit') <@ me.permissions then raise insufficient_privilege; end if;
    insert into members(id,tier) values(who,new_role.name) on conflict(id) do update set tier=excluded.tier;
  elsif op='delete' then
    if p->>'confirm' is distinct from 'EXCLUIR '||who::text then raise exception 'Confirmação inválida'; end if;
    insert into sealed select user_id,document,now() from archives where user_id=who;
    delete from auth.users where id=who;
  elsif op='reset' then
    if victim.email is null or victim.state<>'active' then raise exception 'Conta inativa'; end if;
    return jsonb_build_object('email',victim.email);
  elsif op='warn' then
    if coalesce(length(trim(p->>'body')),0) not between 1 and 2000 then raise exception 'Aviso inválido'; end if;
    insert into notices(recipient,kind,mode,title,body,starts,ends)
      values(who,'individual','modal','Aviso da administração',p->>'body',now(),now()+interval '30 days');
  else
    if op='suspend' then
      until_at:=(p->>'until')::timestamptz;
      if until_at is null or until_at<=now() or until_at>now()+interval '365 days' then
        raise exception 'Informe um prazo de até 365 dias'; end if;
    elsif op='ban' then until_at:=now()+interval '1000 years';
    end if;
    if op in ('suspend','ban','release') then update auth.users set banned_until=until_at where id=who; end if;
  end if;
  if op in ('suspend','ban','sessions','assign') then
    delete from auth.sessions where user_id=who;
    update members set seen=null where id=who;
  end if;
  return '{"ok":true}';
end $$;

create function change_sheet(op text,p jsonb) returns jsonb language plpgsql
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare ref uuid:=(p->>'id')::uuid; meta catalog; doc jsonb; item jsonb; new_id text;
begin
  select * into meta from catalog where id=ref;
  if not found then raise exception 'Registro ausente'; end if;
  if op='restore' then
    select document into doc from archives where user_id=meta.owner_id for update;
    select snapshot into item from slots where id=ref and removed is not null for update;
    if item is null or doc is null then raise exception 'Cópia indisponível'; end if;
    new_id:='ag_'||replace(gen_random_uuid()::text,'-','');
    item:=item||jsonb_build_object('id',new_id,'ts',floor(extract(epoch from now())*1000));
    doc:=jsonb_set(doc,'{slots}',(doc->'slots')||jsonb_build_array(item));
    if octet_length(doc::text)>6000000 or jsonb_array_length(doc->'slots')>500 then
      raise exception 'Arquivo sem espaço'; end if;
    update archives set document=doc,updated_at=now(),version=version+1 where user_id=meta.owner_id;
    update slots set snapshot=null where id=ref;
    insert into audit(action,target,reason) values('sheet.recovered',meta.owner_id,ref);
    return '{"ok":true}';
  end if;
  if not meta.shared and (not can_do('private') or coalesce(length(trim(p->>'reason')),0)<12)
    then raise insufficient_privilege; end if;
  if meta.code is not null then
    select ficha into item from agentes_private.fichas where id=ref and publica=meta.shared for share;
  elsif meta.removed is null then
    select x into item from archives a cross join lateral jsonb_array_elements(a.document->'slots') x
      join slots s on s.slot_id=x->>'id' where s.id=ref and s.owner_id=a.user_id;
  else select snapshot into item from slots where id=ref;
  end if;
  if item is null then raise exception 'Ficha indisponível'; end if;
  -- Apenas campos previstos da ficha. Nunca devolver o JSON bruto ou chaves do backup.
  return jsonb_build_object('personagem',left(item->>'personagem',160),'classe',left(item->>'classe',100),
    'origem',left(item->>'origem',100),'NEX',left(item->>'nex',6),'trilha',left(item->>'trilha',100),
    'notas',left(item->>'notas',6000));
end $$;

create function publish(op text,p jsonb) returns text language plpgsql
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare opening timestamptz:=coalesce((p->>'starts')::timestamptz,now());
  closing timestamptz:=(p->>'ends')::timestamptz; ref uuid; who uuid:=(p->>'recipient')::uuid;
begin
  if closing<=opening or closing<=now() or coalesce(length(trim(p->>'title')),0) not between 1 and 120
    or coalesce(length(trim(p->>'body')),0) not between 1 and 2000 then raise exception 'Confira título, texto e período'; end if;
  if op='schedule' then
    if (p->>'progress')::int not between 0 and 100 or length(p->>'reason')>500
      or (p->>'eta')::timestamptz<=opening then raise exception 'Previsão ou progresso inválido'; end if;
    update site set maintenance=true,starts=opening,ends=closing,
      plan=jsonb_build_object('title',p->>'title','body',p->>'body','reason',p->>'reason',
        'progress',(p->>'progress')::int,'countdown',coalesce((p->>'countdown')::boolean,false),
        'eta',(p->>'eta')::timestamptz,'advance',coalesce((p->>'advance')::boolean,false));
    update notices set cancelled=true where kind='scheduled' and ends>now();
    if opening>now() and (p->>'advance')::boolean then
      insert into notices(kind,mode,title,body,starts,ends) values ('scheduled','banner','Manutenção programada',
        'Início em '||to_char(opening at time zone 'America/Sao_Paulo','DD/MM/YYYY HH24:MI')||
        ' (Brasília). Salve suas fichas. '||(p->>'body'),now(),opening);
    end if;
    return 'site';
  end if;
  if p->>'mode' not in ('banner','toast','modal') or p->>'kind' not in
     ('global','individual','news','update','fix','maintenance','emergency')
    or (who is null)<>(p->>'kind'<>'individual') then raise exception 'Formato ou destinatário inválido'; end if;
  if who is not null and not exists(select from directory where id=who and priority<(my_role()).priority)
    then raise insufficient_privilege; end if;
  insert into notices(recipient,kind,mode,title,body,starts,ends)
    values(who,p->>'kind',p->>'mode',p->>'title',p->>'body',opening,closing) returning id into ref;
  return ref::text;
end $$;

create function public.op_dev(op text,p jsonb default '{}') returns jsonb language plpgsql security definer
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare me roles; cap text; ref text:=left(p->>'id',128); answer jsonb:='{"ok":true}';
  note text; grants text[]; selected reports; cfg jsonb;
begin
  if not live() or auth.jwt()->>'aal' is distinct from 'aal2' then raise insufficient_privilege; end if;
  me:=my_role();
  if me.priority<=1 or (paused() and not can_do('bypass')) then raise insufficient_privilege; end if;
  if op='open' then
    insert into audit(action,target) values('open',me.name);
    return jsonb_build_object('tier',me.name,'priority',me.priority,'permissions',me.permissions);
  end if;
  cap:=case
    when op in ('ban','suspend','release') then 'moderate'
    when op in ('schedule','reopen','plan') then 'maintenance'
    when op in ('publish','cancel') then 'news'
    when op in ('resolve') then 'reports'
    when op='inspect' then 'sheets'
    when op='configure' then 'settings'
    when op='roles' then 'permissions'
    else op end;
  if not can_do(cap) or p is null or jsonb_typeof(p)<>'object' or octet_length(p::text)>20000 then raise insufficient_privilege; end if;
  if (op in ('assign','delete','sessions','ban','suspend','release','reset','warn') and not can_do('accounts'))
    or (op='reset' and not can_do('email'))
    or (op in ('inspect','restore','reports','resolve') and not can_do('sheets'))
    then raise insufficient_privilege; end if;
  if op='stats' then return metrics(p);
  elsif op in ('accounts','sheets','audit','reports','news') then return listing(op,p);
  elsif op='plan' then
    return (select plan||jsonb_build_object('starts',starts,'ends',ends,'enabled',maintenance and
      (ends is null or ends>now()),'paused',paused()) from site);
  elsif op='settings' then return (select settings from site);
  elsif op='roles' then return (select jsonb_agg(to_jsonb(r) order by priority desc) from roles r);
  end if;

  -- A autorização é reavaliada sob trava para mutações entre administradores.
  perform 1 from site for update;
  me:=my_role();
  if not can_do(cap) or (paused() and not can_do('bypass')) then raise insufficient_privilege; end if;
  begin
    if op in ('assign','delete','sessions','ban','suspend','release','reset','warn') then
      answer:=change_member(op,p,me);
      note:=case when op='assign' then p->>'tier' when op='suspend' then p->>'until' end;
    elsif op in ('restore','inspect') then
      answer:=change_sheet(op,p);
      note:=left(p->>'reason',500);
    elsif op='permissions' then
      select coalesce(array_agg(distinct v),'{}') into grants from jsonb_array_elements_text(p->'grants') v;
      if (grants && array['email','moderate','assign','delete','sessions','reset','warn'] and not 'accounts'=any(grants))
          or ('reset'=any(grants) and not 'email'=any(grants))
          or (grants && array['private','restore','reports'] and not 'sheets'=any(grants))
          or ('export'=any(grants) and not 'audit'=any(grants))
          or ('maintenance'=any(grants) and not 'bypass'=any(grants))
        then raise exception 'Permissões dependentes. Confira as permissões de consulta e acesso.'; end if;
      update roles set permissions=grants where name=ref and priority between 1 and 4 and grants<@allowed;
      if not found then raise insufficient_privilege; end if;
      note:=array_to_string(grants,',');
    elsif op='configure' then
      cfg:=jsonb_build_object('signup',(p->>'signup')::boolean,'maximum',(p->>'maximum')::int,
        'sharing',(p->>'sharing')::boolean,'backups',(p->>'backups')::boolean,'reports',(p->>'reports')::boolean,
        'experimental',(p->>'experimental')::boolean,'welcome',left(p->>'welcome',500),'version',left(p->>'version',60));
      if cfg<>jsonb_strip_nulls(cfg) or (cfg->>'maximum')::int not between 1 and 500 then raise exception 'Configuração inválida'; end if;
      update site set settings=cfg;
      ref:='site';
    elsif op in ('publish','schedule') then ref:=publish(op,p);
    elsif op='reopen' then
      update site set maintenance=false,starts=null,ends=null;
      update notices set cancelled=true where kind='scheduled' and ends>now();
      ref:='site';
    elsif op='cancel' then
      update notices set cancelled=true where id=ref::uuid and not cancelled;
      if not found then raise exception 'Comunicado indisponível'; end if;
    elsif op='resolve' then
      select * into selected from reports where id=ref::uuid and resolution is null for update;
      if not found or coalesce(p->>'decision','') not in ('hide','dismiss') then raise exception 'Denúncia inválida'; end if;
      if p->>'decision'='hide' then
        perform 1 from agentes_private.cota for update;
        update agentes_private.fichas set publica=false,atualizada=now() where codigo=selected.code;
      end if;
      update reports set resolution=p->>'decision' where id=selected.id;
      note:=selected.code||' • '||(p->>'decision');
    elsif op='export' and can_do('audit') then
      answer:=listing('audit',p);
    else raise insufficient_privilege; end if;
    insert into audit(action,target,reason) values(op,coalesce(ref,'central'),note);
    return answer;
  exception when others then
    insert into audit(action,target,result) values(op,coalesce(ref,'central'),sqlstate);
    return jsonb_build_object('error',case when sqlstate='P0001' then sqlerrm
      when sqlstate='42501' then 'Operação sem autorização' else 'Operação recusada. Confira os dados.' end);
  end;
end $$;

revoke all on all functions in schema agentes_contas_private from public,anon,authenticated,service_role;
revoke all on all tables in schema agentes_contas_private from public,anon,authenticated,service_role;
revoke all on function public.op_dev(text,jsonb),public.op_account_event(text,jsonb),
  public.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[]) from public,anon,authenticated,service_role;
grant execute on function public.op_dev(text,jsonb),public.op_account_event(text,jsonb) to authenticated;
grant execute on function public.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[]) to service_role;
commit;
