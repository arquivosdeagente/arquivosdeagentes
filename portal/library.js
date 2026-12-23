import { ORIGIN_DATA, TRILHAS, EXP_TRILHAS } from '../sheet/rules.js';
import { CLASS_ABS, PODERES, PODERES_PARANORMAIS } from '../sheet/abilities.js';
import { LIB } from '../sheet/rituals.js';
import { h, icon } from './ui.js';

const normalize = (value) => String(value).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function library(show, panel) {
  const data = catalog();
  show(
    'Biblioteca',
    `<div class="filters">
    <select aria-label="Categoria">${Object.keys(data)
      .map((k) => `<option>${h(k)}</option>`)
      .join('')}</select>
    <label>${icon('search')}<input type="search" placeholder="Buscar na biblioteca" aria-label="Buscar na biblioteca" enterkeyhint="search" autocomplete="off" spellcheck="false"></label>
    </div>
    <div id="resultCount" role="status"></div><div id="results"></div>`,
  );
  panel.classList.add('library');
  const input = panel.querySelector('input');
  const category = panel.querySelector('select');
  const results = panel.querySelector('#results');
  const draw = () => {
    const q = normalize(input.value.trim());
    const matches = data[category.value].filter(([name, , qualifier]) =>
      normalize([name, qualifier].join(' ')).includes(q),
    );
    panel.querySelector('#resultCount').textContent =
      matches.length === 1 ? '1 resultado' : matches.length + ' resultados';
    results.innerHTML =
      matches
        .map(([name, body, qualifier]) => {
          const hint = qualifier ? `<small>${h(qualifier)}</small>` : '';
          return `<details><summary><span>${h(name)}</span>${hint}</summary><p>${h(body)}</p></details>`;
        })
        .join('') || '<p>Nenhum resultado. Tente outro nome ou categoria.</p>';
    results.scrollTop = 0;
  };
  input.oninput = draw;
  category.onchange = draw;
  draw();
  // Abrir o teclado virtual encobriria as opções antes da primeira busca.
  if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
}

const catalog = () => ({
  Origens: Object.entries(ORIGIN_DATA).map(([name, o]) => [name, o.pow + ' — ' + o.desc]),
  Classes: Object.entries(TRILHAS).map(([name, list]) => [
    name,
    (CLASS_ABS[name] || []).map((a) => a.n + ' — ' + a.desc).join('\n') || list.join(', '),
  ]),
  Trilhas: Object.entries(TRILHAS).flatMap(([name, list]) =>
    list
      .slice(1)
      .map((t) => [
        t,
        (EXP_TRILHAS[t] || []).map((a) => a.slice(0, 2).join(' — ')).join('\n') || name,
        name,
      ]),
  ),
  Poderes: [
    ...Array.from(new Set(Object.values(PODERES).flat()), ([title, body]) => [title, body]),
    ...PODERES_PARANORMAIS.map(([title, element, , , body]) => [title, element + ' — ' + body]),
  ],
  Rituais: LIB.map((r) => [r.n, r.c + 'º círculo — ' + r.desc, [r.el,r.secondary].filter(Boolean).join(' + ')]),
});
