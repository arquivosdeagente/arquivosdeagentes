import { campaignView, confirmCampaign } from './portal/campaigns.js';
import { h, btn, icon, replaceContent } from './portal/ui.js';
import { landing, nav } from './portal/view.js';
import { library } from './portal/library.js';
import { archiveAPI as api } from './sheet/main.js';
const $ = (s) => document.querySelector(s),
  home = $('#portal'),
  archive = $('#archive');
home.innerHTML = landing();
const panel = $('#panel');
let state = {},
  prefs = {},
  rev = 0,
  audio,
  owner,
  loaded = false;
const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
};
const store = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const soundLabel = () => (audio ? 'Desativar som ambiente' : 'Ativar som ambiente');
const soundControl = (menu) => (menu ? icon(audio ? 'on' : 'sound') : '') + soundLabel();
const sound = () => {
  const b = $('#portal .audio');
  b.innerHTML = icon(audio ? 'on' : 'sound');
  b.title = soundLabel();
  b.setAttribute('aria-label', b.title);
  b.setAttribute('aria-pressed', String(!!audio));
};
function toggle() {
  if (audio) {
    audio.close();
    audio = null;
  } else {
    audio = new AudioContext();
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0, audio.currentTime);
    gain.gain.linearRampToValueAtTime(0.024, audio.currentTime + 2);
    gain.connect(audio.destination);
    for (const frequency of [55, 82.41, 110.3]) {
      const o = audio.createOscillator();
      o.frequency.value = frequency;
      o.connect(gain);
      o.start();
    }
  }
  sound();
}
sound();
function show(title, content) {
  panel.className = title === 'Menu' ? 'side' : '';
  panel.scrollTop = 0;
  panel.innerHTML = `<div class="panelHeading window-heading">
    <h2 id="panelTitle">${title}</h2>
    <button type="button" data-route="close" aria-label="Fechar">${icon('close')}</button>
  </div>${content}<p role="alert"></p>`;
  if (!panel.open) panel.showModal();
  else panel.querySelector('[data-route=close]').focus({ preventScroll: true });
}
function recent() {
  const root = $('#recent');
  if (!state.user) {
    root.replaceChildren();
    return;
  }
  const visits = read('visits:' + owner) || {};
  const list = state.scope
    ? api
        .agents()
        .filter((a) => visits[a.id] || a.personagem)
        .sort((a, b) => (visits[b.id] || 0) - (visits[a.id] || 0) || b.ts - a.ts)
        .slice(0, 3)
    : [];
  if (state.scope && !list.length) {
    root.replaceChildren();
    return;
  }
  replaceContent(
    root,
    '<h2>Agentes recentes' +
      btn('files', 'Ver todos') +
      '</h2><div class="tiles">' +
      (list
        .map((a) => {
          return `<article>${String(a.avatar).startsWith('data:image/') ? `<img loading="lazy" alt="" src="${h(a.avatar)}">` : ''}<strong>${h(a.personagem || 'Agente sem nome')}</strong>${h(api.classSummary(a))} · ${h(api.progressLabel(a))}
 ${api.resourceSummary(a)}
 ${a.ts ? 'Alterada em ' + new Date(a.ts).toLocaleString('pt-BR') : ''}
 ${btn('agent:' + h(a.id), 'Continuar', 'primary')}</article>`;
        })
        .join('') ||
        '<p class="empty-message">' +
          (state.status === null ? 'Sincronização indisponível.' : 'Sincronizando fichas…') +
          '</p>') +
      '</div>',
  );
}
function render() {
  const { user, status } = state;
  const meta = user?.user_metadata || {};
  const avatar = prefs.photo || meta.avatar_url;
  const name = String(
    prefs.displayName || meta.full_name || meta.name || user?.email?.split('@')[0] || 'Conta',
  );
  replaceContent(
    $('#identity'),
    user
      ? btn(
          'account',
          `<span>${/^data:image\//.test(avatar) ? `<img src="${h(avatar)}" alt="">` : h(name[0])}</span><b>${h(name)}</b> ▾`,
          'profile',
        )
      : btn('account', icon('user') + 'Entrar') +
          (status?.settings.signup ? btn('signup', 'Criar conta', 'primary') : ''),
  );
  $('.profile')?.setAttribute('aria-label', 'Minha conta');
  const code =
    !status || !navigator.onLine ? 0 : status.maintenance ? 4 : status.plan ? 3 : status.slow ? 2 : 1;
  $('#health').textContent = [
    'Status indisponível',
    'Operacional',
    'Instabilidade',
    'Manutenção programada',
    'Em manutenção',
  ][code];
  $('#health').style.setProperty('--led', ['gray', '#6fbd87', '#dfc353', '#d78339', '#ce4343'][code]);
  $('.version').textContent = status?.settings.version ? 'Versão ' + status.settings.version : '';
  const kinds = {
    news: 'Novidade',
    fix: 'Correção',
    update: 'Atualização',
    maintenance: 'Manutenção',
    scheduled: 'Manutenção programada',
    emergency: 'Urgente',
  };
  replaceContent(
    $('#updates'),
    status
      ? (status.notices || [])
          .filter((n) => n.global)
          .map(
            (n) =>
              `<article><small>${n.pinned ? '★ Destaque · ' : ''}${kinds[n.kind] || 'Comunicado'} · ${new Date(n.starts).toLocaleDateString('pt-BR')}</small><strong>${h(n.title)}</strong>${h(n.body)}</article>`,
          )
          .join('')
      : status === null
        ? 'Comunicados indisponíveis.'
        : 'Consultando comunicados…',
  );
  home.classList.toggle('still', !!prefs.still);
  if (!home.hidden) recent();
}
addEventListener('portal-state', (e) => {
  state = e.detail;
  const next = state.user?.id;
  if (next !== owner || state.blocked) {
    panel.close();
    if (audio) toggle();
    prefs = {};
    rev = 0;
    loaded = false;
  }
  owner = next;
  if (!owner) {
    // Uma atualização de status não deve alterar os índices do formulário aberto.
    if (!panel.open || !loaded) prefs = read('portal-guest') || {};
    loaded = true;
  } else if (
    (!panel.open || !loaded) &&
    state.status &&
    !state.blocked &&
    (state.status.home?.revision || 0) >= rev
  ) {
    rev = state.status.home?.revision || 0;
    prefs = state.status.home?.content || {};
    loaded = true;
  }
  render();
});
addEventListener('offline', render);
addEventListener('agent-open', (e) => {
  home.hidden = true;
  try {
    const key = 'visits:' + owner;
    store(key, { ...read(key), [e.detail]: Date.now() });
  } catch {}
});
function enter() {
  archive.inert = true;
  home.hidden = false;
  home.scrollTop = 0;
  recent();
}
$('#goHome').onclick = () => {
  enter();
  $('#portal .brand').focus({ preventScroll: true });
};
api.ready.then(enter);
class CampaignConflict extends Error {}

