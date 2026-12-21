import { h, icon } from '../portal/ui.js';

// A navegação preserva as ações usadas pela ficha, os atalhos e o indicador animado.
export function tabs(group, label, choices, index) {
  const controls = choices.map(([key, text, action], i) => {
    const on = i === index;
    return `<button type="button" class="${on ? 'on' : ''}" aria-pressed="${on}" data-a="${action || 'tab'}" data-i="${key}">${h(text)}</button>`;
  });
  return `<div role="group" aria-label="${h(label)}" class="${group}" style="--i:${Math.max(0, index)}">
    <i class="mt-ind" aria-hidden="true"></i>${controls.join('')}
  </div>`;
}

export function skillRow({ name, dice, tier, attribute, bonus, total, tags }) {
  const count = dice > 0 ? Math.min(dice, 10) : 2;
  const die = `<i class="sk-die-ico${dice > 0 ? '' : ' zero'}" aria-hidden="true"></i>`;
  return `<div class="sk-row">
    <button type="button" class="sk-name" data-a="skill" data-i="${h(name)}" title="Rolar teste de ${h(name)}">
      <strong>${h(name)}${tags}</strong>
      <span class="sk-dots" role="img" aria-label="${count}d20${dice > 0 ? '' : ', menor resultado'}">${die.repeat(count)}</span>
    </button>
    <button type="button" class="star-btn" data-a="train" data-i="${h(name)}" title="${h(tier.name)}" aria-label="${h(name)} · ${h(tier.name)}">${tier.svg}</button>
    <div class="sk-attr-wrap">${attribute}</div>
    <div class="sk-extra">${bonus}</div>
    <div class="sk-tot">${total}</div>
  </div>`;
}

export function skillPanel(active, trained, rows) {
  const filters = [
    ['all', 'TODAS AS PERÍCIAS', 'all'],
    ['only', 'APENAS TREINADAS', 'only'],
  ];
  return `<section class="col-mid ${active ? 'p-active' : ''}">
    ${tabs('sub-tabs sub-tabs-sk', 'Filtrar perícias', filters, Number(trained))}
    <div class="sk-head">
      <span>Perícia</span><span>Treino</span><span title="Atributo">Atr.</span><span>Extra</span><span>Total</span>
    </div>
    <div class="sk-scroll" id="sc">${rows.join('') || '<div class="sheet-empty"><b>Nenhuma perícia treinada</b><button class="mini-btn" type="button" data-a="all">Ver todas as perícias</button></div>'}</div>
  </section>`;
}

export function dialogView(title, body, editable, options) {
  const { catalog, closeLabel, okLabel, danger } = options;
  let footer = '';
  if (catalog) footer = '<span class="catalog-notice" role="status"></span>';
  else if (editable || (closeLabel && closeLabel !== 'Fechar')) {
    const submit = editable
      ? `<button type="button" data-a="ok" class="primary${danger ? ' danger' : ''}">${h(okLabel || 'Salvar')}</button>`
      : '';
    footer = `<footer class="dlg-foot"><button type="button" data-a="close">${h(closeLabel || 'Cancelar')}</button>${submit}</footer>`;
  }
  return `<header class="dlg-head">
    <h3 id="dialogTitle">${title}</h3>
    <button type="button" class="dlg-x" data-a="close" aria-label="Fechar janela">${icon('close')}</button>
  </header><div class="dlg-body">${body}</div>${footer}`;
}
