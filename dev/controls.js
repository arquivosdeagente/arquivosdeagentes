import {
  db,
  $,
  can,
  me,
  tiers,
  escape as h,
  date,
  dialog,
  field,
  select,
  bind,
  read,
  rpc,
  feedback,
  details,
} from './ui.js';
import { maintenanceView, noticeView } from '../public-state.js';
import { table } from './lists.js';

const caps = {
  submit: 'Denunciar fichas públicas',
  stats: 'Estatísticas',
  accounts: 'Consultar contas',
  email: 'Ver e pesquisar e-mails',
  moderate: 'Suspender e banir',
  warn: 'Avisos individuais',
  sessions: 'Encerrar sessões',
  reset: 'Solicitar redefinição de senha',
  delete: 'Excluir contas',
  assign: 'Alterar cargos inferiores',
  sheets: 'Consultar fichas',
  private: 'Acesso excepcional',
  restore: 'Recuperar fichas',
  reports: 'Moderar denúncias',
  maintenance: 'Administrar manutenção',
  bypass: 'Entrar em manutenção',
  news: 'Publicar comunicados',
  audit: 'Consultar histórico',
  export: 'Exportar histórico',
  settings: 'Configurar site',
  permissions: 'Gerenciar permissões',
};
const kinds = {
  global: 'Aviso global',
  individual: 'Aviso individual',
  news: 'Novidades',
  update: 'Atualização',
  fix: 'Correção de bugs',
  maintenance: 'Manutenção',
  emergency: 'Emergência',
  scheduled: 'Manutenção programada',
};
const modes = { banner: 'Banner', toast: 'Notificação', modal: 'Janela central' };
function security(root, roles, reload) {
  root.innerHTML = `<section class="panel"><h2>Autenticação multifator</h2>
 <p class="good">Sessão verificada · ${tiers[me.tier]}</p>
 <p>O banco exige um segundo fator e uma sessão válida para todas as ações da central.</p>
 ${roles.length ? '<p>As ações sobre contas e fichas dependem da consulta correspondente. Redefinição exige acesso ao e-mail, exportação exige histórico e manutenção exige acesso durante a pausa.</p>' : ''}</section>`;
  for (const r of roles) {
    const editable = r.priority < 5;
    root.insertAdjacentHTML(
      'beforeend',
      `<form class="panel"><h2>${tiers[r.name]}</h2>
   ${r.name === 'user' ? '<p>Conta convencional, sem privilégios administrativos.</p>' : ''}
   <div class="grid">${r.allowed.map((k) => field(caps[k], k, r.permissions.includes(k), 'checkbox', editable ? '' : 'disabled')).join('')}</div>
   ${editable ? '<button>Salvar permissões</button>' : ''}</form>`,
    );
    if (editable)
      bind(root.lastElementChild, 'submit', async ({ target }) => {
        if (!confirm('Alterar permissões de todo o cargo ' + tiers[r.name] + '?')) return;
        const chosen = read(target);
        const grants = Object.keys(chosen).filter((k) => chosen[k]);
        await rpc('permissions', { id: r.name, grants });
        feedback('Permissões atualizadas.');
      });
  }
}
function settings(root, s, reload) {
  root.innerHTML = `<form class="panel"><h2>Regras de acesso</h2><div class="grid">
 ${field('Permitir novos cadastros', 'signup', s.signup, 'checkbox')}
 ${field('Compartilhamento público por código', 'sharing', s.sharing, 'checkbox')}
 ${field('Gravar backups por código e guardar fichas excluídas', 'backups', s.backups, 'checkbox')}
 ${field('Receber denúncias', 'reports', s.reports, 'checkbox')}
 ${field('Diagnóstico experimental na conta', 'experimental', s.experimental, 'checkbox')}
 </div>
 <p>O salvamento normal da conta continua ativo. Reduzir o limite impede novas fichas e preserva as existentes.</p>
 <div class="grid">${field('Fichas por conta', 'maximum', s.maximum, 'number', 'min="1" max="500" required')}
 ${field('Versão do site', 'version', s.version, 'text', 'maxlength="60"')}</div>
 ${field('Mensagem de boas-vindas', 'welcome', s.welcome, 'textarea', 'maxlength="500"')}
 <div class="actions"><button class="primary">Salvar configurações</button>
 ${can('maintenance') ? '<a href="#plan">Preferências de manutenção</a>' : ''}</div></form>`;
  bind(root.querySelector('form'), 'submit', async ({ target }) => {
    if (!confirm('Aplicar as novas regras ao site?')) return;
    await rpc('configure', read(target));
    feedback('Configurações salvas.');
    reload();
  });
}
function preview(n, plan) {
  const dlg = dialog('Prévia · sem publicação', '<div class="op-preview"></div>');
  dlg.querySelector('.op-preview').append(plan ? maintenanceView(n) : noticeView(n));
}
function state(n) {
  return n.cancelled
    ? 'Cancelado'
    : Date.parse(n.starts) > Date.now()
      ? 'Agendado'
      : Date.parse(n.ends) <= Date.now()
        ? 'Expirado'
        : 'Publicado';
}
function recipientPicker(form) {
  const { recipient, kind } = form.elements;
  const search = form.querySelector('#find-account');
  const selected = form.querySelector('#recipient-name');
  function update() {
    const individual = kind.value === 'individual';
    recipient.required = individual;
    recipient.disabled = !individual;
    form.querySelector('#recipient-box').hidden = !individual;
  }
  kind.onchange = update;
  recipient.oninput = () => {
    selected.textContent = '';
  };
  update();
  if (!search) return;
  bind(search, 'click', () => {
    const dlg = dialog(
      'Escolher destinatário',
      `<form class="filters">
      ${field(can('email') ? 'Nome, e-mail ou ID' : 'Nome ou ID', 'q', '', 'search', 'required maxlength="140"')}
      <button>Buscar</button></form><div id="matches" aria-live="polite"></div>`,
    );
    const matches = dlg.querySelector('#matches');
    dlg.querySelector('input').focus();
    bind(dlg.querySelector('form'), 'submit', async ({ target }) => {
      const q = read(target).q.trim();
      if (!q) return;
      matches.textContent = 'Buscando contas…';
      const { rows, total } = await rpc('accounts', { q }).catch((err) => {
        matches.textContent = '';
        throw err;
      });
      const users = rows.filter((u) => u.priority < me.priority);
      matches.textContent =
        total > 25
          ? 'Refine a busca para ver outros resultados.'
          : users.length
            ? ''
            : 'Nenhuma conta de cargo inferior encontrada.';
      for (const user of users) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = [user.name, user.email, user.id].filter(Boolean).join(' · ');
        b.onclick = () => {
          recipient.value = user.id;
          selected.textContent = [user.name, user.email].filter(Boolean).join(' · ');
          dlg.close();
        };
        matches.append(b);
      }
    });
  });
}