function saveGuest(changes, original) {
  const current = read('portal-guest') || {};
  const next = { ...current, ...changes };
  if (changes.games) {
    const latest = campaigns(current);
    if (changes.games.length === original.length + 1) {
      next.games = [...latest, changes.games.at(-1)];
    } else if (JSON.stringify(latest) !== JSON.stringify(original)) {
      // Os registros são posicionais. Um índice antigo pode apontar para outra campanha.
      throw new CampaignConflict();
    }
  }
  store('portal-guest', next);
  return next;
}

async function save(changes) {
  if (!loaded) throw Error();
  let next;
  if (owner) {
    const id = owner;
    next = { ...prefs, ...changes };
    const { data, error } = await state.db.rpc('op_home_save', { expected: rev, payload: next });
    if (error || owner !== id) throw Error();
    rev = data;
  } else {
    const original = campaigns();
    const write = () => saveGuest(changes, original);
    next = navigator.locks
      ? await navigator.locks.request('portal-guest', write)
      : write();
    if (owner) return;
  }
  prefs = next;
  render();
}
const campaigns = (source = prefs) =>
  Array.isArray(source.games) ? source.games.filter((g) => g && typeof g.title === 'string') : [];
function games(index = -1) {
  if (!owner && index < 0) prefs = read('portal-guest') || {};
  const list = campaigns();
  show('Campanhas', campaignView(list, index, owner));
  const title = $('#panel [name=title]');
  if (index >= 0) title.focus();
  title.oninput = () => {
    title.removeAttribute('aria-invalid');
    $('#panel [role=alert]').textContent = '';
  };
  $('#panel form').onsubmit = (e) => {
    e.preventDefault();
    const entry = Object.fromEntries(new FormData(e.target));
    entry.title = entry.title.trim();
    if (!entry.title) {
      title.setAttribute('aria-invalid', 'true');
      $('#panel [role=alert]').textContent = 'Informe o nome da campanha.';
      title.focus();
      return;
    }
    const gamesCopy = list.slice();
    gamesCopy[index < 0 ? list.length : index] = entry;
    commit({ games: gamesCopy }, () => {
      games();
      const cards = panel.querySelectorAll('.campaign-list article');
      const saved = cards[index < 0 ? cards.length - 1 : index];
      saved?.scrollIntoView({ block: 'nearest' });
      saved?.querySelector('button')?.focus({ preventScroll: true });
    });
  };
}
async function commit(changes, done) {
  const current = panel.firstChild;
  if (current.getAttribute('aria-busy') === 'true') return;
  current.setAttribute('aria-busy', 'true');
  const submit = panel.querySelector('button.primary, [data-route^="remove:"]');
  const label = submit?.textContent;
  // O formulário será substituído após salvar. Não aceite uma nova edição nesse intervalo.
  const controls = panel.querySelectorAll(
    'form :enabled, .campaign-tools button:enabled, #fx:enabled',
  );
  controls.forEach(control => { control.disabled = true; });
  if (submit) submit.textContent = submit.matches('.danger') ? 'Excluindo…' : 'Salvando…';
  try {
    await save(changes);
    if (panel.open && panel.firstChild === current) done();
  } catch (error) {
    current.removeAttribute('aria-busy');
    controls.forEach(control => { control.disabled = false; });
    if (submit) submit.textContent = label;
    if (panel.firstChild !== current) return;
    const alert = $('#panel [role=alert]');
    alert.textContent = error instanceof CampaignConflict
      ? 'As campanhas mudaram em outra aba. Confira a lista atualizada antes de tentar de novo.'
      : 'Não foi possível salvar. Verifique a conexão e recarregue para sincronizar.';
    alert.scrollIntoView({ block: 'nearest' });
  }
}
const info = {
  terms: [
    'Termos de uso',
    'Utilize o arquivo para suas partidas. Compartilhe apenas material autorizado e mantenha cópias das fichas importantes.',
  ],
  privacy: [
    'Política de privacidade',
    '<p><strong>Como visitante</strong><br>Suas fichas, campanhas e preferências ficam salvas neste navegador. Se você limpar os dados do site, poderá perder essas cópias e as chaves de acesso aos backups. Antes disso, exporte as fichas e guarde as chaves em local seguro.</p><p><strong>Ao entrar na conta</strong><br>O Supabase usa seu e-mail e os dados da sessão para autenticar você. Ele armazena as fichas, campanhas e preferências da conta para sincronizá-las entre dispositivos. A ordem dos acessos recentes fica neste dispositivo.</p><p><strong>Backups por código</strong><br>Mesmo como visitante, ao criar, salvar ou exportar uma ficha, você pode gerar um backup automático no Supabase. Novos backups são privados por padrão. Guarde a chave do proprietário em segredo. Quem tiver a chave e o código poderá controlar a ficha.</p><p><strong>Quem pode ver e editar</strong><br>Se você tornar a ficha pública, qualquer pessoa com o código poderá ler e alterar seu conteúdo, inclusive notas e imagens. Voltar ao modo privado bloqueia novos acessos pelo código, mas preserva as cópias que outras pessoas já baixaram.</p><p><strong>Ao reportar um problema</strong><br>O relato no GitHub é público. Remova dados pessoais, códigos e chaves das mensagens e capturas de tela antes de enviar.</p>',
  ],
  credits: [
    'Créditos',
    '<p>Ordem Paranormal RPG é uma criação de Cellbit. Arquivos de Agentes é um projeto independente de fã sendo criado por carlos lisboa.</p><p><strong>Ordem Paranormal Expansões</strong><br>Arthur Soares, Carlos Lisboa, Isthela Neves, Jhonatã Oliveira, João Vitor Pereira, Mateus Ibanez e Rodrigo Martins.</p>',
  ],
};
home.onclick = (e) => {
  const route = e.target.closest('[data-route]')?.dataset.route;
  if (!route) return;
  const [id, i] = route.split(':');
  if (id !== 'audio' && id !== 'remove') panel.close();
  if (['files', 'new', 'agent', 'slotimp', 'arqimportar'].includes(id)) {
    home.hidden = true;
    archive.inert = false;
    if (id === 'agent') api.openAgent(route.slice(6));
    if (id === 'new') api.newAgent();
    if (id === 'slotimp') api.importFile();
    if (id === 'arqimportar') api.importCode();
    if (id === 'files') {
      api.showArchive();
      $('#archiveTitle').focus({ preventScroll: true });
    }
  } else if (id === 'home') home.scrollTop = 0;
  else if (id === 'menu')
    show(
      'Menu',
      nav +
        btn('audio', soundControl(true), 'menu-sound') +
        (!owner && state.status?.settings.signup ? btn('signup', 'Criar conta') : ''),
    );
  else if (id === 'news') {
    $('#bulletins').focus({ preventScroll: true });
    $('#bulletins').scrollIntoView({ block: 'start' });
  } else if (id === 'audio') toggle();
  else if (id === 'import')
    show(
      'Importar ficha',
      '<div class="choice-list">' +
        btn('slotimp', icon('import') + 'Importar JSON') +
        btn('arqimportar', icon('files') + 'Importar por código') +
        '</div>',
    );
  else if (id === 'settings') {
    show(
      'Preferências do site',
      `<label><input type="checkbox" id="fx" ${!prefs.still ? 'checked' : ''}> Efeitos visuais</label><p>O movimento reduzido do dispositivo tem prioridade.</p>${btn('audio', soundLabel())}${owner ? `<form><label>Nome de exibição<input name="displayName" maxlength="36" value="${h(prefs.displayName)}"></label><label>Foto de perfil<input type="file" accept="image/jpeg,image/webp,image/png"></label><button class="primary">Salvar perfil</button></form>` : ''}`,
    );
    if (owner)
      $('#panel form').onsubmit = async (ev) => {
        ev.preventDefault();
        const form = ev.target;
        const file = form.querySelector('[type=file]').files[0];
        const changes = { displayName: form.elements.displayName.value.trim() };
        if (file) {
          try {
            if (file.size > 5 * 1024 * 1024) throw Error();
            const bitmap = await createImageBitmap(file);
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 128;
            const size = Math.min(bitmap.width, bitmap.height);
            canvas
              .getContext('2d')
              .drawImage(
                bitmap,
                (bitmap.width - size) / 2,
                (bitmap.height - size) / 2,
                size,
                size,
                0,
                0,
                128,
                128,
              );
            bitmap.close();
            changes.photo = canvas.toDataURL('image/jpeg', 0.8);
          } catch {
            if (form.isConnected)
              $('#panel [role=alert]').textContent = 'Selecione uma imagem válida de até 5 MB.';
            return;
          }
        }
        if (form.isConnected && panel.open) commit(changes, () => panel.close());
      };
  } else if (id === 'books') library(show, panel);
  else if (id === 'games') games();
  else if (id === 'edit') games(+i);
  else if (id === 'delete' && campaigns()[i]) {
    show('Excluir campanha', confirmCampaign(campaigns()[i], i));
    $('#panel [data-route=games]').focus();
  } else if (id === 'remove') commit({ games: campaigns().filter((_, j) => j !== +i) }, () => games());
  else if (info[id]) show(...info[id]);
  else if (id === 'account' || id === 'signup') {
    const event = new CustomEvent('account-open', { cancelable: true, detail: { signup: id === 'signup' } });
    if (window.dispatchEvent(event))
      show('Conta', 'O serviço de contas ainda não está disponível. Tente novamente.');
  }
  if (id === 'audio' && panel.open && panel.contains(e.target))
    e.target.closest('button').innerHTML = soundControl(panel.classList.contains('side'));
};
panel.onchange = (e) => {
  if (e.target.id === 'fx') commit({ still: !e.target.checked }, () => panel.close());
};
setTimeout(() => {
  if (state.status === undefined) {
    state.status = null;
    render();
  }
}, 12000);
