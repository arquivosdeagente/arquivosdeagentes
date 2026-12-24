-- A autorização pertence à participação e à instância da ficha, nunca ao convite.
alter table agentes_mesas.membros
  add column edicao uuid references agentes_contas_private.slots(id) on delete set null,
  add column concessao uuid;
create index membros_edicao on agentes_mesas.membros(edicao) where edicao is not null;

create function agentes_mesas.encerrar_edicao() returns trigger
language plpgsql set search_path='' as $$
begin
  if tg_table_name='campanhas' then
    update agentes_mesas.membros set edicao=null, concessao=null where campanha=new.id;
  else
    new.edicao:=null;
    new.concessao:=null;
  end if;
  return new;
end $$;
revoke all on function agentes_mesas.encerrar_edicao() from public, anon, authenticated, service_role;
create trigger trocar_ficha before update of agentes on agentes_mesas.membros
  for each row when (old.agentes#>>'{0,ref}' is distinct from new.agentes#>>'{0,ref}')
  execute function agentes_mesas.encerrar_edicao();
create trigger arquivar after update of dados on agentes_mesas.campanhas
  for each row when (new.dados->>'archived'='true' and old.dados->>'archived'='false')
  execute function agentes_mesas.encerrar_edicao();

-- Validação também no servidor. Recusa propriedades especiais, links remotos e
-- estruturas que o editor não pode abrir, inclusive dentro das listas da ficha.
create function agentes_mesas.validar_json(d jsonb, nivel int) returns void
language plpgsql set search_path='' as $$
declare campo record; item jsonb;
begin
  if nivel>18 then raise exception 'agente'; end if;
  if jsonb_typeof(d)='object' then
    for campo in select * from jsonb_each(d) loop
      if campo.key in ('__proto__','constructor','prototype','toString','valueOf','chaveProprietario')
        or length(campo.key)>=512 then raise exception 'agente'; end if;
      if campo.key in ('avatar','avatarSrc','bgImg') and jsonb_typeof(campo.value)<>'null' and
        (jsonb_typeof(campo.value)<>'string' or (campo.value#>>'{}') !~* '^(data:image/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/]+=*)?$')
        then raise exception 'agente'; end if;
      if jsonb_typeof(campo.value) in ('array','object') then
        perform agentes_mesas.validar_json(campo.value,nivel+1);
      end if;
    end loop;
  elsif jsonb_typeof(d)='array' then
    if jsonb_array_length(d)>3000 then raise exception 'agente'; end if;
    for item in select value from jsonb_array_elements(d) where jsonb_typeof(value) in ('array','object') loop
      perform agentes_mesas.validar_json(item,nivel+1);
    end loop;
  end if;
end $$;
revoke all on function agentes_mesas.validar_json(jsonb,int) from public, anon, authenticated, service_role;

create function agentes_mesas.ficha(acao text, pedido jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,agentes_mesas,pg_temp as $$
declare
  usuario uuid:=agentes_contas_private.require_account();
  mesa campanhas%rowtype;
  pessoa membros%rowtype;
  arquivo agentes_contas_private.archives%rowtype;
  alvo uuid;
  ref text;
  pos bigint;
  original jsonb;
  ficha jsonb:=pedido->'ficha';
  resumo jsonb:=pedido->'resumo';
  k text;
begin
  if usuario is null or usuario::text is distinct from pedido->>'conta' then raise insufficient_privilege; end if;
  -- O mesmo bloqueio usado por operar serializa revogações, saída e gravação.
  select c.* into mesa from campanhas c join membros m on m.campanha=c.id
    where c.id=(pedido->>'id')::uuid and m.conta=usuario for update of c;
  if not found or mesa.dados->>'archived'<>'false' then raise insufficient_privilege; end if;
  if acao='permissoes' then
    return coalesce((select jsonb_agg(m.id) from membros m join agentes_contas_private.slots s
      on s.id=m.edicao and s.owner_id=m.conta and s.slot_id=m.agentes#>>'{0,ref}' and s.removed is null
      where m.campanha=mesa.id and (m.conta=usuario or mesa.mestre=usuario)), '[]');
  elsif acao in ('autorizar','revogar') then
    if usuario=mesa.mestre then raise insufficient_privilege; end if;
    select * into pessoa from membros where campanha=mesa.id and conta=usuario;
    if acao='autorizar' then
      if mesa.versao is distinct from (pedido->>'version')::int then raise exception 'conflito'; end if;
      select id into alvo from agentes_contas_private.slots where owner_id=usuario and removed is null
        and slot_id=pessoa.agentes#>>'{0,ref}' and slot_id=pedido->>'ref';
      if not found then raise exception 'sincronizar'; end if;
    end if;
    update membros set edicao=alvo, concessao=case when alvo is not null then gen_random_uuid() end
      where id=pessoa.id;
  elsif acao in ('ler','salvar') and usuario=mesa.mestre then
    select * into pessoa from membros where campanha=mesa.id and id=(pedido->>'membro')::uuid
      and conta<>usuario and edicao is not null;
    if not found then raise insufficient_privilege; end if;
    select * into arquivo from agentes_contas_private.archives where user_id=pessoa.conta for update;
    select slot_id into ref from agentes_contas_private.slots where id=pessoa.edicao and owner_id=pessoa.conta
      and removed is null and slot_id=pessoa.agentes#>>'{0,ref}';
    if not found then raise insufficient_privilege; end if;
    select value, ordinality-1 into original,pos from jsonb_array_elements(arquivo.document->'slots')
      with ordinality where value->>'id'=ref;
    if not found or original ? 'chaveProprietario' then raise insufficient_privilege; end if;
    if acao='ler' then
      return jsonb_build_object('ficha',original,'revisao',arquivo.version,'concessao',pessoa.concessao);
    end if;
    if pessoa.concessao is null or pessoa.concessao::text is distinct from pedido->>'concessao'
      then raise insufficient_privilege; end if;
    if arquivo.version is distinct from (pedido->>'revisao')::int then raise exception 'conflito'; end if;
    if jsonb_typeof(ficha) is distinct from 'object' or ficha->'id' is distinct from original->'id'
      or jsonb_typeof(ficha->'attr') is distinct from 'object'
      or jsonb_typeof(ficha->'classe') is distinct from 'string' or length(ficha->>'classe') not between 1 and 150
      or jsonb_typeof(ficha->'nex') is distinct from 'number' or (ficha->>'nex') !~ '^[0-9]{1,2}$'
      or octet_length(ficha::text)>6000000 then raise exception 'agente'; end if;
    perform validar_json(ficha,0);
    foreach k in array array['AGI','FOR','VIG','PRE','INT'] loop
      if jsonb_typeof(ficha->'attr'->k) is distinct from 'number' or
        (ficha->'attr'->>k) !~ '^-?([0-9]{1,2}|100)$' then raise exception 'agente'; end if;
    end loop;
    foreach k in array array['rit','arm','hab','inv','anot'] loop
      if jsonb_typeof(ficha->k) is distinct from 'array' or exists(select from jsonb_array_elements(ficha->k) x
        where jsonb_typeof(x->'n') is distinct from 'string' or jsonb_typeof(x->'desc') not in ('string','null'))
        then raise exception 'agente'; end if;
    end loop;
    foreach k in array array['cur','max','bonusRes','sk','trackAbilities','customColors','customBars'] loop
      if jsonb_typeof(ficha->k) not in ('object','null') then raise exception 'agente'; end if;
    end loop;
    foreach k in array array['personagem','jogador','notas','desl','origem','patente','trilha','theme','layoutMode','bgStyle'] loop
      if jsonb_typeof(ficha->k) not in ('string','null') then raise exception 'agente'; end if;
    end loop;
    foreach k in array array['classe','origem','patente','theme','layoutMode','bgStyle','premonitionSkill','trilha'] loop
      if length(ficha->>k)>150 or (ficha->>k) ~ '[<>"]'
        or (ficha->>k) in ('constructor','prototype','__proto__','toString','valueOf') then raise exception 'agente'; end if;
    end loop;
    foreach k in array array['cur','max','bonusRes'] loop
      if jsonb_typeof(ficha->k)='object' and exists(select from jsonb_each(ficha->k) x
        where jsonb_typeof(x.value) not in ('number','null') and x.value<>'""'::jsonb)
        then raise exception 'agente'; end if;
    end loop;
    foreach k in array array['customColors','customBars'] loop
      if jsonb_typeof(ficha->k)='object' and exists(select from jsonb_each_text(ficha->k) x
        where x.value !~ '^(#[0-9a-fA-F]{3,8})?$') then raise exception 'agente'; end if;
    end loop;
    if jsonb_typeof(ficha->'sk')='object' and exists(select from jsonb_each(ficha->'sk') x
      where jsonb_typeof(x.value)<>'object' or (x.value->>'t') !~ '^[0-3]$') then raise exception 'agente'; end if;
    for k in select key from jsonb_each(ficha) where key ~ '(Order$|Mix$|Merge$|^conditions$)' loop
      if jsonb_typeof(ficha->k) not in ('array','null') then raise exception 'agente'; end if;
    end loop;
    if exists(select from jsonb_array_elements((ficha->'inv')||(ficha->'arm')||(ficha->'rit')||
        (ficha->'hab')||(ficha->'anot')) x where jsonb_typeof(x->'mods') not in ('array','null')
        or jsonb_typeof(x->'maldicoes') not in ('array','null') or jsonb_typeof(x->'modsMunicao') not in ('array','null')
        or jsonb_typeof(x->'imgs') not in ('object','null')) then raise exception 'agente'; end if;
    if jsonb_typeof(resumo) is distinct from 'object' or resumo->>'ref' is distinct from ref or
       resumo - array['ref','name','class','level','stats'] <> '{}'::jsonb or
       not (resumo ?& array['ref','name','class','level','stats']) or
       exists(select from jsonb_each(resumo) e where jsonb_typeof(e.value)<>'string' or length(e.value#>>'{}')>180)
       then raise exception 'agente'; end if;
    arquivo.document:=jsonb_set(arquivo.document,array['slots',pos::text],ficha,false);
    if octet_length(arquivo.document::text)>6000000 then raise exception 'espaco'; end if;
    update agentes_contas_private.archives set document=arquivo.document,version=version+1,updated_at=now()
      where user_id=pessoa.conta;
    update membros set agentes=jsonb_build_array(resumo) where id=pessoa.id;
  else
    raise insufficient_privilege;
  end if;
  update campanhas set versao=versao+1, atualizada=clock_timestamp() where id=mesa.id;
  return 'true'::jsonb;
end $$;
revoke all on function agentes_mesas.ficha(text,jsonb) from public, anon, service_role;
grant execute on function agentes_mesas.ficha(text,jsonb) to authenticated;
create function public.op_ficha_mesa(acao text,pedido jsonb) returns jsonb
language sql security invoker set search_path='' as $$
  select agentes_mesas.ficha(acao,pedido)
$$;
revoke all on function public.op_ficha_mesa(text,jsonb) from public, anon, service_role;
grant execute on function public.op_ficha_mesa(text,jsonb) to authenticated;
