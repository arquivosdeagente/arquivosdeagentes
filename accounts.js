import { authConfig } from './account-config.js';

const archive = window.OP_ACCOUNT_ARCHIVE;
if (archive && authConfig.key) {
  const css=document.createElement('link');
  css.rel='stylesheet'; css.href='./accounts.css?v=41ce101d'; document.head.append(css);
  const sdk=document.createElement('script');
  sdk.src='./vendor/supabase.min.js';
  sdk.addEventListener('load', () => start(window.supabase.createClient(authConfig.url,authConfig.key,{
    auth:{flowType:'pkce',storageKey:'op-account-auth-v1'},
  })));
  document.head.append(sdk);
}

async function start(db) {
  await archive.ready;
  const button=document.createElement('button');
  button.id='op-account-open'; button.type='button'; button.textContent='Entrar';
  const dialog=document.createElement('dialog');
  dialog.id='op-account-dialog'; dialog.setAttribute('aria-labelledby','op-account-title');
  const block=document.createElement('div');
  block.id='op-maintenance'; block.hidden=true;
  block.innerHTML=`<div class="op-notice">
    <b>ARQUIVOS DE AGENTES</b>
    <h1>Site em manutenção</h1>
    <p>O acesso às fichas está temporariamente pausado. Esta tela fecha automaticamente quando o site voltar.</p>
    <div class="op-actions"><button type="button">Entrar na conta</button></div>
    <small role="status">Verificação automática a cada 30 segundos</small>
  </div>`;
  document.querySelector('#archive .archive-tools .archive-heading-bar').append(button);
  document.body.append(block,dialog);

  let guest, actor=null, scope=null, admin=false, maintenance=false, pending=null, conflict=false;
  let version=0, timer, saving=null, epoch=0, page=0, message='', tab='account';
  let operation=Promise.resolve();
  function enqueue(session) {
    const next=operation.then(()=>activate(session));
    operation=next.catch(()=>{});
    return next;
  }
  const key=id=>'op-account-draft-v1:'+id;
  const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text||''});
  function action(label,fn) {
    const b=node('button',label); b.type='button';
    b.addEventListener('click',async()=>{
      b.disabled=true;
      try { await fn(); } catch (e) { say(errorText(e)); }
      finally { b.disabled=false; }
    });
    return b;
  }
  function errorText(e) {
    if (e?.code==='22023') return 'O arquivo está maior do que o limite da conta. Exporte o JSON para guardar uma cópia.';
    if (e?.code==='42501') return 'Acesso indisponível. Confira a conta e o estado de manutenção.';
    if (e?.code==='invalid_credentials') return 'E-mail ou senha incorretos.';
    if (e?.code==='email_not_confirmed') return 'Confira o e-mail para confirmar a conta antes de entrar.';
    if (e?.code==='email_address_not_authorized') return 'O envio de e-mails ainda não está configurado no site.';
    return 'Não foi possível concluir. Verifique a conexão e tente novamente.';
  }
  function say(text) {
    message=text;
    const status=dialog.querySelector('[role=status]');
    if (status) status.textContent=text;
  }
  async function rpc(name,args) {
    const {data,error}=await db.rpc('op_account_'+name,args);
    if(error) throw error;
    return data;
  }
  function paint() {
    if (!maintenance || admin) block.hidden=true;
    else {
      archive.blockSheetDialog();
      block.hidden=false;
    }
    // Keep the public sheet controls inaccessible to keyboard/AT while paused.
    for (const el of [document.getElementById('archive'),document.querySelector('.stage')]) {
      if (!el) continue;
      if (!block.hidden) {
        if (!el.hasAttribute('data-op-was-inert'))
          el.setAttribute('data-op-was-inert',String(el.inert));
        el.inert=true;
      } else if(el.hasAttribute('data-op-was-inert')) {
        el.inert=el.getAttribute('data-op-was-inert')==='true';
        el.removeAttribute('data-op-was-inert');
      }
    }
    button.textContent=actor?'Minha conta':'Entrar';
    button.hidden=!block.hidden;
  }
  async function refresh() {
    const data=await rpc('status');
    admin=data?.admin===true; maintenance=data?.maintenance===true;
    paint();
    block.querySelector('button:last-child').textContent=actor?'Minha conta':'Entrar na conta';
    if(!admin && tab==='admin'){tab='account';draw();}
  }
  function readDraft(id) {
    try { const d=JSON.parse(localStorage.getItem(key(id)));
      return d && Number.isInteger(d.version) && Array.isArray(d.data?.slots) ? d : null;
    } catch { return null; }
  }
  function storeDraft(id,draft) {
    try {
      if(draft) localStorage.setItem(key(id),JSON.stringify(draft));
      else localStorage.removeItem(key(id));
    } catch { if(draft) say('Sem espaço neste navegador. Exporte o JSON antes de fechar.'); }
  }
  window.OP_ACCOUNT_DRAFT=(id,json)=>{
    if(id!==scope || !actor || actor.id!==id) return;
    const data=JSON.parse(json);
    pending={version,data:{activeId:data.activeId,slots:data.slots,deleted:data.deleted}};
    storeDraft(id,pending);
    clearTimeout(timer);
    if(!conflict) timer=setTimeout(sync,900);
  };
  async function sync() {
    clearTimeout(timer);
    if(saving) { await saving; if(pending&&!conflict) return sync(); return; }
    if(!actor || !pending || conflict || !scope) return;
    const id=actor.id, snapshot=pending, mark=epoch;
    saving=(async()=>{
      try {
        const result=await rpc('save',{expected_version:version,archive_data:snapshot.data});
        if(mark!==epoch) return;
        if(result?.conflict) {
          conflict=true;
          say('Outra sessão salvou antes. Seu rascunho foi preservado. Baixe o JSON antes de recarregar a versão da conta.');
          if(dialog.open) draw();
          return;
        }
        if(!Number.isInteger(result?.version)) throw new Error('invalid save response');
        version=result.version;
        if(pending===snapshot) pending=null;
        if(pending) pending.version=version;
        storeDraft(id,pending);
        say(pending?'Salvando…':'Fichas salvas na conta.');
      } catch(e) { if(mark===epoch) say(errorText(e)+' Suas alterações ainda não foram enviadas.'); }
    })();
    try { await saving; } finally { saving=null; }
  }
  function download(data,name='fichas-da-conta.json') {
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const a=Object.assign(document.createElement('a'),{href:url,download:name}); a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function activate(session) {
    const next=session?.user||null;
    if((next?.id||null)===(actor?.id||null) && (!next || scope===next.id)) { await refresh(); return; }
    const mark=++epoch;
    clearTimeout(timer); archive.flush();
    if(scope) {
      scope=null; pending=null; conflict=false; version=0;
      archive.switchTo(null,guest); guest=null;
    }
    actor=next; tab='account'; page=0; admin=false; message=''; if(dialog.open) draw();
    await refresh();
    if(mark!==epoch) return;
    if(actor && (!maintenance||admin)) {
      const remote=await rpc('read');
      if(mark!==epoch) return;
      archive.flush();
      guest=archive.snapshot();
      version=remote.version;
      const draft=readDraft(actor.id);
      conflict=!!draft && draft.version!==version;
      pending=draft;
      scope=actor.id;
      archive.switchTo(scope,draft?.data||remote.document||archive.fresh());
      if(pending&&!conflict) sync();
      say(conflict?'Há um rascunho local e uma versão mais recente na conta. Exporte o rascunho antes de recarregar.':'Fichas da conta abertas.');
    }
    paint(); if(dialog.open) draw();
  }

  function draw() {
    dialog.classList.toggle('op-dev',tab==='admin'&&admin);
    dialog.replaceChildren();
    const close=action('Fechar',()=>dialog.close());close.className='op-close';
    const title=node('h2',tab==='admin'?'Painel Dev':actor?'Minha conta':'Entrar na conta');title.id='op-account-title';
    dialog.append(title,close);
    const content=node('section');
    const status=node('p',message);status.setAttribute('role','status');
    dialog.append(content,status);
    if(!actor) {
      const form=node('form');
      const email=Object.assign(node('input'),{type:'email',required:true,autocomplete:'email',maxLength:254});
      const pass=Object.assign(node('input'),{type:'password',required:true,autocomplete:'current-password',maxLength:128});
      const labelE=node('label','E-mail');labelE.append(email);
      const labelP=node('label','Senha');labelP.append(pass);
      const submit=node('button','Entrar');submit.type='submit';
      form.append(labelE,labelP,submit);
      form.addEventListener('submit',async e=>{
        e.preventDefault();submit.disabled=true;say('Entrando…');
        try {
          const {error,data}=await db.auth.signInWithPassword({email:email.value.trim(),password:pass.value});
          pass.value='';if(error) throw error;
          await enqueue(data.session);
        } catch(err) {say(errorText(err));}
        finally {submit.disabled=false;}
      });
      if(authConfig.allowSignup) {
        form.append(action('Criar conta',async()=>{
          if(!form.reportValidity()) return;
          if(pass.value.length<12) return say('Crie uma senha com pelo menos 12 caracteres.');
          const {error}=await db.auth.signUp({email:email.value.trim(),password:pass.value,
            options:{emailRedirectTo:new URL('./',location.href).href}});
          pass.value='';if(error) throw error;
          say('Se o endereço puder ser cadastrado, você receberá um link para confirmar.');
        }));
      }
      content.append(form);
      return;
    }
    if(tab==='admin'&&admin) {
      content.append(action('Voltar à conta',()=>{tab='account';draw();}));
      content.append(action('Atualizar painel',draw));
      const results=node('section','Carregando contas…');content.append(results);
      showAdmin(results).catch(e=>{if(results.isConnected)results.textContent=errorText(e);});
      return;
    }
    content.append(node('p',actor.email||'Conta autenticada'));
    if(admin) content.append(action('Abrir painel Dev',()=>{tab='admin';page=0;draw();}));
    if(scope) {
      content.append(action('Copiar fichas deste navegador para a conta',()=>{
        if(!guest) return;
        if(confirm('Copiar as fichas locais para a conta sem apagar os originais?')) {
          const n=archive.copyFrom(guest);say(n+' ficha(s) copiada(s).');
        }
      }));
      content.append(action('Salvar agora',async()=>{archive.flush();await sync();if(!pending) say('Nenhuma alteração pendente.');}));
      content.append(action('Exportar fichas da conta',()=>download(archive.snapshot())));
      if(conflict) content.append(action('Exportar rascunho e carregar versão da conta',async()=>{
        if(!confirm('Baixar seu rascunho em JSON e abrir a versão que já está na conta?'))return;
        const r=await rpc('read');download(archive.snapshot(),'rascunho-da-conta.json');
        pending=null;conflict=false;version=r.version;storeDraft(scope,null);
        archive.switchTo(scope,r.document||archive.fresh());draw();say('Versão da conta carregada.');
      }));
    }
    if(maintenance&&!admin) content.append(node('p','O site está em manutenção.'));
    content.append(action('Sair',async()=>{
      archive.flush();await sync();
      if(pending) return say('Ainda há alterações não enviadas. Exporte o JSON e resolva a sincronização antes de sair.');
      const {error}=await db.auth.signOut({scope:'local'});if(error) throw error;
      await enqueue(null);say('Você saiu da conta.');
    }));
  }
  async function showAdmin(target) {
    const data=await rpc('admin',{page_offset:page});
    if(!target.isConnected) return;
    target.replaceChildren();
    const stats=node('div');stats.className='op-grid';
    for(const [label,value] of [['Confirmadas',data.accounts],['Com login',data.signed_in],['Sem login',data.accounts-data.signed_in]]) {
      const card=node('div');card.append(node('strong',String(value)),node('small',label));stats.append(card);
    }
    const state=node('div');state.className='op-state';
    state.append(node('strong',data.maintenance?'● Em manutenção':'● Site disponível'),
      node('p',data.maintenance?'Somente contas Dev podem acessar as fichas.':'Visitantes podem acessar o site.'));
    const controls=node('div');controls.className='op-actions';
    const toggle=action(data.maintenance?'Reabrir site':'Ativar manutenção',async()=>{
      const next=!data.maintenance;
      if(!confirm(next?'Bloquear o acesso dos visitantes até a reabertura?':'Liberar o site para todos?'))return;
      await rpc('maintenance',{new_state:next});
      await refresh();draw();say(maintenance?'Manutenção ativada.':'Site reaberto.');
    });
    const preview=action('Ver prévia',()=>{
      const sample=block.firstElementChild.cloneNode(true);
      sample.querySelector('.op-actions').remove();
      sample.querySelector('small').textContent='Prévia • nenhuma alteração no site';
      sample.append(action('Voltar ao painel',draw));
      target.replaceChildren(sample);
    });
    controls.append(toggle,preview);state.append(controls);
    const search=Object.assign(node('input'),{type:'search',placeholder:'Buscar por e-mail nesta página'});
    search.setAttribute('aria-label',search.placeholder);
    const filter=node('select');filter.setAttribute('aria-label','Histórico de login');
    ['Todos os acessos','Já entraram','Nunca entraram'].forEach(t=>filter.add(new Option(t)));
    const list=node('ul'),count=node('small');
    function render(){
      list.replaceChildren();
      for(const user of data.users) {
        if(!(user.email||'').toLowerCase().includes(search.value.trim().toLowerCase()))continue;
        if(filter.selectedIndex && !!user.last_sign_in_at!==(filter.selectedIndex===1))continue;
        const li=node('li',user.email||'Sem e-mail');
        li.append(node('small',user.last_sign_in_at?'Último login em '+new Date(user.last_sign_in_at).toLocaleString('pt-BR'):'Nenhum login registrado'));list.append(li);
      }
      count.textContent=list.children.length?list.children.length+' de '+data.users.length+' nesta página':'Nenhuma conta encontrada nesta página.';
    }
    search.oninput=filter.onchange=render;render();
    const nav=node('div');nav.className='op-actions';
    if(page>0)nav.append(action('Anterior',()=>{page-=30;draw();}));
    if(data.accounts>page+30)nav.append(action('Próxima',()=>{page+=30;draw();}));
    target.append(stats,state,node('h3','Contas • Página '+(page/30+1)),search,filter,count,list,nav);
  }
  const open=()=>{tab='account';draw();if(!dialog.open) dialog.showModal();};
  button.addEventListener('click',open);
  block.querySelector('button').addEventListener('click',open);
  block.querySelector('.op-actions').prepend(action('Verificar agora',async()=>{
    const status=block.querySelector('small');
    status.textContent='Verificando…';
    try {await recheck();status.textContent='Ainda em manutenção • '+new Date().toLocaleTimeString('pt-BR');}
    catch {status.textContent='Falha na conexão. Tente novamente.';}
  }));
  // Supabase's callback is synchronous; defer RPC calls until the auth lock is released.
  db.auth.onAuthStateChange((event,session)=>{
    if(['INITIAL_SESSION','SIGNED_OUT','SIGNED_IN','USER_UPDATED'].includes(event))
      setTimeout(()=>enqueue(session).catch(e=>say(errorText(e))),0);
  });
  async function recheck() {
    await refresh();
    if(actor && !scope && (!maintenance || admin)) {
      const {data}=await db.auth.getSession();
      if(data.session) await enqueue(data.session);
    }
  }
  setInterval(()=>recheck().catch(()=>{}),30000);
  addEventListener('online',()=>{ recheck().catch(()=>{});sync(); });
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible') recheck().catch(()=>{});
    else if(scope){ archive.flush();sync(); }
  });
}

