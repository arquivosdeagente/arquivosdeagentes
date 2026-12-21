import { btn, icon } from './ui.js';
const cards = [
  ['new', 'Criar Ficha', 'Crie um agente do zero.'],
  ['files', 'Minhas Fichas', 'Consulte e edite seus agentes.'],
  ['games', 'Campanhas', 'Organize suas sessões e jogadores.'],
  ['books', 'Biblioteca', 'Explore as regras e os rituais.'],
  ['import', 'Importar Ficha', 'Use um arquivo JSON ou código.'],
  ['settings', 'Configurações', 'Ajuste o perfil, o som e os efeitos.'],
];
const brand =
  '<span class="arq-sym" aria-hidden="true"></span><span><small>Ordem Paranormal</small><strong>Arquivos de Agentes</strong></span>';
export const nav = ['home', 'files', 'games', 'books', 'news', 'settings']
  .map((k, i) =>
    btn(k, icon(k) + ['Início', 'Minhas Fichas', 'Campanhas', 'Biblioteca', 'Atualizações', 'Configurações'][i]),
  )
  .join('');

function instrument(emblem) {
  // Marcas de graduação ao redor do pentagrama original da ficha.
  const ticks = Array.from(
    { length: 120 },
    (_, i) => `<path transform="rotate(${3 * i})" d="M0 -192v${i % 10 === 0 ? 12 : i % 5 === 0 ? 7 : 3}"/>`,
  ).join('');
  return `<div class="sigil" aria-hidden="true">
   <svg class="dial" viewBox="-240 -240 480 480" fill="none" stroke="currentColor">
    <circle r="213" stroke-dasharray="1 6"/><circle r="198"/><circle r="175" stroke-dasharray="70 9 4 9"/>
    <path d="M-235 0h470M0 -235v470M-165 -165l330 330M165 -165l-330 330" opacity=".55"/>
    ${ticks}
    <g fill="currentColor"><path d="M0 -205l-4 -9 4 -9 4 9zM0 205l-4 9 4 9 4-9zM-205 0l-9 -4 -9 4 9 4zM205 0l9 -4 9 4 -9 4z"/></g>
   </svg>
   ${emblem}
  </div>`;
}

export function landing(emblem) {
  return `<header><div class="wrap">
   ${btn('menu', icon('menu') + '<span>Menu</span>', 'burger')}
   ${btn('home', brand, 'brand')}
   <nav aria-label="Navegação principal">${nav}</nav>
   <div class="tools">${btn('audio', icon('sound'), 'audio')}<div id="identity">${btn('account', icon('user') + 'Entrar')}</div></div>
 </div></header>
 <section class="hero" aria-labelledby="motto">
  <div class="fog"></div><div class="dust"></div>
  <div class="wrap">
    ${instrument(emblem)}
    <div class="eyebrow">Sistema de gerenciamento de agentes</div>
    <h1 id="motto">O IMPOSSÍVEL<br><span>É REAL.</span></h1>
    <p>Crie seus agentes, organize suas campanhas e enfrente os mistérios do Outro Lado.</p>
    <div class="ctas">${btn('new', icon('plus') + 'Criar Personagem', 'primary')}${btn('files', icon('files') + 'Minhas Fichas')}</div>
    <div class="authorized">${icon('lock')} Acesso autorizado</div>
  </div>
 </section>
 <div class="wrap">
 <section><h2>Acesso rápido</h2>
 <div class="tiles">${cards.map(([id, title, subtitle]) => btn(id, `<span class="tile-symbol">${icon(id)}</span>` + `<span><strong>${title}</strong>${subtitle}</span>` + icon('arrow'), 'tile')).join('')}</div>
 </section>
 <section id="recent"></section>
 <section id="bulletins" tabindex="-1"><h2>Central de atualizações</h2><div id="updates">Consultando comunicados…</div></section>
 <footer>
 ${btn('home', brand, 'brand')}
 <div class="links">${btn('terms', 'Termos de uso')}${btn('privacy', 'Política de privacidade')}<a href="https://github.com/arquivosdeagente/arquivosdeagentes/issues/new" target="_blank" rel="noopener">Reportar problema</a>${btn('credits', 'Créditos')}</div>
 <span id="health">Status indisponível</span>
 <p>Projeto independente criado por fãs de Ordem Paranormal RPG.<span class="version"></span></p>
 </footer></div>
 <dialog id="panel" aria-labelledby="panelTitle"></dialog>`;
}
