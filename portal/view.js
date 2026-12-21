import { btn, icon } from './ui.js';
const links = [
  ['games', 'Campanhas'],
  ['books', 'Biblioteca'],
  ['import', 'Importar ficha'],
  ['settings', 'Configurações'],
];
const brand =
  '<span class="arq-sym" aria-hidden="true"></span><span><small>Ordem Paranormal</small><strong>Arquivos de Agentes</strong></span>';
export const nav = ['home', 'files', 'games', 'books', 'news', 'settings']
  .map((k, i) =>
    btn(k, icon(k) + ['Início', 'Minhas Fichas', 'Campanhas', 'Biblioteca', 'Atualizações', 'Configurações'][i]),
  )
  .join('');

export function landing() {
  return `<header><div class="wrap">
   ${btn('menu', icon('menu') + '<span>Menu</span>', 'burger')}
   ${btn('home', brand, 'brand')}
   <nav aria-label="Navegação principal">${nav}</nav>
   <div class="tools">${btn('audio', icon('sound'), 'audio')}<div id="identity">${btn('account', icon('user') + 'Entrar')}</div></div>
 </div></header>
 <section class="hero" aria-labelledby="motto">
  <div class="wrap">
    <div class="eyebrow">Sistema de gerenciamento de agentes</div>
    <h1 id="motto">O IMPOSSÍVEL<br>É REAL<span>.</span></h1>
    <p>Crie seus agentes, organize suas campanhas e enfrente os mistérios do Outro Lado.</p>
    <div class="ctas">${btn('new', icon('plus') + 'Criar personagem', 'primary')}${btn('files', icon('files') + 'Minhas Fichas')}</div>
  </div>
 </section>
 <div class="wrap">
 <section aria-label="Acesso rápido" class="shortcuts">
   ${links.map(([id, title]) => btn(id, icon(id) + title + icon('arrow'), 'tile')).join('')}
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
