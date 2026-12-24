-- Quem criou a campanha continua sendo o único mestre. Participações
-- anteriores à mudança permanecem sem novo acesso até a próxima entrada.
alter table agentes_mesas.membros add column entrada_com_edicao timestamptz;

create or replace function agentes_mesas.encerrar_edicao() returns trigger
language plpgsql set search_path='' as $$
begin
  if tg_table_name='campanhas' then
    update agentes_mesas.membros set edicao=null, concessao=null, entrada_com_edicao=null
      where campanha=new.id;
  else
    new.edicao:=null;
    new.concessao:=null;
  end if;
  return new;
end $$;

-- Só as funções abaixo podem chamar as rotinas anteriores. A entrada e o
-- vínculo são operações atômicas, sob o bloqueio da campanha usado por operar.
revoke execute on function agentes_mesas.operar(text,jsonb), agentes_mesas.ficha(text,jsonb)
  from public, anon, authenticated, service_role;

create function agentes_mesas.participar(acao text, pedido jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,agentes_mesas,pg_temp as $$
declare
  resposta jsonb;
  pessoa membros%rowtype;
  nova_entrada boolean := acao in ('entrar','retomar');
  ativa boolean;
  alvo uuid;
begin
  if acao is null then raise insufficient_privilege; end if;
  if nova_entrada and pedido->>'regra' is distinct from 'mestre-v1' then
    raise exception 'atualizar';
  end if;

  -- operar autentica a conta e identifica o mestre pelo criador gravado no
  -- banco, independentemente do papel, apelido ou membro enviado pelo cliente.
  resposta := operar(case when acao='retomar' then 'abrir' else acao end, pedido);
  if jsonb_typeof(resposta) is distinct from 'object' or resposta->>'owner'='true' then
    return resposta;
  end if;
  if resposta->>'archived'='true' then
    if nova_entrada then raise insufficient_privilege; end if;
    return resposta;
  end if;
  select * into strict pessoa from membros where campanha=(resposta->>'id')::uuid
    and conta=auth.uid();
  if nova_entrada and pessoa.entrada_com_edicao is null then
    if acao='retomar' and pedido->'version' is distinct from resposta->'version' then
      raise exception 'conflito';
    end if;
    update membros set entrada_com_edicao=clock_timestamp() where id=pessoa.id
      returning * into pessoa;
  end if;
  ativa := pessoa.entrada_com_edicao is not null;
  if (nova_entrada or acao='agentes') and jsonb_array_length(pessoa.agentes)>0 then
    if not ativa or pedido->>'regra' is distinct from 'mestre-v1' then raise exception 'atualizar'; end if;
    -- Sempre usar a ficha da própria conta e a instância ainda ativa.
    select id into alvo from agentes_contas_private.slots
      where owner_id=pessoa.conta and slot_id=pessoa.agentes#>>'{0,ref}' and removed is null;
    if not found then raise exception 'sincronizar'; end if;
    if alvo is distinct from pessoa.edicao then
      update membros set edicao=alvo, concessao=gen_random_uuid() where id=pessoa.id;
      if nova_entrada then
        update campanhas set versao=versao+1, atualizada=clock_timestamp() where id=pessoa.campanha;
        resposta:=operar('abrir',jsonb_build_object('id',pessoa.campanha,'conta',pessoa.conta));
      end if;
    end if;
  end if;
  return resposta || jsonb_build_object('retomar',not ativa);
end $$;

create function agentes_mesas.ficha_vinculada(acao text,pedido jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
  if acao in ('ler','salvar','permissoes') then
    return agentes_mesas.ficha(acao,pedido);
  end if;
  raise insufficient_privilege;
end $$;
revoke all on function agentes_mesas.participar(text,jsonb), agentes_mesas.ficha_vinculada(text,jsonb)
  from public, anon, service_role;
grant execute on function agentes_mesas.participar(text,jsonb), agentes_mesas.ficha_vinculada(text,jsonb)
  to authenticated;

create or replace function public.op_campanhas(acao text,pedido jsonb) returns jsonb
language sql security invoker set search_path='' as $$
  select agentes_mesas.participar(acao,pedido)
$$;
create or replace function public.op_ficha_mesa(acao text,pedido jsonb) returns jsonb
language sql security invoker set search_path='' as $$
  select agentes_mesas.ficha_vinculada(acao,pedido)
$$;
