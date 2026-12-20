begin;

create schema agentes_private;
revoke all on schema agentes_private from public, anon, authenticated, service_role;

create table agentes_private.fichas (
  id uuid primary key default gen_random_uuid(),
  codigo text unique not null check (codigo ~ '^[A-Z0-9]{10}$'),
  chave_hash text unique not null check (chave_hash ~ '^[a-f0-9]{64}$'),
  publica boolean not null default false,
  versao integer not null default 1 check (versao > 0),
  criada timestamptz not null default now(),
  atualizada timestamptz not null default now(),
  ficha jsonb not null check (jsonb_typeof(ficha) = 'object')
);

create table agentes_private.historico (
  id uuid not null references agentes_private.fichas(id) on delete cascade,
  versao integer not null,
  data timestamptz not null,
  ficha jsonb not null,
  primary key (id, versao)
);

-- Limites compartilhados entre instâncias da função. A contagem considera JSON
-- não comprimido; também limita o número de registros e a criação por minuto.
create table agentes_private.cota (
  unica boolean primary key default true check (unica),
  total_bytes bigint not null default 0 check (total_bytes >= 0),
  registros integer not null default 0,
  minuto timestamptz not null default now(),
  criadas integer not null default 0
);
insert into agentes_private.cota default values;

alter table agentes_private.fichas enable row level security;
alter table agentes_private.historico enable row level security;
alter table agentes_private.cota enable row level security;
revoke all on all tables in schema agentes_private from public, anon, authenticated, service_role;

create function public.agentes_backup_v1(
  acao text, codigo_busca text, hash_dono text, dados jsonb,
  privacidade boolean, base_versao integer, revisao integer, candidatos text[]
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r agentes_private.fichas%rowtype;
  q agentes_private.cota%rowtype;
  dono boolean := false;
  candidato text;
  limite_data timestamptz := date_trunc('minute', now());
  bytes_delta bigint := 0;
  removidos bigint := 0;
  resumo jsonb;
  nao_encontrada constant jsonb := '{"status":404,"body":{"erro":"Ficha não encontrada ou acesso privado."}}';
  cheia constant jsonb := '{"status":507,"body":{"erro":"Limite de armazenamento atingido. O salvamento local e JSON continuam disponíveis."}}';
begin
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
    select * into r from agentes_private.fichas where codigo = codigo_busca;
    if not found then return nao_encontrada; end if;
    dono := hash_dono is not null and hash_dono = r.chave_hash;
    if not dono and (not r.publica or hash_dono is not null) then return nao_encontrada; end if;
  end if;

  resumo := jsonb_build_object('codigo',r.codigo,'versao',r.versao,'publica',r.publica,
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
    if base_versao is distinct from r.versao then
      return jsonb_build_object('status',409,'body',
        jsonb_build_object('erro','Há uma versão mais recente.','versaoAtual',r.versao));
    end if;
    if dados = r.ficha and coalesce(privacidade,r.publica) = r.publica then
      return jsonb_build_object('status',200,'body',resumo);
    end if;
    select coalesce(sum(octet_length(h.ficha::text)),0) into removidos
      from agentes_private.historico h where h.id = r.id and h.versao <= r.versao + 1 - 50;
    bytes_delta := 2::bigint * octet_length(dados::text) - octet_length(r.ficha::text) - removidos;
    if q.total_bytes + bytes_delta > 128::bigint * 1024 * 1024 then return cheia; end if;
    update agentes_private.cota set total_bytes = total_bytes + bytes_delta where unica;
    update agentes_private.fichas set ficha = dados, publica = coalesce(privacidade,r.publica),
      atualizada = clock_timestamp(), versao = r.versao + 1 where id = r.id returning * into r;
    delete from agentes_private.historico h where h.id = r.id and h.versao <= r.versao - 50;
    resumo := jsonb_build_object('codigo',r.codigo,'versao',r.versao,'publica',r.publica,
      'proprietario',dono,'criada',r.criada,'atualizada',r.atualizada);
  end if;

  insert into agentes_private.historico (id,versao,data,ficha) values (r.id,r.versao,r.atualizada,r.ficha);
  return jsonb_build_object('status',case when acao = 'criar' then 201 else 200 end,'body',resumo);
end;
$$;
revoke execute on function public.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[])
  from public, anon, authenticated;
grant execute on function public.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[])
  to service_role;

commit;
