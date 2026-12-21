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
    <label>${icon('search')}<input type="search" placeholder="Buscar na biblioteca" aria-label="Buscar"></label>
    </div>
    <div id="resultCount" role="status"></div><div id="results"></div>`,
  );
  panel.classList.add('library');
  const input = panel.querySelector('input');
  const category = panel.querySelector('select');
  const results = panel.querySelector('#results');
  const indexed = new Map();
  const draw = () => {
    const key = category.value;
    if (!indexed.has(key)) {
      indexed.set(
        key,
        data[key].map(([name, body]) => [name, body, normalize(name)]),
      );
    }
    const q = normalize(input.value.trim());
    const matches = indexed.get(key).filter(([, , search]) => search.includes(q));
    panel.querySelector('#resultCount').textContent =
      matches.length === 1 ? '1 resultado' : matches.length + ' resultados';
    results.innerHTML =
      matches
        .map(
          ([name, body]) =>
            `<details><summary>${h(name)}${icon('arrow')}</summary><p>${h(body)}</p></details>`,
        )
        .join('') || '<p>Nenhum resultado. Tente outro nome ou categoria.</p>';
    results.scrollTop = 0;
  };
  input.oninput = draw;
  category.onchange = draw;
  draw();
  input.focus();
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
      .map((t) => [t, [name, ...(EXP_TRILHAS[t] || []).map((a) => a.slice(0, 2).join(' — '))].join('\n')]),
  ),
  Poderes: [
    ...Array.from(new Set(Object.values(PODERES).flat()), ([title, body]) => [title, body]),
    ...PODERES_PARANORMAIS.map(([title, element, , , body]) => [title, element + ' — ' + body]),
  ],
  Rituais: LIB.map((r) => [r.n, r.el + ' · ' + r.c + 'º círculo — ' + r.desc]),
});
