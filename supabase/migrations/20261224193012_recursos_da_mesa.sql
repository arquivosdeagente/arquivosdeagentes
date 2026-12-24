-- As extensões ficam fora de dados, preservando clientes anteriores e seus limites.
alter table agentes_mesas.campanhas
  add column fundo text,
  add column fundo_rev uuid,
  add column iniciativa jsonb not null default '[]',
  add column turno text;

create table agentes_mesas.recados (
  campanha uuid not null references agentes_mesas.campanhas(id) on delete cascade,
  numero bigint generated always as identity,
  enviado timestamptz not null default clock_timestamp(),
  texto text not null check (length(texto) between 1 and 2000),
  destinatarios uuid[] not null check (cardinality(destinatarios) between 1 and 19),
  nomes text[] not null,
  todos boolean not null,
  primary key (campanha,numero)
);
alter table agentes_mesas.recados enable row level security;
revoke all on agentes_mesas.recados from public, anon, authenticated, service_role;
create policy bloquear_acesso_direto on agentes_mesas.recados
  as restrictive for all to public using (false) with check (false);

-- participar autentica, confere a participação e bloqueia a campanha até o commit.
create function agentes_mesas.conduzir(acao text, pedido jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,agentes_mesas,pg_temp as $$
declare
  resposta jsonb;
  alvo uuid;
  usuario uuid := auth.uid();
  pessoa uuid;
  ids uuid[];
  nomes text[];
  todos boolean := coalesce(pedido->'todos'='true'::jsonb,false);
  texto text := trim(pedido->>'texto');
  imagem text := pedido->>'fundo';
  ordem jsonb := pedido->'iniciativa';
  atual text := pedido->>'turno';
  item jsonb;
  historico jsonb;
  mesa campanhas%rowtype;
begin
  if usuario is null then raise insufficient_privilege; end if;
  resposta := participar(case when acao in ('mensagem','iniciativa') then 'abrir' else acao end,pedido);
  if acao='listar' then
    return coalesce((select jsonb_agg(x || jsonb_build_object('fundo', c.fundo) order by n)
      from jsonb_array_elements(resposta) with ordinality e(x,n)
      join campanhas c on c.id=(x->>'id')::uuid),'[]');
  end if;
  if jsonb_typeof(resposta) is distinct from 'object' then return resposta; end if;
  alvo := (resposta->>'id')::uuid;
  select * into strict mesa from campanhas where id=alvo;
  select id into strict pessoa from membros where campanha=alvo and conta=usuario;

  if acao in ('mensagem','iniciativa') then
    if mesa.mestre<>usuario or mesa.dados->>'archived'='true' then raise insufficient_privilege; end if;
    if pedido->'version' is distinct from resposta->'version' then raise exception 'conflito'; end if;
  end if;
  if acao in ('criar','salvar') and pedido ? 'fundo' then
    if mesa.mestre<>usuario then raise insufficient_privilege; end if;
    if imagem is not null and (length(imagem)>100000 or
      imagem !~ '^data:image/(webp;base64,UklGR|jpeg;base64,/9j/)[A-Za-z0-9+/]+={0,2}$') then raise exception 'fundo'; end if;
    update campanhas set fundo=imagem, fundo_rev=gen_random_uuid() where id=alvo returning * into mesa;
  elsif acao='mensagem' then
    if jsonb_typeof(pedido->'texto') is distinct from 'string' or length(texto) not between 1 and 2000
      then raise exception 'mensagem'; end if;
    if not todos and (jsonb_typeof(pedido->'destinos') is distinct from 'array' or
       jsonb_array_length(pedido->'destinos') not between 1 and 19) then raise exception 'destinos'; end if;
    -- A lista é congelada no envio. Uma nova entrada recebe outro ID de membro.
    select array_agg(m.id order by m.entrada),array_agg(m.apelido order by m.entrada) into ids,nomes
      from membros m where m.campanha=alvo and m.conta<>usuario
      and (todos or (pedido->'destinos') @> jsonb_build_array(m.id));
    if ids is null or (not todos and cardinality(ids)<>jsonb_array_length(pedido->'destinos'))
      then raise exception 'destinos'; end if;
    insert into recados(campanha,texto,destinatarios,nomes,todos) values(alvo,texto,ids,nomes,todos);
    delete from recados where campanha=alvo and numero in
      (select numero from recados where campanha=alvo order by numero desc offset 100);
    update public.op_mesa_eventos set revisao=gen_random_uuid() where campanha=alvo;
  elsif acao='iniciativa' then
    if jsonb_typeof(ordem) is distinct from 'array' or jsonb_array_length(ordem)>60 or
      (select count(distinct x->>'id') from jsonb_array_elements(ordem) x)<>jsonb_array_length(ordem)
      then raise exception 'iniciativa'; end if;
    for item in select value from jsonb_array_elements(ordem) loop
      if jsonb_typeof(item)<>'object' or item-array['id','nome','valor']<>'{}'::jsonb or
        jsonb_typeof(item->'id') is distinct from 'string' or
        jsonb_typeof(item->'nome') is distinct from 'string' or length(trim(item->>'nome')) not between 1 and 100 or
        jsonb_typeof(item->'valor') is distinct from 'number' or item->>'valor' !~ '^-?[0-9]{1,3}$' or
        (item->>'id' !~ '^extra-[0-9a-f-]{36}$' and not exists(select from membros m
           where m.campanha=alvo and m.id::text=item->>'id' and m.conta<>usuario))
        then raise exception 'iniciativa'; end if;
    end loop;
    if atual is not null and not exists(select from jsonb_array_elements(ordem) x where x->>'id'=atual)
      then raise exception 'iniciativa'; end if;
    update campanhas set iniciativa=ordem, turno=atual, versao=versao+1, atualizada=clock_timestamp()
      where id=alvo returning * into mesa;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('texto',r.texto,'quando',r.enviado,'todos',r.todos) ||
    case when mesa.mestre=usuario then jsonb_build_object('nomes',r.nomes) else '{}'::jsonb end
    order by r.numero desc),'[]') into historico
    from recados r where r.campanha=alvo and (mesa.mestre=usuario or pessoa=any(r.destinatarios));
  select coalesce(jsonb_agg(x order by n),'[]') into ordem
    from jsonb_array_elements(mesa.iniciativa) with ordinality e(x,n)
    where x->>'id' like 'extra-%' or exists(select from membros m where m.campanha=alvo and m.id::text=x->>'id');
  if not exists(select from jsonb_array_elements(ordem) x where x->>'id'=mesa.turno) then
    mesa.turno := ordem->0->>'id';
  end if;
  return resposta || jsonb_build_object('version',mesa.versao,'iniciativa',ordem,'turno',mesa.turno,
    'mensagens',historico,'fundoRev',mesa.fundo_rev) ||
    case when mesa.fundo_rev is not null and pedido->>'fundoRev'=mesa.fundo_rev::text
      then '{}'::jsonb else jsonb_build_object('fundo',mesa.fundo) end;
end $$;
revoke all on function agentes_mesas.conduzir(text,jsonb) from public, anon, service_role;
grant execute on function agentes_mesas.conduzir(text,jsonb) to authenticated;

create or replace function public.op_campanhas(acao text,pedido jsonb) returns jsonb
language sql security invoker set search_path='' as $$
  select agentes_mesas.conduzir(acao,pedido)
$$;
