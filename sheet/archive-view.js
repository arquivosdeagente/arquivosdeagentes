import { pentagramSVG } from './emblem.js';
import { AT } from './rules.js';
import { h } from '../portal/ui.js';

const dateFormat = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
function stamp(ts) {
  const date = new Date(ts);
  if (!ts || !Number.isFinite(date.getTime())) return '';
  return `<time datetime="${date.toISOString()}">Editada em ${dateFormat.format(date)}</time>`;
}

export function portrait(image) {
  return image ? '' : '<span class="arq-sym" aria-hidden="true"></span>';
}

function attributes(attr, index) {
  const summary = Object.entries(AT)
    .map(([k, [name]]) => name + ' ' + (Number(attr[k]) || 0))
    .join(', ');
  return `<details class="attribute-preview">
    <summary>Atributos<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
    <div class="agent-attributes" role="img" aria-label="${h(summary)}">${pentagramSVG(false, { index, attr })}</div>
  </details>`;
}

export function archiveEntry(sheet, index, view) {
  const name = h(String(sheet.personagem || '').trim() || 'Agente sem nome');
  const id = h(sheet.id);
  return `<article class="agent-entry">
    <div class="agent-identity">
      <span class="avatar portrait" aria-hidden="true" ${view.avatar}>${portrait(sheet.avatar)}</span>
      <div class="agent-details">
        <b>${name}</b>
        <span class="agent-level">${h(view.level)}</span>
        <em>${h(view.className)}</em>
        ${sheet.jogador ? '<small>Jogador · ' + h(sheet.jogador) + '</small>' : ''}
        ${stamp(sheet.ts)}
      </div>
    </div>
    ${view.bars}
    <div class="agent-stamp">${attributes(sheet.attr, index)}</div>
    <div class="agent-actions">
      <button type="button" class="agent-record" data-a="slotload" data-i="${id}" aria-label="Abrir ficha de ${name}">Abrir ficha
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
      </button>
      <button type="button" class="agent-options" data-a="agentoptions" data-i="${id}" aria-label="Opções de ${name}" title="Opções" aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="4"/></svg>
      </button>
    </div>
  </article>`;
}
