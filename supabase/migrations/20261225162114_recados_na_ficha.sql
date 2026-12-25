-- Consulta apenas os avisos do personagem aberto. O texto não passa pelo Realtime
-- e não faz parte do documento da ficha, das cópias ou do editor do mestre.
create function agentes_mesas.recados_ficha(dono uuid, ficha text, apos bigint) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  usuario uuid := agentes_contas_private.require_account();
begin
  if usuario is null or dono is distinct from usuario then raise insufficient_privilege; end if;
  return (
    with vinculos as (
      select m.id, m.campanha, c.dados->>'title' as titulo
      from agentes_mesas.membros m
      join agentes_mesas.campanhas c on c.id=m.campanha
      join agentes_contas_private.slots s on s.id=m.edicao
      where m.conta=usuario and c.mestre<>usuario and c.dados->>'archived'='false'
        and m.entrada_com_edicao is not null and m.agentes#>>'{0,ref}'=ficha
        and s.owner_id=usuario and s.slot_id=ficha and s.removed is null
    ), avisos as (
      select r.numero, v.titulo, r.texto, r.todos, r.enviado
      from vinculos v join agentes_mesas.recados r on r.campanha=v.campanha
      where v.id=any(r.destinatarios) and (apos is null or r.numero>apos)
      -- Na abertura basta o mais recente. Depois acompanhe a sequência do jogo.
      order by case when apos is null then -r.numero else r.numero end
      limit case when apos is null then 1 else 20 end
    )
    select jsonb_build_object(
      'vinculada', exists(select from vinculos),
      'mensagens', coalesce((select jsonb_agg(jsonb_build_object(
        'numero',numero::text,'titulo',titulo,'texto',texto,'todos',todos,'quando',enviado
      ) order by numero) from avisos), '[]'::jsonb)
    )
  );
end $$;
revoke all on function agentes_mesas.recados_ficha(uuid,text,bigint) from public,anon,service_role;
grant execute on function agentes_mesas.recados_ficha(uuid,text,bigint) to authenticated;

create function public.op_recados_ficha(dono uuid, ficha text, apos bigint) returns jsonb
language sql stable security invoker set search_path='' as $$
  select agentes_mesas.recados_ficha(dono,ficha,apos)
$$;
revoke all on function public.op_recados_ficha(uuid,text,bigint) from public,anon,service_role;
grant execute on function public.op_recados_ficha(uuid,text,bigint) to authenticated;
