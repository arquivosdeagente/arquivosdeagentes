import { btn, icon } from './ui.js';
const links = [
  ['games', 'Campanhas'],
  ['books', 'Biblioteca'],
  ['import', 'Importar ficha', 'Importar'],
  ['settings', 'Configurações', 'Ajustes'],
];
const brand =
  '<span class="arq-sym" aria-hidden="true"></span><span><small>Ordem Paranormal</small><strong>Arquivos de Agentes</strong></span>';
export const nav = ['home', 'files', 'games', 'books', 'news', 'settings']
  .map((k, i) =>
    btn(
      k,
      icon(k) + ['Início', 'Minhas Fichas', 'Campanhas', 'Biblioteca', 'Atualizações', 'Configurações'][i],
    ),
  )
  .join('');

function shortcut([id, title, short]) {
  const label = short
    ? `<span class="full-label">${title}</span><span class="short-label">${short}</span>`
    : title;
  return btn(id, icon(id) + label + icon('arrow'), 'tile');
}

function insignia() {
  // Graduação do círculo e pontos cardeais. O emblema original fica no centro.
  const marks = Array.from(
    { length: 120 },
    (_, i) => `<path transform="rotate(${i * 3})" d="M0 -186v${i % 10 === 0 ? 14 : i % 5 === 0 ? 8 : 3}"/>`,
  ).join('');
  return `<svg class="seal-frame" aria-hidden="true" viewBox="-220 -220 440 440" fill="none" stroke="currentColor">
    <g opacity=".55"><circle r="192"/><circle r="164"/><circle r="159" stroke-dasharray="1 6"/>
      <path d="M-218 0h68m300 0h68M0 -218v68m0 300v68"/>
    </g>
    <g class="dial">${marks}</g>
    <g fill="currentColor">${[0, 90, 180, 270].map((a) => `<path transform="rotate(${a})" d="M0 -203l4 11-4 11-4-11z"/>`).join('')}</g>
    <path opacity=".25" d="M0 -164L156 51 -96 133 -96 -133 156 -51 0 164 -156 -51 96 -133 96 133 -156 51Z"/>
  </svg>`;
}

function cover() {
  return `<section class="hero" aria-labelledby="motto">
    ${insignia()}
    <div class="wrap">
      <div class="eyebrow">Sistema de gerenciamento de agentes</div>
      <h1 id="motto">O IMPOSSÍVEL<br>É REAL<span>.</span></h1>
      <p>Crie seus agentes, organize suas campanhas e enfrente os mistérios do Outro Lado.</p>
      <div class="ctas">${btn('new', icon('plus') + 'Criar personagem', 'primary')}${btn('files', icon('files') + 'Minhas Fichas')}</div>
    </div>
  </section>`;
}

export function landing() {
  return `<header><div class="wrap">
    ${btn('menu', icon('menu') + '<span>Menu</span>', 'burger')}
    ${btn('home', brand, 'brand')}
    <nav aria-label="Navegação principal">${nav}</nav>
    <div class="tools">${btn('audio', icon('sound'), 'audio')}<div id="identity">${btn('account', icon('user') + 'Entrar')}</div></div>
  </div></header>
  ${cover()}
 <div class="wrap">
 <section aria-label="Acesso rápido" class="shortcuts">
   ${links.map(shortcut).join('')}
 </section>
 <section id="recent"></section>
 <section id="bulletins" tabindex="-1"><h2>Atualizações</h2><div id="updates">Consultando comunicados…</div></section>
 <footer>
 <div class="links">${btn('terms', 'Termos de uso')}${btn('privacy', 'Política de privacidade')}<a href="https://github.com/arquivosdeagente/arquivosdeagentes/issues/new" target="_blank" rel="noopener">Reportar problema</a>${btn('credits', 'Créditos')}</div>
 <span id="health">Status indisponível</span>
 <p>Projeto independente criado por fãs de Ordem Paranormal RPG.<span class="version"></span></p>
 </footer></div>
 <dialog id="panel" aria-labelledby="panelTitle"></dialog>`;
}