function publicationTiming(form, isPlan, s) {
  const { timing, starts, ends, eta, advance, body, title, returnMode, countdown } = form.elements;
  const save = form.querySelector('button[type=submit]');
  const summary = form.querySelector('#time-summary');
  const scheduled = () => timing.value === 'later';
  function refresh() {
    starts.disabled = !scheduled();
    starts.required = scheduled();
    starts.parentElement.hidden = starts.disabled;
    if (advance) {
      advance.disabled = !scheduled();
      advance.parentElement.hidden = advance.disabled;
      for (const [input, mode] of [
        [ends, 'auto'],
        [eta, 'estimate'],
      ]) {
        input.disabled = returnMode.value !== mode;
        input.required = !input.disabled;
        input.parentElement.hidden = input.disabled;
      }
      countdown.disabled = returnMode.value === 'manual';
      countdown.parentElement.hidden = countdown.disabled;
    }
    const action = isPlan
      ? scheduled()
        ? 'Agendar manutenção'
        : s.paused
          ? 'Salvar alterações'
          : 'Ativar manutenção agora'
      : scheduled()
        ? 'Agendar comunicado'
        : 'Publicar agora';
    save.textContent = action;
    const start = scheduled() ? (starts.value ? date(starts.value) : 'escolha uma data futura') : 'agora';
    const finish =
      !ends.disabled && ends.value
        ? date(ends.value)
        : isPlan
          ? returnMode.value === 'auto'
            ? 'escolha uma data'
            : 'manual'
          : 'sem expiração';
    summary.textContent =
      (isPlan ? 'Bloqueio' : 'Publicação') +
      ' · ' +
      start +
      '   /   ' +
      (isPlan ? 'Reabertura' : 'Fim') +
      ' · ' +
      finish +
      (isPlan && !eta.disabled && eta.value ? ' · Previsão ' + date(eta.value) : '');
  }
  form.addEventListener('input', refresh);
  timing.onchange = refresh;
  refresh();
  return () => {
    const p = read(form);
    delete p.timing;
    p.title = p.title.trim();
    p.body = p.body.trim();
    if (isPlan) {
      p.advance = scheduled() && advance.checked;
      delete p.returnMode;
      p.countdown = !countdown.disabled && countdown.checked;
      p.eta = eta.disabled ? null : p.eta;
      p.ends = ends.disabled ? null : p.ends;
      if (!scheduled() && s.paused) p.starts = s.starts;
    }
    const now = Date.now();
    const start = scheduled() ? Date.parse(p.starts) : now;
    const invalid = (input, msg) => {
      input.setCustomValidity(msg);
      input.reportValidity();
      input.setCustomValidity('');
      return null;
    };
    if (!p.title) return invalid(title, 'Informe um título.');
    if (!p.body) return invalid(body, 'Escreva a mensagem.');
    if (scheduled() && !(start > now))
      return invalid(starts, 'Escolha um horário futuro ou selecione a opção imediata.');
    if (p.ends && Date.parse(p.ends) <= start)
      return invalid(ends, 'O término deve ser posterior ao início e ao horário atual.');
    if (p.eta && Date.parse(p.eta) <= start)
      return invalid(eta, 'A previsão deve ser posterior ao início e ao horário atual.');
    if (!form.reportValidity()) return null;
    return p;
  };
}

