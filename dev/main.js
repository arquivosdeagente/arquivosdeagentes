import { $, db, me, can, tiers, icon, escape, field, bind, rpc } from './ui.js';
const pages = {
  home: ['Visão geral', 'stats'],
  accounts: ['Gerenciamento de contas', 'accounts'],
  sheets: ['Gerenciamento de fichas', 'sheets'],
  online: ['Usuários online', 'accounts'],
  plan: ['Manutenção', 'maintenance'],
  news: ['Comunicados', 'news'],
  stats: ['Relatórios e estatísticas', 'stats'],
  audit: ['Histórico de atividades', 'audit'],
  roles: ['Segurança'],
  settings: ['Configurações', 'settings'],
};
try {
  const palette = JSON.parse(sessionStorage.getItem('op-palette'));
  palette?.forEach((value, i) => {
    if (/^#[a-f0-9]{6}$/i.test(value))
      document.documentElement.style.setProperty(['--accent', '--accent-hi'][i], value);
  });
} catch {}
let sessionId,
  revision = 0;
function gate(message, html = '') {
  $('#gate').hidden = false;
  $('#shell').hidden = true;
  $('#gate section').innerHTML = `<i class="seal"></i><small>ACESSO RESTRITO</small><h1>Central DEV</h1>
 <p>${escape(message)}</p>${html}<a href="./">${icon('back')} Voltar ao site</a>`;
}
async function auth() {
  const {
    data: { session },
  } = await db.auth.getSession();
  if (!session)
    return gate(
      'Entre com sua conta administrativa para continuar.',
      '<a href="./#conta">Entrar na conta</a>',
    );
  sessionId = session.user.id;
  const { data: status, error } = await db.rpc('op_account_status');
  if (error) throw Error('Falha ao verificar sessão. Confira a conexão e a instalação da central.');
  if (!status.admin) return gate('Sua sessão não tem acesso administrativo.');
  if (!status.settings) {
    const { transitionalPanel } = await import('./transition.js');
    return transitionalPanel();
  }
  const { data: assurance, error: aalError } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aalError) throw Error('Falha na verificação de segurança.');
  if (assurance.currentLevel === 'aal2') return enter();
  const { data, error: err } = await db.auth.mfa.listFactors();
  if (err) throw Error('Não foi possível consultar os autenticadores.');
  if (data.totp.length) return verify(data.totp);
  gate(
    'Ative a autenticação em duas etapas usando um aplicativo autenticador.',
    '<button class="primary" id="enroll">Configurar autenticador</button>',
  );
  bind($('#enroll'), 'click', async () => {
    for (const f of data.all.filter(
      (f) =>
        f.factor_type === 'totp' && f.status === 'unverified' && f.friendly_name?.startsWith('Arquivos DEV'),
    ))
      await db.auth.mfa.unenroll({ factorId: f.id });
    const { data: factor, error } = await db.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'Arquivos DEV ' + Date.now(),
      issuer: 'Arquivos de Agentes',
    });
    if (error) throw Error('Não foi possível iniciar a configuração.');
    verify([factor], factor.totp);
  });
}
function verify(factors, totp) {
  const qr = totp?.qr_code;
  const secret =
    typeof totp?.secret === 'string' && /^[A-Z2-7]{16,128}={0,6}$/i.test(totp.secret) ? totp.secret : '';
  const manual = secret
    ? `<details class="mfa-manual">
    <summary>Configurar no mesmo celular</summary>
    <p>No Google Authenticator, toque em <b>+</b>, escolha <b>Inserir chave de configuração</b>
    e adicione a chave como <b>Baseada no tempo</b>. Não compartilhe a chave.</p>
    <button id="copy-mfa-key" type="button">Copiar chave de configuração</button>
    <label id="manual-mfa-key" hidden>Chave para copiar
      <input readonly autocomplete="off" autocapitalize="off" spellcheck="false">
    </label>
    <p id="mfa-copy-status" role="status"></p>
  </details>`
    : '';

  gate(
    qr
      ? 'Escaneie o QR no autenticador ou use a opção para configurar no mesmo celular.'
      : 'Confirme sua identidade com o aplicativo autenticador.',
    `<form>${qr ? '<img alt="QR de configuração do autenticador">' : ''}${manual}
 ${factors.length > 1 ? '<select name="factor">' + factors.map((f) => `<option value="${escape(f.id)}">${escape(f.friendly_name)}</option>`).join('') + '</select>' : ''}
 ${field('Código de 6 dígitos', 'code', '', 'text', 'inputmode="numeric" pattern="[0-9]{6}" autocomplete="one-time-code" required')}
 <button class="primary">Verificar acesso</button></form>`,
  );
  if (qr) $('#gate img').src = qr;
  if (secret) {
    const details = $('.mfa-manual');
    const fallback = $('#manual-mfa-key');
    const value = fallback.querySelector('input');
    const status = $('#mfa-copy-status');
    details.addEventListener('toggle', () => {
      if (details.open) return;
      value.value = '';
      fallback.hidden = true;
      status.textContent = '';
    });
    $('#copy-mfa-key').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(secret);
        value.value = '';
        fallback.hidden = true;
        status.textContent = 'Chave copiada. Cole no autenticador e volte para confirmar o código.';
      } catch {
        if (!details.open) return;
        fallback.hidden = false;
        value.value = secret;
        value.focus();
        value.select();
        status.textContent = 'A cópia automática não está disponível. Toque e segure a chave para copiar.';
      }
    });
  }
  bind($('#gate form'), 'submit', async ({ target }) => {
    const { error } = await db.auth.mfa.challengeAndVerify({
      factorId: target.factor?.value || factors[0].id,
      code: target.code.value,
    });
    target.code.value = '';
    if (error) throw Error('Código inválido ou expirado. Tente novamente.');
    await enter();
  });
}
const visible = (key) => pages[key] && (!pages[key][1] || can(pages[key][1]));
async function enter() {
  Object.assign(me, await rpc('open'));
  $('#drawer').onclose = () => {
    if (!$('#drawer').open) $('#drawer').replaceChildren();
  };
  $('#gate').replaceChildren();
  $('#gate').hidden = true;
  $('#shell').hidden = false;
  $('#identity').textContent = tiers[me.tier];
  $('nav').innerHTML = Object.keys(pages)
    .filter(visible)
    .map((k) => `<a href="#${k}" title="${pages[k][0]}">${icon(k)}<span>${pages[k][0]}</span></a>`)
    .join('');
  if (can('settings')) {
    const link = document.createElement('a');
    link.href = './?painel=dev#habilidades';
    link.title = 'Habilidades';
    link.innerHTML = icon('settings') + '<span>Habilidades</span>';
    $('nav').append(link);
  }
  $('.return').insertAdjacentHTML('afterbegin', icon('back'));
  for (const k of ['toggle', 'expand', 'reload']) $('#' + k).innerHTML = icon(k === 'toggle' ? 'menu' : k);
  const narrow = matchMedia('(max-width: 930px)');
  const menu = (open) => {
    document.body.classList.toggle('open', open && narrow.matches);
    $('#veil').hidden = !(open && narrow.matches);
    $('#sidebar').inert = narrow.matches && !open;
    $('main').inert = open && narrow.matches;
    $('#toggle').setAttribute('aria-expanded', String(open));
    if (open && narrow.matches) $('nav a')?.focus();
  };
  const reset = () => menu(!narrow.matches && !document.body.classList.contains('compact'));
  reset();
  narrow.onchange = reset;
  $('#toggle').onclick = () => {
    if (narrow.matches) menu(true);
    else {
      document.body.classList.toggle('compact');
      reset();
    }
  };
  $('#veil').onclick = reset;
  $('#close-menu').onclick = () => {
    reset();
    $('#toggle').focus();
  };
  $('nav').onclick = reset;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') reset();
  });
  if (!document.fullscreenEnabled) $('#expand').hidden = true;
  else
    bind($('#expand'), 'click', () =>
      document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(),
    );
  window.onhashchange = () => load();
  $('#reload').onclick = () => load();
  db.auth.onAuthStateChange((event, s) => {
    if (event === 'SIGNED_OUT' || s?.user?.id !== sessionId) location.replace('./');
  });
  setInterval(async () => {
    const { data } = await db.rpc('op_account_status');
    if (data && (!data.admin || (data.maintenance && !data.bypass))) location.replace('./');
  }, 30000);
  load();
}
async function load() {
  const token = ++revision;
  let key = location.hash.slice(1);
  if (!Object.hasOwn(pages, key) || !visible(key)) key = Object.keys(pages).find(visible);
  $('#drawer').close();
  window.scrollTo(0, 0);
  document.title = pages[key][0] + ' • Central DEV';
  for (const a of $('nav').children) a.setAttribute('aria-current', a.hash === '#' + key ? 'page' : 'false');
  $('#title').textContent = pages[key][0];
  $('#section').textContent = 'ARQUIVO  /  ' + String(Object.keys(pages).indexOf(key) + 1).padStart(2, '0');
  $('#tools').replaceChildren();
  const root = document.createElement('div');
  $('#view').replaceChildren(root);
  root.innerHTML = '<p class="loading">Consultando arquivos…</p>';
  try {
    const module = await (['stats', 'home'].includes(key)
      ? import('./overview.js')
      : ['accounts', 'online', 'sheets', 'audit'].includes(key)
        ? import('./lists.js')
        : import('./controls.js'));
    if (token === revision)
      await module.render(root, key, () => {
        if (token === revision) return load();
      });
  } catch (err) {
    if (token === revision) {
      root.textContent = err.message;
      const retry = document.createElement('button');
      retry.textContent = 'Tentar novamente';
      retry.onclick = load;
      root.append(retry);
    }
  }
}
auth().catch((err) => gate(err.message));
