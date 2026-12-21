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
  <svg class="seal-frame" viewBox="-120 -120 240 240" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".45">
    <circle r="109" opacity=".32"/>
    <circle r="101" stroke-width="3" pathLength="180" stroke-dasharray=".13 .87" opacity=".56"/>
    <circle r="96" stroke-dasharray="65 10.398" transform="rotate(3)" opacity=".8"/>
    <circle r="92" opacity=".35"/>
    <circle r="80" opacity=".23"/>
    <path opacity=".32" d="M0-92 92 0 0 92-92 0Z M-65-65H65V65H-65Z"/>
    ${[0,90,180,270].map(deg => `<g transform="rotate(${deg})">
      <path d="M0-118V-89 M-3-109H3 M-1.5-106H1.5 M-1.5-103H1.5"/>
      <path d="M0-97 2-93 0-89-2-93Z" fill="currentColor"/>
      <g transform="rotate(45)">
        <path d="M0-112V-99 M-4-96 0-100 4-96 0-92Z"/>
        <circle cy="-96" r="1" fill="currentColor"/>
      </g>
    </g>`).join('')}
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
