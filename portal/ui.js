const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const paths = {
  home: 'M3 10 12 2l9 8v11h-6v-7H9v7H3z',
  news: 'M3 5h14v15H5a2 2 0 0 1-2-2zM17 9h4v9a2 2 0 0 1-2 2h-2M7 9h6M7 13h6M7 17h3',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2q0-5 8-5t8 5v2',
  close: 'M5 5l14 14M5 19 19 5',
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',

  new: 'M14 3H5v18h9M14 3l5 5v3M14 3v5h5M8 12h5M8 16h3M18 14v8m-4-4h8',
  files: 'M2 19V5h7l2 3h10v3M2 19l3-8h18l-3 8z',
  games:
    'M12 1 22 7v11l-10 5-10-5V7zM2 7l10-6 10 6-10-1zM12 6 6 17h12zM2 7l4 10-4 1m20-11-4 10 4 1M6 17l6 6 6-6',
  catalog: 'M3 6h6l2-2h4l2 2h4v14H3zM3 10h18M10 14h4',
  power: 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM18 3h3v3M6 21H3v-3',
  note: 'M13 5H4v16h16v-9M10 15l1-4 8-8 3 3-8 8zM17 5l3 3',
  books: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1',
  import: 'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
  settings:
    'M10 2h4l1 3 2 1 3-.4 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3.5 2-2v-2l-2-2 2-3.5 3 .4 2-1zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  plus: 'M12 4v16M4 12h16',
  menu: 'M2 5h20M2 12h20M2 19h20',
  arrow: 'M9 5l7 7-7 7',
  sound: 'M2 10h4l5-5v14l-5-5H2zM16 9l6 6m0-6-6 6',
  on: 'M2 10h4l5-5v14l-5-5H2zM15 8q4 4 0 8m3-11q7 7 0 14',
};
const icon = (k) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const btn = (id, t, cls = '') => `<button type="button" class="${cls}" data-route="${id}">${t}</button>`;

// Não roubar o foco do teclado ao atualizar o status da conta.
const previous = new WeakMap();
export function replaceContent(el, markup) {
  if (previous.get(el) === markup && el.childElementCount) return;
  el.innerHTML = markup;
  previous.set(el, markup);
}
export { h, icon, btn };
