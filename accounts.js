import { icon } from './portal/ui.js';
import { archiveAPI as archive } from './sheet/main.js';
import { maintenanceView, notices } from './public-state.js';
import { authConfig } from './account-config.js';

if (authConfig.key) {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = './accounts.css?v=refino';
  document.head.append(css);
  const sdk = document.createElement('script');
  sdk.src = './vendor/supabase.min.js';
  sdk.addEventListener('load', () =>
    start(
      window.supabase.createClient(authConfig.url, authConfig.key, {
        auth: { flowType: 'pkce', storageKey: 'op-account-auth-v1' },
      }),
    ),
  );
  document.head.append(sdk);
}

async function start(db) {
  await archive.ready;
  const button = document.createElement('button');
  button.id = 'op-account-open';
  button.type = 'button';
  button.textContent = 'Entrar';
  const dialog = document.createElement('dialog');
  dialog.id = 'op-account-dialog';
  dialog.setAttribute('aria-labelledby', 'op-account-title');
  const block = document.createElement('div');
  block.id = 'op-maintenance';
  block.hidden = true;
  const display = notices();
  const controls = node('div');
  controls.className = 'op-actions';
  const connection = node('small');
  connection.setAttribute('role', 'status');
  const pause = node('div');
  block.append(pause, controls, connection);
  document.querySelector('#archive .archive-tools-top').append(button);
  document.body.append(block, dialog);

  let guest,
    actor = null,
    scope = null,
    admin = false,
    maintenance = false,
    pending = null,
    conflict = false;
  let version = 0,
    timer,
    saving = null,
    epoch = 0,
    message = '',
    bypass = false,
    settings = {},
    plan = null,
    checkpoint,
    resume,
    lastPlan = '';
  let operation = Promise.resolve();
  function enqueue(session) {
    const next = operation.then(() => activate(session));
    operation = next.catch(() => {});
    return next;
  }
  const key = (id) => 'op-account-draft-v1:' + id;
  function node(tag, text) {
    return Object.assign(document.createElement(tag), { textContent: text || '' });
  }
  function action(label, fn) {
    const b = node('button', label);
    b.type = 'button';
    b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        await fn();
      } catch (e) {
        say(errorText(e));
      } finally {
        b.disabled = false;
      }
    });
    return b;
  }
  function errorText(e) {
    if (e?.code === 'P0001') return e.message;
    if (e?.code === '22023')
      return 'O arquivo está maior do que o limite da conta. Exporte o JSON para guardar uma cópia.';
    if (e?.code === '42501') return 'Acesso indisponível. Confira a conta e o estado de manutenção.';
    if (e?.code === 'invalid_credentials') return 'E-mail ou senha incorretos.';
    if (e?.code === 'email_not_confirmed') return 'Confira o e-mail para confirmar a conta antes de entrar.';
    if (e?.code === 'email_address_not_authorized')
      return 'O envio de e-mails ainda não está configurado no site.';
    return 'Não foi possível concluir. Verifique a conexão e tente novamente.';
  }
  function say(text) {
    message = text;
    const status = dialog.querySelector('[role=status]');
    if (status) status.textContent = text;
  }
  async function rpc(name, args) {
    const { data, error } = await db.rpc('op_account_' + name, args);
    if (error) throw error;
    return data;
  }
  function paint() {
    if (!maintenance || bypass) block.hidden = true;
    else {
      if (block.hidden) {
        archive.flush();
        archive.blockSheetDialog();
      }
      const hint = pending
        ? 'Há alterações não sincronizadas. Exporte o rascunho em Minha conta.'
        : scope
          ? 'Não há alterações da conta aguardando envio neste dispositivo.'
          : 'As fichas locais dependem do armazenamento deste navegador. A sincronização da conta não foi verificada.';
      const signature = JSON.stringify([plan, hint]);
      if (signature !== lastPlan) {
        pause.replaceChildren(maintenanceView(plan || {}, hint));
        lastPlan = signature;
      }
      block.hidden = false;
    }
    // Keep the public sheet controls inaccessible to keyboard/AT while paused.
    for (const el of [
      document.getElementById('portal'),
      document.getElementById('archive'),
      document.querySelector('.stage'),
    ]) {
      if (!el) continue;
      if (!block.hidden) {
        if (!el.hasAttribute('data-op-was-inert')) el.setAttribute('data-op-was-inert', String(el.inert));
        el.inert = true;
      } else if (el.hasAttribute('data-op-was-inert')) {
        el.inert = el.getAttribute('data-op-was-inert') === 'true';
        el.removeAttribute('data-op-was-inert');
      }
    }
    button.textContent = actor ? 'Minha conta' : 'Entrar';
    button.hidden = !block.hidden;
    window.dispatchEvent(
      new CustomEvent('portal-state', {
        detail: {
          user: actor,
          scope,
          blocked: !block.hidden,
          status: siteStatus,
          db,
        },
      }),
    );
  }
  let refreshId = 0,
    siteStatus;
  async function refresh() {
    const ticket = ++refreshId,
      started = performance.now();
    const data = await rpc('status').catch((error) => {
      if (ticket === refreshId) {
        siteStatus = null;
        paint();
      }
      throw error;
    });
    if (ticket !== refreshId) return;
    if (data.blocked && actor) {
      archive.flush();
      if (scope) {
        scope = null;
        archive.switchTo(null, guest);
        guest = null;
      }
      pending = null;
      conflict = false;
      actor = null;
      epoch++;
      await db.auth.signOut({ scope: 'local' });
      say('Sessão encerrada. Entre novamente.');
      if (dialog.open) draw();
    }
    const redraw =
      maintenance !== data.maintenance ||
      admin !== data.admin ||
      bypass !== (data.bypass ?? data.admin) ||
      settings.signup !== data.settings?.signup ||
      settings.reports !== data.settings?.reports;
    siteStatus = data;
    siteStatus.slow = performance.now() - started > 3500;
    admin = !!data.admin;
    maintenance = !!data.maintenance;
    bypass = data.bypass ?? admin;
    settings = data.settings || {};
    window.OP_SITE = settings;
    plan = data.plan;
    clearTimeout(checkpoint);
    clearTimeout(resume);
    const wait = Date.parse(plan?.starts) - Date.now();
    if (wait > 0 && wait <= 90000 && !maintenance) {
      checkpoint = setTimeout(
        () => {
          archive.flush();
          sync();
        },
        Math.max(0, wait - 3500),
      );
      resume = setTimeout(() => recheck().catch(() => {}), wait + 250);
    }
    const left = Date.parse(plan?.ends) - Date.now();
    if (maintenance && left > 0 && left <= 90000)
      resume = setTimeout(() => recheck().catch(() => {}), left + 250);
    paint();
    const messages = [...(data.notices || [])];
    if (actor && settings.welcome)
      messages.push({
        id: 'welcome-' + settings.version,
        title: 'Boas-vindas',
        body: settings.welcome,
        mode: 'toast',
      });
    display(block.hidden ? messages : [], actor?.id || 'guest');
    controls.lastChild.textContent = actor ? 'Minha conta' : 'Acesso administrativo';
    if (dialog.open && redraw) draw();
  }
  function syncFailure(event_name) {
    rpc('event', { event_name }).catch(() => {});
  }
  function readDraft(id) {
    try {
      const d = JSON.parse(localStorage.getItem(key(id)));
      return d && Number.isInteger(d.version) && Array.isArray(d.data?.slots) ? d : null;
    } catch {
      return null;
    }
  }
  function storeDraft(id, draft) {
    try {
      if (draft) localStorage.setItem(key(id), JSON.stringify(draft));
      else localStorage.removeItem(key(id));
    } catch {
      if (draft) say('Sem espaço neste navegador. Exporte o JSON antes de fechar.');
    }
  }
  window.OP_ACCOUNT_DRAFT = (id, json) => {
    if (id !== scope || !actor || actor.id !== id) return;
    const data = JSON.parse(json);
    pending = { version, data: { activeId: data.activeId, slots: data.slots, deleted: data.deleted } };
    storeDraft(id, pending);
    clearTimeout(timer);
    if (!conflict) timer = setTimeout(sync, 900);
  };
  async function sync() {
    clearTimeout(timer);
    if (saving) {
      await saving;
      if (pending && !conflict) return sync();
      return;
    }
    if (!actor || !pending || conflict || !scope) return;
    const id = actor.id,
      snapshot = pending,
      mark = epoch;
    saving = (async () => {
      try {
        const result = await rpc('save', { expected_version: version, archive_data: snapshot.data });
        if (mark !== epoch) return;
        if (result?.conflict) {
          conflict = true;
          syncFailure('conflict');
          say(
            'Outra sessão salvou antes. Seu rascunho foi preservado. Baixe o JSON antes de recarregar a versão da conta.',
          );
          if (dialog.open) draw();
          return;
        }
        if (!Number.isInteger(result?.version)) throw new Error('invalid save response');
        version = result.version;
        if (pending === snapshot) pending = null;
        if (pending) pending.version = version;
        storeDraft(id, pending);
        say(pending ? 'Salvando…' : 'Fichas salvas na conta.');
      } catch (e) {
        if (mark === epoch) {
          syncFailure('sync_error');
          say(errorText(e) + ' Suas alterações ainda não foram enviadas.');
        }
      }
    })();
    try {
      await saving;
    } finally {
      saving = null;
    }
  }
  function download(data, name = 'fichas-da-conta.json') {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function activate(session) {
    const next = session?.user || null;
    if ((next?.id || null) === (actor?.id || null) && (!next || scope === next.id)) {
      await refresh();
      return;
    }
    const mark = ++epoch;
    clearTimeout(timer);
    archive.flush();
    if (scope) {
      scope = null;
      pending = null;
      conflict = false;
      version = 0;
      archive.switchTo(null, guest);
      guest = null;
    }
    actor = next;
    siteStatus = undefined;
    paint();
    admin = false;
    message = '';
    if (dialog.open) draw();
    await refresh();
    if (mark !== epoch) return;
    if (actor && (!maintenance || bypass)) {
      const remote = await rpc('read');
      if (mark !== epoch) return;
      archive.flush();
      guest = archive.snapshot();
      version = remote.version;
      const draft = readDraft(actor.id);
      conflict = !!draft && draft.version !== version;
      pending = draft;
      scope = actor.id;
      archive.switchTo(scope, draft?.data || remote.document || archive.fresh());
      if (conflict) syncFailure('conflict');
      if (pending && !conflict) sync();
      say(
        conflict
          ? 'Há um rascunho local e uma versão mais recente na conta. Exporte o rascunho antes de recarregar.'
          : 'Fichas da conta abertas.',
      );
    }
    paint();
    if (dialog.open) draw();
  }

  let createMode = false;
  function draw() {
    if (actor || !settings.signup || maintenance) createMode = false;
    dialog.replaceChildren();
    const close = action('', () => dialog.close());
    close.innerHTML = icon('close');
    close.setAttribute('aria-label', 'Fechar');
    close.className = 'op-close';
    const title = node('h2', actor ? 'Minha conta' : createMode ? 'Criar conta' : 'Entrar na conta');
    title.id = 'op-account-title';
    const heading = node('div');
    heading.className = 'window-heading';
    heading.append(title, close);
    dialog.append(heading);
    const content = node('section');
    const status = node('p', message);
    status.setAttribute('role', 'status');
    dialog.append(content, status);
    if (!actor) {
      const form = node('form');
      const email = Object.assign(node('input'), {
        type: 'email',
        required: true,
        autocomplete: 'email',
        maxLength: 254,
      });
      const pass = Object.assign(node('input'), {
        type: 'password',
        required: true,
        autocomplete: createMode ? 'new-password' : 'current-password',
        minLength: createMode ? 12 : 1,
        maxLength: 128,
      });
      const labelE = node('label', 'E-mail');
      labelE.append(email);
      const password = node('div');
      password.className = 'op-password';
      pass.id = 'op-password';
      const labelP = node('label', 'Senha');
      labelP.htmlFor = pass.id;
      const reveal = node('button');
      reveal.type = 'button';
      reveal.setAttribute('aria-controls', pass.id);
      const setVisible = (visible) => {
        pass.type = visible ? 'text' : 'password';
        reveal.textContent = visible ? 'Ocultar' : 'Mostrar';
        reveal.setAttribute('aria-label', reveal.textContent + ' senha');
      };
      setVisible(false);
      reveal.addEventListener('click', () => setVisible(pass.type === 'password'));
      password.append(labelP, pass, reveal);
      const submit = node('button', createMode ? 'Criar conta' : 'Entrar');
      if (createMode) {
        const hint = node('small', 'Use pelo menos 12 caracteres. Você receberá um link por e-mail.');
        hint.id = 'op-password-help';
        pass.setAttribute('aria-describedby', hint.id);
        password.append(hint);
      }
      submit.type = 'submit';
      form.append(labelE, password, submit);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        submit.disabled = true;
        setVisible(false);
        const registering = createMode;
        const credentials = { email: email.value.trim(), password: pass.value };
        say(registering ? 'Solicitando cadastro…' : 'Entrando…');
        try {
          if (registering) {
            const { error } = await db.auth.signUp({
              ...credentials,
              options: { emailRedirectTo: new URL('./', location.href).href },
            });
            if (error) throw error;
            say('Se o endereço puder ser cadastrado, você receberá um link para confirmar.');
          } else {
            const { error, data } = await db.auth.signInWithPassword(credentials);
            if (error) throw error;
            await enqueue(data.session);
          }
        } catch (err) {
          say(errorText(err));
        } finally {
          pass.value = '';
          submit.disabled = false;
        }
      });
      if (settings.signup && !maintenance) {
        form.append(
          action(createMode ? 'Já tenho uma conta' : 'Criar conta', () => {
            if (submit.disabled) return;
            createMode = !createMode;
            message = '';
            draw();
            const field = dialog.querySelector('input[type=email]');
            field.value = email.value;
            field.focus();
          }),
        );
      }
      content.append(form);
      return;
    }
    content.append(node('p', actor.email || 'Conta autenticada'));
    if (settings.version) content.append(node('small', 'Versão ' + settings.version));
    if (admin && maintenance) {
      if (!bypass) {
        content.append(node('p', 'Para reabrir o site, entre na Central DEV e confirme o segundo fator.'));
      } else {
        content.append(
          action('Reabrir site', async () => {
            if (!confirm('Encerrar a manutenção e liberar o acesso para todos?')) return;
            const { data, error } = await db.rpc('op_dev', { op: 'reopen', p: {} });
            if (error || !data?.ok)
              return say(
                data?.error ||
                  'Não foi possível reabrir. Confira a permissão de manutenção e o segundo fator na Central DEV.',
              );
            await recheck();
            say(
              maintenance
                ? 'A manutenção continua ativa. Verifique a Central DEV.'
                : 'Site reaberto para todos.',
            );
          }),
        );
      }
    }
    if (admin)
      content.append(
        action('Abrir central DEV', async () => {
          archive.flush();
          await sync();
          if (pending) return say('Resolva a sincronização antes de sair.');
          try {
            const style = getComputedStyle(document.documentElement);
            sessionStorage.setItem(
              'op-palette',
              JSON.stringify(['--accent', '--accent-hi'].map((name) => style.getPropertyValue(name).trim())),
            );
          } catch {}
          location.assign(maintenance ? './dev.html#plan' : './dev.html');
        }),
      );
    if (settings.reports && !maintenance)
      content.append(
        action('Denunciar ficha pública', async () => {
          const code = prompt('Código público da ficha')?.trim().toUpperCase();
          if (!code) return;
          const reason = prompt('Descreva o problema (5 a 1000 caracteres)')?.trim();
          if (!reason) return;
          if (!/^[A-Z0-9]{10}$/.test(code) || reason.length < 5 || reason.length > 1000)
            return say('Confira o código e a descrição.');
          try {
            await rpc('event', { event_name: 'report', details: { code, reason } });
            say('Denúncia enviada para análise.');
          } catch {
            say('Confira se a ficha é pública e se já existe uma denúncia sua em aberto.');
          }
        }),
      );
    if (settings.experimental && scope)
      content.append(
        action('Diagnóstico de sincronização (experimental)', () => {
          say(
            'Versão ' +
              version +
              ' • ' +
              (conflict ? 'Conflito' : pending ? 'Envio pendente' : 'Sem envios pendentes') +
              ' • ' +
              (navigator.onLine ? 'Conectado' : 'Offline'),
          );
        }),
      );
    if (scope && maintenance && !bypass) {
      if (pending)
        content.append(
          action('Exportar rascunho', () => download(archive.snapshot(), 'rascunho-da-conta.json')),
        );
    } else if (scope) {
      if (guest?.slots.length) content.append(
        action('Copiar fichas deste navegador para a conta', () => {
          if (!guest) return;
          if (settings.maximum && guest.slots.length + archive.snapshot().slots.length > settings.maximum)
            return say('A cópia excederia o limite de fichas da conta.');
          if (confirm('Copiar as fichas locais para a conta sem apagar os originais?')) {
            const n = archive.copyFrom(guest);
            say(n + ' ficha(s) copiada(s).');
          }
        }),
      );
      content.append(
        action('Salvar agora', async () => {
          archive.flush();
          await sync();
          if (!pending) say('Nenhuma alteração pendente.');
        }),
      );
      if (archive.agents().length)
        content.append(action('Exportar fichas da conta', () => download(archive.snapshot())));
      if (conflict)
        content.append(
          action('Exportar rascunho e carregar versão da conta', async () => {
            if (!confirm('Baixar seu rascunho em JSON e abrir a versão que já está na conta?')) return;
            const r = await rpc('read');
            download(archive.snapshot(), 'rascunho-da-conta.json');
            pending = null;
            conflict = false;
            version = r.version;
            storeDraft(scope, null);
            archive.switchTo(scope, r.document || archive.fresh());
            draw();
            say('Versão da conta carregada.');
          }),
        );
    }
    if (maintenance && !bypass) content.append(node('p', 'O site está em manutenção.'));
    content.append(
      action('Sair', async () => {
        archive.flush();
        await sync();
        if (pending)
          return say(
            'Ainda há alterações não enviadas. Exporte o JSON e resolva a sincronização antes de sair.',
          );
        const { error } = await db.auth.signOut({ scope: 'local' });
        if (error) throw error;
        await enqueue(null);
        say('Você saiu da conta.');
      }),
    );
  }
  const open = () => {
    draw();
    if (!dialog.open) dialog.showModal();
  };
  dialog.addEventListener('close', () => {
    const pass = dialog.querySelector('#op-password');
    if (pass) pass.value = '';
    createMode = false;
  });
  window.addEventListener('account-open', (event) => {
    event.preventDefault();
    createMode = event.detail?.signup === true;
    open();
  });
  button.addEventListener('click', open);
  if (location.hash === '#conta') open();
  controls.append(
    action('Verificar disponibilidade', async () => {
      connection.textContent = 'Verificando…';
      try {
        await recheck();
        connection.textContent = 'Última verificação • ' + new Date().toLocaleTimeString('pt-BR');
      } catch {
        connection.textContent = 'Falha na conexão. Tente novamente.';
      }
    }),
    action('Acesso administrativo', open),
  );
  // Supabase's callback is synchronous; defer RPC calls until the auth lock is released.
  db.auth.onAuthStateChange((event, session) => {
    if (['INITIAL_SESSION', 'SIGNED_OUT', 'SIGNED_IN', 'USER_UPDATED'].includes(event))
      setTimeout(() => enqueue(session).catch((e) => say(errorText(e))), 0);
  });
  async function recheck() {
    await refresh();
    if (scope && !maintenance && pending && !conflict) await sync();
    if (actor && !scope && (!maintenance || bypass)) {
      const { data } = await db.auth.getSession();
      if (data.session) await enqueue(data.session);
    }
  }
  setInterval(() => recheck().catch(() => {}), 30000);
  addEventListener('online', () => {
    recheck().catch(() => {});
    sync();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') recheck().catch(() => {});
    else if (scope) {
      archive.flush();
      sync();
    }
  });
}
