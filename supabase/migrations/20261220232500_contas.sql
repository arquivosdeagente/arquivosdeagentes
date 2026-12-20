begin;
create schema if not exists agentes_contas_private;
revoke all on schema agentes_contas_private from public, anon, authenticated;
create table agentes_contas_private.site (
  singleton boolean primary key default true check (singleton),
  admin_id uuid references auth.users(id) on delete set null,
  maintenance boolean not null default false
);
insert into agentes_contas_private.site default values;
create table agentes_contas_private.archives (
  user_id uuid primary key references auth.users(id) on delete cascade,
  version integer not null check(version > 0),
  document jsonb not null,
  updated_at timestamptz not null default now()
);
alter table agentes_contas_private.site enable row level security;
alter table agentes_contas_private.archives enable row level security;
revoke all on all tables in schema agentes_contas_private from public, anon, authenticated;

create function public.op_account_status()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('maintenance',s.maintenance,'admin',coalesce(s.admin_id=auth.uid(),false))
  from agentes_contas_private.site s where singleton;
$$;

create function agentes_contas_private.require_account()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null or not exists (
    select 1 from auth.users u where u.id=uid and u.email_confirmed_at is not null
  ) then raise exception using errcode='42501',message='Conta verificada necessária'; end if;
  if exists(select 1 from agentes_contas_private.site s
            where s.maintenance and s.admin_id is distinct from uid) then
    raise exception using errcode='42501',message='Site em manutenção';
  end if;
  return uid;
end;
$$;

create function public.op_account_read()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := agentes_contas_private.require_account();
begin
  return coalesce((select jsonb_build_object('version',a.version,'document',a.document)
    from agentes_contas_private.archives a where a.user_id=uid),jsonb_build_object('version',0,'document',null));
end;
$$;

create function public.op_account_save(expected_version integer, archive_data jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := agentes_contas_private.require_account();
declare changed integer;
begin
  if expected_version is null or expected_version < 0 or archive_data is null
      or jsonb_typeof(archive_data) is distinct from 'object'
      or jsonb_typeof(archive_data->'slots') is distinct from 'array'
      or octet_length(archive_data::text)>6000000 then
    raise exception using errcode='22023',message='Arquivo inválido ou maior que 6 MB';
  end if;
  if jsonb_array_length(archive_data->'slots') not between 1 and 500
     or jsonb_typeof(archive_data->'activeId') is distinct from 'string'
     or exists(select 1 from jsonb_array_elements(archive_data->'slots') e
               where jsonb_typeof(e) is distinct from 'object'
               or jsonb_typeof(e->'id') is distinct from 'string') then
    raise exception using errcode='22023',message='Arquivo de fichas inválido';
  end if;
  if expected_version=0 then
    insert into agentes_contas_private.archives(user_id,version,document)
      values(uid,1,archive_data) on conflict(user_id) do nothing returning version into changed;
  else
    update agentes_contas_private.archives
      set version=version+1,document=archive_data,updated_at=now()
      where user_id=uid and version=expected_version returning version into changed;
  end if;
  if changed is null then return jsonb_build_object('conflict',true); end if;
  return jsonb_build_object('version',changed);
end;
$$;

create function public.op_account_admin(page_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := agentes_contas_private.require_account();
begin
  if not exists(select 1 from agentes_contas_private.site where admin_id=uid)
    then raise exception using errcode='42501',message='Acesso restrito'; end if;
  return jsonb_build_object(
    'maintenance',(select maintenance from agentes_contas_private.site),
    'accounts',(select count(*) from auth.users where email_confirmed_at is not null),
    'signed_in',(select count(*) from auth.users where last_sign_in_at is not null and email_confirmed_at is not null),
    'users',coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc,x.id)
      from (select id,email,created_at,last_sign_in_at from auth.users
            where email_confirmed_at is not null order by created_at desc,id
            limit 30 offset greatest(coalesce(page_offset,0),0)) x),'[]'::jsonb));
end;
$$;

create function public.op_account_maintenance(new_state boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare uid uuid := agentes_contas_private.require_account();
begin
  if new_state is null then raise exception using errcode='22023',message='Estado inválido'; end if;
  update agentes_contas_private.site set maintenance=new_state where admin_id=uid;
  if not found then raise exception using errcode='42501',message='Acesso restrito'; end if;
  return new_state;
end;
$$;

revoke all on function agentes_contas_private.require_account() from public, anon, authenticated;
revoke all on function public.op_account_status(), public.op_account_read(),
  public.op_account_save(integer,jsonb), public.op_account_admin(integer),
  public.op_account_maintenance(boolean) from public, anon, authenticated;
grant execute on function public.op_account_status() to anon, authenticated;
grant execute on function public.op_account_read(),public.op_account_save(integer,jsonb),
  public.op_account_admin(integer),public.op_account_maintenance(boolean) to authenticated;
commit;
