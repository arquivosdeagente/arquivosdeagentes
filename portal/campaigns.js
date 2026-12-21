import { btn, h } from './ui.js';

function record(game, i, editing) {
  const tools = editing
    ? ''
    : `<div class="campaign-tools">
    ${btn('edit:' + i, 'Editar')}${btn('delete:' + i, 'Excluir', 'danger')}</div>`;
  return `<article><strong>${h(game.title)}</strong>${h(game.players)}
    ${game.sessions ? '<p>' + h(game.sessions) + '</p>' : ''}${tools}</article>`;
}

export function campaignView(list, index, synced) {
  const current = list[index];
  const fields = `<form>
    ${current ? '<strong class="edit-heading">Editando · ' + h(current.title) + '</strong>' : ''}
    <label>Nome da campanha<input name="title" required maxlength="100" value="${h(current?.title)}"></label>
    <label>Jogadores<input name="players" maxlength="500" value="${h(current?.players)}"></label>
    <label>Sessões e datas<textarea name="sessions" maxlength="4000">${h(current?.sessions)}</textarea></label>
    <button class="primary">${current ? 'Salvar alterações' : 'Criar campanha'}</button>
    ${current ? btn('games', 'Cancelar edição') : ''}
  </form>`;
  const cards = list.map((g, i) => (i === index ? fields : record(g, i, !!current))).join('');
  return `<div class="campaign-list">${cards || '<p class="empty-message">Nenhuma campanha cadastrada.</p>'}</div>
    ${current ? '' : fields}
    <p class="storage-note">${synced ? 'Campanhas sincronizadas com sua conta.' : 'Suas campanhas de visitante ficam salvas neste navegador.'}</p>`;
}

export function confirmCampaign(game, index) {
  return `<p>Excluir a campanha <strong>${h(game.title)}</strong> e suas sessões? Esta ação é permanente.</p>
    <div class="campaign-tools">${btn('games', 'Cancelar')}${btn('remove:' + index, 'Excluir campanha', 'danger')}</div>`;
}
