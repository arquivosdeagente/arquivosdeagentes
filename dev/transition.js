// Compatibilidade durante a publicação em duas etapas. As RPCs antigas
// autorizam apenas o proprietário e são removidas pela migração da central.
import { $, db, bind, date, escape, fmt } from './ui.js';

export async function transitionalPanel(offset = 0) {
  const { data, error } = await db.rpc('op_account_admin', {
    page_offset: offset,
  });
  if (error)
    throw Error(
      'Não foi possível consultar a administração. Atualize a página.',
    );
  const panel = $('#gate section');
  panel.style.width = 'min(100%, 740px)';
  panel.innerHTML = `<i class="seal"></i><small>ARQUIVOS DE AGENTES</small>
    <h1>Central DEV</h1>
    <p>As funções avançadas aguardam a migração do Supabase.</p>
    <h2>${data.maintenance ? 'Site em manutenção' : 'Site aberto'}</h2>
    <button id="change" class="primary">${data.maintenance ? 'Reabrir site' : 'Ativar manutenção'}</button>
    <p>${fmt(data.accounts)} contas confirmadas · ${fmt(data.signed_in)} com acesso registrado</p>
    <div class="scroll"><table><thead><tr><th>Conta</th><th>Último login</th></tr></thead>
    <tbody>${data.users.map((u) => `<tr><td>${escape(u.email)}</td><td>${date(u.last_sign_in_at)}</td></tr>`).join('')}</tbody></table></div>
    <div class="actions"><button id="prev" ${offset ? '' : 'disabled'}>Anterior</button>
    <button id="next" ${offset + 30 < data.accounts ? '' : 'disabled'}>Próxima</button>
    <button id="check">Atualizar</button><a href="./">Voltar ao site</a></div>`;
  bind($('#prev'), 'click', () => transitionalPanel(offset - 30));
  bind($('#next'), 'click', () => transitionalPanel(offset + 30));
  $('#check').onclick = () => location.reload();
  bind($('#change'), 'click', async () => {
    if (
      !confirm(
        data.maintenance
          ? 'Liberar o site para todos?'
          : 'Pausar o acesso dos visitantes?',
      )
    )
      return;
    const result = await db.rpc('op_account_maintenance', {
      new_state: !data.maintenance,
    });
    if (result.error) throw Error('Alteração recusada. Atualize a página.');
    location.reload();
  });
  if (!window.opTransitionTimer) {
    db.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') location.replace('./');
    });
    window.opTransitionTimer = setInterval(async () => {
      const { data: state } = await db.rpc('op_account_status');
      if (state && (!state.admin || state.settings)) location.reload();
    }, 30000);
    window.addEventListener(
      'pagehide',
      () => clearInterval(window.opTransitionTimer),
      { once: true },
    );
  }
}
