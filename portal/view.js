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
    btn(k, icon(k) + ['Início', 'Minhas Fichas', 'Campanhas', 'Biblioteca', 'Atualizações', 'Configurações'][i]),
  )
  .join('');

function shortcut([id, title, short]) {
  const label = short
    ? `<span class="full-label">${title}</span><span class="short-label">${short}</span>`
    : title;
  return btn(id, icon(id) + label + icon('arrow'), 'tile');
}

export function landing() {
  return `<header><div class="wrap">
   ${btn('menu', icon('menu') + '<span>Menu</span>', 'burger')}
   ${btn('home', brand, 'brand')}
   <nav aria-label="Navegação principal">${nav}</nav>
   <div class="tools">${btn('audio', icon('sound'), 'audio')}<div id="identity">${btn('account', icon('user') + 'Entrar')}</div></div>
 </div></header>
 <section class="hero" aria-labelledby="motto">
  <svg class="seal-frame" viewBox="-180 -75 360 150" aria-hidden="true" fill="none" stroke="currentColor">
    <circle r="65" stroke-dasharray="1 4.105" stroke-width="3"/>
    <circle r="60" stroke-width=".7"/>
    <path d="M-174 0H-80M80 0H174M0-71v9M0 62v9" stroke-width=".8"/>
    <path d="M-80 0l5-3 5 3-5 3zm150 0 5-3 5 3-5 3z" fill="currentColor" stroke="none"/>
  </svg>
  <div class="wrap">
    <div class="eyebrow">Sistema de gerenciamento de agentes</div>
    <h1 id="motto">O IMPOSSÍVEL<br>É REAL<span>.</span></h1>
    <p>Crie seus agentes, organize suas campanhas e enfrente os mistérios do Outro Lado.</p>
    <div class="ctas">${btn('new', icon('plus') + 'Criar personagem', 'primary')}${btn('files', icon('files') + 'Minhas Fichas')}</div>
  </div>
 </section>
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
