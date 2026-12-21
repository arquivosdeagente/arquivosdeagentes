import {
  $,
  me,
  can,
  tiers,
  states,
  escape as h,
  date,
  icon,
  dialog,
  field,
  select,
  read,
  bind,
  details,
  rpc,
  saveFile,
  feedback,
} from './ui.js';
import { authConfig } from '../account-config.js';
const labels = {
  'maintenance.on': 'Bloqueio ativado',
  'maintenance.off': 'Bloqueio encerrado',
  open: 'Acesso administrativo',
  assign: 'Alteração de cargo',
  permissions: 'Permissões',
  sessions: 'Encerramento de sessões',
  suspend: 'Suspensão',
  ban: 'Banimento',
  release: 'Liberação',
  warn: 'Aviso individual',
  reset: 'Solicitação de redefinição',
  delete: 'Exclusão de conta',
  inspect: 'Consulta de ficha',
  restore: 'Recuperação',
  schedule: 'Manutenção',
  reopen: 'Reabertura',
  configure: 'Configurações',
  publish: 'Comunicado',
  cancel: 'Cancelamento',
  report: 'Denúncia',
  resolve: 'Moderação',
  export: 'Exportação',
  'account.sync': 'Sincronização de conta',
  'backup.sync': 'Backup por código',
  'sheet.delete': 'Exclusão de ficha',
  'sheet.recovered': 'Ficha recuperada',
};
const presence = (u) => (u.online ? '<span class="good">Online</span>' : 'Offline');
const tierList = Object.keys(tiers);
function account(u) {
  return [
    `<b>${h(u.name)}</b><small>${h(u.email)}</small><code>${h(u.id)}</code>`,
    tiers[u.tier],
    date(u.created_at),
    date(
      Date.parse(u.seen) > Date.parse(u.last_sign_in_at) || !u.last_sign_in_at ? u.seen : u.last_sign_in_at,
    ),
    u.sheets,
    presence(u),
    states[u.state],
  ];
}
function sheet(s) {
  return [
    `<b>${h(s.title || 'Sem título')}</b><small>${h(s.code || 'Conta')}</small>`,
    `${h(s.owner_name || 'Por chave')}<code>${h(s.owner_id)}</code>`,
    s.shared ? 'Pública' : 'Privada',
    date(s.created),
    date(s.updated),
    s.removed ? 'Excluída' : s.sync_error ? 'Falha de sincronização' : '—',
  ];
}
function log(a) {
  return [
    date(a.stamp),
    `<code>${h(a.actor || 'Sistema')}</code>`,
    h(labels[a.action] || a.action),
    `<code>${h(a.target)}</code>`,
    a.result === 'OK'
      ? '<span class="good">Sucesso</span>'
      : '<span class="error">Falha · ' + h(a.result) + '</span>',
    h(a.reason),
  ];
}
const columns = {
  accounts: ['Conta', 'Cargo', 'Cadastro', 'Último acesso', 'Fichas', 'Presença', 'Situação'],
  sheets: ['Ficha', 'Proprietário', 'Acesso', 'Criação', 'Alteração', 'Ocorrência'],
  audit: ['Data e hora', 'Responsável', 'Ação', 'Alvo', 'Resultado', 'Detalhes'],
  reports: ['Código', 'Data', 'Motivo', 'Resultado'],
  news: ['Comunicado', 'Início', 'Fim', 'Destinatário', 'Estado'],
};
export async function table(root, key, params, row, action) {
  let page = 0,
    token = 0;
  async function load() {
    const ticket = ++token;
    root.innerHTML = '<p class="loading">Carregando registros…</p>';
    let data;
    try {
      data = await rpc(key, { ...params, offset: page * 25 });
    } catch (err) {
      root.textContent = err.message;
      return;
    }
    if (ticket !== token || !root.isConnected) return;
    if (page && !data.rows.length) {
      page--;
      return load();
    }
    root.innerHTML = `<div class="scroll"><table><thead><tr>${columns[key].map((label) => `<th>${label}</th>`).join('')}${action ? '<th>Ações</th>' : ''}</tr></thead>
   <tbody>${data.rows
     .map(
       (r, i) =>
         `<tr>${row(r)
           .map((c, j) => `<td data-label="${columns[key][j]}">${c}</td>`)
           .join('')}${action ? `<td><button data-index="${i}">Abrir</button></td>` : ''}</tr>`,
     )
     .join('')}</tbody></table></div>
   ${data.total ? '' : '<p>Nenhum registro encontrado.</p>'}
   <div class="pager"><span>${data.total} registros · Página ${page + 1}</span><button ${page ? '' : 'disabled'}>Anterior</button><button ${data.total > (page + 1) * 25 ? '' : 'disabled'}>Próxima</button></div>`;
    if (page) root.scrollIntoView({ block: 'start' });
    const [back, next] = root.querySelectorAll('.pager button');
    back.onclick = () => {
      root.scrollIntoView({ block: 'start' });
      page--;
      load();
    };
    next.onclick = () => {
      page++;
      load();
    };
    for (const b of root.querySelectorAll('[data-index]'))
      bind(b, 'click', () => action(data.rows[b.dataset.index], load));
  }
  await load();
}
function showUser(u, reload) {
  const allowed = me.priority > u.priority;
  const choices = Object.fromEntries(
    tierList.filter((r, i) => 5 - i < me.priority).map((r) => [r, tiers[r]]),
  );
  const actions = {
    assign: select('Novo cargo', 'tier', {
      '': 'Escolha outro cargo',
      ...Object.fromEntries(Object.entries(choices).filter(([tier]) => tier !== u.tier)),
    }),
    suspend: field('Suspender até', 'until', '', 'datetime-local', 'required'),
    ban: '',
    release: '',
    warn: field('Mensagem', 'body', '', 'textarea', 'required maxlength="2000"'),
    reset: '',
    sessions: '',
    delete: field(
      'Digite EXCLUIR seguido de espaço e do UUID da conta',
      'confirm',
      '',
      'text',
      'required autocomplete="off"',
    ),
  };
  const visible = Object.keys(actions).filter(
    (k) =>
      allowed &&
      can(['suspend', 'release', 'ban'].includes(k) ? 'moderate' : k) &&
      (k !== 'assign' || u.state !== 'pending') &&
      (!['ban', 'suspend'].includes(k) || u.state !== 'banned') &&
      (k !== 'release' || ['banned', 'suspended'].includes(u.state)) &&
      (k !== 'reset' || u.state === 'active'),
  );
  const dlg = dialog(
    u.name,
    details({
      ID: u.id,
      ...(u.email && { 'E-mail': u.email }),
      Cargo: tiers[u.tier],
      Situação: states[u.state],
      'Fim da suspensão': u.state === 'suspended' ? date(u.banned_until) : '—',
      Cadastro: date(u.created_at),
      'Último login': date(u.last_sign_in_at),
      'Última presença': date(u.seen),
      Fichas: u.sheets,
      'Falha de sincronização': date(u.sync_error),
    }) +
      `<div class="actions">${can('audit') ? '<button id="history">Histórico da conta</button>' : ''}
 ${visible.map((k) => `<button data-op="${k}" class="${['delete', 'ban'].includes(k) ? 'danger' : ''}">${labels[k]}</button>`).join('')}</div><div id="operation"></div>`,
  );
  if (can('audit'))
    $('#history').onclick = () => {
      dlg.close();
      sessionStorage.setItem('op-history', u.id);
      location.hash = 'audit';
    };
  for (const b of dlg.querySelectorAll('[data-op]'))
    b.onclick = () => {
      const op = b.dataset.op;
      dlg.querySelector('.error').textContent = '';
      const hint = {
        delete: 'A conta e o acesso serão apagados. O arquivo ficará em custódia restrita.',
        ban: 'Bloqueio permanente até liberação manual.',
        reset: 'O Supabase enviará um link para o e-mail da conta.',
        assign: 'A alteração encerrará todas as sessões da conta.',
      };
      $('#operation').innerHTML =
        `<form><h3>${labels[op]}</h3>${hint[op] ? `<p>${hint[op]}</p>` : ''}${actions[op]}<button class="primary">Confirmar</button></form>`;
      $('#operation').scrollIntoView({ block: 'nearest' });
      bind($('#operation form'), 'submit', async ({ target }) => {
        const p = read(target);
        if (op === 'assign' && (!p.tier || p.tier === u.tier))
          throw Error('Selecione um cargo diferente do atual.');
        if (
          op === 'suspend' &&
          !(Date.parse(p.until) > Date.now() && Date.parse(p.until) <= Date.now() + 365 * 86400000)
        )
          throw Error('Escolha uma data futura em até 365 dias.');
        if (op === 'delete' && p.confirm !== 'EXCLUIR ' + u.id)
          throw Error('A confirmação não corresponde à conta.');
        if (!confirm(labels[op] + ' para ' + (u.email || u.id) + '?')) return;
        const answer = await rpc(op, { id: u.id, ...p });
        if (op === 'reset') {
          // O destinatário abre o link em outro navegador. Não vincular ao PKCE da equipe.
          const client = window.supabase.createClient(authConfig.url, authConfig.key, {
            auth: {
              flowType: 'implicit',
              storageKey: 'op-recovery-request',
              persistSession: false,
              autoRefreshToken: false,
              detectSessionInUrl: false,
            },
          });
          const { error } = await client.auth.resetPasswordForEmail(answer.email, {
            redirectTo: new URL('./recuperar.html', location.href).href,
          });
          if (error) throw Error('O Auth recusou o envio. Confira o SMTP e o limite de e-mails.');
        }
        dlg.close();
        feedback(op === 'reset' ? 'Solicitação aceita pelo Auth.' : 'Operação concluída.');
        await reload();
      });
    };
}
function showSheet(s, reload) {
  const dlg = dialog(
    s.title || 'Sem título',
    details({
      Registro: s.id,
      Proprietário: s.owner_id || 'Chave independente',
      Código: s.code,
      Acesso: s.shared ? 'Pública' : 'Privada',
      Criação: date(s.created),
      Alteração: date(s.updated),
      Exclusão: date(s.removed),
      'Falha de sincronização': date(s.sync_error),
    }) +
      (s.shared || can('private')
        ? `<form>${s.shared ? '' : field('Justificativa do acesso excepcional', 'reason', '', 'textarea', 'required minlength="12" maxlength="500"')}
   <button>Consultar dados da ficha e registrar acesso</button></form><div id="sheet"></div>`
        : '<p>Leitura privada restrita.</p>') +
      (s.recoverable && can('restore') ? '<button id="restore">Recuperar como nova ficha</button>' : ''),
  );
  if (dlg.querySelector('form'))
    bind(dlg.querySelector('form'), 'submit', async ({ target }) => {
      if (!s.shared && !confirm('Confirmar acesso excepcional registrado?')) return;
      $('#sheet').innerHTML = details(await rpc('inspect', { id: s.id, ...read(target) }));
    });
  if ($('#restore'))
    bind($('#restore'), 'click', async () => {
      if (!confirm('Adicionar a cópia à conta sem substituir os originais?')) return;
      await rpc('restore', { id: s.id });
      dlg.close();
      feedback('Ficha recuperada.');
      await reload();
    });
}
function showReport(r, reload) {
  const dlg = dialog(
    'Denúncia · ' + r.code,
    details({
      Data: date(r.stamp),
      Motivo: r.reason,
      Resultado: { dismiss: 'Arquivada', hide: 'Tornada privada' }[r.resolution] || 'Aberta',
    }) +
      (r.resolution
        ? ''
        : '<div class="actions"><button data-act="dismiss">Arquivar</button><button data-act="hide">Tornar privada</button></div>'),
  );
  for (const b of dlg.querySelectorAll('[data-act]'))
    bind(b, 'click', async () => {
      if (!confirm(b.textContent + ' e encerrar denúncia?')) return;
      await rpc('resolve', { id: r.id, decision: b.dataset.act });
      dlg.close();
      feedback('Denúncia encerrada.');
      await reload();
    });
}
export async function render(root, key) {
  const online = key === 'online';
  if (online) key = 'accounts';
  const accounts = key === 'accounts',
    audit = key === 'audit';
  const filter = accounts
    ? { ...tiers, ...states, online: 'Online', offline: 'Offline' }
    : audit
      ? { error: 'Falhas', ...labels }
      : { public: 'Públicas', private: 'Privadas', removed: 'Recuperáveis', error: 'Erro na conta' };
  const sort = accounts
    ? {
        '': 'Cadastro recente',
        old: 'Cadastro antigo',
        access: 'Último acesso',
        name: 'Nome',
        sheets: 'Mais fichas',
      }
    : { '': 'Alteração recente', created: 'Criação recente', name: 'Nome' };
  const query = audit ? sessionStorage.getItem('op-history') || '' : '';
  if (audit) sessionStorage.removeItem('op-history');
  root.innerHTML = `<section class="panel"><form class="filters">
 ${field(accounts ? 'Nome, ID' + (can('email') ? ' ou e-mail' : '') : audit ? 'Responsável, ação ou alvo' : 'Ficha, proprietário ou código', 'q', query, 'search', 'maxlength="140"')}
 ${online ? '' : select('Filtro', 'filter', { '': 'Todos', ...filter })}
 ${audit ? field('De', 'since', '', 'datetime-local') + field('Até', 'until', '', 'datetime-local') : select('Ordem', 'sort', sort)}
 <button class="primary">Pesquisar</button><button type="button" id="clear-search">Limpar filtros</button></form><div id="records"></div></section>`;
  const form = root.querySelector('form');
  function currentFilters() {
    const params = read(form);
    if (params.since && params.until && params.until <= params.since)
      throw Error('O fim do período precisa ser posterior ao início.');
    if (online) params.filter = 'online';
    return params;
  }
  function search() {
    const params = currentFilters();
    const dest = document.createElement('div');
    root.querySelector('#records').replaceChildren(dest);
    return table(
      dest,
      key,
      params,
      accounts ? account : audit ? log : sheet,
      accounts ? showUser : audit ? null : showSheet,
    );
  }
  bind(form, 'submit', search);
  bind(form.querySelector('#clear-search'), 'click', () => {
    form.reset();
    form.elements.q.value = '';
    form.elements.q.focus();
    return search();
  });
  bind(form, 'change', (e) => {
    if (e.target.tagName === 'SELECT' || (e.target.type === 'search' && !e.target.value)) return search();
  });
  if (audit && can('export')) {
    $('#tools').innerHTML = '<button>Exportar registros filtrados</button>';
    bind($('#tools button'), 'click', async () => {
      const filter = currentFilters();
      if (!confirm('Baixar o histórico filtrado em JSON? Proteja os dados pessoais.')) return;

      const first = await rpc('export', filter),
        records = first.rows;
      for (let i = 25; i < first.total; i += 25) {
        const batch = await rpc('audit', { ...filter, ceiling: first.rows[0].id, offset: i });
        records.push(...batch.rows);
      }
      saveFile('historico.json', records);
    });
  }
  if (key === 'sheets') {
    if (can('stats')) {
      const d = await rpc('stats');
      root.insertAdjacentHTML(
        'afterbegin',
        `<p>${d.slots + d.codes} registros · ${d.public} públicos · ${d.deleted} recuperáveis · ${d.errors} contas com falha</p>`,
      );
    }
    if (can('reports')) {
      root.insertAdjacentHTML(
        'beforeend',
        '<section class="panel"><h2>Denúncias de fichas públicas</h2><div id="reports"></div></section>',
      );
      await table(
        root.querySelector('#reports'),
        'reports',
        {},
        (r) => [
          h(r.code),
          date(r.stamp),
          h(r.reason),
          h({ dismiss: 'Arquivada', hide: 'Tornada privada' }[r.resolution] || 'Aberta'),
        ],
        async (r, reload) =>
          showReport(r, async () => {
            await reload();
            await search();
          }),
      );
    }
  }
  await search();
}
