-- A permissão pertence ao backup, fora do JSON enviado pelos jogadores.
-- Preserva o código, a chave, o conteúdo e a versão de todos os registros existentes.
set local lock_timeout = '4s';
alter table agentes_private.fichas add column somente_leitura boolean not null default false;

create or replace function agentes_private.agentes_backup_v1(
  acao text, codigo_busca text, hash_dono text, dados jsonb,
  privacidade boolean, base_versao integer, revisao integer, candidatos text[]
) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  r agentes_private.fichas%rowtype;
  q agentes_private.cota%rowtype;
  dono boolean := false;
  modo text := acao;
  leitura boolean;
  candidato text;
  limite_data timestamptz := date_trunc('minute', now());
  bytes_delta bigint := 0;
  removidos bigint := 0;
  resumo jsonb;
  nao_encontrada constant jsonb := '{"status":404,"body":{"erro":"Ficha não encontrada ou acesso privado."}}';
  cheia constant jsonb := '{"status":507,"body":{"erro":"Limite de armazenamento atingido. O salvamento local e JSON continuam disponíveis."}}';
begin
  -- Os modos de publicação passam pelas mesmas verificações de uma edição.
  if modo in ('leitura','colaborar') then
    acao := 'editar';
    privacidade := true;
  end if;
  if acao is null or acao not in ('criar','ler','editar','listar','revisao') then
    return '{"status":405,"body":{"erro":"Método não permitido."}}';
  end if;

  -- A mesma fila protege a cota e serializa alterações de versões.
  if acao in ('criar','editar') then
    if dados is null or jsonb_typeof(dados) <> 'object' or octet_length(dados::text) > 4 * 1024 * 1024 then
      return '{"status":422,"body":{"erro":"Ficha inválida ou maior que 4 MiB."}}';
    end if;
    select * into q from agentes_private.cota where unica for update;
  end if;

  if acao = 'criar' then
    if hash_dono is null or hash_dono !~ '^[a-f0-9]{64}$' then
      return '{"status":400,"body":{"erro":"Chave inválida."}}';
    end if;
    select * into r from agentes_private.fichas where chave_hash = hash_dono;
    if found then
      resumo := jsonb_build_object('codigo',r.codigo,'versao',r.versao,'publica',r.publica,
        'somenteLeitura',r.publica and r.somente_leitura,
        'proprietario',true,'criada',r.criada,'atualizada',r.atualizada);
      if r.ficha = dados then
        return jsonb_build_object('status',201,'body',resumo);
      end if;
      return jsonb_build_object('status',409,'body',resumo ||
        '{"erro":"O primeiro envio foi salvo. Recupere a versão antes de atualizar."}'::jsonb);
    end if;
    bytes_delta := 2::bigint * octet_length(dados::text);
    if q.registros >= 500 or q.total_bytes + bytes_delta > 128::bigint * 1024 * 1024 then
      return cheia;
    end if;
    if q.minuto >= limite_data and q.criadas >= 30 then
      return '{"status":429,"body":{"erro":"Aguarde um minuto antes de gerar outro código."}}';
    end if;
    foreach candidato in array coalesce(candidatos, '{}'::text[]) loop
      insert into agentes_private.fichas (codigo,chave_hash,publica,ficha)
        values (candidato,hash_dono,coalesce(privacidade,false),dados)
        on conflict (codigo) do nothing returning * into r;
      exit when found;
    end loop;
    if r.id is null then
      return '{"status":503,"body":{"erro":"Tente gerar o código novamente."}}';
    end if;
    update agentes_private.cota set total_bytes = total_bytes + bytes_delta,
      registros = registros + 1, criadas = case when minuto < limite_data then 1 else criadas + 1 end,
      minuto = limite_data where unica;
    dono := true;
  else
    select * into r from agentes_private.fichas where codigo = codigo_busca for share;
    if not found then return nao_encontrada; end if;
    dono := hash_dono is not null and hash_dono = r.chave_hash;
    if not dono and (not r.publica or hash_dono is not null) then return nao_encontrada; end if;
  end if;

  resumo := jsonb_build_object('codigo',r.codigo,'versao',r.versao,'publica',r.publica,
        'somenteLeitura',r.publica and r.somente_leitura,
    'proprietario',dono,'criada',r.criada,'atualizada',r.atualizada);

  if acao = 'ler' then
    return jsonb_build_object('status',200,'body',resumo || jsonb_build_object('ficha',r.ficha));
  elsif acao = 'listar' then
    if not dono then return nao_encontrada; end if;
    return jsonb_build_object('status',200,'body',jsonb_build_object('versoes',coalesce((
      select jsonb_agg(jsonb_build_object('versao',h.versao,'data',h.data) order by h.versao desc)
      from agentes_private.historico h where h.id = r.id
    ), '[]'::jsonb)));
  elsif acao = 'revisao' then
    if not dono then return nao_encontrada; end if;
    select h.ficha into dados from agentes_private.historico h where h.id = r.id and h.versao = revisao;
    if not found then return nao_encontrada; end if;
    return jsonb_build_object('status',200,'body',jsonb_build_object('versao',revisao,'ficha',dados));
  elsif acao = 'editar' then
    if not dono and privacidade is not null then
      return '{"status":403,"body":{"erro":"Somente o proprietário pode alterar a privacidade."}}';
    end if;
    if not dono and r.somente_leitura then
      return '{"status":403,"body":{"somenteLeitura":true,"erro":"Somente leitura. Suas alterações ficam na cópia local."}}';
    end if;
    -- Clientes antigos e salvamentos automáticos nunca ampliam o acesso de leitura.
    leitura := case
      when modo = 'leitura' then true
      when modo = 'colaborar' or privacidade is false then false
      else r.somente_leitura end;
    if base_versao is distinct from r.versao then
      return jsonb_build_object('status',409,'body',
        jsonb_build_object('erro','Há uma versão mais recente.','versaoAtual',r.versao));
    end if;
    if dados = r.ficha and coalesce(privacidade,r.publica) = r.publica
       and leitura = r.somente_leitura then
      return jsonb_build_object('status',200,'body',resumo);
    end if;
    select coalesce(sum(octet_length(h.ficha::text)),0) into removidos
      from agentes_private.historico h where h.id = r.id and h.versao <= r.versao + 1 - 50;
    bytes_delta := 2::bigint * octet_length(dados::text) - octet_length(r.ficha::text) - removidos;
    if q.total_bytes + bytes_delta > 128::bigint * 1024 * 1024 then return cheia; end if;
    update agentes_private.cota set total_bytes = total_bytes + bytes_delta where unica;
    update agentes_private.fichas set ficha = dados, somente_leitura = leitura, publica = coalesce(privacidade,r.publica),
      atualizada = clock_timestamp(), versao = r.versao + 1 where id = r.id returning * into r;
    delete from agentes_private.historico h where h.id = r.id and h.versao <= r.versao - 50;
    resumo := jsonb_build_object('codigo',r.codigo,'versao',r.versao,'publica',r.publica,
        'somenteLeitura',r.publica and r.somente_leitura,
      'proprietario',dono,'criada',r.criada,'atualizada',r.atualizada);
  end if;

  insert into agentes_private.historico (id,versao,data,ficha) values (r.id,r.versao,r.atualizada,r.ficha);
  return jsonb_build_object('status',case when acao = 'criar' then 201 else 200 end,'body',resumo);
