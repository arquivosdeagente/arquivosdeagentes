alter table agentes_contas_private.notices add column pinned boolean not null default false;
create table agentes_contas_private.home (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1,
  content jsonb not null check(jsonb_typeof(content)='object' and octet_length(content::text)<=131072)
);
alter table agentes_contas_private.home enable row level security;
revoke all on agentes_contas_private.home from public,anon,authenticated;

create function public.op_home_save(expected bigint, payload jsonb) returns bigint
language plpgsql security definer set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare uid uuid:=require_account(); rev bigint;
begin
  if expected=0 then
    insert into home(owner_id,content) values(uid,payload) returning revision into rev;
  else
    update home set content=payload,revision=revision+1 where owner_id=uid and revision=expected returning revision into rev;
    if not found then raise exception 'Recarregue para sincronizar'; end if;
  end if;
  return rev;
end $$;
create function public.op_home_news(item uuid,heading text,message text,pin boolean,remove_item boolean) returns void
language plpgsql security definer set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
begin
  perform require_account();
  if (my_role()).priority<=1 or not can_do('news') then raise insufficient_privilege; end if;
  if remove_item then
    delete from notices where id=item and recipient is null and kind<>'scheduled';
  else
    if length(trim(heading)) not between 1 and 120 or length(trim(message)) not between 1 and 2000 then
      raise exception 'Confira título e mensagem';
    end if;
    update notices set title=heading,body=message,pinned=pin where id=item and recipient is null and kind<>'scheduled';
  end if;
  if not found then raise exception 'Comunicado indisponível'; end if;
  insert into audit(action,target) values(case when remove_item then 'news.delete' else 'news.edit' end,item::text);
end $$;
revoke all on function public.op_home_news(uuid,text,text,boolean,boolean),public.op_home_save(bigint,jsonb) from public,anon;
grant execute on function public.op_home_news(uuid,text,text,boolean,boolean),public.op_home_save(bigint,jsonb) to authenticated;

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
  return jsonb_build_object('home',case when ok and (not paused() or can_do('bypass')) then (select jsonb_build_object('revision',revision,'content',content) from home where owner_id=uid) end,
    'maintenance',paused(),'admin',ok and r.priority>1,
    'bypass',can_do('bypass'),'blocked',uid is not null and not ok,'settings',s.settings||jsonb_build_object('reports',
      (s.settings->>'reports')::boolean and (r.priority>1 or 'submit'=any(r.permissions))),
    'plan',case when s.maintenance and (s.ends is null or s.ends>now()) then
      s.plan||jsonb_build_object('starts',s.starts,'ends',s.ends) end,
    'notices',coalesce((select jsonb_agg(to_jsonb(v)) from
      (select id,title,body,kind,mode,ends,starts,pinned,recipient is null as global from notices where not cancelled and starts<=now()
        and (ends is null or ends>now()) and (recipient is null or (ok and recipient=uid))
        order by pinned desc,starts desc limit 50) v),'[]'));
end $$;
