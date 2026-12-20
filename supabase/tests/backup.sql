begin;

do $$
declare
  k text := repeat('a', 64);
  item jsonb := '{"personagem":"Agente fictícia"}';
  alterada jsonb := '{"personagem":"Agente fictícia","notas":"revisão"}';
  x jsonb;
begin
  x := public.agentes_backup_v1('criar',null,k,item,null,null,null,array['FICTICIO01']);
  if x->>'status' <> '201' or x->'body'->>'publica' <> 'false' then raise exception 'criação: %',x; end if;
  x := public.agentes_backup_v1('criar',null,k,item,null,null,null,array['FICTICIO02']);
  if x->'body'->>'codigo' <> 'FICTICIO01' then raise exception 'idempotência: %',x; end if;
  x := public.agentes_backup_v1('ler','FICTICIO01',null,null,null,null,null,null);
  if x->>'status' <> '404' then raise exception 'privacidade: %',x; end if;
  x := public.agentes_backup_v1('editar','FICTICIO01',k,item,true,1,null,null);
  if x->'body'->>'versao' <> '2' then raise exception 'publicação: %',x; end if;
  x := public.agentes_backup_v1('editar','FICTICIO01',null,alterada,false,2,null,null);
  if x->>'status' <> '403' then raise exception 'permissão de visitante: %',x; end if;
  x := public.agentes_backup_v1('editar','FICTICIO01',null,alterada,null,2,null,null);
  if x->'body'->>'versao' <> '3' then raise exception 'colaboração: %',x; end if;
  x := public.agentes_backup_v1('editar','FICTICIO01',null,item,null,2,null,null);
  if x->>'status' <> '409' then raise exception 'conflito: %',x; end if;
  x := public.agentes_backup_v1('listar','FICTICIO01',null,null,null,null,null,null);
  if x->>'status' <> '404' then raise exception 'histórico público: %',x; end if;
  x := public.agentes_backup_v1('revisao','FICTICIO01',k,null,null,null,1,null);
  if x->'body'->'ficha' <> item then raise exception 'restauração: %',x; end if;
  for v in 3..54 loop
    x := public.agentes_backup_v1('editar','FICTICIO01',k,jsonb_build_object('v',v),null,v,null,null);
    if x->'body'->>'versao' <> (v + 1)::text then raise exception 'revisão: %',x; end if;
  end loop;
  x := public.agentes_backup_v1('listar','FICTICIO01',k,null,null,null,null,null);
  if jsonb_array_length(x->'body'->'versoes') <> 50 then raise exception 'retenção: %',x; end if;
  if not exists (
    select from agentes_private.cota c where c.total_bytes =
      (select sum(octet_length(f.ficha::text)) from agentes_private.fichas f) +
      (select sum(octet_length(h.ficha::text)) from agentes_private.historico h)
  ) then raise exception 'contagem da cota'; end if;
  if has_schema_privilege('anon','agentes_private','USAGE') or
     has_function_privilege('anon','public.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[])','EXECUTE') or
     has_function_privilege('authenticated','public.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[])','EXECUTE') or
     not has_function_privilege('service_role','public.agentes_backup_v1(text,text,text,jsonb,boolean,integer,integer,text[])','EXECUTE')
    then raise exception 'concessões do banco incorretas'; end if;
end $$;

rollback;
