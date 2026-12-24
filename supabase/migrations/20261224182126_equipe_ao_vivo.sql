-- Realtime publica apenas uma revisão opaca. A leitura continua pelas RPCs autenticadas.
create table public.op_mesa_eventos (
  campanha uuid primary key references agentes_mesas.campanhas(id) on delete cascade,
  revisao uuid not null default gen_random_uuid()
);
alter table public.op_mesa_eventos enable row level security;
revoke all on public.op_mesa_eventos from public, anon, authenticated, service_role;
grant select on public.op_mesa_eventos to authenticated;
create function agentes_mesas.participante(alvo uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select from agentes_mesas.membros where campanha=alvo and conta=auth.uid())
$$;
revoke all on function agentes_mesas.participante(uuid) from public,anon,service_role;
grant execute on function agentes_mesas.participante(uuid) to authenticated;
create policy apenas_participantes on public.op_mesa_eventos for select to authenticated
  using (agentes_mesas.participante(campanha));

insert into public.op_mesa_eventos(campanha) select id from agentes_mesas.campanhas;
create function agentes_mesas.sinalizar() returns trigger language plpgsql
security definer set search_path='' as $$
begin
  if tg_table_name='campanhas' then
    insert into public.op_mesa_eventos(campanha) values(new.id)
      on conflict(campanha) do update set revisao=gen_random_uuid();
  else
    update public.op_mesa_eventos set revisao=gen_random_uuid()
      where campanha=coalesce(new.campanha,old.campanha);
  end if;
  return null;
end $$;
revoke all on function agentes_mesas.sinalizar() from public,anon,authenticated,service_role;
create trigger evento_campanha after insert or update on agentes_mesas.campanhas
  for each row execute function agentes_mesas.sinalizar();
create trigger evento_membro after insert or update or delete on agentes_mesas.membros
  for each row execute function agentes_mesas.sinalizar();
do $$begin
  if exists(select from pg_publication where pubname='supabase_realtime') then
    alter publication supabase_realtime add table public.op_mesa_eventos;
  end if;
end $$;

-- Preserva a ordem, o vínculo e os campos permitidos. Nenhuma nota, foto ou
-- identificador de conta é acrescentado aos resumos.
create function agentes_mesas.propagar(dono uuid, resumos jsonb) returns void
language plpgsql set search_path=pg_catalog,agentes_mesas,pg_temp as $$
declare m record; item jsonb; r jsonb; grupo jsonb;
begin
  for m in select p.* from membros p join campanhas c on c.id=p.campanha
    where p.conta=dono and p.agentes<>'[]' and c.dados->>'archived'='false'
      and (c.mestre=dono or (p.entrada_com_edicao is not null and exists(
        select from agentes_contas_private.slots s where s.id=p.edicao and s.removed is null
        and s.owner_id=dono and s.slot_id=p.agentes#>>'{0,ref}')))
    order by p.campanha for update of p
  loop
    grupo:='[]';
    for item in select value from jsonb_array_elements(m.agentes) loop
      r:=resumos->(item->>'ref');
      if jsonb_typeof(r)='object' and r->'ref'=item->'ref'
        and r ?& array['ref','name','class','level','stats']
        and r-array['ref','name','class','level','stats']='{}'::jsonb
        and not exists(select from jsonb_each(r) e where jsonb_typeof(e.value)<>'string'
          or length(e.value#>>'{}')>180) then item:=r; end if;
      grupo:=grupo||jsonb_build_array(item);
    end loop;
    if grupo<>m.agentes and octet_length(grupo::text)<=16384 then
      update membros set agentes=grupo where id=m.id;
    end if;
  end loop;
end $$;
revoke all on function agentes_mesas.propagar(uuid,jsonb) from public,anon,authenticated,service_role;

create function agentes_mesas.sincronizar(versao integer,resumos jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare conta uuid:=agentes_contas_private.require_account();
begin
  perform 1 from agentes_contas_private.archives where user_id=conta and version=versao for update;
  if found then perform agentes_mesas.propagar(conta,resumos); end if;
end $$;
revoke all on function agentes_mesas.sincronizar(integer,jsonb) from public,anon,service_role;
grant execute on function agentes_mesas.sincronizar(integer,jsonb) to authenticated;

create function public.op_account_live(expected_version integer, payload jsonb, parcial boolean, resumos jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare resultado jsonb;
begin
  if parcial then
    resultado:=public.op_account_delta(expected_version,payload);
  else
    resultado:=public.op_account_save(expected_version,payload);
  end if;
  if resultado ? 'version' and not coalesce((resultado->>'conflict')::boolean,false) then
    perform agentes_mesas.sincronizar((resultado->>'version')::int,resumos);
  end if;
  return resultado;
end $$;
revoke all on function public.op_account_live(integer,jsonb,boolean,jsonb) from public,anon,service_role;
grant execute on function public.op_account_live(integer,jsonb,boolean,jsonb) to authenticated;

create or replace function agentes_mesas.ficha_vinculada(acao text,pedido jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare resultado jsonb; dono uuid;
begin
  if acao is null or acao not in ('ler','salvar','permissoes') then raise insufficient_privilege; end if;
  resultado:=agentes_mesas.ficha(acao,pedido);
  if acao='salvar' then
    select conta into strict dono from agentes_mesas.membros
      where id=(pedido->>'membro')::uuid and campanha=(pedido->>'id')::uuid;
    perform agentes_mesas.propagar(dono,jsonb_build_object(pedido#>>'{resumo,ref}',pedido->'resumo'));
  end if;
  return resultado;
end $$;
