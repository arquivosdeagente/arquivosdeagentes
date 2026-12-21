-- O papel authenticator usa safeupdate. Restringir as três escritas à linha única
-- do site, preservando os privilégios e o controle de acesso das funções.
create or replace function agentes_contas_private.publish(op text,p jsonb) returns text language plpgsql
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare opening timestamptz:=coalesce((p->>'starts')::timestamptz,now());
  closing timestamptz:=(p->>'ends')::timestamptz; ref uuid; who uuid:=(p->>'recipient')::uuid;
begin
  if closing<=opening or closing<=now() or coalesce(length(trim(p->>'title')),0) not between 1 and 120
    or coalesce(length(trim(p->>'body')),0) not between 1 and 2000 then raise exception 'Confira título, texto e período'; end if;
  if op='schedule' then
    if (p->>'progress')::int not between 0 and 100 or length(p->>'reason')>500
      or (p->>'eta')::timestamptz<=opening then raise exception 'Previsão ou progresso inválido'; end if;
    update site set maintenance=true,starts=opening,ends=closing,
      plan=jsonb_build_object('title',p->>'title','body',p->>'body','reason',p->>'reason',
        'progress',(p->>'progress')::int,'countdown',coalesce((p->>'countdown')::boolean,false),
        'eta',(p->>'eta')::timestamptz,'advance',coalesce((p->>'advance')::boolean,false)) where singleton;
    update notices set cancelled=true where kind='scheduled' and ends>now();
    if opening>now() and (p->>'advance')::boolean then
      insert into notices(kind,mode,title,body,starts,ends) values ('scheduled','banner','Manutenção programada',
        'Início em '||to_char(opening at time zone 'America/Sao_Paulo','DD/MM/YYYY HH24:MI')||
        ' (Brasília). Salve suas fichas. '||(p->>'body'),now(),opening);
    end if;
    return 'site';
  end if;
  if p->>'mode' not in ('banner','toast','modal') or p->>'kind' not in
     ('global','individual','news','update','fix','maintenance','emergency')
    or (who is null)<>(p->>'kind'<>'individual') then raise exception 'Formato ou destinatário inválido'; end if;
  if who is not null and not exists(select from directory where id=who and priority<(my_role()).priority)
    then raise insufficient_privilege; end if;
  insert into notices(recipient,kind,mode,title,body,starts,ends)
    values(who,p->>'kind',p->>'mode',p->>'title',p->>'body',opening,closing) returning id into ref;
  return ref::text;
end $$;

create or replace function public.op_dev(op text,p jsonb default '{}') returns jsonb language plpgsql security definer
set search_path=pg_catalog,agentes_contas_private,pg_temp as $$
declare me roles; cap text; ref text:=left(p->>'id',128); answer jsonb:='{"ok":true}';
  note text; grants text[]; selected reports; cfg jsonb;
