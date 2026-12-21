const $ = (s) => document.querySelector(s),
  home = $('#portal'),
  archive = $('#archive'),
  api = window.OP_ACCOUNT_ARCHIVE;
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const paths = {
  new: 'M14 3H5v18h9M14 3l5 5v3M14 3v5h5M8 12h5M8 16h3M18 14v8m-4-4h8',
  files: 'M2 19V5h7l2 3h10v3M2 19l3-8h18l-3 8z',
  games:
    'M12 1 22 7v11l-10 5-10-5V7zM2 7l10-6 10 6-10-1zM12 6 6 17h12zM2 7l4 10-4 1m20-11-4 10 4 1M6 17l6 6 6-6',
  books: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1',
  import: 'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
  settings:
    'M10 2h4l1 3 2 1 3-.4 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3.5 2-2v-2l-2-2 2-3.5 3 .4 2-1zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  plus: 'M12 4v16M4 12h16',
  menu: 'M2 5h20M2 12h20M2 19h20',
  arrow: 'M5 19 19 5M6 5h13v13',
  sound: 'M2 10h4l5-5v14l-5-5H2zM16 9l6 6m0-6-6 6',
  on: 'M2 10h4l5-5v14l-5-5H2zM15 8q4 4 0 8m3-11q7 7 0 14',
};
const icon = (k) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const btn = (id, t, cls = '') => `<button class="${cls}" data-route="${id}">${t}</button>`;
const cards = [
  ['new', 'Criar Ficha', 'Inicie a criação de um novo agente.'],
  ['files', 'Minhas Fichas', 'Gerencie seus personagens existentes.'],
  ['games', 'Campanhas', 'Organize suas sessões e jogadores.'],
  ['books', 'Biblioteca', 'Consulte origens, classes, trilhas, poderes e rituais.'],
  ['import', 'Importar Ficha', 'Recupere personagens via JSON ou código de compartilhamento.'],
  ['settings', 'Configurações', 'Personalize sua experiência.'],
];
const brand = '<span class="arq-sym" aria-hidden="true"></span><span><small>Ordem Paranormal</small><strong>Arquivos de Agentes</strong></span>';
const nav = ['home', 'files', 'games', 'books', 'news', 'settings']
  .map((k, i) =>
    btn(k, ['Início', 'Minhas Fichas', 'Campanhas', 'Biblioteca', 'Atualizações', 'Configurações'][i]),
  )
  .join('');