async function publication(root, isPlan, s, reload) {
  const active = s.enabled;
  const later = active && !s.paused;
  const phase = s.paused ? 'Em manutenção' : later ? 'Manutenção agendada' : 'Site aberto';
  const info = s.paused
    ? s.ends
      ? 'Reabertura em ' + date(s.ends)
      : 'Reabertura manual'
    : later
      ? 'Início em ' + date(s.starts)
      : 'Nenhum bloqueio programado';
  root.innerHTML = `<form class="panel"><div class="row"><div><h2>${isPlan ? phase : 'Novo comunicado'}</h2>
 ${isPlan ? '<small>' + info + '</small>' : ''}</div>
 ${isPlan && active ? '<button id="stop" class="primary stop" type="button">' + (s.paused ? 'Reabrir site' : 'Cancelar agenda') + '</button>' : ''}</div>
 ${
   isPlan
     ? ''
     : `<div class="grid">${select('Categoria', 'kind', Object.fromEntries(Object.entries(kinds).filter(([k]) => k !== 'scheduled')))}
 ${select('Formato', 'mode', modes)}</div><div id="recipient-box" hidden>
 <div class="filters">${field('ID da conta destinatária', 'recipient', '', 'text', 'maxlength="36" pattern="[a-fA-F0-9]{8}(-[a-fA-F0-9]{4}){3}-[a-fA-F0-9]{12}" title="Informe o UUID completo da conta"')}
 ${can('accounts') ? '<button type="button" id="find-account">Buscar conta</button>' : ''}</div><small id="recipient-name"></small></div>`
 }
 ${field('Título', 'title', s.title ?? (isPlan ? 'Sistema em manutenção' : ''), 'text', 'maxlength="120" required')}
 ${field('Mensagem', 'body', s.body ?? (isPlan ? 'O acesso aos arquivos foi temporariamente interrompido para atualização do sistema.' : ''), 'textarea', 'required maxlength="2000"')}
 ${isPlan ? field('Motivo público', 'reason', s.reason, 'text', 'maxlength="500"') : ''}
 <div class="grid">${select('Quando', 'timing', { now: isPlan ? (s.paused ? 'Manter bloqueio' : 'Ativar agora') : 'Publicar agora', later: 'Agendar para depois' }, later ? 'later' : 'now')}
 ${field('Data e hora de início', 'starts', later ? s.starts : null, 'datetime-local')}
 ${isPlan ? select('Reabertura', 'returnMode', { manual: 'Manual', auto: 'Automática', estimate: 'Manual com previsão' }, active && s.ends ? 'auto' : active && s.eta ? 'estimate' : 'manual') : ''}
 ${field(isPlan ? 'Reabertura automática' : 'Expiração', 'ends', active ? s.ends : null, 'datetime-local')}
 ${
   isPlan
     ? field('Previsão sem reabertura automática', 'eta', active ? s.eta : null, 'datetime-local') +
       field(
         'Progresso (%) · vazio para ocultar',
         'progress',
         s.progress ?? '',
         'number',
         'min="0" max="100"',
       )
     : ''
 }</div>
 <p class="hint">Horário local · ${h(Intl.DateTimeFormat().resolvedOptions().timeZone)}. ${isPlan ? 'Apenas a reabertura automática libera o site no horário informado.' : ''}</p>
 ${isPlan ? field('Exibir contagem regressiva', 'countdown', s.countdown ?? true, 'checkbox') + field('Avisar com antecedência ao agendar', 'advance', s.advance ?? true, 'checkbox') : ''}
 <div class="schedule-summary" id="time-summary" aria-live="polite"></div><div class="actions"><button type="button" id="preview">Ver prévia</button><button type="submit" class="${isPlan && active ? '' : 'primary'}">Salvar</button></div></form>`;
  const form = root.querySelector('form');
  if (!isPlan) recipientPicker(form);
  const payload = publicationTiming(form, isPlan, s);
  const assertCurrent = async () => {
    if (!isPlan) return;
    const latest = await rpc('plan');
    if (JSON.stringify(latest) === JSON.stringify(s)) return;
    throw Error('A manutenção mudou desde a abertura da página. Atualize os dados antes de continuar.');
  };
  if (root.querySelector('#stop'))
    bind(root.querySelector('#stop'), 'click', async () => {
      if (!confirm('Desativar a manutenção e cancelar avisos automáticos?')) return;
      await assertCurrent();
      await rpc('reopen');
      feedback('Manutenção desativada.');
      reload();
    });
  root.querySelector('#preview').onclick = () => {
    const p = payload();
    if (p) preview(p, isPlan);
  };
  bind(form, 'submit', async () => {
    const p = payload();
    if (!p) return;
    const audience = isPlan ? '' : p.recipient ? ' para ' + p.recipient : ' para todos';
    const when = form.elements.timing.value === 'later' ? ' em ' + date(p.starts) : ' agora';
    const question = isPlan
      ? form.elements.timing.value === 'later'
        ? 'Agendar bloqueio' + when + (s.paused ? ' e liberar o site até lá' : '')
        : s.paused
          ? 'Salvar a manutenção atual'
          : 'Bloquear o site agora'
      : 'Publicar “' + p.title + '”' + audience + when;
    if (!confirm(question + '?')) return;
    await assertCurrent();
    if (form.elements.timing.value === 'later' && Date.parse(p.starts) <= Date.now())
      throw Error('O horário de início passou. Escolha um novo horário.');
    await rpc(isPlan ? 'schedule' : 'publish', p);
    feedback(isPlan ? 'Manutenção salva.' : 'Publicação registrada.');
    reload();
  });
  if (!isPlan) {
    root.insertAdjacentHTML(
      'beforeend',
      '<section class="panel"><h2>Histórico de comunicados</h2><div></div></section>',
    );
    await table(
      root.lastElementChild.lastElementChild,
      'news',
      {},
      (n) => [h(n.title), date(n.starts), date(n.ends), h(n.recipient || 'Todos'), state(n)],
      (n, update) => {
        const dlg = dialog(
          n.title,
          details({
            Categoria: kinds[n.kind],
            Formato: modes[n.mode],
            Responsável: n.author,
            Mensagem: n.body,
          }) +
            (['Publicado', 'Agendado'].includes(state(n))
              ? '<button id="cancel">Retirar comunicado</button>'
              : ''),
        );
        if (!n.recipient && n.kind !== 'scheduled') {
          dlg.insertAdjacentHTML('beforeend',`<form id="editNews">
            ${field('Título','title',n.title,'text','required maxlength="120"')}
            <label>Mensagem<textarea name="body" required maxlength="2000">${h(n.body)}</textarea></label>
            <label><input type="checkbox" name="pin" ${n.pinned?'checked':''}> Destacar na página inicial</label>
            <button>Salvar alterações</button> <button type="button" id="deleteNews">Excluir publicação</button></form>`);
          const form = $('#editNews');
          async function change(remove) {
            const {error} = await db.rpc('op_home_news', {item:n.id, heading:form.elements.title.value,
              message:form.elements.body.value, pin:form.elements.pin.checked, remove_item:remove});
            if(error) throw new Error('Não foi possível alterar a publicação.');
            dlg.close();
            update();
          }
          bind(form,'submit',async e=>{e.preventDefault();await change(false)});
          bind($('#deleteNews'),'click',async()=>{if(confirm('Excluir definitivamente a publicação?')) await change(true)});
        }
        if ($('#cancel'))
          bind($('#cancel'), 'click', async () => {
            if (!confirm('Retirar o comunicado?')) return;
            await rpc('cancel', { id: n.id });
            dlg.close();
            feedback('Comunicado retirado.');
            update();
          });
      },
    );
  }
}
export async function render(root, key, reload) {
  if (key === 'roles') return security(root, can('permissions') ? await rpc('roles') : [], reload);
  if (key === 'settings') return settings(root, await rpc('settings'), reload);
  return publication(root, key === 'plan', key === 'plan' ? await rpc('plan') : {}, reload);
}