begin
  if not live() or auth.jwt()->>'aal' is distinct from 'aal2' then raise insufficient_privilege; end if;
  me:=my_role();
  if me.priority<=1 or (paused() and not can_do('bypass')) then raise insufficient_privilege; end if;
  if op='open' then
    insert into audit(action,target) values('open',me.name);
    return jsonb_build_object('tier',me.name,'priority',me.priority,'permissions',me.permissions);
  end if;
  cap:=case
    when op in ('ban','suspend','release') then 'moderate'
    when op in ('schedule','reopen','plan') then 'maintenance'
    when op in ('publish','cancel') then 'news'
    when op in ('resolve') then 'reports'
    when op='inspect' then 'sheets'
    when op='configure' then 'settings'
    when op='roles' then 'permissions'
    else op end;
  if not can_do(cap) or p is null or jsonb_typeof(p)<>'object' or octet_length(p::text)>20000 then raise insufficient_privilege; end if;
  if (op in ('assign','delete','sessions','ban','suspend','release','reset','warn') and not can_do('accounts'))
    or (op='reset' and not can_do('email'))
    or (op in ('inspect','restore','reports','resolve') and not can_do('sheets'))
    then raise insufficient_privilege; end if;
  if op='stats' then return metrics(p);
  elsif op in ('accounts','sheets','audit','reports','news') then return listing(op,p);
  elsif op='plan' then
    return (select plan||jsonb_build_object('starts',starts,'ends',ends,'enabled',maintenance and
      (ends is null or ends>now()),'paused',paused()) from site);
  elsif op='settings' then return (select settings from site);
  elsif op='roles' then return (select jsonb_agg(to_jsonb(r) order by priority desc) from roles r);
  end if;

  -- A autorização é reavaliada sob trava para mutações entre administradores.
  perform 1 from site for update;
  me:=my_role();
  if not can_do(cap) or (paused() and not can_do('bypass')) then raise insufficient_privilege; end if;
  begin
    if op in ('assign','delete','sessions','ban','suspend','release','reset','warn') then
      answer:=change_member(op,p,me);
      note:=case when op='assign' then p->>'tier' when op='suspend' then p->>'until' end;
    elsif op in ('restore','inspect') then
      answer:=change_sheet(op,p);
      note:=left(p->>'reason',500);
    elsif op='permissions' then
      select coalesce(array_agg(distinct v),'{}') into grants from jsonb_array_elements_text(p->'grants') v;
      if (grants && array['email','moderate','assign','delete','sessions','reset','warn'] and not 'accounts'=any(grants))
          or ('reset'=any(grants) and not 'email'=any(grants))
          or (grants && array['private','restore','reports'] and not 'sheets'=any(grants))
          or ('export'=any(grants) and not 'audit'=any(grants))
          or ('maintenance'=any(grants) and not 'bypass'=any(grants))
        then raise exception 'Permissões dependentes. Confira as permissões de consulta e acesso.'; end if;
      update roles set permissions=grants where name=ref and priority between 1 and 4 and grants<@allowed;
      if not found then raise insufficient_privilege; end if;
      note:=array_to_string(grants,',');
    elsif op='configure' then
      cfg:=jsonb_build_object('signup',(p->>'signup')::boolean,'maximum',(p->>'maximum')::int,
        'sharing',(p->>'sharing')::boolean,'backups',(p->>'backups')::boolean,'reports',(p->>'reports')::boolean,
        'experimental',(p->>'experimental')::boolean,'welcome',left(p->>'welcome',500),'version',left(p->>'version',60));
      if cfg<>jsonb_strip_nulls(cfg) or (cfg->>'maximum')::int not between 1 and 500 then raise exception 'Configuração inválida'; end if;
      update site set settings=cfg where singleton;
      ref:='site';
    elsif op in ('publish','schedule') then ref:=publish(op,p);
    elsif op='reopen' then
      update site set maintenance=false,starts=null,ends=null where singleton;
      update notices set cancelled=true where kind='scheduled' and ends>now();
      ref:='site';
    elsif op='cancel' then
      update notices set cancelled=true where id=ref::uuid and not cancelled;
      if not found then raise exception 'Comunicado indisponível'; end if;
    elsif op='resolve' then
      select * into selected from reports where id=ref::uuid and resolution is null for update;
      if not found or coalesce(p->>'decision','') not in ('hide','dismiss') then raise exception 'Denúncia inválida'; end if;
      if p->>'decision'='hide' then
        perform 1 from agentes_private.cota for update;
        update agentes_private.fichas set publica=false,atualizada=now() where codigo=selected.code;
      end if;
      update reports set resolution=p->>'decision' where id=selected.id;
      note:=selected.code||' • '||(p->>'decision');
    elsif op='export' and can_do('audit') then
      answer:=listing('audit',p);
    else raise insufficient_privilege; end if;
    insert into audit(action,target,reason) values(op,coalesce(ref,'central'),note);
    return answer;
  exception when others then
    insert into audit(action,target,result) values(op,coalesce(ref,'central'),sqlstate);
    return jsonb_build_object('error',case when sqlstate='P0001' then sqlerrm
      when sqlstate='42501' then 'Operação sem autorização' else 'Operação recusada. Confira os dados.' end);
  end;
end $$;
