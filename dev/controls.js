import {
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
        reload();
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
async function publication(root, isPlan, s, reload) {
  const active = s.enabled;
  root.innerHTML = `<form class="panel"><div class="row"><h2>${isPlan ? (s.paused ? 'Em manutenção' : active ? 'Manutenção agendada' : 'Nova manutenção') : 'Novo comunicado'}</h2>
 ${isPlan && active ? '<button id="stop" type="button">' + (s.paused ? 'Reabrir site' : 'Cancelar agenda') + '</button>' : ''}</div>
 ${
   isPlan
     ? ''
     : `<div class="grid">${select('Categoria', 'kind', Object.fromEntries(Object.entries(kinds).filter(([k]) => k !== 'scheduled')))}
 ${select('Formato', 'mode', modes)}</div>${field('UUID da conta destinatária', 'recipient', '', 'text', 'maxlength="36"')}`
 }
 ${field('Título', 'title', s.title ?? (isPlan ? 'Sistema em manutenção' : ''), 'text', 'maxlength="120" required')}
 ${field('Mensagem', 'body', s.body ?? (isPlan ? 'O acesso aos arquivos foi temporariamente interrompido para atualização do sistema.' : ''), 'textarea', 'required maxlength="2000"')}
 ${isPlan ? field('Motivo público', 'reason', s.reason, 'text', 'maxlength="500"') : ''}
 <div class="grid">${field('Início · vazio para agora', 'starts', active ? s.starts : null, 'datetime-local')}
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
 <p class="hint">Horário local deste dispositivo. ${isPlan ? 'A reabertura programada tem prioridade sobre a previsão. O acesso durante a pausa é definido em Segurança.' : ''}</p>
 ${isPlan ? field('Exibir contagem regressiva', 'countdown', s.countdown ?? true, 'checkbox') + field('Avisar com antecedência ao agendar', 'advance', s.advance ?? true, 'checkbox') : ''}
 <div class="actions"><button type="button" id="preview">Ver prévia</button><button class="primary">${isPlan ? (active ? 'Atualizar manutenção' : 'Ativar ou agendar') : 'Publicar ou agendar'}</button></div></form>`;
  const form = root.querySelector('form');
  if (!isPlan) {
    const recipient = form.elements.recipient;
    const change = () => {
      recipient.required = form.elements.kind.value === 'individual';
      recipient.disabled = !recipient.required;
      recipient.parentNode.hidden = recipient.disabled;
    };
    form.elements.kind.onchange = change;
    change();
  }
  if (root.querySelector('#stop'))
    bind(root.querySelector('#stop'), 'click', async () => {
      if (!confirm('Desativar a manutenção e cancelar avisos automáticos?')) return;
      await rpc('reopen');
      feedback('Manutenção desativada.');
      reload();
    });
  root.querySelector('#preview').onclick = () => {
    if (form.reportValidity()) preview(read(form), isPlan);
  };
  bind(form, 'submit', async () => {
    const p = read(form);
    if (p.ends && Date.parse(p.ends) <= Math.max(Date.now(), Date.parse(p.starts) || 0))
      throw Error('O término deve ser futuro e posterior ao início.');
    if (
      !confirm(
        isPlan
          ? 'Aplicar manutenção? O bloqueio será imediato se não houver início futuro.'
          : 'Confirmar publicação para o público escolhido?',
      )
    )
      return;
    await rpc(isPlan ? 'schedule' : 'publish', p);
    feedback('Publicação registrada.');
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