home.innerHTML = `<header><div class="wrap">${btn('menu', icon('menu') + '<span>Menu</span>', 'burger')}${btn('home', brand, 'brand')}<nav>${nav}</nav><div id="identity">${btn('account', 'Entrar')}</div></div></header>
<section class="hero"><div class="fog"></div><div class="dust"></div><div class="wrap"><div class="sigil" aria-hidden="true">${api.emblem()}</div>
<div class="eyebrow">Sistema de gerenciamento de agentes</div>
<h1>O IMPOSSÍVEL<br>É REAL.</h1>
<p>Crie seus agentes, organize suas campanhas e enfrente os mistérios do Outro Lado.</p>
<div class="ctas">${btn('new', icon('plus') + 'Criar Personagem', 'primary')}${btn('files', icon('files') + 'Minhas Fichas')}</div>
<div class="authorized">Acesso autorizado</div>${btn('audio', icon('sound'), 'audio')}</div></section>
<div class="wrap">
<section><h2>Acesso rápido</h2><div class="tiles">${cards.map(([id, title, subtitle]) => btn(id, icon(id) + `<span><strong>${title}</strong>${subtitle}</span>` + icon('arrow'), 'tile')).join('')}</div></section>
<section id="recent"></section>
<section id="bulletins" tabindex="-1"><h2>Central de atualizações</h2><div id="updates">Consultando comunicados…</div></section>
<footer>${btn('home', brand, 'brand')}<span class="version"></span>${btn('terms', 'Termos de uso')}${btn('privacy', 'Política de privacidade')}<a href="https://github.com/arquivosdeagente/arquivosdeagentes/issues/new" target="_blank" rel="noopener">Reportar problema</a>${btn('credits', 'Créditos')}<span id="health">Status indisponível</span><p>Projeto independente criado por fãs de Ordem Paranormal RPG.</p></footer>
</div><dialog id="panel" aria-labelledby="panelTitle"></dialog>`;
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
const sound = () => {
  const b = $('.hero .audio');
  b.innerHTML = icon(audio ? 'on' : 'sound');
  b.title = audio ? 'Desativar som ambiente' : 'Ativar som ambiente';
  b.setAttribute('aria-label', b.title);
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
  panel.innerHTML = `<div class="panelHeading"><h2 id="panelTitle">${title}</h2>${btn('close', 'Fechar ×')}</div>${content}<p role="alert"></p>`;
  if (!panel.open) panel.showModal();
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
  root.innerHTML =
    '<h2>Agentes recentes' +
    btn('files', 'Ver todos') +
    '</h2><div class="tiles">' +
    (list
      .map((a) => {
        const limits = api.limits(a);
        return `<article>${String(a.avatar).startsWith('data:image/') ? `<img loading="lazy" alt="" src="${h(a.avatar)}">` : ''}<strong>${h(a.personagem || 'Agente sem nome')}</strong>${h(a.classe)} · ${h(a.trilha)} · NEX ${h(a.nex)}%
 ${['pv', 'san', 'pe']
   .map((k, i) => {
     const val = a.cur[k] ?? limits[k];
     return `<label>${['Vida', 'Sanidade', 'Esforço'][i]} <progress max="${+limits[k]}" value="${+val}"></progress>${+val}/${+limits[k]}</label>`;
   })
   .join('')}
 ${a.ts ? 'Alterada em ' + new Date(a.ts).toLocaleString('pt-BR') : ''}
 ${btn('agent:' + h(a.id), 'Continuar', 'primary')}</article>`;
      })
      .join('') ||
      (state.scope
        ? 'Nenhum agente recente.'
        : state.status === null
          ? 'Sincronização indisponível.'
          : 'Sincronizando fichas…')) +
    '</div>';
}
function render() {
  const { user, status } = state;
  const meta = user?.user_metadata || {};
  const avatar = prefs.photo || meta.avatar_url;
  const name = prefs.displayName || meta.full_name || meta.name || user?.email?.split('@')[0] || 'Conta';
  $('#identity').innerHTML = user
    ? btn(
        'account',
        `<span>${/^data:image\//.test(avatar) ? `<img src="${h(avatar)}" alt="">` : h(name[0])}</span>${h(name)} ▾`,
        'profile',
      )
    : btn('account', 'Entrar', status?.settings.signup ? '' : 'primary') +
      (status?.settings.signup ? btn('signup', 'Criar Conta', 'primary') : '');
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
  $('.version').textContent = status?.settings.version
    ? 'Versão ' + status.settings.version
    : 'Versão não informada';
  const kinds = {
    news: 'Novidade',
    fix: 'Correção',
    update: 'Atualização',
    maintenance: 'Manutenção',
    scheduled: 'Manutenção programada',
    emergency: 'Urgente',
  };
  $('#updates').innerHTML = status
    ? (status.notices || [])
        .filter((n) => n.global)
        .map(
          (n) =>
            `<article><small>${n.pinned ? '★ Destaque · ' : ''}${kinds[n.kind] || 'Comunicado'} · ${new Date(n.starts).toLocaleDateString('pt-BR')}</small><strong>${h(n.title)}</strong>${h(n.body)}</article>`,
        )
        .join('') || 'Nenhum comunicado publicado.'
    : status === null
      ? 'Comunicados indisponíveis.'
      : 'Consultando comunicados…';
  home.classList.toggle('still', !!prefs.still);
  recent();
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
    prefs = read('portal-guest') || {};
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
$('#goHome').onclick = enter;
api.ready.then(enter);
async function save(changes) {
  if (!loaded) throw Error();
  const next = { ...prefs, ...changes };
  if (owner) {
    const id = owner;
    const { data, error } = await state.db.rpc('op_home_save', { expected: rev, payload: next });
    if (error || owner !== id) throw Error();
    rev = data;
  } else store('portal-guest', next);
  prefs = next;
  render();
}
function library() {
  const data = api.library();
  show(
    'Biblioteca',
    `<select aria-label="Categoria">${Object.keys(data)
      .map((k) => '<option>' + k + '</option>')
      .join(
        '',
      )}</select><input type="search" placeholder="Buscar na biblioteca" aria-label="Buscar"><div id="results"></div>`,
  );
  const draw = () => {
    const query = $('#panel input').value.toLowerCase();
    $('#results').innerHTML =
      data[$('#panel select').value]
        .filter(([t]) => String(t).toLowerCase().includes(query))
        .map(([t, d]) => `<details><summary>${h(t)}</summary>${h(d)}</details>`)
        .join('') || 'Nenhum resultado.';
  };
  $('#panel select').onchange = $('#panel input').oninput = draw;
  draw();
}
const campaigns = () =>
  Array.isArray(prefs.games) ? prefs.games.filter((g) => g && typeof g.title === 'string') : [];
function games(index = -1) {
  const list = campaigns(),
    g = list[index] || {};
  show(
    'Campanhas',
    `<p>${owner ? 'Sincronizadas com sua conta.' : 'Salvas apenas neste navegador como visitante.'}</p>${list.map((v, i) => `<article><strong>${h(v.title)}</strong>${h(v.players)}<p>${h(v.sessions)}</p>${btn('edit:' + i, 'Editar')}${btn('delete:' + i, 'Excluir')}</article>`).join('') || 'Nenhuma campanha cadastrada.'}
 <form><label>Nome da campanha<input name="title" required maxlength="100" value="${h(g.title)}"></label><label>Jogadores<input name="players" maxlength="500" value="${h(g.players)}"></label><label>Sessões e datas<textarea name="sessions" maxlength="4000">${h(g.sessions)}</textarea></label><button class="primary">${index < 0 ? 'Criar campanha' : 'Salvar alterações'}</button></form>`,
  );
  $('#panel form').onsubmit = (e) => {
    e.preventDefault();
    const entry = Object.fromEntries(new FormData(e.target));
    list[index < 0 ? list.length : index] = entry;
    commit({ games: list }, () => games());
  };
}
async function commit(changes, done) {
  const current = panel.firstChild;
  try {
    await save(changes);
    if (panel.firstChild === current) done();
  } catch {
    if (panel.firstChild === current)
      $('#panel [role=alert]').textContent =
        'Não foi possível salvar. Verifique a conexão e recarregue para sincronizar.';
  }
}
const info = {
  terms: [
    'Termos de uso',
    'Utilize o arquivo para suas partidas. Compartilhe apenas material autorizado e mantenha cópias das fichas importantes.',
  ],
  privacy: [
    'Política de privacidade',
    'Fichas de visitante, campanhas e preferências ficam neste navegador. Ao entrar, o Supabase processa seu e-mail, sessão, fichas, campanhas e preferências. A ordem dos acessos recentes fica neste dispositivo. Não publique dados pessoais em fichas compartilhadas ou relatos públicos.',
  ],
  credits: [
    'Créditos',
    'Ordem Paranormal RPG é uma criação de Cellbit. Arquivos de Agentes é um projeto independente de fãs.',
  ],
};
home.onclick = (e) => {
  const route = e.target.closest('[data-route]')?.dataset.route;
  if (!route) return;
  const [id, i] = route.split(':');
  if (id !== 'audio' && id !== 'delete') panel.close();
  if (['files', 'new', 'agent', 'slotimp', 'arqimportar'].includes(id)) {
    home.hidden = true;
    archive.inert = false;
    if (id === 'agent')
      Array.from(archive.querySelectorAll('.agent-record'))
        .find((b) => b.dataset.i === route.slice(6))
        ?.click();
    else if (id !== 'files')
      archive.querySelector('[data-a="' + (id === 'new' ? 'slotnew' : id) + '"]').click();
    else $('#goHome').focus();
  } else if (id === 'home') home.scrollTop = 0;
  else if (id === 'menu')
    show('Menu', nav + (!owner && state.status?.settings.signup ? btn('signup', 'Criar Conta') : ''));
  else if (id === 'news') $('#bulletins').focus();
  else if (id === 'audio') toggle();
  else if (id === 'import')
    show('Importar Ficha', btn('slotimp', 'Arquivo JSON') + btn('arqimportar', 'Código de compartilhamento'));
  else if (id === 'settings') {
    show(
      'Configurações',
      `<label><input type="checkbox" id="fx" ${!prefs.still ? 'checked' : ''}> Efeitos visuais</label><p>O movimento reduzido do dispositivo tem prioridade.</p>${btn('audio', audio ? 'Desativar som ambiente' : 'Ativar som ambiente')}${owner ? `<form><label>Nome de exibição<input name="displayName" maxlength="36" value="${h(prefs.displayName)}"></label><label>Foto de perfil<input type="file" accept="image/jpeg,image/webp,image/png"></label><button class="primary">Salvar perfil</button></form>` : ''}`,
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
  } else if (id === 'books') library();
  else if (id === 'games') games();
  else if (id === 'edit') games(+i);
  else if (id === 'delete' && confirm('Excluir esta campanha?'))
    commit({ games: campaigns().filter((_, j) => j !== +i) }, () => games());
  else if (info[id]) show(...info[id]);
  else if (id === 'account' || id === 'signup') {
    if (!$('#op-account-open'))
      return show('Conta', 'A conexão com o serviço de contas ainda não está disponível.');
    $('#op-account-open').click();
    if (id === 'signup') {
      $('#op-account-title').textContent = 'Criar conta';
      const form = $('#op-account-dialog form');
      if (form) {
        const submit = form.querySelector('[type=submit]');
        const signup = form.querySelector('[type=button]');
        if (signup) {
          submit.hidden = true;
          form.querySelector('[type=password]').autocomplete = 'new-password';
          form.addEventListener(
            'submit',
            (ev) => {
              ev.preventDefault();
              ev.stopImmediatePropagation();
              signup.click();
            },
            true,
          );
        }
      }
    }
  }
  if (id === 'audio' && panel.open)
    e.target.closest('button').textContent = audio ? 'Desativar som ambiente' : 'Ativar som ambiente';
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