end;
$$;
create or replace function public.agentes_backup_v1(acao text,codigo_busca text,hash_dono text,dados jsonb,
  privacidade boolean,base_versao integer,revisao integer,candidatos text[]) returns jsonb
language plpgsql security definer set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare cfg jsonb; response jsonb;
begin
  select settings into cfg from site;
  if paused() or (not (cfg->>'backups')::boolean and acao in ('criar','editar','leitura','colaborar')) or
     (not (cfg->>'sharing')::boolean and (hash_dono is null or privacidade is true or acao in ('leitura','colaborar'))) then
    return '{"status":503,"body":{"erro":"Serviço pausado pela administração."}}';
  end if;
  response:=agentes_private.agentes_backup_v1(acao,codigo_busca,hash_dono,dados,privacidade,base_versao,revisao,candidatos);
  if response->>'status' in ('409','507') and not exists (select from audit where action='backup.sync' and target is not distinct from codigo_busca and stamp>now()-interval '1 minute') then
    insert into audit(action,target,result) values('backup.sync',codigo_busca,response->>'status');
  end if;
  return response;
end $$;

revoke execute on function agentes_private.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[])
  from public, anon, authenticated, service_role;
revoke execute on function public.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[])
  from public, anon, authenticated;
grant execute on function public.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[])
  to service_role;
