import {costs} from './expansion.js';
import { icon as uiIcon } from '../portal/ui.js';
import { bindSwipe } from './mobile.js';
import { createStore, idbOpen, idbLoad, STORAGE_KEY_V3 } from './storage.js';
import { pentagramSVG } from './emblem.js';
import { DEFAULT_THEME, THEMES, BG_STYLES, THEME_GROUPS, BG_GROUPS, BG_PRESETS } from "./themes.js";
import { AT, SK, ORIGIN_DATA, oldOriginText, originCost, ORI, EXP_TRILHAS, CL, TRILHAS, PAT, ELEMENTS, ROM, COST, TRACK_MILESTONES, TRAIL_MS } from "./rules.js";
import { ritualMatcher, EL_IMG, normElement, TRAIN_TIERS, rit, LIB } from "./rituals.js";
import { CLASS_ABS, PODERES, PODERES_PARANORMAIS, ATTR_NOME } from "./abilities.js";
import { TIPO_DANO, CAT_ARM, CAT_ITEMS, CAT_TABS } from "./equipment.js";

// Estado da expansão vinculado ao objeto da ficha, mesmo se a lista mudar de ordem.
let expanded = new WeakSet();
const generatedCards = new Set();
let detailId = 0;
const arrowIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
function resetCards() {
  expanded = new WeakSet();
  generatedCards.clear();
}
function entryFor(card) {
  const { org, oi } = card.dataset;
  return org ? S[org]?.[Number(oi)] : null;
}
function paintCard(card, open) {
  card.classList.toggle('xp-open', open);
  const body = card.querySelector(':scope > .xp-body');
  body.inert = !open;
  if (card.classList.contains('rit-card')) card.classList.toggle('open', open);
  const arrow = card.querySelector('.preview-toggle,.xp-chev,.rit-chev');
  arrow.classList.toggle('xp-on', open);
  arrow.setAttribute('aria-expanded', String(open));
  if (!arrow.matches('.preview-toggle')) {
    const name = card.querySelector('.xp-head :is(h3,h4)').textContent.trim();
    arrow.setAttribute('aria-label', (open ? 'Ocultar detalhes de ' : 'Mostrar detalhes de ') + name);
  }
}
function cardPart(name, ...children) {
  const node = document.createElement('div');
  node.className = name;
  node.append(...children);
  return node;
}
function prepareCards(root) {
  for (const card of root.querySelectorAll('.wp-card,.inv-card.item-card,.rit-card,.hab2')) {
    if (card.classList.contains('xp-card')) continue;
    const head = card.querySelector(':scope > :is(.wp-top,.inv-card-top,.rit-main,.hab2-top)');
    if (!head) continue;
    const entry = entryFor(card);
    const drawer = card.querySelector(':scope > .rit-drawer');
    const body = drawer || document.createElement('div');
    body.classList.add('xp-body');
    body.id = 'details-' + ++detailId;
    // Os controles originais vão para o painel, mantendo ações e índices.
    const details = head.querySelectorAll('.inv-chips,.hab2-tags,.rit-rolls');
    const content = drawer
      ? [...drawer.children]
      : [...card.children].filter((node) => node !== head && !node.matches('.org-x'));
    const pad = cardPart('xp-pad', ...details, ...content);
    body.replaceChildren(cardPart('xp-in', pad));
    head.after(body);
    const arrow = head.querySelector('.rit-chev') || document.createElement('button');
    head.classList.add('xp-head');
    arrow.type = 'button';
    arrow.setAttribute('aria-controls', body.id);
    if (!arrow.parentNode) {
      arrow.className = 'xp-chev';
      head.append(arrow);
    }
    arrow.innerHTML = arrowIcon;
    card.classList.add('xp-card');
    if (entry) arrow.title = 'Toque para abrir ou segure para remover';
    else card.dataset.cardKey = [S.classe, S.trilha, head.querySelector('h3,h4').textContent.trim()].join('/');
    paintCard(card, entry ? expanded.has(entry) : generatedCards.has(card.dataset.cardKey));
  }
}
function toggleDetails(card) {
  const open = !card.classList.contains('xp-open');
  const entry = entryFor(card);
  if (entry || card.dataset.cardKey) {
    const store = entry ? expanded : generatedCards;
    store[open ? 'add' : 'delete'](entry || card.dataset.cardKey);
  }
  paintCard(card, open);
  if (!open) return;
  // Exibe os controles que ficariam abaixo da borda sem perder o título do cartão.
  const panel = card.closest('.panel-scroll,.dlg-body');
  if (!panel) return;
  const reveal = () => {
    if (!card.isConnected || !card.classList.contains('xp-open')) return;
    const frame = panel.getBoundingClientRect(),
      rect = card.getBoundingClientRect();
    const offset = Math.min(rect.top - frame.top - 4, rect.bottom - frame.bottom + 8);
    if (offset > 0)
      panel.scrollBy({ top: offset, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  };
  requestAnimationFrame(() => {
    const transitions = card.querySelector('.xp-body')?.getAnimations?.() || [];
    if (!transitions.length) return reveal();
    Promise.all(transitions.map((t) => t.finished)).then(reveal, () => {});
  });
}
function removeRecord(card, entry) {
  const { org } = card.dataset;
  if (!card.isConnected || !Array.isArray(S[org])) return;
  const index = S[org].indexOf(entry);
  if (index < 0) return;
  S[org].splice(index, 1);
  if (org === 'arm' && S.favArm === entry.n && !S.arm.some((w) => w.n === entry.n)) S.favArm = '';
  save();
  render();
}
function confirmSheetEntry(card, entry) {
  const kind = ({inv:'item', rit:'ritual', arm:'arma'})[card.dataset.org];
  modal(kind ? 'Excluir ' + kind + '?' : 'Excluir da ficha?',
    confirmBody('Remover <b>' + esc(entry.n || 'Sem nome') + '</b> desta ficha?'),
    () => removeRecord(card, entry), {danger:true, okLabel:'Excluir', size:'sm'});
  $('#dlg footer [data-a=close]').focus({preventScroll:true});
}
function bindCards() {
  let hold,
    ignore = null;
  function release(e) {
    if (!hold || (e?.pointerId != null && hold.id !== e.pointerId)) return;
    clearTimeout(hold.show);
    clearTimeout(hold.erase);
    hold.card.classList.remove('xp-xshow');
    hold.x.classList.remove('holding');
    hold = null;
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      release();
      ignore = null;
      const trigger = e.target.closest('.xp-chev,.rit-chev,.org-x');
      const card = trigger?.closest('#app [data-org]');
      if (!card || !e.isPrimary || e.button !== 0) return;
      e.stopPropagation();
      const x = card.querySelector('.org-x'),
        entry = entryFor(card);
      if (!x || !entry) return;
      const direct = trigger === x;
      hold = { card, x, id: e.pointerId, left: e.clientX, top: e.clientY };
      hold.show = setTimeout(
        () => {
          ignore = card;
          alignErase(card);
          x.style.setProperty('--hold-time', direct?'700ms':'500ms');
          card.classList.add('xp-xshow');
          x.classList.add('holding');
        },
        direct ? 0 : 350,
      );
      hold.erase = setTimeout(
        () => {
          release();
          if (['inv','rit','arm'].includes(card.dataset.org)) confirmSheetEntry(card, entry);
          else removeRecord(card, entry);
        },
        direct ? 700 : 850,
      );
    },
    true,
  );
  document.addEventListener(
    'pointermove',
    (e) => {
      if (hold && Math.hypot(hold.left - e.clientX, hold.top - e.clientY) > 12) release(e);
    },
    true,
  );
  for (const event of ['pointerup', 'pointercancel']) document.addEventListener(event, release, true);
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', release);
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.xp-chev,.rit-chev,.org-x')) e.preventDefault();
  });
  document.addEventListener('click', (e) => {
    const preview = e.target.closest('.preview-toggle');
    if (preview && !e.defaultPrevented) return toggleDetails(preview.closest('.preview-card'));
    const head = e.target.closest('.xp-head');
    if (!head || e.defaultPrevented) return;
    if (
      !e.target.closest('.xp-chev,.rit-chev') &&
      (e.target.closest('button,input,a,select,[data-a]') || !window.getSelection()?.isCollapsed)
    )
      return;
    const card = head.closest('.xp-card');
    if (card && (ignore !== card || e.detail === 0)) toggleDetails(card);
    ignore = null;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Delete' || !e.target.matches('.xp-chev,.rit-chev,.org-x')) return;
    const card = e.target.closest('[data-org]');
    const entry = card && entryFor(card);
    if (!entry) return;
    e.preventDefault();
    confirmSheetEntry(card, entry);
  });
}
/* 01-utilidades */
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const uid = () => 'ag_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);

/* ================= COLOR & THEME UTILITIES ================= */
function hexToRgb(hex) {
  const clean = String(hex || '')
    .replace('#', '')
    .trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [158, 29, 60];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}
function themeBarColors(accent) {
  const [r, g, b] = hexToRgb(accent).map((v) => v / 255);
  const mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    d = mx - mn;
  let h = 0,
    l = (mx + mn) / 2,
    sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) {
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const gray = sat < 0.15;
  const S0 = gray ? sat * 100 : Math.max(sat * 100, 48);
  const mk = (dh, dl) => {
    const H = (h + dh + 360) % 360,
      Sx = Math.min(70, S0) / 100;
    const L = Math.max(30, Math.min(58, 44 + dl)) / 100;
    const c = (1 - Math.abs(2 * L - 1)) * Sx,
      x = c * (1 - Math.abs(((H / 60) % 2) - 1)),
      m = L - c / 2;
    const [R, G, B] =
      H < 60
        ? [c, x, 0]
        : H < 120
          ? [x, c, 0]
          : H < 180
            ? [0, c, x]
            : H < 240
              ? [0, x, c]
              : H < 300
                ? [x, 0, c]
                : [c, 0, x];
    return (
      '#' +
      [R, G, B]
        .map((v) =>
          Math.round((v + m) * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  };
  return { pv: mk(0, 0), san: mk(gray ? 0 : -20, gray ? -10 : -6), pe: mk(gray ? 0 : 20, gray ? 12 : 8) };
}
const NORMAL_BARS = { pv: '#b02433', san: '#862699', pe: '#db7612' };
const NORMAL_BAR_THEMES = [
  DEFAULT_THEME,
  'morte',
  'sangue',
  'conhecimento',
  'energia',
  'medo',
  'carmesim',
  'tenebris',
  'rosa_isthela',
];
function baseBars(themeKey, accent, custom) {
  return !custom && NORMAL_BAR_THEMES.indexOf(themeKey) >= 0 ? NORMAL_BARS : themeBarColors(accent);
}
function shadeHex(hex, amt) {
  const [r, g, b] = hexToRgb(hex);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v + amt)));
  return '#' + [clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
}
function contrastFg(hex) {
  const [r, g, b] = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.58 ? '#101010' : '#ffffff';
}

function bgSwHtml(k) {
  const pr = BG_PRESETS[k];
  if (!pr) return '';
  const lb = (BG_STYLES.find((b) => b.val === k) || { label: k }).label;
  return `<button type="button" class="bg-sw ${S.bgStyle === k ? 'on' : ''}" data-a="bgpreset" data-i="${k}" title="${lb}" style="background:${typeof pr.img === 'function' ? pr.img() : pr.img}, ${pr.base};background-size:cover"><span>${lb.replace(/ \(.*\)$/, '')}</span></button>`;
}
const trailMs = () => TRAIL_MS[S.trilha] || TRACK_MILESTONES;
const TEC_MAX = { amp: 5, des: 1, let: 2, per: 1 };
let tec = {};
function tecHtml() {
  const keys = Number(S.nex) >= 65 ? ['amp', 'des', 'let', 'per'] : ['amp', 'des'];
  const cost = 2 * keys.reduce((t, k) => t + (tec[k] || 0), 0);
  const pe = availablePE();
  const label = (k) =>
    ({
      amp: 'Amplo' + (tec.amp ? ' ×' + tec.amp : ''),
      des: 'Destruidor',
      let: 'Letal' + (tec.let ? (tec.let > 1 ? ' +5' : ' +2') : ''),
      per: 'Perfurante',
    })[k];
  return `<div class="tec-row">${keys.map((k) => `<button class="tec-chip${tec[k] ? ' on' : ''}" data-a="tecfx" data-i="${k}" aria-pressed="${!!tec[k]}">${label(k)}</button>`).join('')}</div>
    ${useGrid([useBtn({ a: 'tecuse', label: !cost ? 'Escolha um efeito' : pe < cost ? 'Falta PE' : 'Usar', sub: cost ? cost + ' PE' : '', disabled: !cost || pe < cost })])}`;
}

/* 05-condicoes */
/* Rituais sem dano que concedem bônus: mostrados no cartão no lugar das rolagens */
// Aprimoramentos sem dados também precisam de botões de conjuração.
const oldRitualText = {
  Definhar: 'Drena a vitalidade do alvo, deixando-o fatigado ou, se passar na Fortitude, vulnerável.',
  'Arma Atroz':
    'A arma pulsa com veias de Sangue, recebendo +2 em testes de ataque e +1 na margem de ameaça.',
  'Armadura de Sangue': 'Cobre a pele com uma carapaça de sangue endurecido, concedendo +5 na Defesa.',
  Descarnar:
    'Lacera violentamente a carne do alvo com garras invisíveis de Sangue, causando hemorragia severa.',
  'Lâmina do Medo':
    'Manifesta uma lâmina impossível do próprio Medo que rasga a existência e a sanidade do alvo.',
  'Amaldiçoar Tecnologia':
    'Imbui o equipamento com caos energético, concedendo uma modificação temporária.',
  Cinerária:
    'Invoca uma névoa paranoica que enfraquece a Membrana: rituais conjurados dentro dela têm a DT aumentada em +5.',
  Decadência:
    'Espirais de trevas envolvem sua mão e definham o alvo, causando dano de Morte (Fortitude reduz à metade).',
  Cicatrização:
    'O alvo recupera 3d8+3 PV e envelhece um ano. Na forma discente, a cura aumenta para 5d8+5 PV. Na verdadeira, aumenta para 7d8+7 PV.',
  Eletrocussão:
    'O alvo sofre 3d6 de dano de eletricidade e fica vulnerável por uma rodada. Se passar em Fortitude, sofre metade do dano e evita a condição. Objetos eletrônicos sofrem o dobro do dano.',
};
const nonDamageForms = new Set([
  'Definhar',
  'Armadura de Sangue',
  'Arma Atroz',
  'Amaldiçoar Tecnologia',
  'Compreensão Paranormal',
  'Terceiro Olho',
  'Cinerária',
]);
LIB.forEach((r) => {
  if (nonDamageForms.has(r.n)) r.cd = r.cv = 1;
  if (r.n === 'Descarnar') r.cv = 1;
});
function extraPE(value, fallback) {
  return value == null || value === '' || !Number.isFinite(+value)
    ? fallback
    : Math.max(0, Math.trunc(+value));
}
const RIT_BONUS = {
  Cinerária: '+5 DT',
  'Armadura de Sangue': '+5 Defesa',
  'Arma Atroz': '+2 ataque, +1 ameaça',
};
LIB.forEach((r) => {
  if (RIT_BONUS[r.n] && !r.bon) r.bon = RIT_BONUS[r.n];
});
const ritBonus = (r) => String(r.bon || RIT_BONUS[r.n] || '').trim();

// Condições (Ordem Paranormal)
const COND = {
  Abalado: { t: '−1d20 em testes', d: [[1, '*']], next: 'Apavorado' },
  Agarrado: {
    t: 'Desprevenido, imóvel, −1d20 em ataques (só armas leves)',
    d: [[1, 'atk']],
    inc: ['Desprevenido', 'Imóvel'],
  },
  Alquebrado: { t: '+1 PE no custo de habilidades e rituais', pe: 1 },
  Apavorado: { t: '−2d20 em perícias; não se aproxima da fonte do medo', d: [[2, 'per']] },
  Atordoado: { t: 'Desprevenido e sem ações', inc: ['Desprevenido'] },
  Caído: {
    t: '−2d20 em Luta, deslocamento 1,5m; Defesa −5 contra corpo a corpo, +5 contra distância',
    d: [[2, 'Luta']],
    mv: 'cai',
  },
  Cego: {
    t: 'Desprevenido, lento, −2d20 em perícias de AGI e FOR',
    d: [
      [2, 'pAGI'],
      [2, 'pFOR'],
    ],
    inc: ['Desprevenido', 'Lento'],
  },
  Confuso: { t: 'Role 1d6 no início do turno' },
  Debilitado: {
    t: '−2d20 em AGI, FOR e VIG',
    d: [
      [2, 'AGI'],
      [2, 'FOR'],
      [2, 'VIG'],
    ],
    next: 'Inconsciente',
  },
  Desprevenido: { t: 'Defesa −5, −1d20 em Reflexos', def: 5, d: [[1, 'Reflexos']] },
  'Em Chamas': { t: '1d6 de fogo no início do turno' },
  Enjoado: { t: 'Só uma ação padrão ou de movimento' },
  Enredado: { t: 'Lento, vulnerável, −1d20 em ataques', d: [[1, 'atk']], inc: ['Lento', 'Vulnerável'] },
  Esmorecido: {
    t: '−2d20 em INT e PRE',
    d: [
      [2, 'INT'],
      [2, 'PRE'],
    ],
  },
  Exausto: {
    t: 'Debilitado, lento e vulnerável',
    inc: ['Debilitado', 'Lento', 'Vulnerável'],
    next: 'Inconsciente',
  },
  Fascinado: { t: '−2d20 em Percepção; só observa', d: [[2, 'Percepção']] },
  Fatigado: { t: 'Fraco e vulnerável', inc: ['Fraco', 'Vulnerável'], next: 'Exausto' },
  Fraco: {
    t: '−1d20 em AGI, FOR e VIG',
    d: [
      [1, 'AGI'],
      [1, 'FOR'],
      [1, 'VIG'],
    ],
    next: 'Debilitado',
  },
  Frustrado: {
    t: '−1d20 em INT e PRE',
    d: [
      [1, 'INT'],
      [1, 'PRE'],
    ],
    next: 'Esmorecido',
  },
  Imóvel: { t: 'Deslocamento 0m', mv: 'zero' },
  Inconsciente: { t: 'Indefeso e sem ações', inc: ['Indefeso'] },
  Indefeso: { t: 'Defesa −10, falha em Reflexos', def: 10, inc: ['Desprevenido'] },
  Lento: { t: 'Metade do deslocamento', mv: 'half' },
  Ofuscado: {
    t: '−1d20 em ataques e Percepção',
    d: [
      [1, 'atk'],
      [1, 'Percepção'],
    ],
  },
  Paralisado: { t: 'Imóvel e indefeso', inc: ['Imóvel', 'Indefeso'] },
  Pasmo: { t: 'Sem ações' },
  Petrificado: { t: 'Inconsciente, RD 10', inc: ['Inconsciente'] },
  Sangrando: { t: 'Teste de Vigor (DT 20) no turno ou perde 1d6 PV' },
  Surdo: { t: 'Não ouve; −2d20 em Iniciativa', d: [[2, 'Iniciativa']] },
  Surpreendido: { t: 'Desprevenido e sem ações', inc: ['Desprevenido'] },
  Vulnerável: { t: 'Defesa −2', def: 2 },
};
// efeitos iguais não acumulam: vale o mais severo
const condList = () => {
  const out = new Set();
  const add = (n) => {
    if (COND[n] && !out.has(n)) {
      out.add(n);
      (COND[n].inc || []).forEach(add);
    }
  };
  return [];
};
const condMax = (k) => Math.max(0, ...condList().map((c) => c[k] || 0));
const condDice = (a, per) =>
  Math.max(
    0,
    ...condList().flatMap((c) =>
      (c.d || [])
        .filter(
          ([, t]) =>
            t === '*' ||
            t === a ||
            (per &&
              (t === per ||
                t === 'per' ||
                t === 'p' + a ||
                (t === 'atk' && (per === 'Luta' || per === 'Pontaria')))),
        )
        .map((x) => x[0]),
    ),
  );
const condTag = (a, per) => {
  const n = condDice(a, per);
  return n ? `<em class="cond-tag">−${n}d20</em>` : '';
};
function condMove() {
  const load = loadDetails();
  const conditions = condList().map((c) => c.mv);
  const base = parseMovement(S.desl);
  let meters = base.meters,
    squares = base.squares;
  if (load.overloaded && meters != null) {
    meters = Math.max(0, meters - 3);
    squares = meters / 1.5;
  }
  let overridden = false;
  if (conditions.includes('zero')) {
    meters = 0;
    squares = 0;
    overridden = true;
  } else if (conditions.includes('cai')) {
    meters = 1.5;
    squares = 1;
    overridden = true;
  } else if (conditions.includes('half') && meters != null) {
    meters = Math.floor(meters / 3) * 1.5;
    squares = meters / 1.5;
    overridden = true;
  }
  if (!load.overloaded && !overridden) return '';
  if (meters == null)
    return load.overloaded ? '<em class="cond-tag" title="Sobrecarga: −3m">−3m</em>' : '';
  const reasons = [];
  if (load.overloaded) reasons.push('Sobrecarga: −3m');
  if (conditions.includes('zero')) reasons.push('Imóvel: deslocamento 0m');
  if (conditions.includes('cai')) reasons.push('Caído: deslocamento 1,5m');
  if (conditions.includes('half')) reasons.push('Lento: metade do deslocamento');
  return `<em class="cond-tag" title="${esc(reasons.join(' • '))}">agora ${formatMovement(meters, squares)}</em>`;
}

/* 06-ficha */
const createBaseSheet = (withStarterRituals = false) => ({
  id: uid(),
  jogador: '',
  personagem: '',
  origem: '',
  classe: 'Ocultista',
  trilha: 'Sem Trilha',
  patente: 'Recruta',
  avatar: '',
  avatarSrc: '',
  avatarFit: null,
  theme: DEFAULT_THEME,
  layoutMode: 'auto',
  customColors: null,
  customBars: null,
  panelAlpha: 84,
  bgStyle: 'gradiente',
  bgImg: '',
  bgDim: 35,
  attr: { AGI: 1, INT: 1, VIG: 1, PRE: 1, FOR: 1 },
  nex: 5,
  desl: '9m/6q',
  cur: {},
  morrendoPts: 0,
  insanoPts: 0,
  max: { pv: 13, san: 20, pe: 5 },
  bonusRes: { pv: 0, pe: 0, san: 0 },
  powers: { sangueFerro: false, potencialAprimorado: false },
  trackAbilities: {},
  auto: true,
  noSan: false,
  sk: {},
  rit: withStarterRituals
    ? LIB.filter((r) => +r.c === 1)
        .slice(0, 3)
        .map((r) => ({ ...r }))
    : [],
  arm: [],
  hab: [],
  inv: [],
  anot: [],
  notas: '',
  def: 0,
  dt: 0,
  ts: Date.now(),
});

/* Limite dos atributos: o mesmo do validador usado em importações e backups. */
const ATTR_MIN = -100;
const ATTR_MAX = 100;
function clampAttrs(sheet) {
  const a = sheet && typeof sheet === 'object' ? sheet.attr : null;
  if (a && typeof a === 'object' && !Array.isArray(a)) {
    for (const k of ['AGI', 'FOR', 'VIG', 'PRE', 'INT']) {
      const v = Number(a[k]);
      if (Number.isFinite(v)) a[k] = Math.max(ATTR_MIN, Math.min(ATTR_MAX, Math.trunc(v)));
    }
  }
  return sheet;
}
function sanitizeSheet(raw) {
  const fresh = createBaseSheet(false);
  const merged = Object.assign(fresh, raw || {});
  delete merged.play; // opção de modo removida; fichas antigas continuam editáveis
  merged.id = merged.id || uid();
  merged.conditions = Array.isArray(merged.conditions) ? merged.conditions : [];
  merged.attr = Object.assign({ AGI: 1, INT: 1, VIG: 1, PRE: 1, FOR: 1 }, merged.attr || {});
  clampAttrs(merged);
  merged.cur = merged.cur && typeof merged.cur === 'object' ? merged.cur : {};
  merged.max = Object.assign({ pv: 13, san: 20, pe: 5 }, merged.max || {});
  merged.bonusRes = Object.assign({ pv: 0, pe: 0, san: 0 }, merged.bonusRes || {});
  merged.powers = Object.assign({ sangueFerro: false, potencialAprimorado: false }, merged.powers || {});
  merged.trackAbilities =
    merged.trackAbilities && typeof merged.trackAbilities === 'object' ? merged.trackAbilities : {};
  merged.sk = merged.sk && typeof merged.sk === 'object' ? merged.sk : {};
  merged.rit = Array.isArray(merged.rit) ? merged.rit : [];
  merged.arm = Array.isArray(merged.arm) ? merged.arm : [];
  merged.hab = Array.isArray(merged.hab) ? merged.hab : [];
  merged.inv = Array.isArray(merged.inv) ? merged.inv : [];
  merged.anot = Array.isArray(merged.anot) ? merged.anot : [];
  merged.arm.forEach((w) => {
    if (w && w.n === 'Coronhada' && w.dano === '1d4/1d6') w.dano = '1d4';
  });
  if (merged.customColors && merged.customColors.bg && isLightHex(merged.customColors.bg))
    merged.customColors = null;
  merged.ts = merged.ts || Date.now();
  return merged;
}

function showIssue(msg) {
  const panel = $('#dlg[open] .dlg-body');
  if (!panel) {
    const notice = $('#issueNotice') || document.createElement('div');
    notice.id = 'issueNotice';
    notice.setAttribute('role', 'alert');
    document.body.append(notice);
    notice.textContent = msg;
    clearTimeout(notice.expiry);
    notice.expiry = setTimeout(() => notice.remove(), 8000);
    return;
  }
  const dlg = panel.parentElement;
  let warning = dlg.querySelector('.load-warning');
  if (!warning) {
    warning = document.createElement('div');
    warning.className = 'load-warning';
    warning.setAttribute('role', 'alert');
    panel.before(warning);
  }
  warning.textContent = msg;
  clearTimeout(warning.expiry);
  warning.expiry = setTimeout(() => warning.remove(), 8000);
}
const Store = createStore({sanitizeSheet, createBaseSheet, uid, getCurrent:()=>S, scheduleBackup, showIssue});

function canAddSlots(count = 1) {
  if (!Store.accountScope || Store.slots.length + count <= (window.OP_SITE?.maximum ?? 500)) return true;
  showIssue('Limite de fichas da conta atingido.');
  return false;
}
// Antes da primeira criação, o editor usa somente valores em memória, sem slot ativo.
function currentOrDefaults() {
  return Store.getActive() ?? createBaseSheet(false);
}
Store.init();
let S = currentOrDefaults();
// A ficha armazenada continua intacta durante a prévia, inclusive ao trocar de aba do navegador.
let settingsDraft = null;
function startSettings() {
  if (settingsDraft) return;
  commitEdit();
  // Apenas as opções mutáveis precisam de cópia. Os itens mantêm a identidade
  // usada para expandir cartões e anotações na sessão.
  const preview = { ...S };
  for (const key of ['bonusRes', 'cur', 'max', 'powers', 'customBars', 'customColors']) {
    if (S[key]) preview[key] = { ...S[key] };
  }
  settingsDraft = { original: S, preview };
  S = settingsDraft.preview;
  if (currentAgent === settingsDraft.original) currentAgent = S;
}
function finishSettings(commit) {
  if (!settingsDraft) return;
  const { original, preview } = settingsDraft;
  settingsDraft = null;
  if (commit || S !== preview) return;
  S = original;
  if (currentAgent === preview) currentAgent = original;
  applyAppearance();
  render();
}
function readBonuses() {
  if (!$('#bpv')) return;
  const previous = max();
  const resources = ['pv', 'pe', 'san'];
  S.bonusRes = Object.fromEntries(resources.map((key) => [key, Math.trunc(+$('#b' + key).value) || 0]));
  if (!S.auto) return;
  const next = max();
  for (const key of resources) {
    if (S.cur[key] == null || S.cur[key] === previous[key]) S.cur[key] = next[key];
  }
}

function save() {
  if (settingsDraft) return;
  cancelPendingEdit();
  Store.saveCurrent(S);
}
// Outra aba salvou: traz as novidades e atualiza a lista de agentes se ela estiver à vista.
window.addEventListener('storage', (e) => {
  if (e.key !== STORAGE_KEY_V3 || !Store.checked) return;
  if ($('#archive').hidden || $('#dlg').open) Store.mergeStored();
  else if (refreshArchive()) archiveCards();
});

/* 08-estado */
let tab = 'rit';
let pSec = 'left';
let only = false;
let q = '';
let fe = '';
let fc = 0;
let openAnot = new WeakSet();
let hq = ''; /* busca em habilidades */
let hf = 'all'; /* filtro: all | ativa | passiva | origem */

const HAB_KEYS = ['hcls', 'htr', 'hpow'];
const HAB_TIPOS = ['Poder', 'Classe', 'Trilha', 'Origem', 'Paranormal', 'Outro'];
const habTipo = (h) => h.tipo || (/\(Origem:/.test(h.n || '') ? 'Origem' : '');
const habNome = (h) => String(h.n || '').replace(/\s*\(Origem:[^)]*\)\s*$/, '');
const habPE = (h) => Math.max(0, +h.pe || 0);
function habMatches() {
  const t = qNorm(hq);
  return S.hab
    .map((h, i) => ({ h, i }))
    .filter(({ h }) => {
      if (hf === 'ativa' && !habPE(h)) return false;
      if (hf === 'passiva' && habPE(h)) return false;
      if (hf === 'origem' && habTipo(h) !== 'Origem') return false;
      return !t || qNorm([h.n, h.desc, habTipo(h)].join(' ')).includes(t);
    });
}
const habIsPw = (h) => habTipo(h) === 'Poder';
function temporaryPE() {
  return S.origem === 'Profetizado' ? Math.min(2, Math.max(0, Number(S.scenePE) || 0)) : 0;
}
function availablePE() {
  return (S.cur.pe === '' || S.cur.pe == null ? max().pe : +S.cur.pe) + temporaryPE();
}
function spendPE(cost) {
  const temporary = temporaryPE();
  const base = availablePE() - temporary;
  if (temporary) S.scenePE = Math.max(0, temporary - cost);
  S.cur.pe = base - Math.max(0, cost - temporary);
}
function habList() {
  const list = habMatches();
  if (!list.length && S.hab.length && hq.trim())
    return `<div class="cb-empty">Nenhuma habilidade encontrada para “${esc(hq.trim())}”.</div>`;
  return habCards(list);
}
/* poderes de classe aparecem dentro de "Habilidades de classe" */
function classPowersHtml() {
  return habCards(habMatches().filter(({ h }) => habIsPw(h)));
}
function habRefresh() {
  const hl = $('#hl');
  if (hl) {
    hl.innerHTML = habList();
    prepareCards(hl);
  }
  const cp = $('#hcp');
  if (cp) {
    cp.innerHTML = classPowersHtml();
    prepareCards(cp);
  }
}

/* 09-habilidades */
function useBtn({
  a,
  i = '',
  l = '',
  label = 'Usar',
  sub = '',
  low = false,
  disabled = false,
  title = '',
  extra = '',
  cls = '',
}) {
  const at = `${i !== '' ? ` data-i="${i}"` : ''}${l !== '' ? ` data-l="${l}"` : ''}${extra}`;
  return `<button type="button" class="use-btn${cls ? ' ' + cls : ''}${low ? ' low' : ''}" data-a="${a}"${at}${low ? ' aria-disabled="true"' : ''}${disabled ? ' disabled' : ''}${title ? ` title="${esc(title)}"` : ''}><b>${esc(label)}</b>${sub ? `<em>${esc(sub)}</em>` : ''}</button>`;
}
const useGrid = (btns) =>
  btns.length
    ? `<div class="cast-grid use-grid" style="--n:${Math.min(btns.length, 3)}" role="group" aria-label="Usar">${btns.join('')}</div>`
    : '';
/* cartão de habilidade (mesmo layout em habilidades, classe e trilha) */
function skillCard({ title, tags = [], desc = '', mid = '', btns = [] }) {
  return `<article class="hab2 ${btns.length ? 'ativa' : 'passiva'}">
      <div class="hab2-top">
        <div class="hab2-tit">
          <h4>${esc(title)}</h4>
          <div class="hab2-tags">${tags.map(([t, c]) => `<span class="hab2-tag ${c || ''}">${esc(t)}</span>`).join('')}</div>
        </div>
      </div>
      <div class="hab2-desc">${esc(desc)}</div>
      ${mid}
      ${useGrid(btns)}
    </article>`;
}
function habCards(list) {
  const pe = availablePE();
  return list
    .map(({ h, i }) => {
      const custo = habPE(h),
        tipo = habTipo(h);
      const baixo = custo > 0 && pe < custo;
      return `<article class="hab2${custo ? ' ativa' : ' passiva'}" data-org="hab" data-oi="${i}">
      <div class="hab2-top">
        <div class="hab2-tit">
          <h4>${esc(habNome(h)) || 'Sem nome'}</h4>
          <div class="hab2-tags">
            ${tipo ? `<span class="hab2-tag t-${esc(tipo.toLowerCase())}">${esc(tipo)}</span>` : ''}
            <span class="hab2-tag ${custo ? 'pe' : 'pas'}">${custo ? custo + ' PE' : 'Passiva'}</span>
          </div>
        </div>
      </div>
      ${h.desc ? `<div class="hab2-desc">${esc(h.desc)}</div>` : ''}
      ${custo ? `<div class="hab2-foot">${useGrid([useBtn({ a: 'hcast', i, sub: custo + ' PE', low: baixo, title: baixo ? 'PE insuficiente' : 'Gastar ' + custo + ' PE' })])}</div>` : ''}
      ${orgX('hab', i, habNome(h))}
    </article>`;
    })
    .join('');
}
function habCountLabel() {
  return hq.trim() || hf !== 'all' ? `${habMatches().length}/${S.hab.length}` : '';
}
const anotLong = (t) =>
  String(t || '')
    .split('\n')
    .reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 42)), 0) > 5;

/* 10-seletores */
const CSEL_REG = {};
let cselSeq = 0;
let activeCselId = null;

function makeCsel({
  key,
  val,
  options,
  variant = 'csel-box',
  placeholder = 'Selecionar...',
  onPick = null,
  label = '',
}) {
  const id = 'cs_' + ++cselSeq;
  const normOpts = options.map((o) => (typeof o === 'object' ? o : { val: o, label: String(o) }));
  const found = normOpts.find((o) => String(o.val) === String(val));
  const disp = found ? found.label : val ? String(val) : placeholder;
  CSEL_REG[id] = { key, val, normOpts, onPick };
  const value = `<span class="csel-val">${esc(disp)}</span><span class="csel-arrow">&#9662;</span>`;
  return `
  <div class="csel ${variant}" data-csel="${id}"${key ? ` data-field="${esc(key)}"` : ''}>
    <button type="button" class="csel-btn" data-a="csel" data-i="${id}" aria-haspopup="listbox" aria-controls="cselMenu" aria-expanded="false"${label ? ` aria-label="${esc(label + ' atual: ' + disp)}"` : ''}>
      ${key === 'nex' ? `<span class="nex-chip">${value}</span>` : value}
    </button>
  </div>`;
}

function cselMenuEl() {
  let menu = $('#cselMenu');
  if (!menu) {
    menu = document.createElement('div');
    menu.className = 'csel-menu';
    menu.id = 'cselMenu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', 'Opções');
    document.body.appendChild(menu);
  }
  return menu;
}

function closeCsel() {
  const menu = $('#cselMenu');
  if (menu && menu.parentElement !== document.body) document.body.appendChild(menu);
  if (menu) menu.classList.remove('show');
  document.querySelectorAll('.csel.open').forEach((el) => {
    el.classList.remove('open');
    el.querySelector('.csel-btn')?.setAttribute('aria-expanded', 'false');
  });
  activeCselId = null;
}

function toggleCsel(id, btnEl) {
  const menu = cselMenuEl();
  if (activeCselId === id && menu.classList.contains('show')) {
    closeCsel();
    return;
  }
  closeCsel();
  const cfg = CSEL_REG[id];
  if (!cfg || !btnEl) return;

  activeCselId = id;
  btnEl.closest('.csel')?.classList.add('open');
  btnEl.setAttribute('aria-expanded', 'true');

  menu.innerHTML = cfg.normOpts
    .map(
      (o) => `
    <button type="button" role="option" aria-selected="${String(o.val) === String(cfg.val)}" class="csel-opt ${String(o.val) === String(cfg.val) ? 'sel' : ''}" data-a="cselopt" data-i="${id}" data-l="${esc(o.val)}">
      <span>${esc(o.label)}</span>
      ${String(o.val) === String(cfg.val) ? '<span>✓</span>' : ''}
    </button>
  `,
    )
    .join('');

  menu.classList.add('show');
  const hostDlg = document.querySelector('#dlg[open], #cpDlg[open]');
  if (hostDlg) {
    if (menu.parentElement !== hostDlg) hostDlg.appendChild(menu);
  } else if (menu.parentElement !== document.body) document.body.appendChild(menu);
  const rect = btnEl.getBoundingClientRect();
  // tamanho sob medida: largura pelo maior rótulo, altura de linha pelo tipo de lista
  const maxLen = Math.max(...cfg.normOpts.map((o) => String(o.label).length));
  menu.classList.toggle('csel-compact', maxLen <= 6);
  menu.classList.toggle('csel-medium', maxLen > 6 && maxLen <= 14);
  menu.style.width = 'max-content';
  menu.style.minWidth = Math.min(rect.width, window.innerWidth - 16) + 'px';
  menu.style.maxWidth = window.innerWidth - 16 + 'px';
  const menuW = Math.min(window.innerWidth - 16, Math.max(menu.offsetWidth, rect.width));
  menu.style.width = menuW + 'px';

  let leftPos = rect.left;
  if (leftPos + menuW > window.innerWidth - 10) {
    leftPos = window.innerWidth - menuW - 10;
  }
  menu.style.left = Math.max(8, leftPos) + 'px';

  const spaceBelow = window.innerHeight - rect.bottom - 10;
  const spaceAbove = rect.top - 10;
  const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
  const availHeight = openUp ? spaceAbove : spaceBelow;
  menu.style.maxHeight = Math.max(0, Math.min(280, availHeight - 4)) + 'px';

  if (openUp) {
    menu.style.top = 'auto';
    menu.style.bottom = window.innerHeight - rect.top + 4 + 'px';
  } else {
    menu.style.bottom = 'auto';
    menu.style.top = rect.bottom + 4 + 'px';
  }

  // Position the list before the first click without scrolling the sheet.
  const selected = menu.querySelector('.sel');
  menu.scrollTop = selected ? Math.max(0, selected.offsetTop - menu.clientHeight / 2) : 0;
}

/* 11-cores */
function snapColors() {
  const c = getActiveColors();
  delete c.line;
  return c;
}
const SAVED_THEMES_KEY = 'opSavedThemes';
function getSavedThemes() {
  try {
    const a = JSON.parse(localStorage.getItem(SAVED_THEMES_KEY) || '[]');
    return Array.isArray(a) ? a : [];
  } catch (e) {
    return [];
  }
}
function setSavedThemes(list) {
  try {
    localStorage.setItem(SAVED_THEMES_KEY, JSON.stringify(list));
  } catch (e) {}
}
function currentBarColors() {
  const c = getActiveColors();
  const t = baseBars(S.theme, c.accent, S.customColors);
  const cb = S.customBars || {};
  return { pv: cb.pv || t.pv, san: cb.san || t.san, pe: cb.pe || t.pe };
}
function isLightHex(h) {
  try {
    let x = String(h || '')
      .trim()
      .replace(/^#/, '');
    if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(x)) return false;
    if (x.length === 3)
      x = x
        .split('')
        .map((c) => c + c)
        .join('');
    const r = parseInt(x.slice(0, 2), 16),
      g = parseInt(x.slice(2, 4), 16),
      b = parseInt(x.slice(4, 6), 16);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b >= 130;
  } catch (e) {
    return false;
  }
}
function getActiveColors(sheet = S) {
  const th = THEMES[sheet.theme] || THEMES[DEFAULT_THEME];
  const cc =
    sheet.customColors && !(sheet.customColors.bg && isLightHex(sheet.customColors.bg))
      ? sheet.customColors
      : {};
  return {
    accent: cc.accent || th.vars['--accent'],
    accentHi: cc.accentHi || th.vars['--accent-hi'],
    bg: cc.bg || th.vars['--bg'],
    panelBase: cc.panelBase || th.vars['--dlg-bg'],
    text: cc.text || th.vars['--text'] || '#f5f2f7',
    tabBg: cc.tabBg || th.vars['--tab-active-bg'],
    tabFg: cc.tabFg || contrastFg(cc.tabBg || th.vars['--tab-active-bg']),
    plate: cc.plate || th.vars['--dlg-bg'],
    line: cc.line || cc.tabBg || th.vars['--tab-active-bg'],
    muted: cc.muted || th.vars['--muted'] || '#a6a6a6',
    border: cc.border || '#ffffff',
    avatar: cc.avatar || shadeHex(cc.accent || th.vars['--accent'], -45),
    hexLine: cc.hexLine || '#ffffff',
    hexFill: cc.hexFill || '#121212',
  };
}

/* 12-aparencia */
// A tela pode mudar de tamanho sem perder o foco ou remontar a ficha.
let layoutFrame;
function applySheetLayout(mode) {
  const width = document.documentElement.clientWidth;
  const wide = width >= 1050 && (mode === 'paisagem' || width > innerHeight);
  const shortLandscape = mode === 'auto' && innerHeight <= 560 && width > innerHeight;
  const view = mode === 'retrato' || width < 700 || shortLandscape ? 'single' : wide ? 'triple' : 'dual';
  const stage = $('.stage');
  if (stage.dataset.view === view) return;
  rememberScroll();
  stage.dataset.view = view;
  syncSections();
  restoreScroll();
}
// Keep the sheet's internal scroll areas inside the actually visible screen.
const sheetViewport = window.visualViewport;
let sheetViewportFrame;
function syncSheetViewport() {
  const stage = $('.stage');
  if (!stage) return;
  // Durante o zoom, deixe o navegador ampliar a ficha sem recalcular o layout.
  if (!sheetViewport || Math.abs(sheetViewport.scale - 1) > 0.01 || sheetViewport.height < 1) {
    document.documentElement.style.removeProperty('--visible-height');
    document.documentElement.style.removeProperty('--keyboard-inset');
    return;
  }
  const inset = Math.max(0, innerHeight - sheetViewport.height - sheetViewport.offsetTop);
  document.documentElement.style.setProperty('--keyboard-inset', Math.round(inset) + 'px');
  document.documentElement.style.setProperty('--visible-height', Math.floor(sheetViewport.height) + 'px');
}
function queueSheetViewport() {
  cancelAnimationFrame(sheetViewportFrame);
  sheetViewportFrame = requestAnimationFrame(syncSheetViewport);
}
sheetViewport?.addEventListener('resize', queueSheetViewport);
sheetViewport?.addEventListener('scroll', queueSheetViewport);
window.addEventListener('orientationchange', queueSheetViewport);
document.addEventListener('fullscreenchange', queueSheetViewport);
document.addEventListener('webkitfullscreenchange', queueSheetViewport);
window.addEventListener('pageshow', queueSheetViewport);

window.addEventListener('resize', () => {
  queueSheetViewport();
  cancelAnimationFrame(layoutFrame);
  layoutFrame = requestAnimationFrame(() => {
    applySheetLayout(S.layoutMode);
    applyBackground(document.documentElement);
    fitNotePreviews();
  });
});
function applyPalette(root, th) {
  Object.entries(th.vars).forEach(([k, v]) => root.style.setProperty(k, v));

  const alpha = Math.max(0.25, Math.min(1, Number(S.panelAlpha ?? 84) / 100));
  if (S.customColors) {
    const c = getActiveColors();
    const [ar, ag, ab] = hexToRgb(c.accent);
    const [pr, pg, pb] = hexToRgb(c.panelBase);
    root.style.setProperty('--accent', c.accent);
    root.style.setProperty('--accent-hi', c.accentHi);
    root.style.setProperty('--accent-soft', `rgba(${ar},${ag},${ab},0.28)`);
    root.style.setProperty(
      '--accent-bar',
      `linear-gradient(180deg,${shadeHex(c.accent, -35)} 0%,${c.accent} 50%,${shadeHex(c.accent, -45)} 100%)`,
    );
    root.style.setProperty('--glow-1', `rgba(${ar},${ag},${ab},0.34)`);
    root.style.setProperty('--glow-2', `rgba(${ar},${ag},${ab},0.42)`);
    root.style.setProperty('--bg', c.bg);
    root.style.setProperty('--dlg-bg', c.panelBase);
    root.style.setProperty('--panel', `rgba(${pr},${pg},${pb},${alpha})`);
    root.style.setProperty('--avatar-bg', shadeHex(c.accent, -45));
    root.style.setProperty('--text', c.text);
    root.style.setProperty('--tab-active-bg', c.tabBg);
    root.style.setProperty('--tab-active-fg', contrastFg(c.tabBg));
  } else if (S.panelAlpha != null && S.panelAlpha !== 84) {
    const [pr, pg, pb] = hexToRgb(th.vars['--dlg-bg']);
    root.style.setProperty('--panel', `rgba(${pr},${pg},${pb},${alpha})`);
  }

  const custom = S.customColors || {};
  const extra = {
    '--plate': custom.plate,
    '--strip-line': custom.line,
    '--muted': custom.muted,
    '--hex-line': custom.hexLine,
    '--hex-fill': custom.hexFill,
  };
  if (custom.tabFg) root.style.setProperty('--tab-active-fg', custom.tabFg);
  if (custom.avatar) root.style.setProperty('--avatar-bg', custom.avatar);
  if (custom.border) {
    const rgb = hexToRgb(custom.border).join(',');
    extra['--line'] = `rgba(${rgb},0.18)`;
    extra['--line-soft'] = `rgba(${rgb},0.09)`;
  } else {
    extra['--line'] = extra['--line-soft'] = null;
  }
  for (const [name, value] of Object.entries(extra)) {
    if (value) root.style.setProperty(name, value);
    else root.style.removeProperty(name);
  }
}
function applyResourceColors(root, th) {
  const cb = S.customBars || {};
  const accent = S.customColors ? getActiveColors().accent : th.vars['--accent'] || THEMES[DEFAULT_THEME].vars['--accent'];
  const defaults = baseBars(S.theme, accent, S.customColors);

  for (const key of ['pv', 'san', 'pe']) {
    const color = cb[key] || defaults[key];
    root.style.setProperty(`--bar-${key}-1`, shadeHex(color, -32));
    root.style.setProperty(`--bar-${key}-2`, color);
  }
}
function applyBackground(root) {
  const preset = Object.hasOwn(BG_PRESETS, S.bgStyle) && BG_PRESETS[S.bgStyle];
  root.dataset.fundo = S.bgStyle === 'gradiente' ? 'padrao' : preset ? (preset.imgL ? 'arte' : 'luz') : '';
  if (S.bgStyle === 'solido') {
    root.style.setProperty('--glow-1', 'transparent');
    root.style.setProperty('--glow-2', 'transparent');
    root.style.setProperty('--glow-3', 'transparent');
    root.style.setProperty('--custom-bg', 'none');
    root.style.setProperty('--bg-dim', '0');
  } else if (S.bgStyle === 'abismo') {
    root.style.setProperty('--bg', '#050505');
    root.style.setProperty('--glow-1', 'rgba(255,255,255,0.03)');
    root.style.setProperty('--glow-2', 'transparent');
    root.style.setProperty('--glow-3', 'transparent');
    root.style.setProperty('--custom-bg', 'none');
    root.style.setProperty('--bg-dim', '0');
  } else if (BG_PRESETS[S.bgStyle]) {
    const pr = BG_PRESETS[S.bgStyle];
    root.style.setProperty('--bg', pr.base);
    root.style.setProperty('--glow-1', 'transparent');
    root.style.setProperty('--glow-2', 'transparent');
    root.style.setProperty('--glow-3', 'transparent');
    root.style.setProperty(
      '--custom-bg',
      typeof pr.img === 'function'
        ? pr.img()
        : pr.imgL && (innerWidth > innerHeight || S.layoutMode === 'paisagem')
          ? pr.imgL
          : pr.img,
    );
    root.style.setProperty('--bg-dim', String(pr.dim || 0));
  } else if (S.bgStyle === 'imagem' && String(S.bgImg).startsWith('data:image/')) {
    root.style.setProperty('--custom-bg', `url('${S.bgImg}')`);
    root.style.setProperty('--bg-dim', String((Number(S.bgDim) || 35) / 100));
  } else {
    root.style.setProperty('--custom-bg', 'none');
    root.style.setProperty('--bg-dim', '0');
  }
}

function applyAppearance() {
  const root = document.documentElement;
  const theme = THEMES[S.theme] || THEMES[DEFAULT_THEME];
  applySheetLayout(S.layoutMode || 'auto');
  applyPalette(root, theme);
  applyResourceColors(root, theme);
  applyBackground(root);
  const chrome = document.querySelector('meta[name="theme-color"]');
  if (chrome) chrome.content = root.style.getPropertyValue('--bg') || THEMES[DEFAULT_THEME].vars['--bg'];
}

/* 13-calculos */
const lvl = (sheet = S) => {
  if (sheet.classe === 'Mundano' || sheet.nex <= 0) return 1;
  if (sheet.classe === 'Sobrevivente') return Math.max(1, Math.min(5, Math.floor(sheet.nex / 5)));
  return sheet.nex >= 99 ? 20 : Math.max(1, Math.floor(sheet.nex / 5));
};

const peLimit = (sheet = S) => {
  let lim = sheet.classe === 'Sobrevivente' ? 1 : lvl(sheet);
  if (sheet.origem === 'Universitário') lim += 1;
  return lim;
};

function calcMaxDetails(sheet = S) {
  const c = CL[sheet.classe] || CL.Ocultista;
  const a = sheet.attr;
  const L = lvl(sheet);
  const n = Math.max(0, L - 1);
  const vig = Number(a.VIG) || 0;
  const pre = Number(a.PRE) || 0;
  const tr = String(sheet.trilha || '');
  const pwr = sheet.powers || {};
  const bRes = sheet.bonusRes || { pv: 0, pe: 0, san: 0 };

  let pv = c[0] + vig + n * (c[1] + vig);
  let pe = c[2] + pre + n * (c[3] + pre);
  let san = c[4] + n * c[5];
  let pd = c[6] + pre + n * (c[7] + pre);
  const notes = [];
  if (sheet.classe === 'Sobrevivente') {
    // atributos entram só no estágio 1
    pv = c[0] + vig + n * c[1];
    pe = c[2] + pre + n * c[3];
    pd = c[6] + pre + n * c[7];
  }

  if (sheet.classe === 'Combatente' && tr === 'Tropa de Choque' && sheet.nex >= 10) {
    pv += L;
    notes.push(`Tropa de Choque (Casca Grossa): +${L} PV`);
  }
  if (sheet.classe === 'Sobrevivente' && tr === 'Durão' && L >= 2) {
    pv += 2 * L;
    notes.push(`Trilha Durão: +${2 * L} PV`);
  }
  if (sheet.classe === 'Sobrevivente' && tr === 'Esotérico' && L >= 2) {
    pe += L;
    notes.push(`Trilha Esotérico: +${L} PE`);
  }

  if (sheet.origem === 'Mergulhador') {
    pv += 5;
    notes.push('Mergulhador: +5 PV');
  }
  if (sheet.origem === 'Desgarrado') {
    pv += L;
    notes.push(`Origem Desgarrado (Calejado): +${L} PV`);
  }
  if (sheet.origem === 'Vítima') {
    san += L;
    pd += L;
    notes.push(`Origem Vítima (Cicatrizes Psicológicas): +${L} SAN/PD`);
  }
  if (sheet.origem === 'Universitário') {
    const univBonus = 1 + Math.floor(Math.max(0, L - 1) / 2);
    pe += univBonus;
    notes.push(`Origem Universitário (Dedicação): +${univBonus} PE`);
  }
  if (sheet.origem === 'Cultista Arrependido') {
    san -= Math.ceil(c[4] / 2);
    pd -= Math.ceil((c[6] + pre) / 2);
    notes.push(`Origem Cultista Arrependido: metade da SAN/PD inicial`);
  }

  if (hasPower(sheet, 'Vitalidade Reforçada') && sheet.nex > 0) pv += L;
  if (hasPower(sheet, 'Vontade Inabalável')) pe += Math.floor(L / 2);
  if (hasPower(sheet, 'Personalidade Esotérica')) pe += 3;
  if (pwr.sangueFerro || hasPower(sheet, 'Sangue de Ferro')) {
    pv += 2 * L;
    notes.push(`Sangue de Ferro: +${2 * L} PV`);
  }
  if (pwr.potencialAprimorado || hasPower(sheet, 'Potencial Aprimorado')) {
    pe += L;
    notes.push(`Potencial Aprimorado: +${L} PE`);
  }

  const bpv = Number(bRes.pv) || 0;
  const bpe = Number(bRes.pe) || 0;
  const bsan = Number(bRes.san) || 0;
  if (bpv) {
    pv += bpv;
    notes.push(`Bônus Extra PV: ${bpv > 0 ? '+' : ''}${bpv}`);
  }
  if (bpe) {
    pe += bpe;
    notes.push(`Bônus Extra PE: ${bpe > 0 ? '+' : ''}${bpe}`);
  }
  if (bsan) {
    san += bsan;
    pd += bsan;
    notes.push(`Bônus Extra SAN/PD: ${bsan > 0 ? '+' : ''}${bsan}`);
  }

  return {
    pv: Math.max(1, pv),
    pe: Math.max(0, pe),
    san: Math.max(0, sheet.noSan ? pd : san),
    pd: Math.max(0, pd),
    sanRaw: Math.max(0, san),
    notes,
  };
}

function adjustFullResources(previous) {
  if (!S.auto) return;
  const next = max();
  for (const k of ['pv', 'pe']) {
    if (S.cur[k] != null && +S.cur[k] === previous[k]) S.cur[k] = next[k];
  }
}
function max(sheet = S) {
  if (!sheet.auto) return sheet.max;
  const d = calcMaxDetails(sheet);
  return { pv: d.pv, pe: d.pe, san: d.san };
}

/* 14-carga */
const LOAD_SKILLS = new Set(['Acrobacia', 'Crime', 'Furtividade']);
const loadNum = (v, fallback = 0) => {
  if (v == null || v === '') return fallback;
  const n = Number(typeof v === 'string' ? v.trim().replace(',', '.') : v);
  return Number.isFinite(n) ? n : fallback;
};
// Espaços ausentes seguem a regra padrão (1); zero explícito continua valendo zero.
const loadSpacesValue = (v) => loadNum(typeof v === 'string' ? v.replace('−', '-') : v, 1);
const fmtLoad = (v) => String(Math.round((loadNum(v) + Number.EPSILON) * 100) / 100).replace('.', ',');
const loadName = (v) =>
  String(v || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
const loadAbilityName = (v) =>
  loadName(
    String(v || '')
      .replace(/\s*\(Origem:[^)]*\)\s*$/, '')
      .replace(/\s+[—–-]\s+NEX\s+\d+%\s*$/i, ''),
  );
const loadAbility = (sheet, name) => {
  const target = loadAbilityName(name);
  const habits = sheet && Array.isArray(sheet.hab) ? sheet.hab : [];
  if (habits.some((h) => loadAbilityName(h && h.n) === target)) return true;
  const tracked = sheet && sheet.trackAbilities;
  return (
    !!tracked &&
    typeof tracked === 'object' &&
    Object.values(tracked).some(
      (h) => loadAbilityName(typeof h === 'string' ? h : h && h.name) === target,
    )
  );
};
const isMilitaryBackpack = (item) => loadName(item && item.n) === 'mochila militar';
const isLoadBackpack = (item) => ['mochila', 'mochila militar'].includes(loadName(item && item.n));
const loadStoredSpaces = (item) => (isLoadBackpack(item) ? Math.min(0, loadSpacesValue(item.esp)) : loadSpacesValue(item && item.esp));
const loadItemSpaces = (item, sheet = S) => {
  const stored = loadStoredSpaces(item);
  if (stored < 0) return stored;
  const intrinsic = Math.max(0, stored+spaceChange(item));
  if (
    item?.n === 'Revólver compacto' &&
    sheet.arm?.find((w) => w.n === item.n) === item &&
    skillTraining('Crime', sheet).t > 0
  )
    return 0;
  // Inventário Organizado transforma 0,5 em 0,25 sem gravar esse desconto no item.
  return loadAbility(sheet, 'Inventário Organizado') && Math.abs(intrinsic - 0.5) < 1e-9
    ? 0.25
    : intrinsic;
};
function loadDetails(sheet = S) {
  const arms = Array.isArray(sheet.arm) ? sheet.arm : [];
  const items = Array.isArray(sheet.inv) ? sheet.inv : [];
  const organized = loadAbility(sheet, 'Inventário Organizado');
  const usedArm = arms.reduce((sum, item) => sum + loadItemSpaces(item, sheet), 0);
  const usedItems = items.reduce((sum, item) => sum + loadItemSpaces(item, sheet), 0);
  const used = Math.max(0, usedArm + usedItems);
  const forVal = Math.max(0, loadNum(sheet.attr && sheet.attr.FOR, 0));
  const intVal = Math.max(0, loadNum(sheet.attr && sheet.attr.INT, 0));
  const nex = Math.max(0, loadNum(sheet.nex, 0));
  const base = forVal > 0 ? 5 * forVal : 2;
  const isTecnico = sheet.classe === 'Especialista' && sheet.trilha === 'Técnico' && nex >= 10;
  const techEffectiveFor = isTecnico ? forVal + intVal : forVal;
  const techBase = isTecnico ? (techEffectiveFor > 0 ? 5 * techEffectiveFor : 2) : base;
  const techBonus = techBase - base;
  const organizedBonus = organized ? intVal : 0;
  const isMuambeiro = sheet.classe === 'Especialista' && sheet.trilha === 'Muambeiro' && nex >= 10;
  const muambeiroBonus = isMuambeiro ? 5 : 0;
  const backpacks = items.filter(isMilitaryBackpack).length;
  // Bônus fornecidos pelo mesmo item não são cumulativos.
  const backpackBonus = backpacks > 0 ? 2 : 0;
  const cap = base + techBonus + organizedBonus + muambeiroBonus + backpackBonus;
  const maximum = cap * 2;
  const overloaded = used > cap + 1e-9;
  const excessive = used > maximum + 1e-9;
  return {
    usedArm,
    usedItems,
    used,
    forVal,
    intVal,
    nex,
    base,
    isTecnico,
    techEffectiveFor,
    techBase,
    techBonus,
    organized,
    organizedBonus,
    isMuambeiro,
    muambeiroBonus,
    backpacks,
    backpackBonus,
    cap,
    maximum,
    overloaded,
    excessive,
  };
}

// Monta uma ficha hipotética para validar inclusões/edições sem alterar a ficha real.
function loadWithEntry(sheet, list, entry, index = null) {
  const next = { ...sheet, arm: [...(sheet.arm || [])], inv: [...(sheet.inv || [])] };
  if (list !== 'arm' && list !== 'inv') return next;
  if (index == null || index < 0 || index >= next[list].length) next[list].push(entry);
  else next[list][index] = entry;
  return next;
}

function validateLoadSheet(sheet = S) {
  const d = loadDetails(sheet);
  if (!d.excessive) return true;
  showIssue(
    `Limite de carga excedido: ${fmtLoad(d.used)}/${fmtLoad(d.maximum)} espaços. O máximo é o dobro da capacidade (${fmtLoad(d.cap)} × 2).`,
  );
  return false;
}

function loadSkillPenalty(n, sheet = S) {
  return LOAD_SKILLS.has(n) && loadDetails(sheet).overloaded ? 5 : 0;
}
function loadSkillTag(n) {
  return loadSkillPenalty(n)
    ? '<em class="cond-tag" title="Sobrecarga: −5 neste teste">−5 carga</em>'
    : '';
}

function parseMovement(value) {
  const text = String(value ?? '')
    .trim()
    .replace(',', '.');
  const m = text.match(/(-?\d+(?:\.\d+)?)\s*m\b/i);
  const q = text.match(/(-?\d+(?:\.\d+)?)\s*q\b/i);
  let meters = m ? Number(m[1]) : null;
  let squares = q ? Number(q[1]) : null;
  if (meters == null && squares != null) meters = squares * 1.5;
  if (squares == null && meters != null) squares = meters / 1.5;
  if (meters == null) {
    const n = parseFloat(text);
    if (Number.isFinite(n)) {
      meters = n;
      squares = n / 1.5;
    }
  }
  return { meters, squares };
}
function formatMovement(meters, squares) {
  const parts = [];
  if (meters != null && Number.isFinite(meters)) parts.push(`${fmtLoad(Math.max(0, meters))}m`);
  if (squares != null && Number.isFinite(squares)) parts.push(`${fmtLoad(Math.max(0, squares))}q`);
  return parts.join('/') || '—';
}

const trainingPower = {
  Acrobacia: 'Acrobático',
  Pilotagem: 'Ás do Volante',
  Atletismo: 'Atlético',
  Crime: 'Dedos Ágeis',
  Intuição: 'Detector de Mentiras',
  Medicina: 'Especialista em Emergências',
  Atualidades: 'Informado',
  Intimidação: 'Interrogador',
  Enganação: 'Mentiroso Nato',
  Investigação: 'Observador',
  Adestramento: 'Pai de Pet',
  Religião: 'Palavras de Devoção',
  Tática: 'Pensamento Tático',
  Ocultismo: 'Personalidade Esotérica',
  Diplomacia: 'Persuasivo',
  Ciências: 'Pesquisador Científico',
  Iniciativa: 'Proativo',
  Tecnologia: 'Rato de Computador',
  Reflexos: 'Resposta Rápida',
  Artes: 'Talentoso',
  Vontade: 'Teimosia Obstinada',
  Fortitude: 'Tenacidade',
  Percepção: 'Sentidos Aguçados',
  Sobrevivência: 'Sobrevivencialista',
  Furtividade: 'Sorrateiro',
};
function hasPower(sheet, name) {
  return !!name && sheet.hab.some((h) => (h.tipo === 'Poder' || h.tipo === 'Paranormal') && h.n === name);
}
function skillTraining(n, sheet) {
  const automatic =
    (sheet.classe === 'Ocultista' && ['Ocultismo', 'Vontade'].includes(n)) ||
    (sheet.origem === 'Profetizado' && (n === 'Vontade' || n === sheet.premonitionSkill));
  const tier = Math.max(automatic ? 1 : 0, sheet.sk[n]?.t || 0);
  let power = hasPower(sheet, trainingPower[n]);
  let bonus = tier && power ? 2 : 0;
  if (n === 'Investigação' && hasPower(sheet,'Memória Fotográfica')) {
    if (tier || power) bonus += 2;
    power = true;
  }
  if (n === 'Furtividade' && hasPower(sheet,'Passos Silenciosos')) bonus += 2;
  if (n === 'Vontade' && sheet.origem === 'Profetizado') bonus += 2;
  if (n === 'Diplomacia' && sheet.origem === 'Diplomata') bonus += 2;
  if (n === 'Fortitude' && hasPower(sheet, 'Vitalidade Reforçada')) bonus += 2;
  if (n === 'Vontade' && hasPower(sheet, 'Vontade Inabalável')) bonus += 2;
  return { t: Math.max(tier, power ? 1 : 0), bonus };
}
const sk = (n) => {
  const o = S.sk[n] || {};
  return {
    ...skillTraining(n, S),
    x: o.x || 0,
    a: o.a || SK.find((s) => s[0] === n)[1],
  };
};

const tot = (n) => {
  const skill = sk(n);
  return skill.t * 5 + skill.bonus + Number(skill.x || 0) - loadSkillPenalty(n);
};
const d = (f) => 1 + Math.floor(Math.random() * f);

// O indicador e a rolagem usam a mesma quantidade, inclusive após penalidades.
const testDice = (n) => Math.min(100, Math.max(1, Math.trunc(n > 0 ? n : 2 + Math.abs(n)) || 2));
const skillDice = (name) => {
  const attr = sk(name).a;
  return (Number(S.attr[attr]) || 0) - condDice(attr, name);
};

function test(label, n, bonus) {
  pulse();
  const count = testDice(n);
  const rolls = Array.from({ length: count }, () => d(20));
  const best = n > 0 ? Math.max(...rolls) : Math.min(...rolls);
  const modifier = Number(bonus) || 0;
  const total = best + modifier;
  modal(
    esc(label),
    `
    <div class="dlg-stats">
      <div class="dlg-stat"><strong>${fmtLoad(total)}</strong><span>Resultado total</span></div>
    </div>
    <div class="dlg-rows stack">
      <div class="dlg-row"><b>Dados d20</b><span>${rolls.join(', ')}; ${n > 0 ? 'maior' : 'menor'}: <em>${best}</em></span></div>
      <div class="dlg-row"><b>Bônus e penalidades</b><span>${modifier >= 0 ? '+' : ''}${fmtLoad(modifier)}</span></div>
    </div>
  `,
    null,
    { size: 'sm' },
  );
  return total;
}

function dmg(label, ex, mult = 1) {
  let sum = 0;
  const parts = [];
  const clean = String(ex).toLowerCase().replace(/\s/g, '');
  // Deflagração de Energia multiplica o resultado, não a quantidade de dados.
  const scaled = clean.match(/^(\d+d\d+)×10$/);
  if (scaled) {
    const roll = dmg(label, scaled[1], mult);
    return { sum: roll.sum * 10, parts: [...roll.parts, '× 10'] };
  }
  for (const m of clean.matchAll(/([+-]?)(\d*)d(\d+)|([+-]?)(\d+)/g)) {
    if (m[3]) {
      const qty = Math.min((m[2] === '' ? 1 : +m[2]) * mult, 100);
      const faces = +m[3];
      const sign = m[1] === '-' ? -1 : 1;
      const rolls = Array.from({ length: qty }, () => d(faces));
      sum += sign * rolls.reduce((a, b) => a + b, 0);
      parts.push(`${m[1] === '-' ? '-' : ''}[${rolls.join('+') || '0'}]`);
    } else if (m[5]) {
      const val = +(m[4] + m[5]);
      sum += val;
      parts.push((val >= 0 ? '+' : '') + val);
    }
  }
  if (!parts.length) return null;
  return { sum, parts };
}

const inp = (k, v, extra = '') => `<input data-k="${k}" value="${esc(v)}" ${extra}>`;
const bgImg = (u) =>
  String(u).startsWith('data:image/') ? `style="background-image:url('${esc(u)}')"` : '';

async function downloadJsonFile(obj, filename) {
  if (Store.slots.includes(obj)) {
    scheduleBackup(obj, 0);
    obj = backupSnapshot(obj);
  } else if (obj.slots === Store.slots) {
    Store.slots.forEach((slot, i) => scheduleBackup(slot, i * 500));
    obj = { ...obj, slots: Store.slots.map(backupSnapshot) };
  }
  // na página publicada, o download passa pela capacidade do claude.ai
  const dl = window.claude?.use ? await window.claude.use('downloads') : null;
  if (dl) {
    try {
      await dl.save({ filename, data: JSON.stringify(obj, null, 2) });
    } catch (e) {
      if (e.code !== 'declined') showIssue('Não foi possível exportar o arquivo.');
    }
    return;
  }
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slugifyName(name) {
  return (
    String(name || 'agente')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'agente'
  );
}

/* 15-perfil */
const BAR_SVG = {
  pv: '<i class="ico-pv"></i>',
  pe: '<i class="ico-pe"></i>',
  san: '<i class="ico-san"></i>',
};
/* ================= SHEET COLUMNS RENDERING ================= */
function left() {
  const details = calcMaxDetails();
  const m = S.auto ? { pv: details.pv, pe: details.pe, san: details.san } : S.max;
  const load = loadDetails();
  const calcTip = S.auto && details.notes.length ? ` title="${esc(details.notes.join(' | '))}"` : '';

  const nexLabel = S.classe === 'Sobrevivente' ? 'Progressão' : 'NEX';
  const nexOpts =
    S.classe === 'Sobrevivente'
      ? [5, 10, 15, 20, 25].map((n, idx) => ({ val: n, label: `Estágio ${idx + 1}` }))
      : (S.classe === 'Mundano'
          ? [0]
          : [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99]
        ).map((n) => ({ val: n, label: n + '%' }));

  const trilhaOpts = [...(TRILHAS[S.classe] || ['Sem Trilha'])];
  if (S.backupTrail?.classe === S.classe && !trilhaOpts.includes(S.backupTrail.n))
    trilhaOpts.push(S.backupTrail.n);
  const currentTrilha = trilhaOpts.includes(S.trilha) ? S.trilha : trilhaOpts[0];
  const hideTrilha = S.classe === 'Mundano' || Number(S.nex) < 10;

  const bars = S.noSan
    ? [
        ['pv', 'VIDA', 'res-pv', BAR_SVG.pv],
        ['pe', 'ESFORÇO', 'res-pe', BAR_SVG.pe],
        ['san', 'DETERMINAÇÃO', 'res-san', BAR_SVG.san],
      ]
    : [
        ['pv', 'VIDA', 'res-pv', BAR_SVG.pv],
        ['san', 'SANIDADE', 'res-san', BAR_SVG.san],
        ['pe', 'ESFORÇO', 'res-pe', BAR_SVG.pe],
      ];

  return `
  <section class="col-left ${pSec === 'left' ? 'p-active' : ''}">
    <div class="id-wrap">
      <button class="avatar" data-a="avatar" ${bgImg(S.avatar)} aria-label="Enviar ou ajustar retrato" title="Enviar ou ajustar retrato">${S.avatar ? '' : '<span class="arq-sym" aria-hidden="true"></span>Retrato'}</button>
      <div class="id-fields">
        ${inp('jogador', S.jogador, 'placeholder="Jogador" aria-label="Jogador"')}
        ${inp('personagem', S.personagem, 'placeholder="Personagem" aria-label="Personagem"')}
        ${makeCsel({ key: 'origem', val: S.origem, options: ORI, variant: 'csel-id', placeholder: 'Origem' })}
        <div class="id-row-split"${hideTrilha ? ' style="grid-template-columns:minmax(0,1fr)"' : ''}>
          ${makeCsel({ key: 'classe', val: S.classe, options: Object.keys(CL), variant: 'csel-id', placeholder: 'Classe' })}
          ${hideTrilha ? '' : makeCsel({ key: 'trilha', val: currentTrilha, options: trilhaOpts, variant: 'csel-id', placeholder: 'Trilha' })}
        </div>
      </div>
    </div>

    <div class="attribute-space"><div class="pentagram-box">
      ${pentagramSVG()}
      ${Object.entries(AT)
        .map(
          ([k, [name, x, y]]) => `
        <div class="attr-node" style="left:${(x / 288) * 100}%;top:${(y / 274) * 100}%">
          ${inp('attr.' + k, S.attr[k], `type="number" min="${ATTR_MIN}" max="${ATTR_MAX}" aria-label="${name}"`)}
          <span>${name}${condTag(k)}</span>
          <button data-a="attr" data-i="${k}" title="Rolar ${name}">${k}</button>
        </div>
      `,
        )
        .join('')}
    </div></div>

    <div class="status-cond-wrap">
      <div class="status-strip">
        <div data-a="defwin" role="button" tabindex="0" style="cursor:pointer" title="Toque para ver Defesa, Esquiva e Bloqueio${load.overloaded ? ' • Sobrecarga: −5' : ''}"><small>Defesa</small><b class="${condMax('def') || load.overloaded ? 'cond-hit' : ''}">${defTotal()}</b></div>
        <div class="status-progress"><small>${nexLabel}</small>${makeCsel({ key: 'nex', val: S.nex, options: nexOpts, variant: 'csel-strip', label: nexLabel })}</div>
        <div><small>PE/Turno</small><b>${peLimit()}</b></div>
        <div><small title="Deslocamento${load.overloaded ? ' • Sobrecarga: −3m' : ''}">Desloc.</small>${inp('desl', S.desl)}${condMove()}</div>
      </div>
    </div>

    <div class="res-list"${calcTip}>
      ${bars
        .map(([k, title, cls, icon]) => {
          const curVal = Number(S.cur[k] ?? m[k]);
          const ptsKey = k === 'pv' ? 'morrendoPts' : 'insanoPts';
          const condType = k === 'pv' ? 'morrendo' : 'insano';
          const pts = k === 'pv' || k === 'san' ? Math.max(0, Math.min(3, Number(S[ptsKey]) || 0)) : 0;
          const isZeroCond = (k === 'pv' || k === 'san') && (curVal <= 0 || pts > 0);
          const isBarGray = curVal <= 0 || isZeroCond;
          const maxVal = Number(m[k]) || 0;
          const fillPct = isBarGray
            ? 100
            : maxVal > 0
              ? Math.max(0, Math.min(100, (curVal / maxVal) * 100))
              : 100;
          const satVal = isBarGray ? 0 : Math.max(0, Math.min(1, fillPct / 100));
          const isMaxCond = pts >= 3;
          const barTitle = isZeroCond
            ? k === 'pv'
              ? isMaxCond
                ? 'MORTO (3/3)'
                : `MORRENDO (${pts}/3)`
              : isMaxCond
                ? S.noSan
                  ? 'COLAPSO (3/3)'
                  : 'INSANO (3/3)'
                : S.noSan
                  ? `SEM DETERMINAÇÃO (${pts}/3)`
                  : `ENLOUQUECENDO (${pts}/3)`
            : title;

          const curDisplay = isZeroCond
            ? `<span class="res-dots" title="${k === 'pv' ? 'Pontos de Morrendo (3 = Morto)' : 'Pontos de Insanidade (3 = Insano)'}">${[
                1, 2, 3,
              ]
                .map(
                  (n) =>
                    `<button type="button" class="res-dot ${pts >= n ? 'on' : ''} ${isMaxCond ? 'dead' : ''}" data-a="conddot" data-i="${condType}" data-l="${n}" aria-label="Ponto ${n} de ${condType}"></button>`,
                )
                .join('')}</span>`
            : inp('cur.' + k, S.cur[k] ?? m[k], 'type="number"');

          return `
        <div class="res-row res-row-${k} ${isBarGray ? 'is-zero' : ''}"${pts > 0 ? ` data-cond="${pts}"` : ''}>
          <div class="res-ico">${icon}</div>
          <div class="res-bar ${cls} ${isBarGray ? 'res-zero' : ''}" data-k="${k}" style="--fill:${fillPct.toFixed(1)}%;--sat:${satVal.toFixed(2)}">
            <button class="res-step" data-a="dec" data-i="${k}" aria-label="Diminuir ${title}">&lsaquo;</button>
            <div class="res-mid">
              <div class="res-title">${barTitle}${k === 'pe' && temporaryPE() ? ' +' + temporaryPE() + ' TEMP.' : ''}</div>
              <div class="res-vals">
                ${curDisplay}
                <span>/</span>
                ${inp('max.' + k, m[k], 'type="number" ' + (S.auto ? 'readonly' : ''))}
              </div>
            </div>
            <button class="res-step" data-a="inc" data-i="${k}" aria-label="Aumentar ${title}">&rsaquo;</button>
          </div>
        </div>`;
        })
        .join('')}
    </div>
  </section>`;
}

/* 16-pericias */
// A barra pode ser sobreposta no celular ou ocupar espaço na coluna no PC.
// Compensar somente o espaço real, inclusive ao alternar o filtro de treino.
const skillGutter =
  typeof ResizeObserver === 'undefined'
    ? null
    : new ResizeObserver(([entry]) => {
        const list = entry.target;
        if (!list.isConnected) return;
        const width = Math.max(0, list.offsetWidth - list.clientWidth);
        list.parentElement.style.setProperty('--skill-gutter', width + 'px');
      });

function skills() {
  const list = SK.filter(([n]) => !only || sk(n).t > 0);
  return `
  <section class="col-mid ${pSec === 'mid' ? 'p-active' : ''}">
    <div class="sub-tabs sub-tabs-sk" style="--i:${only ? 1 : 0}"><i class="mt-ind" aria-hidden="true"></i>
      <button data-a="all" aria-pressed="${!only}" class="${only ? '' : 'on'}">TODAS AS PERÍCIAS</button>
      <button data-a="only" aria-pressed="${only}" class="${only ? 'on' : ''}">APENAS TREINADAS</button>
    </div>
    <div class="sk-head">
      <span>PERÍCIA</span>
      <span>TREINO</span>
      <span>ATRIBUTO</span>
      <span>EXTRA</span>
      <span>TOTAL</span>
    </div>
    <div class="sk-scroll" id="sc">
      ${list
        .map(([n]) => {
          const s = sk(n);
          const av = skillDice(n);
          const count = testDice(av);
          const zeroCls = av > 0 ? '' : ' zero';
          const dots = `<i class="sk-die-ico${zeroCls}" aria-hidden="true"></i>`.repeat(Math.min(count, 10));
          const tier = TRAIN_TIERS[s.t];
          return `
        <div class="sk-row">
          <div class="sk-name">
            <strong>${n}${condTag(s.a, n)}${loadSkillTag(n)}</strong>
            <button type="button" class="sk-dots" data-a="skill" data-i="${n}"
              aria-label="Rolar teste de ${n}" title="Rolar teste de ${n} · ${count}d20${count > 1 ? (av > 0 ? ', maior resultado' : ', menor resultado') : ''}">${dots}</button>
          </div>
          <button class="star-btn" data-a="train" data-i="${n}" title="${tier.name}" aria-label="${n}: ${tier.name}">
            ${tier.svg}
          </button>
          <div class="sk-attr-wrap">
            ${makeCsel({ key: `sk.${n}.a`, val: s.a, options: Object.keys(AT), variant: 'csel-attr' })}
          </div>
          <div class="sk-extra">${inp(`sk.${n}.x`, s.x, 'type="number" aria-label="Bônus extra de ' + n + '"')}</div>
          <div class="sk-tot">${tot(n)}</div>
        </div>`;
        })
        .join('')}
    </div>
  </section>`;
}

/* 17-conjuracao */
const qNorm = (t) =>
  String(t == null ? '' : t)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
function ritMatches() {
  const terms = qNorm(q).split(/\s+/).filter(Boolean);
  return S.rit
    .map((r, i) => ({ r, i, elNorm: normElement(r.el) }))
    .filter(({ r, elNorm }) => {
      if (fe && elNorm !== fe) return false;
      if (fc && r.c !== fc) return false;
      if (!terms.length) return true;
      const hay = qNorm(
        [r.n, elNorm, r.c + 'o circulo', ROM[r.c - 1], r.exec, r.alc, r.alvo, r.dur, r.desc].join(' '),
      );
      return terms.every((t) => hay.includes(t));
    });
}
function ritCountLabel() {
  if (!q.trim()) return '';
  return ritMatches().length + '/' + S.rit.length;
}
function ritualCasts(r) {
  const cBase = (COST[r.c - 1] || 1) + condMax('pe');
  return [
    ['Normal', cBase, 'nor'],
    r.dis || r.cd ? ['Discente', cBase + extraPE(r.pd, 2), 'dis'] : null,
    r.ver || r.cv ? ['Verdadeiro', cBase + extraPE(r.pv, 5), 'ver'] : null,
  ].filter(Boolean);
}
function ritList() {
  const filtered = ritMatches();

  if (!filtered.length) {
    return S.rit.length && q.trim() ? `<div class="cb-empty">Nenhum ritual encontrado para “${esc(q.trim())}”.</div>` : '';
  }

  return filtered
    .map(({ r, i, elNorm }) => {
      const rolls = [
        ['nor', 'NORMAL'],
        ['dis', 'DISCENTE'],
        ['ver', 'VERDADEIRO'],
      ].filter(([k]) => r[k]);

      const curPE = availablePE();
      const casts = ritualCasts(r);
      return `
    <div class="rit-card el-${esc(elNorm)}" data-org="rit" data-oi="${i}">
      <div class="rit-main">
        <div class="rit-sigil" title="Elemento: ${esc(elNorm)}">
          <img src="${EL_IMG[elNorm]}" alt="${esc(elNorm)}">
        </div>
        <div class="rit-body">
          <div class="rit-title">
            <span class="rom">${ROM[r.c - 1] || 'I'}</span>
            <h3>${esc(r.n)}</h3>
          </div>
          <div class="rit-rolls">
            ${!rolls.length && ritBonus(r) ? `<div class="roll-col bonus" title="Bônus do ritual"><strong>${esc(ritBonus(r))}</strong><span>BÔNUS</span></div>` : ''}
            ${rolls
              .map(
                ([k, lbl]) => `
              <button class="roll-col" data-a="rroll" data-i="${i}" data-l="${k}" title="Rolar ${lbl}">
                <strong>${esc(r[k].toUpperCase())}</strong>
                <span>${lbl}</span>
              </button>
            `,
              )
              .join('')}
          </div>
        </div>
        <button class="rit-chev" type="button" aria-label="Expandir detalhes">&#8964;</button>
      </div>
      ${orgX('rit', i, r.n)}
      <div class="rit-drawer">
        <div class="rit-meta">
          <span><b>Elemento:</b> ${esc(elNorm)}</span>
          ${r.exec ? `<span><b>Execução:</b> ${esc(r.exec)}</span>` : ''}
          ${r.alc ? `<span><b>Alcance:</b> ${esc(r.alc)}</span>` : ''}
          ${r.alvo ? `<span><b>Alvo:</b> ${esc(r.alvo)}</span>` : ''}
          ${r.dur ? `<span><b>Duração:</b> ${esc(r.dur)}</span>` : ''}
        </div>
        ${r.desc ? `<div class="rit-desc">${esc(r.desc)}</div>` : ''}
        <div class="rit-cast">
          <div class="rit-cast-title">Conjurar</div>
          <div class="cast-grid use-grid" style="--n:${casts.length}" role="group" aria-label="Conjurar">${casts.map(([lbl, pe, lv]) => useBtn({ a: 'conj', i, l: lv, label: lbl, sub: pe + ' PE', low: curPE < pe, cls: 'el-' + esc(elNorm), extra: ` data-pe="${pe}"` })).join('')}</div>
        </div>
      </div>
    </div>`;
    })
    .join('');
}

/* 18-trilhas */
const trackKey = (nex) => `${S.classe}|${S.trilha}|${nex}`;
/* botões "Usar" por trilha, na ordem das habilidades: [PE, rótulo, NEX mínimo, SAN] */
const TRAIL_COST = {
  ...costs,
  Aniquilador: [[], [], [], []],
  Arqueiro: [[], [[2], [3, '+10', 65], [4, '+15', 99]], [[2], [1, 'ataque extra']], []],
  Enxadrista: [[[2]], [[2]], [[3, 'uso extra']], [[8]]],
  Estrategista: [[[2], [3, '+2+INT', 35], [5, '+5+INT', 65]], [[2]], [[5]], [[10]]],
  Pirotécnico: [[[2]], [[2, 'duplo disparo']], [[2, 'em cadeia']], [[5]]],
  'Atirador Silencioso': [[[2]], [[4]], [[3]], [[8]]],
  'Rastreador Noturno': [[[2]], [], [[3]], []],
  'Aríete de Batalha': [[[1]], [[2]], [], [[6]]],
  Retaliador: [[], [[2]], [], [[10]]],
  'Guerreiro de Ringue': [[[1]], [[2]], [[3]], [[6]]],
  Cartomante: [[[1]], [[2]], [[5]], []],
  Receptáculo: [[[2, '', 0, 1]], [[3]], [[3]], [[10]]],
};
const MONST_ELS = ['Sangue', 'Morte', 'Conhecimento', 'Energia'];
let monstPend = '';
function monstElChips() {
  const cur = S.monstEl || '';
  if (cur)
    return `<div class="tec-row" style="margin-bottom:8px"><button class="tec-chip on" disabled aria-pressed="true">${cur}</button></div>`;
  const chips = MONST_ELS.map(
    (el) =>
      `<button class="tec-chip${monstPend === el ? ' on' : ''}" data-a="monsel" data-i="${el}" aria-pressed="${monstPend === el}">${monstPend === el ? 'Confirmar ' + el : el}</button>`,
  ).join('');
  const hint = monstPend
    ? `<div class="rit-desc" style="margin-bottom:6px">Toque de novo em “${monstPend}” para confirmar. Depois de confirmado, o elemento não pode mais ser alterado.</div>`
    : '';
  return `<div class="tec-row" style="margin-bottom:8px">${chips}</div>${hint}`;
}
const MONST_ETAPA = {
  Sangue: 'beber sangue humano',
  Morte: 'inalar cinzas de mortos',
  Conhecimento: 'tatuar palavras que causam medo',
  Energia: 'receber choques de cabos elétricos',
};
function monstDesc(desc, idx) {
  if (idx === 0) {
    if (!S.monstEl) return 'Escolha um elemento.';
    const ln = String(desc)
      .split('\n')
      .find((l) => l.startsWith('• ' + S.monstEl.toUpperCase() + ':'));
    return ln ? ln.slice(2) : '';
  }
  const cur = (S.monstEl || '').toUpperCase();
  desc = String(desc)
    .replace(
      / Escolha um elemento: Sangue, Morte, Conhecimento ou Energia\./,
      S.monstEl ? ` Seu elemento: ${S.monstEl}.` : ' Escolha um elemento.',
    )
    .replace(/ \(Sangue: beber[^)]*\)/, S.monstEl ? ` (por exemplo, ${MONST_ETAPA[S.monstEl]})` : '')
    .replace(
      / Se adquirir afinidade com um elemento, deverá escolher aquele selecionado para esta habilidade\./,
      S.monstEl
        ? ''
        : ' Se adquirir afinidade com um elemento, deverá escolher aquele para esta habilidade.',
    );
  const lines = desc.split('\n');
  const out = [];
  let placed = false;
  for (const ln of lines) {
    if (ln.startsWith('• ')) {
      if (cur && ln.startsWith('• ' + cur + ':')) {
        out.push(ln);
        placed = true;
      }
      continue;
    }
    out.push(ln);
  }
  if (!cur && lines.some((l) => l.startsWith('• '))) {
    const k = out.findIndex((l) => /^(Especial|Transformação)/.test(l));
    const msg = 'Escolha um elemento acima para ver os efeitos.';
    if (k < 0) out.push(msg);
    else out.splice(k, 0, msg);
  } else if (cur && placed) {
    const k = out.findIndex((l) => l.startsWith('• '));
    const mine = out.splice(k, 1)[0];
    const at = out.findIndex((l) => /^(Especial|Transformação)/.test(l));
    if (at < 0) out.push(mine);
    else out.splice(at, 0, mine);
  }
  return out.join('\n');
}
Object.assign(TRAIL_COST, {
  'Comandante de Campo': [[[2]], [[1, 'por aliado']], [[2]], [[5]]],
  Guerreiro: [
    [],
    [[2]],
    [
      [1, 'manobra'],
      [1, 'ataque extra'],
    ],
    [],
  ],
  'Operações Especiais': [[], [[2]], [[5]], []],
  'Tropa de Choque': [[], [[1]], [[2]], []],
  'Atirador de Elite': [[], [[1]], [[2]], []],
  Infiltrador: [[[1]], [], [[3]], [[3]]],
  'Médico de Campo': [[[2], [3, '+1d10', 40], [4, '+2d10', 65], [5, '+3d10', 99]], [[2]], [], [[10]]],
  Negociador: [[[1, 'por alvo']], [[4], [8, '+2d20', 65]], [], [[5]]],
  Técnico: [
    [],
    [[1]],
    [
      [2, 'cat. 0'],
      [4, 'cat. I'],
      [6, 'cat. II'],
      [8, 'cat. III'],
      [10, 'cat. IV'],
    ],
    [
      [3, 'cat. I'],
      [6, 'cat. II'],
      [9, 'cat. III'],
      [12, 'cat. IV'],
    ],
  ],
  Conduíte: [[[2]], [[4]], [], []],
  Flagelador: [[], [[2]], [], []],
  Graduado: [[], [], [], []],
  Intuitivo: [[], [], [], []],
  'Lâmina Paranormal': [[], [], [[2]], []],
});
Object.assign(TRAIL_COST, {
  'Agente Secreto': [[], [[2, 'repetir teste']], [[2]], [[0, '', 0, 5]]],
  Caçador: [[], [], [], []],
  Monstruoso: [[], [], [], []],
});
Object.assign(TRAIL_COST, {
  Bibliotecário: [[[2]], [[2, 'aumentar bônus']], [], []],
  Perseverante: [[[2]], [], [[5]], [[5]]],
  Muambeiro: [[], [], [], [[5]]],
});
Object.assign(TRAIL_COST, {
  Exorcista: [[], [[2, 'repetir teste']], [[2]], []],
  Possuído: [[], [[2]], [], [[6]]],
  Parapsicólogo: [[[2]], [], [[5]], [[5]]],
});
function trackProgressionHtml() {
  const noTrack = !S.trilha || /Sem Trilha|Nenhuma/.test(S.trilha);
  if (noTrack || S.classe === 'Mundano') {
    return '';
  }
  S.trackAbilities = S.trackAbilities || {};
  const liberadas = trailMs()
    .map((nex, i) => ({ nex, i }))
    .filter((x) => Number(S.nex) >= x.nex);
  if (!liberadas.length) return '';
  const pe = availablePE(),
    san = S.cur.san ?? max().san;
  return liberadas
    .map(({ nex, i }) => {
      const attached = S.backupTrail;
      const base =
        attached && attached.classe === S.classe && attached.n === S.trilha && !HB_BUILTIN.has(S.trilha)
          ? attached.hab[i]
          : (EXP_TRILHAS[S.trilha] || [])[i];
      const saved = S.trackAbilities[trackKey(nex)] || {};
      const data =
        saved.name || saved.desc
          ? saved
          : base
            ? { name: `${base[0]} — NEX ${nex}%`, desc: base[1] }
            : {};
      let costs =
        (TRAIL_COST[S.trilha] || [])[i] ||
        [...new Set((data.desc || '').match(/\d+(?= ?PE\b)/g) || [])].map((n) => [+n]);
      if (S.trilha === 'Pirotécnico' && i === 0 && Number(S.nex) >= 40) costs = [[1]];
      const usable = costs.filter((c) => Number(S.nex) >= (c[2] || 0));
      const btns = usable.map(([cPe, lbl, , cSan = 0]) =>
        useBtn({
          a: 'cast',
          i: cPe,
          l: cSan,
          label: lbl && usable.length > 1 ? lbl.charAt(0).toUpperCase() + lbl.slice(1) : 'Usar',
          sub: `${cPe} PE${cSan ? ` · ${cSan} SAN` : ''}`,
          low: false,
          disabled: pe < cPe || san < cSan,
          title: `Gastar ${cPe} PE${cSan ? ` e ${cSan} SAN` : ''}`,
        }),
      );
      const minPe = usable.length ? Math.min(...usable.map((c) => c[0])) : 0;
      return skillCard({
        title: data.name || `Habilidade de ${S.trilha} — NEX ${nex}%`,
        tags: [
          ['Trilha', 't-trilha'],
          ['NEX ' + nex + '%'],
          usable.length
            ? [(usable.length > 1 ? 'a partir de ' : '') + minPe + ' PE', 'pe']
            : ['Passiva', 'pas'],
        ],
        desc:
          S.trilha === 'Monstruoso'
            ? monstDesc(data.desc || '', i)
            : data.desc || 'O texto desta habilidade ainda não está na ficha. Consulte o livro.',
        mid:
          (S.trilha === 'Monstruoso' ? monstElChips() : '') +
          (S.trilha === 'Aniquilador' && nex === 40 ? tecHtml() : ''),
        btns,
      });
    })
    .join('');
}

/* 19-classes */
const CLASS_TIERS = [5, 25, 55, 85];
const tierIdx = (nex) => CLASS_TIERS.filter((t) => nex >= t).length - 1;
const ladder = (arr, nex) => {
  const cur = arr.filter(([n]) => nex >= n).pop();
  return cur ? `<b>NEX ${cur[0]}%: ${cur[1]}</b>` : '';
};
function classAbilitiesHtml() {
  const list = CLASS_ABS[S.classe];
  const nex = Number(S.nex);
  if (!list || nex < 5) return '';
  const pe = availablePE();
  const btn = (cost, lbl, multi) =>
    useBtn({
      a: 'cast',
      i: cost,
      l: 0,
      label: multi ? lbl.charAt(0).toUpperCase() + lbl.slice(1) : 'Usar',
      sub: multi ? `${cost} PE` : `${cost} PE · ${lbl}`,
      disabled: pe < cost,
      title: `Gastar ${cost} PE`,
    });
  const cards = list
    .filter((a) => !a.min || nex >= a.min)
    .map((a) => {
      let meta = '',
        btns = [];
      if (a.tiers) meta += `<div class="cls-tiers">${ladder(a.tiers, nex)}</div>`;
      if (a.pe) {
        if (a.eclet) {
          btns.push(btn(2, 'treinado', true));
          if (nex >= 40) btns.push(btn(4, 'veterano', true));
          if (nex >= 75) btns.push(btn(6, 'expert', true));
        } else {
          const ti = tierIdx(nex);
          for (let j = 0; j <= ti; j++) btns.push(btn(a.pe[j], a.lbl[j], ti > 0));
        }
      }
      return skillCard({
        title: a.n,
        tags: [
          ['Classe', 't-classe'],
          btns.length
            ? [(btns.length > 1 ? 'a partir de ' : '') + a.pe[0] + ' PE', 'pe']
            : ['Passiva', 'pas'],
        ],
        desc: a.desc,
        mid: meta,
        btns,
      });
    })
    .join('');
  return cards;
}

const poderHas = (n) => S.hab.some((h) => habTipo(h) === 'Poder' && habNome(h) === n);

/* 21-grimorio */
function poderReq(r) {
  const parts = [],
    falta = [];
  const nex = Number(S.nex);
  Object.entries(r.a || {}).forEach(([k, v]) => {
    parts.push(`${ATTR_NOME[k]} ${v}`);
    if ((Number(S.attr[k]) || 0) < v) falta.push(1);
  });
  if (r.nex) {
    parts.push(`NEX ${r.nex}%`);
    if (nex < r.nex) falta.push(1);
  }
  (r.t || []).forEach((n) => {
    parts.push(`treinado em ${n}`);
    if (sk(n).t < 1) falta.push(1);
  });
  if (r.tAny) {
    parts.push(`treinado em ${r.tAny.join(' ou ')}`);
    if (!r.tAny.some((n) => sk(n).t >= 1)) falta.push(1);
  }
  if (r.p) {
    parts.push(r.p);
    if (!poderHas(r.p)) falta.push(1);
  }
  return { txt: parts.join(', '), ok: !falta.length };
}
let pwQ = '';
function pwMatches() {
  const q = qNorm(pwQ.trim());
  return (PODERES[S.classe] || [])
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => !q || qNorm(p[0] + ' ' + p[1] + ' ' + poderReq(p[3]).txt).includes(q));
}
function previewCard({ name, badge = '', element = '', detail, action, i, group, owned, blocked, library, select = '' }) {
  const id = 'details-' + ++detailId;
  const label = esc(element ? name + ' · ' + element : name);
  const icon = element ? `<img class="preview-element" src="${EL_IMG[element]}" alt="${esc(element)}">` : '';
  const identity = `${badge ? `<span class="preview-badge">${esc(badge)}</span>` : ''}
    <span class="preview-name">${esc(name)}</span>${icon}`;
  const toggle = `<button type="button" class="preview-toggle" aria-expanded="false"
    aria-label="Detalhes de ${label}" aria-controls="${id}">${action ? '' : identity}${arrowIcon}</button>`;
  const verb = group === 'trilhas' ? 'Usar' : 'Adicionar';
  const target = group === 'trilhas' ? 'na ficha' : 'à ficha';
  const row = action ? `<button type="button" class="preview-item" data-a="${action}" data-i="${esc(i)}"
      ${group ? `data-l="${esc(group)}"` : ''} ${blocked ? 'disabled' : ''}
      aria-label="${blocked ? label + ' · ' + esc(blocked) : verb + ' ' + label + ' ' + target}">
      ${identity}
      ${blocked ? `<span class="preview-state">${esc(blocked)}</span>` : ''}
      ${action === 'catadd' ? `<span class="preview-count">${owned ? '×' + owned : ''}</span>` : ''}
    </button>${toggle}` : toggle + select;
  return `<article class="preview-card${library ? ' hb-card' : ''}${owned ? ' on' : ''}">
    <div class="preview-row">${row}</div>
    <div class="xp-body" id="${id}" inert><div class="xp-in"><div class="xp-pad">${detail}</div></div></div>
  </article>`;
}
// A busca fixa não pode cobrir um resultado alcançado com Tab ou Shift+Tab.
const catalogFilters = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((entries) => {
  for (const { target } of entries) {
    target.parentElement?.style.setProperty('--filters-height', target.offsetHeight + 'px');
  }
});
function catalogModal(title, content) {
  modal(title, content, null, { catalog: true });
  const filters = $('#dlg .cat-top');
  if (filters) catalogFilters?.observe(filters);
}
// Atualize apenas a lista. Recriar os filtros também apagaria a busca e o foco.
function filterCatalog(action, selected, list, html) {
  for (const button of document.querySelectorAll(`#dlg .cat-top [data-a="${action}"]`)) {
    const pressed = (button.dataset.i ?? button.dataset.l) === String(selected);
    button.classList.toggle('on', pressed);
    button.setAttribute('aria-pressed', String(pressed));
  }
  $(list).innerHTML = html();
  $('#dlg .dlg-body').scrollTop = 0;
}
function catalogFeedback(text) {
  const notice = $('#dlg .catalog-notice');
  if (!notice) return;
  notice.textContent = text;
  clearTimeout(notice.expiry);
  notice.expiry = setTimeout(() => { notice.textContent = ''; }, 2400);
}
function previewInfo(...fields) {
  return `<div class="preview-info">${fields.filter(Boolean).map(v => `<span>${esc(v)}</span>`).join('')}</div>`;
}
function previewText(text) {
  return text ? `<p class="preview-text">${esc(text)}</p>` : '';
}
function pwTile(action, i, name, pe, meta, desc, off, tag) {
  return previewCard({ name, action, i, blocked: off && tag,
    detail: previewInfo(pe ? pe + ' PE' : 'Passiva', meta) + previewText(desc) });
}
function poderItemHtml({ p: [n, desc, pe, req, multi], i }) {
  const r = poderReq(req),
    has = !multi && poderHas(n),
    off = has || !r.ok;
  return pwTile(
    'pwradd',
    i,
    n,
    pe,
    r.txt ? 'Requisito: ' + r.txt : '',
    desc,
    off,
    has ? 'Já possui' : !r.ok ? 'Bloqueado' : '',
  );
}

/* ===== Poderes paranormais: busca ===== */
let parQ = '';
function parMatches() {
  const q = qNorm(parQ.trim());
  return PODERES_PARANORMAIS.map((p, i) => ({ p, i })).filter(
    ({ p: [n, el, req, , desc] }) => !q || qNorm([n, el, req, desc].join(' ')).includes(q),
  );
}
function paranormalItemHtml({ p: [n, el, req, pe, desc], i }) {
  const has = S.hab.some((h) => habTipo(h) === 'Paranormal' && habNome(h) === n);
  return pwTile(
    'paradd',
    i,
    n,
    pe,
    el + (req ? ' • Requisito: ' + req : ''),
    desc,
    has,
    has ? 'Já possui' : '',
  );
}

/* ===== Poderes e paranormais numa só janela ===== */
let ppMode = 'all'; /* all | pow | par */
const PP_MODES = [
  ['all', 'Todos'],
  ['pow', 'Classe'],
  ['par', 'Paranormais'],
];
function ppTotal() {
  const np = (PODERES[S.classe] || []).length,
    nz = PODERES_PARANORMAIS.length;
  return ppMode === 'pow' ? np : ppMode === 'par' ? nz : np + nz;
}
function ppCountLabel() {
  if (!pwQ.trim()) return '';
  const np = ppMode === 'par' ? 0 : pwMatches().length,
    nz = ppMode === 'pow' ? 0 : parMatches().length;
  return `${np + nz}/${ppTotal()}`;
}
function ppLista() {
  const pw = ppMode === 'par' ? [] : pwMatches();
  const pr = ppMode === 'pow' ? [] : parMatches();
  if (!pw.length && !pr.length) return pwQ.trim() ? '<div class="cb-empty">Nada encontrado para essa busca.</div>' : '';
  const grp = (t, n) =>
    ppMode === 'all' ? `<div class="cat-group"><span>${t}</span><i>${n}</i></div>` : '';
  return (
    (pw.length ? grp('Classe', pw.length) + pw.map(poderItemHtml).join('') : '') +
    (pr.length ? grp('Paranormais', pr.length) + pr.map(paranormalItemHtml).join('') : '')
  );
}
function ppChips() {
  return PP_MODES.map(
    ([k, l]) =>
      `<button type="button" class="mini-btn${ppMode === k ? ' on' : ''}" data-a="ppmode" data-i="${k}" aria-pressed="${ppMode === k}">${l}</button>`,
  ).join('');
}
function poderesParanormaisCatalogo() {
  return `<div class="cat-top">
      <div class="cat-tabs" id="ppChips" role="group" aria-label="Filtrar por tipo">${ppChips()}</div>
      <input id="ppQ" class="cat-q" type="search" placeholder="Buscar poder…" value="${esc(pwQ)}" aria-label="Buscar poder ou paranormal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
    </div>
    <div class="cat-list cat-grid dlg-grid-2" id="ppList">${ppLista()}</div>`;
}

/* ===== Grimório: busca ===== */
let libQ = '';
function libMatches() {
  const matches = ritualMatcher(libQ);
  return LIB.map((r, i) => ({ r, i })).filter(({ r }) => matches(r));
}
const LIB_TABS = [
  [0, 'Todos'],
  [1, '1º Círculo'],
  [2, '2º Círculo'],
  [3, '3º Círculo'],
  [4, '4º Círculo'],
];
let libC = 0;
let libE = '';
function libEls() {
  return ELEMENTS.map(
    (e) =>
      `<button type="button" class="mini-btn lib-el${libE === e ? ' on' : ''}" aria-pressed="${libE === e}" data-a="libel" data-i="${e}" title="${e}" aria-label="${e}"><img src="${EL_IMG[e]}" alt=""></button>`,
  ).join('');
}
function libChips() {
  return LIB_TABS.map(
    ([k, l]) =>
      `<button type="button" class="mini-btn${libC === k ? ' on' : ''}" aria-pressed="${libC === k}" data-a="libtab" data-i="${k}" aria-label="${l}">${k ? `<span class="circle-long">${l}</span><span class="circle-short">${['I', 'II', 'III', 'IV'][k - 1]}</span>` : l}</button>`,
  ).join('');
}
function ritualPreview(r) {
  const costs = ritualCasts(r).map(([label, pe, k]) =>
    label + ' · ' + pe + ' PE' + (r[k] ? ' · ' + r[k] : ''));
  return previewInfo(r.el, r.c + 'º círculo', r.exec, r.alc, r.alvo, r.dur, ritBonus(r)) +
    previewInfo(...costs) + previewText(r.desc);
}
function libLista() {
  const rows = libMatches().filter(({ r }) => (!libC || r.c === libC) && (!libE || r.el === libE || r.secondary === libE));
  if (!rows.length) return '<div class="cb-empty" role="status">Nenhum ritual encontrado. Revise a busca ou os filtros.</div>';
  const tile = ({ r, i }) => previewCard({
    name: r.n, i, action: 'add', badge: ROM[r.c - 1],
    element: r.el,
    detail: ritualPreview(r),
  });
  return [1, 2, 3, 4]
    .map((c) => {
      const items = rows
        .filter(({ r }) => r.c === c)
        .sort((a, b) => a.r.n.localeCompare(b.r.n, 'pt-BR'));
      return items.length
        ? `<div class="cat-group"><span>${c}º Círculo</span><i>${items.length}</i></div>${items.map(tile).join('')}`
        : '';
    })
    .join('');
}
function grimorioCatalogo() {
  return `<div class="cat-top">
      <input id="libQ" class="cat-q" type="search" placeholder="Nome, elemento, círculo" value="${esc(libQ)}" aria-label="Buscar ritual por nome, elemento ou círculo" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
      <div class="cat-tabs lib-tabs" id="libChips" role="group" aria-label="Filtrar por círculo">${libChips()}</div>
      <div class="cat-tabs lib-els" id="libEls" role="group" aria-label="Filtrar por elemento">${libEls()}</div>
    </div>
    <div class="cat-list cat-grid dlg-grid-2" id="libList">${libLista()}</div>`;
}

function defTotal() {
  let armor=0,shield=0;
  for(const item of S.inv) {
    const name=loadName(item.n);
    const bonus=(item.mods?.includes('Reforçada')?2:0)+(item.maldicoes||[]).filter(n=>['Cinética','Letárgica'].includes(n)).length*2;
    if(name.startsWith('protecao leve')) armor=Math.max(armor,5+bonus);
    if(name.startsWith('protecao pesada')) armor=Math.max(armor,10+bonus);
    if(name.startsWith('escudo')) shield=Math.max(shield,2+bonus);
  }
  const loadPenalty = loadDetails().overloaded ? 5 : 0;
  return (
    10 +
    (Number(S.attr.AGI) || 0) +
    Math.max(Number(S.def)||0,armor+shield) +
    (S.origem === 'Policial' ? 2 : 0) -
    condMax('def') -
    loadPenalty
  );
}

function sectionAction(action, label, description, group = '') {
  return `<button type="button" class="sec-add" data-a="${action}"${group ? ` data-l="${group}"` : ''}
    aria-haspopup="dialog" aria-label="${esc(description)}" title="${esc(description)}">${label}</button>`;
}

const secHead = (t, n, btn = '') =>
  `<div class="sec-hd"><span>${t}</span>${n > 0 ? `<i>${n}</i>` : ''}${btn}</div>`;

const ordBlocks = (key, blocks) => {
  const keys = Object.keys(blocks);
  const o = (Array.isArray(S[key]) ? S[key] : [])
    .flatMap((k) => (k === 'rtop' ? ['rsearch', 'rdt'] : [k]))
    .filter((k, i, a) => keys.includes(k) && a.indexOf(k) === i);
  keys.forEach((k) => {
    if (!o.includes(k)) o.push(k);
  });
  return o.map((k) => blocks[k]).join('');
};

const isMixed = () => Array.isArray(S.cbMix) && S.cbMix.includes('arm') && S.cbMix.includes('itens');

/* 22-painel-rituais */
function ritualPanel() {
  const graduadoDt = S.classe === 'Ocultista' && S.trilha === 'Graduado' && S.nex >= 65 ? 5 : 0;
  const dtTotal = 10 + peLimit() + (Number(S.attr.PRE) || 0) + (Number(S.dt) || 0) + graduadoDt;
  const rB = {};
  rB.rsearch = `<div class="cb-blk" data-blk="rsearch">
      <div class="rit-top">
        <div class="rit-controls">
          <div class="search-box rit-search${q ? ' has-q' : ''}" role="search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
            <input id="q" type="search" placeholder="Buscar ritual…" value="${esc(q)}" aria-label="Buscar ritual" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
            <span class="rs-count" id="qCount" aria-live="polite">${ritCountLabel()}</span>
            <button type="button" class="rs-clear" id="qClear" aria-label="Limpar busca" title="Limpar busca"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button>
          </div>
        </div>
      </div></div>`;
  rB.rdt = `<div class="cb-blk" data-blk="rdt">
      <div class="rit-top">
        <div class="dt-ctl">
          <div class="dt-box" title="10 + Limite de PE/Turno (${peLimit()}) + Presença (${S.attr.PRE}) + Bônus (${(Number(S.dt) || 0) >= 0 ? '+' : ''}${Number(S.dt) || 0})${graduadoDt ? ' + Graduado (+5)' : ''}">
            <div class="dt-row">
              <button type="button" class="dt-step" data-a="dtstep" data-i="-1" aria-label="Diminuir DT de rituais">&minus;</button>
              <strong>${dtTotal}</strong>
              <button type="button" class="dt-step" data-a="dtstep" data-i="1" aria-label="Aumentar DT de rituais">+</button>
            </div>
            <span>DT de Rituais</span>
          </div>
        </div>
      </div></div>`;
  rB.rfil = `<div class="cb-blk" data-blk="rfil">
      <div class="rit-fil">
        <div class="rf-row">
          <span class="rf-lbl">Elemento</span>
          <div class="rf-grid rf-el" role="group" aria-label="Elemento">
            ${ELEMENTS.map(
              (e) => `
              <button class="rf-chip${fe === e ? ' on' : ''}" data-a="fe" data-i="${e}" title="Filtrar: ${e}" aria-label="${e}" aria-pressed="${fe === e}">
                <img src="${EL_IMG[e]}" alt="">
              </button>
            `,
            ).join('')}
          </div>
        </div>
        <div class="rf-row">
          <span class="rf-lbl">Círculo</span>
          <div class="rf-grid rf-ci" role="group" aria-label="Círculo">
            ${ROM.map(
              (r, idx) => `
              <button class="rf-chip${fc === idx + 1 ? ' on' : ''}" data-a="fc" data-i="${idx + 1}" title="${idx + 1}º Círculo" aria-label="${idx + 1}º Círculo" aria-pressed="${fc === idx + 1}">
                <b>${r}</b>
              </button>
            `,
            ).join('')}
          </div>
        </div>
        ${fe || fc ? '<button class="rf-clear" data-a="fclr">Limpar filtros</button>' : ''}
      </div></div>`;
  rB.rlist = `<div class="cb-blk" data-blk="rlist">
      ${secHead('Rituais', S.rit.length, sectionAction('lib', 'Grimório', 'Grimório de rituais'))}
      <div class="rl-list" id="rl">${ritList()}</div></div>`;
  return `<div class="panel-scroll cb-col cb-row" data-ord="ritOrder" data-cnt="4">${ordBlocks('ritOrder', rB)}</div>`;
}

/* 23-painel-habilidades */
function abilityPanel() {
  const hClsRaw = classAbilitiesHtml();
  const hTrRaw = S.classe === 'Mundano' || Number(S.nex) < 10 ? '' : trackProgressionHtml();
  const pwBtn = PODERES[S.classe]
    ? sectionAction('pwrlib', 'Adicionar', 'Adicionar poderes de classe ou paranormais')
    : '';
  const present = { hcls: !!hClsRaw, htr: !!hTrRaw, hpow: true };
  /* mistura livre: qualquer bloco com qualquer bloco; o resultado não depende de quem foi arrastado sobre quem */
  let hMix = Array.isArray(S.habMix)
    ? S.habMix
    : Array.isArray(S.habMerge) && S.habMerge.length
      ? [...S.habMerge, 'hpow']
      : [];
  hMix = HAB_KEYS.filter((k) => hMix.includes(k) && present[k]);
  if (hMix.length < 2) hMix = [];
  const hHost = hMix.length ? hMix[hMix.length - 1] : '';
  const hpowBody = (mgHtml) => `${
    S.hab.length
      ? `
        <div class="hab2-bar">
          <div class="search-box rit-search${hq ? ' has-q' : ''}" role="search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
            <input id="hq" type="search" placeholder="Buscar habilidade…" value="${esc(hq)}" aria-label="Buscar habilidade" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
            <span class="rs-count" id="hCount" aria-live="polite">${habCountLabel()}</span>
            <button type="button" class="rs-clear" id="hClear" aria-label="Limpar busca" title="Limpar busca"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button>
          </div>
        </div>
        <div class="hab2-chips" role="group" aria-label="Filtrar habilidades">
          ${[
            ['all', 'Todas'],
            ['ativa', 'Ativas'],
            ['passiva', 'Passivas'],
            ['origem', 'Origem'],
          ]
            .map(
              ([k, l]) =>
                `<button class="hab2-chip${hf === k ? ' on' : ''}" data-a="hfil" data-i="${k}" aria-pressed="${hf === k}">${l}</button>`,
            )
            .join('')}
        </div>`
      : ''
  }
        ${mgHtml}
        ${
          S.origem === 'Profetizado'
            ? `<div class="hab2 ativa">
          <div class="hab2-top"><div class="hab2-tit"><h4>Luta ou Fuga</h4>
          <div class="hab2-tags"><span class="hab2-tag pe">${temporaryPE()} PE temporários</span></div></div></div>
          <p>Escolha a perícia ligada à premonição. Ao reconhecer um sinal, ative o bônus. Os PE temporários são gastos primeiro.</p>
          ${makeCsel({ key: 'premonitionSkill', val: S.premonitionSkill || '', options: SK.map(([n]) => n).filter((n) => n !== 'Vontade'), placeholder: 'Perícia da premonição' })}
          ${useGrid([useBtn({ a: 'premonition', label: S.scenePE == null ? 'Sinal da premonição' : 'Encerrar cena', sub: S.scenePE == null ? '+2 PE temporários' : 'Remover PE temporários' })])}
        </div>`
            : ''
        }
        <div id="hl">${habList()}</div>`;
  const rawOf = { hcls: hClsRaw, htr: hTrRaw };
  const hB = {};
  /* ordem padrão: Habilidades e poderes na frente; a ordem salva pelo usuário (S.habOrder) continua valendo */
  ['hpow', 'hcls', 'htr'].forEach((k) => {
    if (!present[k]) return;
    if (hMix.length && k === hHost) {
      const sub = hMix
        .filter((m) => m !== k)
        .map((m) => `<div class="mg-grp" data-mg="${m}">${rawOf[m]}</div>`)
        .join('');
      const hasPow = hMix.includes('hpow');
      const head = hasPow
        ? secHead('Habilidades e poderes', S.hab.length || null, pwBtn)
        : secHead('Classe e trilha');
      hB[k] =
        `<div class="cb-blk" data-blk="${k}">${head}${hasPow ? hpowBody(sub) : `${sub}${rawOf[k]}`}</div>`;
    } else if (!hMix.includes(k)) {
      if (k === 'hcls')
        hB.hcls = `<div class="cb-blk" data-blk="hcls">${secHead('Habilidades de classe')}${hClsRaw}</div>`;
      else if (k === 'htr')
        hB.htr = `<div class="cb-blk" data-blk="htr">${secHead('Progressão da trilha')}${hTrRaw}</div>`;
      else
        hB.hpow = `<div class="cb-blk" data-blk="hpow">${secHead('Habilidades e poderes', S.hab.length || null, pwBtn)}${hpowBody('')}</div>`;
    }
  });
  return `<div class="panel-scroll cb-col" data-ord="habOrder" data-cnt="${Object.keys(hB).length}">${ordBlocks('habOrder', hB)}</div>`;
}

/* 24-painel-anotacoes */
function notesPanel() {
  const anotCard = ({ a, i }) => {
    const longo = anotHasImg(a) || anotLong(a.desc),
      aberta = openAnot.has(a);
    return `
          <div class="item-card hab-card anot-card${a.pin ? ' pinned' : ''}" data-org="anot" data-oi="${i}">
            <div class="item-top">
              <h4>${a.pin ? '<i class="pin-ico" aria-label="Fixada"></i>' : ''}${esc(a.n)}</h4>
            </div>
            ${a.desc ? `<div class="rit-desc anot-desc${anotHasImg(a) ? ' has-img' : ''}${longo && !aberta ? ' clamp' : ''}">${anotHtml(a)}</div>${longo ? `<button class="anot-more" data-a="anotmore" data-i="${i}" aria-expanded="${aberta}">${aberta ? 'Ler menos' : 'Ler mais'}</button>` : ''}` : ''}
            <div class="rit-actions">
              <span style="flex:1"></span>
              <button class="mini-btn${a.pin ? ' on' : ''}" data-a="pinanot" data-i="${i}">${a.pin ? 'Desafixar' : 'Fixar'}</button>
              <button class="mini-btn" data-a="edit" data-l="anot" data-i="${i}">Editar</button>
            </div>
            ${orgX('anot', i, a.n)}
          </div>
        `;
  };
  const aAll = S.anot.map((a, i) => ({ a, i }));
  const aPin = aAll.filter((x) => x.a.pin),
    aRest = aAll.filter((x) => !x.a.pin);
  const aB = {};
  if (aPin.length && aRest.length)
    aB.apin = `<div class="cb-blk" data-blk="apin">${secHead('Fixadas', aPin.length)}${aPin.map(anotCard).join('')}</div>`;
  const aMain = aPin.length && aRest.length ? aRest : [...aPin, ...aRest];
  aB.alist = `<div class="cb-blk" data-blk="alist">${secHead('Anotações', S.anot.length, sectionAction('new', 'Adicionar', 'Adicionar anotação', 'anot'))}${aMain.map(anotCard).join('')}</div>`;
  return `<div class="panel-scroll cb-col" data-ord="anotOrder" data-cnt="${Object.keys(aB).length}">${ordBlocks('anotOrder', aB)}</div>`;
}

/* 25-painel-combate */
function weaponCard(w, i) {
  const canFavorite = S.trilha === 'Aniquilador' && S.nex >= 10;
  const fav = canFavorite && S.favArm === w.n;
  const esp = loadItemSpaces(w);
  const info = weaponInfo(w);
  const ammo = ammoState(w);
  return `
      <article class="wp-card tam-g${fav ? ' fav' : ''}" data-org="arm" data-oi="${i}" tabindex="0">
        <div class="wp-top">
          <span class="inv-medal" title="Categoria ${esc(catEf(w))}${Array.isArray(w.mods) && w.mods.length ? ` (+${w.mods.length} melhoria${w.mods.length > 1 ? 's' : ''})` : ''}"><small>Cat.</small><b>${esc(catEf(w)) || '–'}</b></span>
          <div class="inv-card-title">
            <h4>${esc(w.n)}</h4>
            <div class="inv-chips">
              <span class="inv-chip">${esc(w.sk)}${info.hit ? ' +' + info.hit : ''}</span>${info.agile ? '<span class="inv-chip">Ágil</span>' : ''}
              ${ammo ? `<span class="inv-chip">${esc(ammo.m)} · Reserva ${ammoReserve(ammo.m)}</span>` : ''}
              <span class="inv-chip">Crít ${esc(info.crit)}</span>${info.range != null ? `<span class="inv-chip">${info.range && info.range !== '—' ? esc(info.range) : 'Corpo a corpo'}</span>` : ''}${w.tipo ? `<span class="inv-chip">${esc(TIPO_DANO[w.tipo] || w.tipo)}</span>` : ''}
            </div>
          </div>
        </div>
        ${gearRow(w,i,'arm',fmtLoad(esp),esc,S,LIB)}
        ${bayonetControl(w, i)}
        <div class="cb-rolls">
          ${attackControl(i, info)}
          <button class="cb-roll" data-a="dano" data-i="${i}"><b>${esc((info.dice + info.extra).toUpperCase())}</b><i>Dano</i></button>
          <button class="cb-roll" data-a="crit" data-i="${i}"><b>Crítico</b><i>${esc(info.crit)}</i></button>
        </div>
        ${ammoHtml(w, i)}
        ${
          canFavorite
            ? `<footer>
          ${fav ? `<small class="fav-note">Categoria −${S.nex >= 99 ? 3 : S.nex >= 45 ? 2 : 1}${S.nex >= 99 ? ', +2 ameaça, +1 dado' : ''}</small>` : ''}
          <span style="flex:1"></span>
          <button class="mini-btn${fav ? ' on' : ''}" data-a="favarm" data-i="${i}">${fav ? 'Favorita' : 'Favoritar'}</button>
        </footer>`
            : ''
        }
        ${orgX('arm', i, w.n)}
      </article>`;
}
function inventoryCard(it, i) {
  const esp = loadItemSpaces(it);
  const isAmmo = isInventoryAmmo(it);
  return `
      <article class="inv-card item-card tam-g" data-cat="${esc(invRank(it))}" data-org="inv" data-oi="${i}" tabindex="0">
        <div class="inv-card-top">
          <span class="inv-medal" title="Categoria ${esc(invRank(it))}"><small>Cat.</small><b>${esc(invRank(it)) || '–'}</b></span>
          <div class="inv-card-title">
            <h4>${esc(it.n)}</h4>
            <div class="inv-chips">

              ${isMilitaryBackpack(it) ? '<span class="inv-chip" title="Bônus de carga não cumulativo">+2 de capacidade</span>' : ''}
            </div>
          </div>
        </div>
        ${gearRow(it,i,'inv',fmtLoad(esp),esc,S,LIB)}
        ${itemUsesHtml(it, i)}
        ${!isAmmo && it.desc ? `<p class="inv-desc">${esc(gearDescription(it))}</p>` : ''}
        ${orgX('inv', i, it.n)}
      </article>`;
}
function combatPanel() {
  const oriDefBonus = S.origem === 'Policial' ? 2 : 0;
  const def = defTotal();
  const bloq = sk('Fortitude').t ? tot('Fortitude') : '–';
  const esq = sk('Reflexos').t ? def + tot('Reflexos') : '–';
  const load = loadDetails();
  const used = load.used,
    cap = load.cap;
  const over = load.overloaded,
    excessive = load.excessive;
  const lim = PAT[S.patente] || [0, 2, 0, 0, 0];
  const loadStatus = excessive
    ? `Acima do máximo (${fmtLoad(load.maximum)})`
    : over
      ? 'Sobrecarregado (−5 / −3m)'
      : 'Dentro do limite';
  const pctLoad = cap > 0 ? Math.min(100, (used / cap) * 100) : 0;

  const armas = S.arm.map(weaponCard).join('');
  const cats = ['I', 'II', 'III', 'IV']
    .map((c, idx) => {
      const qCat = S.inv.filter((it) => invRank(it) === c).length + S.arm.filter((w) => catEf(w) === c).length;
      const maxCat = lim[idx + 1];
      const ov = qCat > maxCat;
      const full = maxCat > 0 && qCat === maxCat;
      const pct = maxCat > 0 ? Math.min(100, (qCat / maxCat) * 100) : qCat > 0 ? 100 : 0;
      return `<div class="inv-cat${ov ? ' over' : ''}${full ? ' full' : ''}${maxCat === 0 && !qCat ? ' off' : ''}" title="Categoria ${c}: ${qCat} de ${maxCat} permitidos">
        <span class="inv-cat-n"><small>Cat.</small>${c}</span><em>${qCat}<i>/${maxCat}</i></em><div class="inv-cat-meter"><div style="width:${pct}%"></div></div>
      </div>`;
    })
    .join('');

  const itens = S.inv.map(inventoryCard).join('');
  const blocks = {};
  blocks.def = `<div class="cb-blk cb-statblk" data-blk="def">
        <div class="cb-stat" title="10 + AGI + Proteção${oriDefBonus ? ' + Patrulha (+2)' : ''}${over ? ' − Sobrecarga (5)' : ''} − Condições">
          <small>Defesa</small><strong>${def}</strong>
          <em>Prot. +${inp('def', S.def, 'type="number" aria-label="Proteção"')}</em>
        </div></div>`;
  blocks.bloq = `<div class="cb-blk cb-statblk" data-blk="bloq">
        <div class="cb-stat" title="Requer treino em Fortitude">
          <small>Bloqueio</small><strong>${bloq}</strong><em>Redução de dano</em>
        </div></div>`;
  blocks.esq = `<div class="cb-blk cb-statblk" data-blk="esq">
        <div class="cb-stat" title="Defesa + Reflexos (requer treino em Reflexos)">
          <small>Esquiva</small><strong>${esq}</strong><em>Defesa + Reflexos</em>
        </div></div>`;

  const catalogButton = (group) => {
    const title = isMixed() ? 'Catálogo de armas e inventário'
      : group === 'arm' ? 'Catálogo de armas' : 'Catálogo de itens';
    return sectionAction('cat', 'Catálogo', title, group);
  };
  const combatPart = (key, mixed = false) => {
    const isArm = key === 'arm';
    const title = isArm ? 'Armas' : 'Inventário';
    const count = isArm ? S.arm.length : S.inv.length;
    const grid = `<div class="org-grid">${isArm ? armas : itens}</div>`;
    if (mixed) return `<div class="mg-grp combat-part" data-mg="${key}">${grid}</div>`;
    const head = secHead(title, count, catalogButton(isArm ? 'arm' : 'all')).replace(
      'class="sec-hd"',
      'class="sec-hd combat-grip"',
    );
    return `<div class="cb-blk combat-part" data-blk="${key}">${head}${grid}</div>`;
  };
  blocks.arm = combatPart('arm');
  blocks.itens = combatPart('itens');

  blocks.load = `<div class="cb-blk" data-blk="load">
      <div class="inv-load">
        <div class="inv-load-top">
          <div class="inv-load-n">
            <small>Carga</small>
            <strong class="${excessive ? 'over' : over ? 'warn' : ''}">${fmtLoad(used)}<i>/${fmtLoad(cap)}</i></strong>
          </div>
          <div class="inv-pat"><small>Patente</small>${makeCsel({ key: 'patente', val: S.patente, options: Object.keys(PAT), variant: 'csel-strip' })}</div>
        </div>
        <div class="inv-load-meta"><span>Máx. <b>${fmtLoad(load.maximum)}</b></span><span>Armas ${fmtLoad(load.usedArm)}</span><span>Itens ${fmtLoad(load.usedItems)}</span></div>
        ${over ? `<div class="inv-status-row"><span class="inv-status ${excessive ? 'bad' : 'warn'}">${loadStatus}</span></div>` : ''}
        <div class="inv-bar"><div class="${excessive ? 'over' : over ? 'warn' : ''}" style="width:${pctLoad}%"></div></div>
        <div class="inv-cats">${cats}</div>
      </div></div>`;

  const cbMixed = isMixed();
  if (cbMixed) {
    blocks.arm = `<div class="cb-blk combat-group" data-blk="arm">
        ${secHead('Armas e Inventário', S.arm.length + S.inv.length, catalogButton('all')).replace('class="sec-hd"', 'class="sec-hd combat-grip"')}
        ${combatPart('arm', true)}${combatPart('itens', true)}
      </div>`;
  }

  const CB_DEF = ['def', 'bloq', 'esq', 'load', 'arm', 'itens'];
  const saved = Array.isArray(S.cbOrder) ? S.cbOrder : [];
  const cbOrd = saved
    .flatMap((k) => (k === 'hud' ? ['def', 'bloq', 'esq'] : [k === 'invh' ? 'itens' : k]))
    .filter((k, i, a) => CB_DEF.includes(k) && a.indexOf(k) === i);
  CB_DEF.forEach((k) => {
    if (!cbOrd.includes(k)) cbOrd.push(k);
  });
  const cbShow = cbOrd.filter((k) => !cbMixed || k !== 'itens');
  return `<div class="panel-scroll com-inv cb" data-ord="cbOrder" data-cnt="${cbShow.length}">${cbShow.map((k) => blocks[k]).join('')}</div>`;
}

/* 26-abas */
const panelTabs = [
  ['com', 'COMBATE', combatPanel],
  ['hab', 'HABILIDADES', abilityPanel],
  ['rit', 'RITUAIS', ritualPanel],
  ['anot', 'ANOTAÇÕES', notesPanel],
];
const tabPosition = (id) => panelTabs.findIndex(([key]) => key === id);
function right() {
  // Compatibilidade com a antiga aba de inventário.
  if (tab === 'inv') tab = 'com';
  const position = tabPosition(tab);
  const body = position < 0 ? '' : panelTabs[position][2]();
  return `
  <section class="col-right ${pSec === 'right' ? 'p-active' : ''}">
    <div class="main-tabs" style="--i:${Math.max(0, position)}"><i class="mt-ind" aria-hidden="true"></i>
      ${panelTabs.map(([k, lbl]) => `<button data-a="tab" aria-pressed="${tab === k}" data-i="${k}" class="${tab === k ? 'on' : ''}">${lbl}</button>`).join('')}
    </div>
    ${body}
  </section>`;
}

/* 27-navegacao */
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function motionDuration() {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--motion-ui')) || 180;
}
function slideTabs(nav, content, previous, current, distance) {
  if (reducedMotion.matches || $('#portal.still')) return;
  const easing = 'cubic-bezier(.22,.8,.3,1)';
  const duration = motionDuration();
  const indicator = document.querySelector(nav + ' .mt-ind');
  const pane = document.querySelector(content);
  if (indicator?.animate) {
    const offset = (previous - current) * indicator.offsetWidth;
    indicator.animate([{ transform: `translateX(${offset}px)` }, { transform: 'none' }], {
      duration,
      easing,
    });
  }
  const delta = current > previous ? distance : -distance;
  pane?.animate?.(
    [
      { opacity: 0, transform: `translateX(${delta}px)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration, easing },
  );
}

function selectTraining(trained) {
  if (trained === only) return;
  const focus = document.activeElement?.closest('.sub-tabs-sk');
  const previous = Number(only);
  pSec = 'mid';
  only = trained;
  render(['mid']);
  if (focus) $('.sub-tabs-sk .on')?.focus({ preventScroll: true });
  slideTabs('.sub-tabs.sub-tabs-sk', '#sc', previous, Number(trained), 12);
}

function selectActionPanel(key) {
  if (key === tab || tabPosition(key) < 0) return;
  const focus = document.activeElement?.closest('.main-tabs');
  const previous = tabPosition(tab);
  pSec = 'right';
  tab = key;
  render(['right']);
  if (focus) $('.main-tabs .on')?.focus({ preventScroll: true });
  slideTabs('.main-tabs', '.col-right > .panel-scroll', previous, tabPosition(key), 12);
}

/* 28-renderizacao */
let compactMode = false;
function pulse() {
  if (reducedMotion.matches || $('#portal.still') || !matchMedia('(pointer: coarse)').matches) return;
  try {
    navigator.vibrate?.(12);
  } catch {
    // A política do navegador pode bloquear a vibração sem impedir a ação.
  }
}

function updateFsIcon() {
  const ico = $('#fsIco');
  const btn = $('#fsBtn');
  if (!ico || !btn) return;
  const isFs = compactMode || !!(document.fullscreenElement || document.webkitFullscreenElement);
  $('.stage').classList.toggle('immersive', isFs);
  btn.setAttribute('aria-pressed', String(isFs));
  btn.classList.toggle('active', isFs);
  btn.title = isFs ? 'Sair do modo imersivo' : 'Tela cheia';
  btn.setAttribute('aria-label', btn.title);
  ico.innerHTML = isFs
    ? '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>'
    : '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>';
}

// Transição entre seções vizinhas.
function enterAnim(el, dir) {
  if (!el) return;
  if (dir && el.animate && !reducedMotion.matches && !$('#portal.still')) {
    el.animate(
      [
        { opacity: 0, transform: `translateX(${dir * 28}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: motionDuration(), easing: 'cubic-bezier(.22,.8,.3,1)' },
    );
  }
}
const sections = { left, mid: skills, right };
const scrollMemory = new Map();
let currentAgent;
function scrollPanel(section) {
  return section.querySelector('.panel-scroll, .sk-scroll') || section;
}
function rememberScroll() {
  for (const section of document.querySelectorAll('#app > section')) {
    if (section.offsetHeight) scrollMemory.set(section.dataset.position, scrollPanel(section).scrollTop);
  }
}
function restoreScroll() {
  for (const section of document.querySelectorAll('#app > section')) {
    if (section.offsetHeight)
      scrollPanel(section).scrollTop = scrollMemory.get(section.dataset.position) ?? 0;
  }
}
function syncSections() {
  const stage = $('.stage');
  const current = stage.dataset.view === 'dual' && pSec === 'left' ? 'right' : pSec;
  stage.dataset.section = $('#pnav').dataset.sec = current;
  for (const btn of document.querySelectorAll('#pnav button')) {
    const on = btn.dataset.i === current;
    btn.classList.toggle('on', on);
    if (on) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
    $('#app > .col-' + btn.dataset.i)?.classList.toggle('p-active', on);
  }
}
function selectSection(name) {
  const keys = Object.keys(sections);
  if (!keys.includes(name)) return;
  const from = $('#pnav').dataset.sec;
  pSec = name;
  if (name === from) return;
  closeCsel();
  rememberScroll();
  syncSections();
  restoreScroll();
  fitNotePreviews();
  enterAnim($('#app > .col-' + name), Math.sign(keys.indexOf(name) - keys.indexOf(from)));
}
bindSwipe($('.stage'), (el) => {
  const stage = $('.stage');
  if (stage.inert || stage.dataset.view !== 'single' || activeCselId ||
      el.closest('input, textarea, select, [contenteditable], [data-org], .res-row, .csel, .attr-node, .avatar, .xp-card')) return;
  const nav = el.closest('.main-tabs, .sub-tabs-sk');
  if (nav) {
    const tabs = [...nav.querySelectorAll('button')];
    const index = tabs.findIndex(button => button.classList.contains('on'));
    return { target: nav, commit: step => tabs[index + step]?.click() };
  }
  if (!el.closest('#pnav, #app') || el.closest('button:not([data-a=psec])')) return;
  const keys = Object.keys(sections);
  const index = keys.indexOf(stage.dataset.section);
  return { target: $('#app > .p-active'), commit: step => {
    if (keys[index + step]) selectSection(keys[index + step]);
  } };
});
bindSwipe($('#archiveGrid'), (el) => {
  const card = el.closest('.agent-entry');
  if (!card || innerWidth > 740 || el.closest('button, details')) return;
  return { target: card, leftOnly: true, commit: () => card.querySelector('.agent-options').click() };
});

const readBar = (el) => [el.style.getPropertyValue('--fill'), el.style.getPropertyValue('--sat')];
function paintBar(el, [fill, saturation]) {
  el.style.setProperty('--fill', fill);
  el.style.setProperty('--sat', saturation);
}
function animateBars(previous) {
  const changed = [];
  for (const el of document.querySelectorAll('#app .res-bar[data-k]')) {
    const start = previous.get(el.dataset.k);
    if (!start?.[0]) continue;
    const end = readBar(el);
    if (start[0] === end[0] && start[1] === end[1]) continue;
    if (Number(start[1]) === 0 || Number(end[1]) === 0) continue;
    paintBar(el, start);
    changed.push([el, end]);
  }
  if (!changed.length) return;
  void document.body.offsetWidth;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      for (const [el, end] of changed) paintBar(el, end);
    }),
  );
}
function fitNotePreviews() {
  document.querySelectorAll('#app .anot-desc.clamp:not(.has-img)').forEach((d) => {
    if (d.offsetParent === null || d.scrollHeight > d.clientHeight + 1) return;
    d.classList.remove('clamp');
    d.nextElementSibling?.classList.contains('anot-more') && d.nextElementSibling.remove();
  });
}
function updateAgentTitle(name) {
  $('#agentTitle').textContent = String(name).trim() || 'Ficha';
}
function render(parts = Object.keys(sections)) {
  const app = $('#app');
  const switched = currentAgent !== S;
  if (switched) {
    currentAgent = S;
    cancelPendingEdit();
    openAnot = new WeakSet();
    resetCards();
    scrollMemory.clear();
    parts = Object.keys(sections);
    only = false;
    q = hq = fe = '';
    hf = 'all';
    fc = 0;
    monstPend = '';
  }
  updateAgentTitle(S.personagem || "");
  updateCatalogEntries(S);
  closeCsel();
  applyAppearance();
  updateFsIcon();
  const active = !switched && app.contains(document.activeElement) ? document.activeElement : null;
  const focusKey = active?.dataset.k;
  // Ações repetíveis são recriadas junto com os totais. Preserve o controle exato.
  const repeat = active?.matches('.star-btn, .res-step') && active.matches(':focus-visible');
  if (!switched) rememberScroll();
  const previous = new Map();
  if (!switched && parts.includes('left')) {
    for (const el of app.querySelectorAll('.res-bar[data-k]')) previous.set(el.dataset.k, readBar(el));
  }
  const positions = { left: 'profile', mid: only ? 'trained' : 'skills', right: tab };
  const template = document.createElement('template');
  for (const key of parts) {
    const old = app.querySelector('.col-' + key);
    if (key === 'mid') skillGutter?.disconnect();
    if (old) for (const el of old.querySelectorAll('[data-csel]')) delete CSEL_REG[el.dataset.csel];
    template.innerHTML = sections[key]().trim();
    const pane = template.content.firstElementChild;
    pane.dataset.position = positions[key];
    if (key === 'right') prepareCards(pane);
    if (old) old.replaceWith(pane);
    else app.append(pane);
    if (key === 'mid') skillGutter?.observe($('#sc'));
  }
  syncSections();
  if (previous.size) animateBars(previous);
  fitNotePreviews();
  restoreScroll();
  if (focusKey) app.querySelector(`[data-k="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
  if (repeat && !active.isConnected) {
    const { a, i } = active.dataset;
    const target = app.querySelector(`[data-a="${a}"][data-i="${CSS.escape(i)}"]`);
    // Ao remover a última perícia treinada, o filtro continua acessível.
    (target || (a === 'train' ? $('.sub-tabs-sk .on') : null))?.focus({ preventScroll: true });
  }
}

/* 29-melhorias */
const AM = ['Nenhuma', 'Balas curtas', 'Balas longas', 'Cartuchos', 'Combustível', 'Flechas', 'Foguete'];
/* ===== Modificações de armas (livro, tabela 3.5) ===== */
const MOD_ARMA = [
  ['Alongada', '+2 nos testes de ataque'],
  ['Calibre Grosso', '+1 dado do mesmo tipo de dano (exige munição de calibre grosso)'],
  ['Certeira', '+2 nos testes de ataque'],
  ['Contrapeso', 'Anula a penalidade em testes de ataque por disparar rajadas (armas automáticas)'],
  ['Cruel', '+2 nas rolagens de dano'],
  ['Discreta', '−1 espaço ocupado, +5 em Crime para ser ocultada e permite teste destreinado'],
  ['Dura-Dura', '+1 no multiplicador de crítico (só balas curtas e longas)'],
  ['Explosiva', '+2d6 de dano (só balas curtas e longas)'],
  ['Ferrolho Automático', 'A arma se torna automática'],
  ['Mira Laser', '+2 na margem de ameaça'],
  ['Mira Telescópica', '+1 categoria de alcance e permite Ataque Furtivo em qualquer alcance'],
  ['Perigosa', '+2 na margem de ameaça'],
  ['Silenciador', '−10 na penalidade em Furtividade para se esconder no mesmo turno em que atacou'],
  ['Tática', 'Pode sacar a arma como uma ação livre'],
  ['Visão de Calor', 'Ignora qualquer camuflagem do alvo ao disparar'],
];
const catNum = (c) => ({ 0: 0, I: 1, II: 2, III: 3, IV: 4 })[String(c ?? '0')] ?? 0;
const catStr = (n) => ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n);
const isKitMelhoria = (it) =>
  /^kit de melhorias?$/.test(
    String((it && it.n) || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase(),
  );

const modIsFirearm = (w) => w.tipo === 'B' || /bala|cartucho/i.test(w.mun || '');
const MOD_REQ = {
  Certeira: 'contato',
  Cruel: 'contato',
  Alongada: 'fogo',
  'Calibre Grosso': 'fogo',
  Contrapeso: 'auto',
  'Dura-Dura': 'balas',
  Explosiva: 'balas',
  'Ferrolho Automático': 'fogo',
  'Mira Laser': 'fogo',
  'Mira Telescópica': 'fogo',
  Perigosa: 'contato',
  Silenciador: 'fogo',
  'Visão de Calor': 'fogo',
};
const MOD_REQ_TXT = {
  contato: 'arma corpo a corpo ou de disparo',
  fogo: 'arma de fogo',
  balas: 'arma de fogo com balas curtas ou longas',
  auto: 'arma de fogo automática',
  corpo: 'arma corpo a corpo',
};
const modReqOk = (req, w) =>
  req === 'fogo'
    ? modIsFirearm(w)
    : req === 'balas'
      ? /balas (curtas|longas)/i.test(w.mun || '')
      : req === 'auto'
        ? modIsFirearm(w) &&
          (/autom[aá]tic|rajada/i.test(w.desc || '') ||
            /autom[aá]tic|rajada/i.test(CAT_ARM.find((e) => e[0] === w.n)?.[10] || '') ||
            /metralhadora|fuzil de assalto/i.test(w.n || '') ||
            (w.mods || []).includes('Ferrolho Automático'))
        : req === 'contato'
          ? !modIsFirearm(w) &&
            (w.sk === 'Luta' || /flecha/i.test(w.mun) || loadName(w.n) === 'estilingue')
          : true;
const catEf = (w) => {
  const favorite = S.trilha === 'Aniquilador' && S.nex >= 10 && S.favArm === w.n;
  const discount = favorite ? (S.nex >= 99 ? 3 : S.nex >= 45 ? 2 : 1) : 0;
  return catStr(Math.max(0, catNum(w.cat) + gearCost(w) - discount));
};
function spaceChange(item){
  const list=item?.mods||[];
  return Number(list.includes('Blindada'))+Number(list.includes('Reforçada'))-Number(list.includes('Discreto')||list.includes('Discreta'));
}
function alignErase(card) {
  const arrow=card.querySelector('.xp-chev,.rit-chev');
  if (!arrow) return;
  const a=arrow.getBoundingClientRect(), box=card.getBoundingClientRect();
  card.style.setProperty('--erase-x', (a.left+a.width/2-box.left-card.clientLeft)+'px');
  card.style.setProperty('--erase-y', (a.top+a.height/2-box.top-card.clientTop)+'px');
}
function gearRiteKey(rite) {
  return JSON.stringify([rite.n,rite.el||'']);
}
function resolveGearRite(link,sheet,library) {
  const legacy=typeof link==='string';
  const match=r=>legacy?r.n===link:r.n===link.n&&(r.el||'')===(link.el||'');
  return sheet.rit.find(match)||library.find(match)||(legacy?{n:link}:link);
}
function availableCurses(item,type) {
  if(type==='ace' && !/^(utens[ií]lio|vestimenta)/i.test(item.n) && !/^(utens[ií]lio|vestimenta)/i.test(item.desc||''))return [];
  return (gearCurses[type]||[]).filter(([n])=>n!=='Empuxo'||item.sk==='Luta');
}
function gearDescription(item) {
  const text=item.desc||'';
  if(!/^(proteção (leve|pesada)|escudo)/i.test(item.n))return text;
  const extra=(item.mods?.includes('Reforçada')?2:0)+(item.maldicoes||[]).filter(n=>n==='Cinética'||n==='Letárgica').length*2;
  let result=text.replace(/^Defesa \+(\d+)/,(_,value)=>'Defesa +'+(+value+extra));
  if(item.mods?.includes('Blindada'))result=result.replace(/RD 2\b/,'RD 5');
  return result;
}
function gearRow(item, index, kind, spaces, escape, sheet, library) {
  const tags = (Array.isArray(item.linkedRites) ? item.linkedRites : []).map(link=>{
    const rite=resolveGearRite(link,sheet,library);
    const name=rite.el?rite.n+' · '+rite.el:rite.n;
    const badge = `<span class="inv-chip mod-chip">${escape(name)}</span>`;
    if (!rite?.desc) return badge;
    return `<details class="gear-rite"><summary class="inv-chip mod-chip">${escape(name)}</summary>
      <p class="inv-desc">${escape(rite.desc)}</p></details>`;
  });
  for(const n of [...item.mods||[],...item.maldicoes||[],...item.modsMunicao||[]]) tags.push(`<span class="inv-chip mod-chip">${escape(n)}</span>`);
  const note=item.notaMod??item.upgradeNote;
  return `${note?`<p class="gear-note inv-desc">${escape(note)}</p>`:''}<div class="gear-line inv-chips">
    <span class="inv-chip">${spaces} ${Number(spaces)===1?'espaço':'espaços'}</span>
    ${tags.join('')}
    <button type="button" data-a="gearbox" data-i="${index}" data-l="${kind}" class="gear-edit mod-action" aria-haspopup="dialog">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 6h4m4 0h10M1 14h10m4 0h4"/><circle cx="7" cy="6" r="2"/><circle cx="13" cy="14" r="2"/></svg>
      ${availableCurses(item,gearType(item,kind,CAT_ITEMS)).length?'Melhorias e maldições':'Melhorias'}</button>
  </div>`;
}

const gearOptions = {"pro": [["Antibombas", "+5 em resistência contra efeitos de área. Só pesada."], ["Blindada", "RD da proteção passa a 5. +1 espaço. Só pesada."], ["Discreta", "−1 espaço e +5 em Crime para ocultar, mesmo sem treino. Só leve."], ["Reforçada", "+2 Defesa e +1 espaço. Incompatível com Discreta."]], "ace": [["Aprimorado", "O bônus de perícia passa a +5."], ["Discreto", "−1 espaço e +5 em Crime para ocultar, mesmo sem treino."], ["Função adicional", "+2 em outra perícia aprovada pelo mestre."], ["Aprimorado (função adicional)", "Aumenta para +5 o bônus da função adicional."], ["Instrumental", "Funciona também como kit de uma perícia à escolha."]], "mun": [["Dum Dum", "+1 no multiplicador de crítico."], ["Explosiva", "+2d6 de dano."]], "arm": [["Alongada", "+2 nos testes de ataque"], ["Calibre Grosso", "+1 dado do mesmo tipo de dano (exige munição de calibre grosso)"], ["Certeira", "+2 nos testes de ataque"], ["Compensador", "Anula a penalidade em testes de ataque por disparar rajadas (armas automáticas)"], ["Cruel", "+2 nas rolagens de dano"], ["Discreta", "−1 espaço ocupado, +5 em Crime para ser ocultada e permite teste destreinado"], ["Dum Dum", "+1 no multiplicador de crítico (só balas curtas e longas)"], ["Explosiva", "+2d6 de dano (só balas curtas e longas)"], ["Ferrolho Automático", "A arma se torna automática"], ["Mira Laser", "+2 na margem de ameaça"], ["Mira Telescópica", "+1 categoria de alcance e permite Ataque Furtivo em qualquer alcance"], ["Perigosa", "+2 na margem de ameaça"], ["Silenciador", "−10 na penalidade em Furtividade para se esconder no mesmo turno em que atacou"], ["Tática", "Pode sacar a arma como uma ação livre"], ["Visão de Calor", "Ignora qualquer camuflagem do alvo ao disparar"]]};
const gearCurses = {"arm": [["Antielemento", "Conhecimento", "Escolha um elemento. Contra criatura desse elemento, 2 PE ao atacar para +4d8 se acertar."], ["Ritualística", "Conhecimento", "Guarde um ritual de área ou com alvo ser pagando os PE normais. Ao acertar, ação livre para liberá-lo sobre o alvo ou centrado nele. Guarda um por vez."], ["Senciente", "Conhecimento", "Movimento e 2 PE. A arma flutua e ataca uma vez por rodada com suas estatísticas, em alcance curto ou o da arma se maior. Mantenha por 1 PE no início do turno ou ela cai."], ["Empuxo", "Energia", "Corpo a corpo. Arremesse em alcance curto ou aumente o alcance existente em uma categoria. +1 dado de dano no arremesso. Retorna no turno, pegue com reação."], ["Energética", "Energia", "2 PE por ataque para +5 no ataque, ignorar resistência a dano e converter o dano em Energia."], ["Vibrante", "Energia", "Recebe Ataque Extra de Operações Especiais. Se já possui, diminui o custo em 1 PE."], ["Consumidora", "Morte", "Acertos deixam lento pela cena. Por 2 PE ao atacar, um acerto imobiliza por uma rodada."], ["Erosiva", "Morte", "+1d8 de Morte. Com 2 PE ao atacar, um acerto causa ainda 2d4 de Morte no início dos próximos dois turnos da vítima."], ["Repulsora", "Morte", "+2 Defesa enquanto empunhada. Ao bloquear, gaste 2 PE para mais +5 de Defesa."], ["Lancinante", "Sangue", "+1d8 de Sangue. Multiplique também este dado no crítico."], ["Predadora", "Sangue", "Dobre a margem de ameaça antes dos demais bônus. +1 faixa de alcance à distância. Ignore camuflagem e cobertura, exceto total."], ["Sanguinária", "Sangue", "Cada acerto acumula 1d6 de sangramento por rodada. No crítico, o alvo fica fraco e você recebe 2d10 PV temporários."]], "pro": [["Abascanta", "Conhecimento", "+5 em resistência contra rituais. Uma vez por cena, reação e PE iguais ao custo do ritual para refleti-lo ao conjurador. Você toma as decisões."], ["Profética", "Conhecimento", "Resistência 10 a Conhecimento. Gaste 2 PE para repetir um teste de resistência uma vez."], ["Sombria", "Conhecimento", "+5 em Furtividade e sem penalidade de carga nessa perícia. Movimento e 1 PE para parecer roupa comum."], ["Cinética", "Energia", "+2 em Defesa e RD 2 para leve ou escudo, RD 5 para pesada."], ["Lépida", "Energia", "+10 em Atletismo e +3 m de deslocamento. Por 2 PE, até o fim do turno ignore terreno difícil e quedas de até 9 m, e escale com o deslocamento terrestre."], ["Voltaica", "Energia", "Resistência 10 a Energia. Movimento e 2 PE para causar 2d6 de Energia aos seres adjacentes ao fim de cada turno pela cena."], ["Letárgica", "Morte", "+2 Defesa. Chance de ignorar o dano extra de críticos e furtivos de 25% em leve ou escudo e 50% em pesada."], ["Repulsiva", "Morte", "Resistência 10 a Morte. Movimento e 2 PE para causar 2d8 de Morte a quem atacar você corpo a corpo pela cena."], ["Regenerativa", "Sangue", "Resistência 10 a Sangue. Movimento e 1 PE recuperam 1d12 PV."], ["Sádica", "Sangue", "No início do turno, +1 em ataque e dano por 10 pontos de dano sofridos desde o fim do turno anterior."]], "ace": [["Carisma", "Conhecimento", "+1 Presença sem PE extras."], ["Conjuração", "Conhecimento", "Empunhe para conjurar um ritual de 1º círculo vinculado. Se já o conhece, −1 PE no custo."], ["Escudo Mental", "Conhecimento", "Resistência mental 10."], ["Reflexão", "Conhecimento", "Uma vez por rodada, pague o custo em PE de um ritual que o tenha como alvo para refleti-lo ao conjurador. Você toma as decisões."], ["Sagacidade", "Conhecimento", "+1 Intelecto sem novas perícias."], ["Defesa", "Energia", "+5 Defesa."], ["Destreza", "Energia", "+1 Agilidade."], ["Potência", "Energia", "+1 na DT das magias e habilidades."], ["Esforço Adicional", "Morte", "+5 PE após um dia de uso."], ["Disposição", "Sangue", "+1 Vigor."], ["Pujança", "Sangue", "+1 Força."], ["Vitalidade", "Sangue", "+15 PV após um dia de uso."], ["Proteção Elemental · Conhecimento", "Conhecimento", "Resistência 10 a Conhecimento."], ["Proteção Elemental · Energia", "Energia", "Resistência 10 a Energia."], ["Proteção Elemental · Morte", "Morte", "Resistência 10 a Morte."], ["Proteção Elemental · Sangue", "Sangue", "Resistência 10 a Sangue."]]};
function gearCost(item) {
  const curses = item.maldicoes?.length || 0;
  return (item.mods?.length || 0) + (curses ? curses + 1 : 0);
}
function gearType(item,kind,catalog) {
  const name = item.n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if(kind==='arm' || name==='soqueira') return 'arm';
  if(/^balas (curtas|longas)$/.test(name)) return 'mun';
  if(/^(protecao (leve|pesada)|escudo)/.test(name)) return 'pro';
  if(item.grupo==='ace' || catalog.ace.some(([n])=>n===item.n) || /^(vestimenta|utensilio)/.test(name)) return 'ace';
}
function gearEditor(index,kind,current,library,catalog,requirements,fits,category,itemCategory,spaces,format,validate,simulate,escape,modal) {
  const sheet=current(), item=sheet[kind]?.[index];
  if(!item || !['arm','inv'].includes(kind)) return;
  const type=gearType(item,kind,catalog);
  const mods=[...new Set((item.mods||[]).map(n=>n==='Dura-Dura'?'Dum Dum':n==='Contrapeso'?'Compensador':n))];
  const curses=item.maldicoes||[], linked=item.linkedRites||[];
  const attrs={Conhecimento:'Intelecto',Energia:'Agilidade',Morte:'Presença',Sangue:'Força ou Vigor'};
  const allowed=(n,list)=>{
    if(item.n==='Soqueira') return ['Certeira','Cruel','Discreta','Perigosa','Tática'].includes(n);
    if(type==='arm') return fits(requirements[n==='Compensador'?'Contrapeso':n],{...item,mods:list});
    if(type==='pro'){
      if(['Blindada','Antibombas'].includes(n)) return /^proteção pesada/i.test(item.n);
      if(n==='Discreta') return /^proteção leve/i.test(item.n)&&!list.includes('Reforçada');
      if(n==='Reforçada') return !list.includes('Discreta');
    }
    return n!=='Aprimorado (função adicional)'||list.includes('Função adicional');
  };
  const options=(gearOptions[type]||[]).filter(([n])=>mods.includes(n) ||
    (type==='mun'||!['Dum Dum','Explosiva'].includes(n))&&allowed(n,['Ferrolho Automático','Função adicional']));
  const choices=availableCurses(item,type);
  const rites=new Map();
  for(const r of [...sheet.rit,...library]) if(!rites.has(gearRiteKey(r))) rites.set(gearRiteKey(r),r);
  const picked=new Set(linked.map(link=>{
    const r=resolveGearRite(link,sheet,library);
    rites.set(gearRiteKey(r),r);
    return gearRiteKey(r);
  }));
  const ordered=[...rites.values()].sort((a,b)=>Number(picked.has(gearRiteKey(b)))-Number(picked.has(gearRiteKey(a)))||a.n.localeCompare(b.n,'pt-BR'));
  const option=(k,n,desc,checked,value=n,el='')=>`<label class="kit-option" ${el?'data-element="'+escape(el)+'"':''}><input type="checkbox" data-pick="${k}" value="${escape(value)}" ${checked?'checked':''}><span><b>${escape(n)}</b><small>${escape(desc)}</small></span></label>`;
  const body=`<div class="kit-view" id="oficina">
    <div class="kit-heading"><b>${escape(item.n)}</b><span id="prevCat"></span></div>
    <div class="linked-panel kit-view"><details><summary>Rituais vinculados (${picked.size})</summary>
    <input class="cat-q" type="search" placeholder="Buscar nome ou elemento…" aria-label="Buscar ritual">
    <div class="kit-grid">${ordered.map(r=>option('rite',r.n,[r.c&&r.c+'º círculo',r.el].filter(Boolean).join(' · '),picked.has(gearRiteKey(r)),gearRiteKey(r))).join('')}</div><small hidden>Nenhum ritual encontrado.</small></details></div>
    ${item.n==='Coronhada'&&['1d4','1d6','1d4/1d6'].includes(item.dano)?'<label class="kit-option"><input id="coronha" type="checkbox" '+(item.dano==='1d6'?'checked':'')+'><span>Coronhada com 1d6 em vez de 1d4</span></label>':''}
    ${options.length?`<small>Melhorias · +1 categoria por escolha</small><div class="kit-grid">${options.map(([n,desc])=>option('mod',n,desc,mods.includes(n))).join('')}</div>`:''}
    ${choices.length?`<b>Maldições</b><small>A primeira soma duas categorias. Cada outra soma uma. A partir de Agente Especial. Falhar no atributo indicado custa 2 SAN por maldição. Bônus iguais não se acumulam.</small>
    <div class="kit-grid">${choices.map(([n,el,desc])=>option('curse',n,el+' · '+attrs[el]+' — '+desc,curses.includes(n),n,el)).join('')}</div>`:''}
    <small>Use o campo abaixo para indicar perícia, ritual ou elemento. Aplique manualmente os efeitos de uso, bônus de atributo, dano condicional e custos de SAN.${type==='mun'?' Os bônus acompanham a próxima recarga com esta caixa.':''}</small>
    <label>Notas das melhorias<textarea id="modNota" rows="2">${escape(item.notaMod??item.upgradeNote??'')}</textarea></label>
    <p id="avisoMod" role="status"></p></div>`;
  const selected=k=>Array.from((k==='rite'?panel:root).querySelectorAll('[data-pick="'+k+'"]:checked'),b=>b.value);
  function sync(){
    const chosen=selected('mod'), marked=selected('curse');
    const next={...item,mods:[...mods.filter(n=>!options.some(([v])=>v===n)),...chosen],maldicoes:[...curses.filter(n=>!choices.some(([v])=>v===n)),...marked],notaMod:root.querySelector('#modNota').value.trim(),linkedRites:selected('rite').map(key=>{const r=rites.get(key);return {n:r.n,el:r.el||''}})};
    next.upgradeNote=next.notaMod;
    const butt=root.querySelector('#coronha');
    if(butt) next.dano=butt.checked?'1d6':'1d4';
    const cat=kind==='arm'?category(next):itemCategory(next);
    panel.querySelector('summary').textContent='Rituais vinculados ('+next.linkedRites.length+')';
    heading.querySelector('#prevCat').textContent='Cat. '+cat+' · '+format(spaces(next,simulate(sheet,kind,next,+index)))+' esp.';
    const els=choices.filter(([n])=>marked.includes(n)).map(([,el])=>el);
    const bad=chosen.find(n=>!allowed(n,chosen));
    const conflict=els.some(el=>['Conhecimento','Morte'].includes(el))&&els.some(el=>['Sangue','Energia'].includes(el));
    const error=bad?'Verifique os requisitos de '+bad+'.':conflict?'Esses elementos são opressores entre si. Remova uma das maldições.':'';
    warning.textContent=error||(['0','I','II','III','IV'].includes(cat)?'':'A categoria ultrapassa IV. Confira os limites com o mestre.');
    document.querySelector('#dlg .primary').disabled=!!error;
    return error?null:next;
  }
  modal('Melhorias',body,()=>{
    const next=sync();
    if(!next || current()!==sheet || sheet[kind][index]!==item || !validate(simulate(sheet,kind,next,+index))) return false;
    Object.assign(item,next);
  });
  const root=document.querySelector('#oficina');
  const heading=root.querySelector('.kit-heading'),warning=root.querySelector('#avisoMod');
  heading.classList.add('gear-summary');
  document.querySelector('#dlg .dlg-body').before(heading);
  document.querySelector('#dlg .dlg-foot').before(warning);
  root.onchange=sync;
  const panel=document.querySelector('#dlg .linked-panel');
  const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  panel.querySelector('input').oninput=e=>{
    for(const label of panel.querySelectorAll('label')) label.hidden=!normalize(label.textContent).includes(normalize(e.target.value));
    panel.querySelector("details > small").hidden=!!panel.querySelector('label:not([hidden])');
  };
  sync();
}
function invRank(i){return catStr(catNum(i.cat)+gearCost(i))}
// Os valores derivados não alteram a fórmula original ao salvar ou abrir a ficha.

/* 30-armas */
const agileNames = new Set([
  'faca',
  'punhal',
  'cajado',
  'nunchaku',
  'florete',
  'katana',
  'faca tatica',
  'bastao policial',
]);
const isBayonet = (w) => loadName(w.n) === 'baioneta';
const agileWeapon = (w) =>
  w.sk === 'Luta' &&
  (w.agil === 'Sim' ||
    (w.agil !== 'Não' &&
      (agileNames.has(loadName(w.n)) ||
        (isBayonet(w) && w.fixada === true) ||
        (['desarmado', 'ataque desarmado', 'soco'].includes(loadName(w.n)) &&
          loadAbility(S, 'Artista Marcial')))));
const hasMod = (w, n) => !!(w.mods?.includes(n)||w.modsMunicao?.includes(n));
function weaponInfo(w) {
  const agile = agileWeapon(w);
  const skillAttr = sk(w.sk).a;
  const chosen = [w.atributoArma, S.sk[w.sk]?.a].find((a) => a === 'AGI' || a === 'FOR');
  const attr = agile ? chosen || (Number(S.attr.AGI) >= Number(S.attr.FOR) ? 'AGI' : 'FOR') : skillAttr;
  const hit = hasMod(w, 'Alongada') || hasMod(w, 'Certeira') ? 2 : 0;
  const mult = Number(/x(\d+)/i.exec(w.crit)?.[1] || 2) + Number(hasMod(w,'Dum Dum')||hasMod(w,'Dura-Dura'));
  const master = S.trilha === 'Aniquilador' && S.nex >= 99 && S.favArm === w.n;
  const threat =
    Number(/^(\d+)/.exec(w.crit)?.[1] || 20) -
    (hasMod(w, 'Perigosa') || hasMod(w, 'Mira Laser') ? 2 : 0) -
    (master ? 2 : 0) - (w.maldicoes?.includes('Predadora')?21-Number(/^(\d+)/.exec(w.crit)?.[1]||20):0);
  const crit = threat === 20 ? 'x' + mult : threat + (mult === 2 ? '' : '/x' + mult);
  // "1d6/1d8" (uma mão / duas mãos): usa a primeira opção, como o catálogo faz.
  let dice = String(w.dano || '').split('/')[0].trim();
  if (isBayonet(w) && w.fixada && dice === '1d4') dice = '1d6';
  const simple = /^\s*\d*d\d+\s*$/i.test(dice);
  if (master) dice = dice.replace(/(\d*)d(\d+)/i, (_, q, f) => Number(q || 1) + 1 + 'd' + f);
  if (hasMod(w, 'Calibre Grosso'))
    dice = dice.replace(/(\d*)d(\d+)/i, (_, q, f) => Number(q || 1) + 1 + 'd' + f);
  // Uma fórmula personalizada com bônus já incluído continua sendo respeitada.
  const melee = w.sk === 'Luta' && (agile || CAT_ARM.some((e) => e[0] === w.n && e[7] === 'Luta'));
  const bonus =
    (simple && melee ? Number(S.attr[agile ? attr : 'FOR']) || 0 : 0) +
    (hasMod(w, 'Cruel') ? 2 : 0) +
    (modIsFirearm(w) && S.origem === 'Militar' ? 2 : 0);
  if (bonus) dice += (bonus > 0 ? '+' : '') + bonus;
  if(w.maldicoes?.includes('Lancinante')) dice+='+1d8';
  const extra = (hasMod(w,'Explosiva')?'+2d6':'')+(w.maldicoes?.includes('Erosiva')?'+1d8':'');
  const ranges = ['Curto', 'Médio', 'Longo', 'Extremo'];
  const steps=Number(hasMod(w,'Mira Telescópica'))+Number(!!w.maldicoes?.includes('Predadora'));
  const range = steps && ranges.includes(w.alc)
      ? ranges[Math.min(3, ranges.indexOf(w.alc) + steps)]
      : w.alc;
  return { agile, attr, hit, mult, crit, dice, extra, range };
}
function bayonetControl(w, i) {
  return isBayonet(w)
    ? `<button type="button" class="bay-switch" data-a="bayonet" data-i="${i}" aria-pressed="${!!w.fixada}">${w.fixada ? '✓ ' : ''}Fixada em arma de fogo de duas mãos</button>`
    : '';
}

function attackControl(i, info) {
  const name = ATTR_NOME[info.attr] || info.attr;
  const trigger = `type="button" data-a="atk" data-i="${i}" aria-label="Ataque / ${esc(name)}"`;
  if (!info.agile) {
    return `<button class="cb-roll" ${trigger}><b>Ataque</b><i>${esc(name)}</i></button>`;
  }
  const pick = makeCsel({
    variant: 'attack-pick',
    val: info.attr,
    label: 'Atributo de ataque',
    options: ['FOR', 'AGI'].map((val) => ({ val, label: ATTR_NOME[val] })),
    onPick: (val) => ACTIONS.weaponattr(i, val),
  });
  return `<div class="cb-roll attack-cell">
    <button class="attack-roll" ${trigger}><b>Ataque</b></button>
    ${pick}
  </div>`;
}

function showRoll(label, formula, mult = 1, extra = '', cost = '') {
  pulse();
  const base = dmg(label, formula, mult);
  if (!base) {
    showIssue('Não há uma fórmula de dados válida para rolar.');
    return;
  }
  const add = extra && dmg(label, extra);
  // A fórmula exibida reflete o limite de 100 dados por termo usado na rolagem.
  const shown = formula.replace(/(\d*)d(\d+)/gi, (all, q, f) => {
    const n = (q === '' ? 1 : Number(q)) * mult;
    return mult === 1 && n <= 100 ? all : Math.min(n, 100) + 'd' + f;
  });
  const parts = base.parts.join(' ') + (add ? ' + ' + add.parts.join(' ') : '');
  modal(
    esc(label),
    `<div class="dlg-stats"><div class="dlg-stat"><strong>${base.sum + (add?.sum || 0)}</strong><span>Resultado total</span></div></div>
    <div class="dlg-rows stack"><div class="dlg-row"><b>Fórmula</b><span>${esc(shown + extra)}</span></div>
    <div class="dlg-row"><b>Rolagem</b><span>${esc(parts)}</span></div>${cost ? `<div class="dlg-row"><b>Esforço</b><span>${esc(cost)}</span></div>` : ''}</div>`,
    null,
    { size: 'sm' },
  );
}

/* 31-janelas */
const USE_FIELDS = [
  ['usesMax', 'Usos totais (0 desativa)', 'count'],
  ['usesLeft', 'Restantes (vazio = cheio)', 'count'],
];
function countField(k, value) {
  return `<input type="number" inputmode="numeric" min="0" max="9999" step="1" id="f_${k}" value="${value == null || value === '' ? '' : useCount(value)}">`;
}
function readUses(next) {
  const rawMax = $('#f_usesMax').value;
  next.usesMax = rawMax === '' ? itemUses.get(String(next.n).trim()) || 0 : useCount(rawMax);
  const left = $('#f_usesLeft').value;
  next.usesLeft = left === '' ? next.usesMax : Math.min(next.usesMax, useCount(left));
}
const FORMS = {
  rit: [
    ['n', 'Nome do Ritual'],
    ['el', 'Elemento', ELEMENTS],
    ['c', 'Círculo (1 a 4)', [1, 2, 3, 4]],
    ['nor', 'Dados – Normal (ex: 3d8+3)'],
    ['dis', 'Dados – Discente (ex: 5d8+2)'],
    ['ver', 'Dados – Verdadeiro (ex: 7d8+7)'],
    ['pd', 'PE extra – Discente'],
    ['pv', 'PE extra – Verdadeiro'],
    ['exec', 'Execução (ex: Padrão)'],
    ['alc', 'Alcance (ex: Curto)'],
    ['alvo', 'Alvo / Área'],
    ['dur', 'Duração (ex: Instantânea)'],
    ['bon', 'Bônus (ex: +5 DT) — aparece no cartão se não houver dados'],
    ['desc', 'Descrição & Efeitos', 1],
  ],
  arm: [
    ['n', 'Nome da Arma / Ataque'],
    ['sk', 'Perícia de Ataque', ['Luta', 'Pontaria', 'Ocultismo']],
    ['agil', 'Arma ágil (Luta)', ['Automático', 'Sim', 'Não']],
    ['dano', 'Fórmula de Dano (ex: 1d10+3)'],
    ['crit', 'Crítico (ex: 19/x3)'],
    ['cat', 'Categoria', ['0', 'I', 'II', 'III', 'IV']],
    ['esp', 'Espaços de carga (−2 alivia 2)'],
    ['cap', 'Capacidade do carregador (0 = sem munição)'],
    ['mun', 'Munição usada', AM],
    ['desc', 'Modificações & Notas', 1],
  ],
  hab: [
    ['n', 'Nome da Habilidade / Poder'],
    ['pe', 'Custo em PE (0 se passiva)'],
    ['tipo', 'Tipo', HAB_TIPOS],
    ['desc', 'Descrição Mecânica', 1],
  ],
  anot: [
    ['n', 'Título'],
    ['desc', 'Anotações', 1],
  ],
  inv: [
    ['n', 'Nome do Item'],
    ['cat', 'Categoria', ['0', 'I', 'II', 'III', 'IV']],
    ['esp', 'Espaços de carga (−2 alivia 2)'],
    ['desc', 'Descrição / Modificações', 1],
  ],
};

let onModalOk;
let formState = {};

function modal(title, body, okFn, opts = {}) {
  catalogFilters?.disconnect();
  closeCsel();
  const dlg = $('#dlg');
  for (const el of dlg.querySelectorAll('[data-csel]')) delete CSEL_REG[el.dataset.csel];
  delete dlg.dataset.loadForm;
  const refresh = dlg.open && dlg.dataset.title === title;
  const keepTop = refresh ? dlg.querySelector('.dlg-body')?.scrollTop || 0 : 0;
  const selected = refresh && dlg.querySelector(
    ':is(.cfg-tab-btn, .theme-pill, .seg-btn, .chk-pill)[data-a]:focus-visible',
  )?.dataset;
  dlg.dataset.title = title;
  dlg.innerHTML = `
    <header class="dlg-head">
      <h3 id="dialogTitle">${title}</h3>
      <button type="button" class="dlg-x" data-a="close" aria-label="Fechar janela">${uiIcon('close')}</button>
    </header>
    <div class="dlg-body">${body}</div>
    ${opts.catalog ? '<span class="catalog-notice" role="status"></span>' : `
    <footer class="dlg-foot">
      <button type="button" data-a="close">${opts.closeLabel || (okFn ? 'Cancelar' : 'Fechar')}</button>
      ${okFn ? `<button type="button" data-a="ok" class="primary${opts.danger ? ' danger' : ''}">${opts.okLabel || 'Salvar'}</button>` : ''}
    </footer>`}`;
  onModalOk = okFn;
  dlg.classList.toggle('is-danger', !!opts.danger);
  dlg.classList.toggle('is-sm', opts.size === 'sm');
  dlg.classList.toggle('cat-dlg', !!opts.catalog);
  dlg.classList.remove('hub-dlg');
  if (!dlg.open) dlg.showModal();
  const bd = dlg.querySelector('.dlg-body');
  if (bd) bd.scrollTop = keepTop;
  if (selected) {
    const match = Array.from(dlg.querySelectorAll('button[data-a]')).find(({ dataset }) =>
      dataset.a === selected.a && dataset.i === selected.i && dataset.l === selected.l);
    match?.focus({ preventScroll: true });
  }
}

function confirmBody(text) {
  return `<p class="dlg-confirm">${text}</p>`;
}

/* fecha clicando fora (somente janelas sem formulário, para não perder dados) */
(() => {
  const d = $('#dlg');
  let downOnBackdrop = false;
  d.addEventListener('pointerdown', (e) => {
    downOnBackdrop = e.target === d;
  });
  d.addEventListener('click', (e) => {
    if (downOnBackdrop && e.target === d && !onModalOk) ACTIONS.close();
    downOnBackdrop = false;
  });
})();

/* 32-arquivo */
// A aba que está editando mantém a ficha em memória até sair do editor.
function refreshArchive() {
  if (!Store.mergeStored({ refreshActive: true })) return false;
  S = currentOrDefaults();
  applyAppearance();
  return true;
}
$('#dlg').addEventListener('cancel', () => finishSettings(false));
$('#dlg').addEventListener('close', () => {
  if (!$('#dlg').open) finishSettings(false);
  if (!$('#archive').hidden && !$('#dlg').open && refreshArchive()) archiveCards();
});
function progressParts(sheet) {
  return sheet.classe === 'Sobrevivente' ? ['Estágio', lvl(sheet)] : ['NEX', sheet.nex + '%'];
}
function progressLabel(sheet) {
  return progressParts(sheet).join(' ');
}
function classSummary(sheet) {
  const track = sheet.nex >= 10 && sheet.classe !== 'Mundano' &&
    !/^(Sem Trilha|Nenhuma)$/i.test(sheet.trilha) ? sheet.trilha : '';
  return [sheet.classe, track].filter(Boolean).join(' · ');
}

function resourceSummary(sheet, { detailed = false } = {}) {
  const limits = max(sheet);
  const colors = baseBars(sheet.theme, getActiveColors(sheet).accent, sheet.customColors);
  const rows = sheet.noSan
    ? [['pv', 'Vida'], ['pe', 'Esforço'], ['san', 'Determinação']]
    : [['pv', 'Vida'], ['san', 'Sanidade'], ['pe', 'Esforço']];
  return '<div class="record-bars">' + rows.map(([key, label]) => {
    const total = Number(limits[key]) || 0;
    const current = Number(sheet.cur[key] ?? total) || 0;
    const color = sheet.customBars?.[key];
    const tint = /^#[0-9a-f]{6}$/i.test(color) ? color : colors[key];
    const progress = `<progress aria-label="${label}" aria-valuetext="${current} de ${total}" max="${Math.max(1, total)}" value="${total ? Math.max(0, current) : 0}"></progress>`;
    if (detailed) {
      const fill = total > 0 ? Math.max(0, Math.min(100, current / total * 100)) : 0;
      return `<label class="res-row${fill ? '' : ' is-zero'}"
        style="--meter:${esc(tint)};--bar-${key}-2:var(--meter);--bar-${key}-1:${shadeHex(tint, -32)}">
        <span class="res-ico" aria-hidden="true">${BAR_SVG[key]}</span>
        ${progress}
        <span aria-hidden="true" class="meter-face res-${key}" style="--fill:${fill}%">
          <span>${label}</span><b>${current} / ${total}</b>
        </span>
      </label>`;
    }
    return `<label style="--meter:${esc(tint)}">
      <span>${label}</span>
      ${progress}
      <b>${current} / ${total}</b>
    </label>`;
  }).join('') + '</div>';
}
// Os mesmos controles ficam à vista no primeiro acesso e no menu após a criação.
function updateArchiveActions(empty) {
  const start = $('#archiveStart');
  if (start.hidden !== empty) return;
  start.hidden = !empty;
  $('#archive .archive-library').hidden = empty;
  $('#archive .archive-actions').hidden = empty;
  toolsMenu.open = false;
  const action = (name) => $('#archive [data-a="' + name + '"]');
  const create = action('criar');
  const label = empty ? 'Minha biblioteca' : 'Criar conteúdo';
  create.querySelector('span').textContent = label;
  create.setAttribute('aria-label', empty ? label : 'Criar');
  create.title = empty ? 'Gerenciar criações da biblioteca' : 'Criar conteúdo na ficha ativa ou na biblioteca';
  if (empty) {
    start.querySelector('.first-actions').append(action('slotnew'), action('slotimp'), action('arqimportar'));
    start.append(create, action('trashlist'));
  } else {
    $('#archive .archive-actions').prepend(action('slotnew'));
    $('#archive .archive-dropdown').append(action('trashlist'));
    $('#archive .archive-dropdown').prepend(create, action('arqimportar'), action('slotimp'));
  }
}
// A lixeira fica neste navegador, separada por conta e fora dos backups compartilhados.
function createTrashActions({store, openDb, dialog, escape, notify, canAdd, refresh, nameOf, newId}) {
  const scope = () => 'trash-v1:' + (store.accountScope || 'local') + ':';
  const dlg = () => document.querySelector('#dlg');
  async function access(mode, operation) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('kv', mode);
      tx.onabort = () => reject(tx.error);
      const request = operation(tx.objectStore('kv'));
      tx.oncomplete = () => resolve(request.result);
    });
  }
  async function finishRestore(key, sheetId, account) {
    // Preserve a cópia se o armazenamento falhar, mesmo com a ficha aberta.
    const storageKey = account ? 'op-account-draft-v1:' + account : 'ficha_op_slots_v3';
    const saved = raw => {
      try {
        const data = JSON.parse(raw);
        return (account ? data?.data : data)?.slots?.some(sheet => sheet.id === sheetId);
      } catch { return false; }
    };
    let persisted = false;
    try { persisted = saved(localStorage.getItem(storageKey)); } catch {}
    if (!persisted && !account) persisted = saved(await access('readonly', kv => kv.get(storageKey)));
    if (!persisted) throw new Error('Gravação não confirmada');
    await access('readwrite', kv => kv.delete(key));
  }
  function confirmAction(title, message, label, action, danger = true) {
    dialog(title, '<p class="dlg-confirm">' + message + '</p>', action, {size:'sm', danger, okLabel:label});
    dlg().querySelector('footer [data-a=close]').focus({preventScroll:true});
  }
  function slotdel(id) {
    const target = store.slots.find(s => s.id === id);
    if (!target || store.slots.length <= 1) return;
    const prefix = scope();
    confirmAction('Mover para a lixeira?',
      'Você poderá recuperar <b>' + escape(nameOf(target)) + '</b> em Minhas Fichas → Ferramentas → Lixeira neste navegador.',
      'Mover para a lixeira', () => {
        const ok = dlg().querySelector('[data-a=ok]');
        if (!ok || ok.disabled) return false;
        ok.disabled = true;
        const record = {key:prefix + newId(), date:Date.now(), sheet:target};
        // A exclusão só ocorre depois de confirmar a gravação da cópia.
        access('readwrite', kv => kv.put(record, record.key)).then(() => {
          if (!ok.isConnected || !dlg().open || scope() !== prefix ||
              !store.slots.includes(target) || !store.deleteSlot(id)) {
            access('readwrite', kv => kv.delete(record.key)).catch(() => {});
            if (ok.isConnected && dlg().open) dlg().close();
            return;
          }
          dlg().close();
          refresh(store.getActive());
        }).catch(() => {
          ok.disabled = false;
          if (ok.isConnected) dialog('Ficha preservada', '<p class="dlg-confirm">Não foi possível salvar a cópia na lixeira. Verifique o armazenamento do navegador.</p>', null, {size:'sm'});
        });
        return false;
      });
  }
  async function trashlist() {
    const prefix = scope();
    dialog('Lixeira', '<p class="dlg-hint" role="status">Carregando fichas…</p>', null, {size:'sm'});
    const body = dlg().querySelector('.dlg-body');
    try {
      const rows = await access('readonly', kv => kv.getAll(IDBKeyRange.bound(prefix, prefix + '\uffff')));
      if (!body.isConnected || !dlg().open || prefix !== scope()) return;
      rows.sort((a,b) => b.date - a.date);
      body.innerHTML = '<p class="dlg-hint">' + (rows.length ?
        'Fichas excluídas neste navegador. Restaurar cria uma nova ficha sem substituir as atuais.' :
        'Nenhuma ficha na lixeira deste navegador.') + '</p>';
      for (const record of rows) {
        const item = document.createElement('section');
        item.className = 'item-card trash-entry';
        const name = escape(nameOf(record.sheet));
        item.innerHTML = '<strong>' + name + '</strong><small>' + escape(record.sheet.classe || 'Sem classe') +
          ' · ' + new Date(record.date).toLocaleString('pt-BR') + '</small>' +
          '<div><button type="button" class="mini-btn">Restaurar</button><button type="button" class="mini-btn danger">Excluir de vez</button></div>';
        const [restore, purge] = item.querySelectorAll('button');
        restore.onclick = () => {
          if (prefix !== scope() || !canAdd() || restore.disabled) return;
          restore.disabled = true;
          const sheet = store.importSlot(structuredClone(record.sheet));
          dlg().close();
          refresh(sheet);
          finishRestore(record.key, sheet.id, store.accountScope).catch(() => notify('A cópia foi mantida na lixeira. Verifique o salvamento da ficha.'));
        };
        purge.onclick = () => confirmAction('Excluir definitivamente?',
          'A ficha <b>' + name + '</b> não poderá ser recuperada pela lixeira.', 'Excluir de vez', () => {
            if (prefix !== scope()) return false;
            const btn = dlg().querySelector('[data-a=ok]');
            if (btn.disabled) return false;
            btn.disabled = true;
            access('readwrite', kv => kv.delete(record.key)).then(() => {
              if (btn.isConnected && dlg().open && prefix === scope()) trashlist();
            }).catch(() => {btn.disabled = false; notify('Não foi possível apagar a cópia.');});
            return false;
          });
        body.append(item);
      }
    } catch {
      if (body.isConnected) body.textContent = 'Não foi possível abrir a lixeira neste navegador.';
    }
  }
  return {slotdel, trashlist};
}

function agentName(sheet) {
  return String(sheet.personagem || '').trim() || 'Agente sem nome';
}
function archiveCards() {
  const empty = !Store.slots.length;
  updateArchiveActions(empty);
  if (empty) {
    $('#archiveGrid').replaceChildren();
    $('#archiveCount').replaceChildren();
    $('#archiveCount').removeAttribute('aria-label');
    return;
  }
  const query = qNorm($('#agentSearch').value.trim());
  const slots = Store.slots.filter((a) =>
    qNorm([agentName(a), a.jogador, a.classe, a.trilha, a.origem].join(' ')).includes(query),
  );
  const order=$('#archiveSort').value;
  if (order === 'name') slots.sort((a, b) => agentName(a).localeCompare(agentName(b), 'pt-BR'));
  if(order==='changed') slots.sort((a,b)=>b.ts-a.ts);
  if(order==='nex') slots.sort((a,b)=>b.nex-a.nex);
  const totalLabel = Store.slots.length === 1 ? '1 ficha' : `${Store.slots.length} fichas`;
  const count = $('#archiveCount');
  count.textContent = query ? `${slots.length} de ${Store.slots.length}` : totalLabel;
  count.setAttribute('aria-label', query ? `${slots.length} de ${totalLabel}` : totalLabel);
  $('#archiveGrid').innerHTML =
    slots
      .map((a, index) => {
        const name = agentName(a);
        const avatar = bgImg(a.avatar);
        const date = new Date(a.ts);
        const [level, value] = progressParts(a);
        return `<article class="agent-entry">
      <div class="agent-identity">
        <span class="avatar portrait" aria-hidden="true" ${avatar}>${avatar ? '' : '<span class="arq-sym"></span>'}</span>
        <div class="agent-details">
          <b>${esc(name)}</b>
          <em>${esc(classSummary(a))}</em>
          ${a.jogador ? `<small>Jogador · ${esc(a.jogador)}</small>` : ''}
        </div>
        <span class="agent-level"><span>${esc(level)}</span> <b>${esc(value)}</b></span>
      </div>
      <div class="agent-summary">
        ${resourceSummary(a, { detailed: true })}
        <div class="agent-footer">
          <details class="attribute-preview">
            <summary>Atributos ${arrowIcon}</summary>
            <div class="agent-attributes" role="img" aria-label="${Object.entries(AT).map(([k,[label]]) => label + ' ' + (Number(a.attr[k]) || 0)).join(', ')}">
              ${pentagramSVG(false, {index, attr: a.attr})}
            </div>
            ${a.ts && Number.isFinite(date.getTime()) ? `<time datetime="${date.toISOString()}">Editada em ${date.toLocaleDateString('pt-BR')}</time>` : ''}
          </details>
          <div class="agent-actions">
            <button type="button" class="agent-record" data-a="slotload" data-i="${esc(a.id)}" aria-label="Abrir ficha de ${esc(name)}">Abrir ficha
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
            </button>
            <button type="button" class="agent-options" data-a="agentoptions" data-i="${esc(a.id)}" aria-label="Opções de ${esc(name)}" title="Opções" aria-haspopup="dialog">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="4"/></svg>
            </button>
          </div>
        </div>
      </div>
    </article>`;
      })
      .join('') ||
    '<p class="archive-empty"><strong>Nenhum agente encontrado.</strong>Tente outro nome, classe ou palavra.</p>';
}
const toolsMenu = $('#archiveTools');
document.addEventListener('click', event => {
  if (toolsMenu.open && !event.target.closest('#archiveTools summary')) toolsMenu.open = false;
});
toolsMenu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toolsMenu.open) {
    event.preventDefault();
    toolsMenu.open = false;
    toolsMenu.querySelector('summary').focus();
  }
});
toolsMenu.addEventListener('focusout', event => {
  if (event.relatedTarget && !toolsMenu.contains(event.relatedTarget)) toolsMenu.open = false;
});
$('#archiveGrid').addEventListener('click', (event) => {
  const identity = event.target.closest('.agent-identity');
  if (identity) identity.closest('.agent-entry').querySelector('.agent-record').click();
});
$('#agentSearch').addEventListener('input', archiveCards);
$('#archiveSort').addEventListener('change', archiveCards);
function showArchive() {
  compactMode = false;
  updateFsIcon();
  closeCsel();
  if ($('#dlg').open) $('#dlg').close();
  $('.stage').inert = true;
  $('#agentSearch').value = '';
  refreshArchive();
  archiveCards();
  $('#archive').hidden = false;
  $('#archive').scrollTop = 0;
  document.documentElement.classList.remove('loading-archive');
}
function openAgent() {
  window.dispatchEvent(new CustomEvent('agent-open',{detail:S.id}));
  const root = document.documentElement;
  root.classList.add('switch-agent');
  if (!$('#archive').hidden) {
    pSec = 'left';
    tab = 'rit';
  }
  render();
  $('#archive').hidden = true;
  syncSheetViewport();
  $('.stage').inert = false;
  // Commit the selected palette before restoring interactive transitions.
  void document.body.offsetWidth;
  root.classList.remove('switch-agent');
}
function openCreationModal() {
  catalogModal('Central de Criação', hbBodyHtml());
  $('#dlg').classList.add('hub-dlg');
}

function openAgentOptions(sheet) {
  const name = agentName(sheet);
  const progress = sheet.classe === 'Sobrevivente' ? 'Estágio ' + lvl(sheet) : 'NEX ' + sheet.nex + '%';
  const avatar = bgImg(sheet.avatar);
  const icons = {
    link: '<path d="M10 13a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5M14 11a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
    file: '<path d="M6 3h7l5 5v13H6zM13 3v5h5M9 13h6M9 17h6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7M14 10v7"/>',
  };
  const icon = (key) => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`;
  const next =
    '<svg class="agent-action-next" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const row = ({ action, glyph, label, hint, className = '', id = '', blocked = false }) => `
    <button type="button" class="${className}" data-a="${action}"${id ? ` data-i="${esc(id)}"` : ''}${blocked ? ' disabled' : ''}>
      <span class="agent-action-icon">${icon(glyph)}</span>
      <span class="agent-action-copy"><b>${label}</b><small>${hint}</small></span>${next}
    </button>`;
  modal(
    'Opções do agente',
    `
    <div class="agent-menu">
      <div class="item-card agent-menu-id">
        <span class="agent-menu-avatar" aria-hidden="true" ${avatar}>${avatar ? '' : '<span class="arq-sym"></span>'}</span>
        <div><strong class="agent-menu-name">${esc(name)}</strong><span class="agent-menu-meta">${esc(sheet.classe)} · ${esc(progress)}</span></div>
      </div>
      <section class="agent-menu-group" aria-labelledby="agentMenuBackup">
        <h4 id="agentMenuBackup" class="dlg-section-title">Backup e compartilhamento</h4>
        <div class="criar-menu agent-menu-list">
          ${row({ action: 'arqcodigo', glyph: 'link', label: 'Compartilhar por código', hint: 'Copiar o código e gerenciar o backup na nuvem', className: 'agent-menu-featured' })}
          ${row({ action: 'bak', glyph: 'file', label: 'Backup em JSON', hint: 'Baixar ou restaurar uma cópia da ficha' })}
        </div>
      </section>
      <section class="agent-menu-group" aria-labelledby="agentMenuManage">
        <h4 id="agentMenuManage" class="dlg-section-title">Gerenciar ficha</h4>
        <div class="criar-menu agent-menu-list">
          ${row({ action: 'slotdup', id: sheet.id, glyph: 'copy', label: 'Duplicar ficha', hint: 'Criar uma cópia separada' })}
          ${
            Store.slots.length > 1
              ? row({
                  action: 'slotdel',
                  id: sheet.id,
                  glyph: 'trash',
                  className: 'agent-menu-danger',
                  label: 'Mover para a lixeira',
                  hint: 'Recuperar em Ferramentas → Lixeira',
                })
              : ''
          }
        </div>
      </section>
    </div>`,
    null,
    { closeLabel: 'Fechar' },
  );
}

function focusArchiveAgent(id) {
  const button = [...document.querySelectorAll('#archive [data-a=agentoptions]')].find(
    (b) => b.dataset.i === id,
  );
  (button || $('#archiveTitle')).focus({ preventScroll: true });
}

/* 33-anotacoes */
const ANOT_IMG = /\[\[img:([a-z0-9]+)\]\]/g;
const anotSrc = (imgs, id) => {
  const u = imgs && Object.prototype.hasOwnProperty.call(imgs, id) ? String(imgs[id]) : '';
  return u.startsWith('data:image/') ? u : '';
};
const anotHasImg = (a) => String(a.desc || '').search(ANOT_IMG) >= 0;
function anotHtml(a, edit) {
  return String(a.desc || '')
    .split(ANOT_IMG)
    .map((part, i) => {
      if (i % 2 === 0) return esc(part);
      const u = anotSrc(a.imgs, part);
      if (!u) return '';
      const img = `<img src="${esc(u)}" alt="Imagem da anotação">`;
      return edit
        ? `<span class="an-fig" contenteditable="false" data-img="${part}">${img}<button type="button" class="an-del" aria-label="Remover imagem">✕</button></span>`
        : img;
    })
    .join('');
}
function anotText(root) {
  let out = '';
  const walk = (n) =>
    n.childNodes.forEach((c) => {
      if (c.nodeType === 3) out += c.nodeValue;
      else if (c.nodeType !== 1) return;
      else if (c.dataset.img) out += `[[img:${c.dataset.img}]]`;
      else if (c.tagName === 'BR') out += '\n';
      else {
        if (/^(DIV|P)$/.test(c.tagName) && out && !out.endsWith('\n')) out += '\n';
        walk(c);
      }
    });
  walk(root);
  return out.replace(/\n$/, '');
}
function anotBindEditor() {
  const ed = $('#f_desc');
  if (!ed) return;
  let range = null;
  const keep = () => {
    const sel = getSelection();
    if (sel.rangeCount && ed.contains(sel.anchorNode)) range = sel.getRangeAt(0).cloneRange();
  };
  ['keyup', 'pointerup', 'input', 'blur'].forEach((ev) => ed.addEventListener(ev, keep));
  const sync = () => ed.classList.toggle('vazio', !ed.textContent && !ed.querySelector('img'));
  ed.addEventListener('input', sync);
  sync();
  ed.addEventListener('beforeinput', (e) => {
    if (e.inputType === 'insertParagraph') {
      e.preventDefault();
      document.execCommand('insertLineBreak');
    }
  });
  ed.addEventListener('paste', (e) => {
    e.preventDefault();
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
  });
  ed.addEventListener('drop', (e) => e.preventDefault());
  ed.addEventListener('click', (e) => {
    const del = e.target.closest('.an-del');
    if (del) {
      del.parentElement.remove();
      range = null;
      sync();
    }
  });
  const file = $('#anFile');
  $('#anAdd').addEventListener('click', () => {
    file.value = '';
    file.click();
  });
  file.addEventListener('change', async () => {
    try {
      if (!file.files[0]) return;
      const bmp = await createImageBitmap(file.files[0]);
      const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(bmp.width * k));
      cv.height = Math.max(1, Math.round(bmp.height * k));
      cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
      let url = cv.toDataURL('image/webp', 0.75);
      if (!url.startsWith('data:image/webp')) url = cv.toDataURL('image/jpeg', 0.75);
      const id = uid()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
      formState.imgs = { ...formState.imgs, [id]: url };
      const tmp = document.createElement('div');
      tmp.innerHTML = anotHtml({ desc: `[[img:${id}]]`, imgs: formState.imgs }, true);
      const fig = tmp.firstChild,
        after = document.createTextNode('\n');
      let r = range;
      if (!r || !ed.contains(r.startContainer)) {
        r = document.createRange();
        r.selectNodeContents(ed);
        r.collapse(false);
      }
      r.deleteContents();
      r.insertNode(after);
      r.insertNode(fig);
      r.setStart(after, 1);
      r.collapse(true);
      range = r;
      sync();
      ed.focus({ preventScroll: true });
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    } catch (e) {
      showIssue('Não foi possível abrir essa imagem. Tente um arquivo JPG ou PNG.');
    }
  });
}

/* 34-editor */
function openForm(list, idx, initial = {}) {
  const obj =
    S[list][idx] ||
    (list === 'rit'
      ? rit('', 'Energia', 1)
      : list === 'arm'
        ? {
            n: '',
            sk: 'Luta',
            dano: '1d8+2',
            crit: '19/x2',
            cat: '0',
            esp: 1,
            desc: '',
            cap: 0,
            mun: 'Nenhuma',
          }
        : list === 'hab'
          ? { n: '', pe: 0, desc: '' }
          : list === 'anot'
            ? { n: '', desc: '' }
            : { n: '', cat: '0', esp: 1, desc: '', qm: '' });

  formState = { ...obj, ...initial };
  if (list === 'arm') formState.agil ||= 'Automático';
  if (list === 'arm' || list === 'inv') {
    if (isLoadBackpack(formState)) formState.esp = loadStoredSpaces(formState);
    else if (formState.esp == null || formState.esp === '') formState.esp = 1;
  }
  if (list === 'hab' && !formState.tipo) formState.tipo = habTipo(obj) || 'Poder';

  const isAmmo = list === 'inv' && isInventoryAmmo(obj);
  const withUses = list === 'inv' && !isAmmo;
  const coreFields =
    isAmmo
      ? FORMS[list].filter(([key]) => key !== 'desc')
      : FORMS[list];
  const fields = withUses ? [...coreFields, ...USE_FIELDS] : coreFields;
  const fieldsHtml =
    `<div class="form-grid-2">` +
    fields
      .map(([k, label, type]) => {
        let ctrl = '';
        const fullSpan = k === 'n' || type === 1;
        if (list === 'anot' && k === 'desc') {
          return `<div class="form-span-2 an-field"><span>${label}</span>
        <div id="f_desc" class="an-editor" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Texto da anotação" data-ph="Escreva aqui. Para inserir uma imagem, posicione o cursor e use Adicionar.">${anotHtml(formState, true)}</div>
        <button type="button" class="mini-btn an-add" id="anAdd" aria-label="Adicionar imagem" title="Adicionar imagem"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="M3 18l5-5 3 3 5-6 5 6"/></svg>Adicionar</button>
        <input type="file" id="anFile" accept="image/*" hidden></div>`;
        }
        if (Array.isArray(type)) {
          ctrl = `<div style="margin-top:4px">${makeCsel({
            key: '_f.' + k,
            val: formState[k],
            options: type,
            variant: 'csel-box',
            onPick: (v) => {
              formState[k] = v;
            },
          })}</div>`;
        } else if (type === 'count') {
          ctrl = countField(k, k === 'usesMax' || formState.usesMax ? formState[k] : '');
        } else if (type === 1) {
          ctrl = `<textarea id="f_${k}" rows="3">${esc(formState[k])}</textarea>`;
        } else {
          ctrl = `<input id="f_${k}" value="${esc(formState[k])}">`;
        }
        return `<label class="${fullSpan ? 'form-span-2' : ''}">${label}${ctrl}</label>`;
      })
      .join('') +
    `</div>`;

  const titles = {
    rit: 'Ritual',
    arm: 'Arma / Ataque',
    hab: 'Habilidade / Poder',
    inv: 'Equipamento',
    anot: 'Anotação',
  };
  modal((idx == null ? 'Criar ' : 'Editar ') + (titles[list] || 'Item'), fieldsHtml, () => {
    const next = { ...formState };
    coreFields.forEach(([k, , type]) => {
      if (list === 'anot' && k === 'desc') {
        next.desc = anotText($('#f_desc'));
        next.imgs = Object.fromEntries(
          [...next.desc.matchAll(ANOT_IMG)]
            .map((m) => [m[1], anotSrc(formState.imgs, m[1])])
            .filter((x) => x[1]),
        );
      } else if (!Array.isArray(type)) next[k] = $('#f_' + k).value;
    });
    if (withUses) readUses(next);
    if (list === 'hab' && next.tipo === 'Origem') next.manualCost = true;
    next.n = next.n.trim() || 'Sem nome';
    if (list === 'rit') {
      next.c = +next.c || 1;
      next.el = normElement(next.el);
    }
    if (list === 'arm' || list === 'inv') {
      next.esp = loadStoredSpaces(next);
      if (!validateLoadSheet(loadWithEntry(S, list, next, idx))) return false;
    }
    if (idx == null) S[list].push(next);
    else {
      if (openAnot.has(obj)) openAnot.add(next);
      S[list][idx] = next;
    }
  });
  if (list === 'arm' || list === 'inv') $('#dlg').dataset.loadForm = '1';
  if (list === 'anot') anotBindEditor();
}

/* 35-imagens */
function openAvatarEditor(src, fit) {
  if (!String(src).startsWith('data:image/')) return;
  const img = new Image();
  img.onload = () => {
    const VIEW = 560,
      OUT = 240;
    const short = Math.min(img.width, img.height);
    const zMin = short / Math.max(img.width, img.height); // imagem inteira visível
    const zMax = 4;
    const v = { z: 1, x: 0, y: 0, ...(fit || {}) };

    modal(
      'Ajustar foto',
      `
      <p class="dlg-hint">Arraste para posicionar. Use o controle, a rolagem do mouse ou dois dedos para mudar o tamanho.</p>
      <canvas class="av-crop" id="avCrop" width="${VIEW}" height="${VIEW}" tabindex="0" aria-label="Prévia da foto. Use as setas para mover."></canvas>
      <div class="cfg-slider">
        <div><span>Tamanho</span><strong id="avZoomVal"></strong></div>
        <input type="range" class="op-range" id="avZoom" min="${Math.ceil(zMin * 100)}" max="${zMax * 100}" value="${Math.round(v.z * 100)}" aria-label="Tamanho da foto">
      </div>
      <div class="av-tools">
        <button type="button" class="mini-btn" id="avAll">Imagem inteira</button>
        <button type="button" class="mini-btn" id="avFill">Preencher</button>
        <button type="button" class="mini-btn" data-a="avatarpick">Trocar imagem</button>
        <button type="button" class="mini-btn danger" data-a="avatarclear">Remover</button>
      </div>
    `,
      () => {
        const c = document.createElement('canvas');
        c.width = c.height = OUT;
        paint(c);
        let out = c.toDataURL('image/webp', 0.86);
        if (!out.startsWith('data:image/webp')) {
          // sem WebP: PNG quando sobra área transparente, JPEG quando a foto cobre tudo
          const gaps = (img.width / short) * v.z < 0.999 || (img.height / short) * v.z < 0.999;
          out = c.toDataURL(gaps ? 'image/png' : 'image/jpeg', 0.86);
        }
        S.avatar = out;
        S.avatarSrc = src;
        S.avatarFit = { z: v.z, x: v.x, y: v.y };
      },
      { size: 'sm' },
    );

    const cv = $('#avCrop'),
      range = $('#avZoom'),
      label = $('#avZoomVal');

    // x e y são o deslocamento do centro, em fração do quadro
    function paint(c) {
      const size = c.width;
      const w = (img.width / short) * v.z,
        h = (img.height / short) * v.z;
      const lx = Math.abs(w - 1) / 2,
        ly = Math.abs(h - 1) / 2;
      v.x = Math.max(-lx, Math.min(lx, v.x));
      v.y = Math.max(-ly, Math.min(ly, v.y));
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, size, size);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, (0.5 - w / 2 + v.x) * size, (0.5 - h / 2 + v.y) * size, w * size, h * size);
    }
    const update = () => {
      paint(cv);
      range.value = Math.round(v.z * 100);
      label.textContent = range.value + '%';
    };
    // muda o tamanho mantendo fixo o ponto (px, py), medido a partir do centro
    const zoom = (z, px = 0, py = 0) => {
      const next = Math.max(zMin, Math.min(zMax, z));
      const k = next / v.z;
      v.x = px - (px - v.x) * k;
      v.y = py - (py - v.y) * k;
      v.z = next;
      update();
    };
    const at = (cx, cy) => {
      const r = cv.getBoundingClientRect();
      return [(cx - r.left) / r.width - 0.5, (cy - r.top) / r.height - 0.5];
    };

    const pts = new Map();
    cv.onpointerdown = (e) => {
      cv.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, at(e.clientX, e.clientY));
    };
    cv.onpointermove = (e) => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      const cur = at(e.clientX, e.clientY);
      const other = [...pts].find(([id]) => id !== e.pointerId)?.[1];
      pts.set(e.pointerId, cur);
      if (other) {
        const d0 = Math.hypot(prev[0] - other[0], prev[1] - other[1]);
        const d1 = Math.hypot(cur[0] - other[0], cur[1] - other[1]);
        v.x += (cur[0] - prev[0]) / 2;
        v.y += (cur[1] - prev[1]) / 2;
        if (d0 > 0) zoom((v.z * d1) / d0, (cur[0] + other[0]) / 2, (cur[1] + other[1]) / 2);
      } else {
        v.x += cur[0] - prev[0];
        v.y += cur[1] - prev[1];
        update();
      }
    };
    cv.onpointerup = cv.onpointercancel = (e) => pts.delete(e.pointerId);
    cv.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        zoom(v.z * Math.exp(-e.deltaY * 0.0015), ...at(e.clientX, e.clientY));
      },
      { passive: false },
    );
    cv.onkeydown = (e) => {
      const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!move) return;
      e.preventDefault();
      v.x += move[0] * 0.02;
      v.y += move[1] * 0.02;
      update();
    };
    range.oninput = () => zoom(range.value / 100);
    $('#avAll').onclick = () => {
      v.x = v.y = 0;
      zoom(zMin);
    };
    $('#avFill').onclick = () => {
      v.x = v.y = 0;
      zoom(1);
    };
    update();
  };
  img.src = src;
}

function pickImage(cb, maxDim = 240, quality = 0.84) {
  const f = $('#file');
  f.value = '';
  f.onchange = async () => {
    try {
      if (!f.files?.[0]) return;
      const bmp = await createImageBitmap(f.files[0]);
      const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      let q = quality,
        out = canvas.toDataURL('image/webp', q);
      const type = out.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
      if (type === 'image/jpeg') out = canvas.toDataURL(type, q);
      while (out.length > 1500000 && q > 0.7) out = canvas.toDataURL(type, (q -= 0.06));
      cb(out);
      save();
      render();
    } catch (e) {}
  };
  f.click();
}

function pickJsonFile(cb) {
  const f = $('#jsonFile');
  f.value = '';
  f.onchange = async () => {
    try {
      const file = f.files?.[0];
      if (!file) return;
      const text = await file.text();
      const parsed = JSON.parse(text);
      cb(parsed);
    } catch (e) {
      showIssue('Não consegui ler esse arquivo JSON. Confira se é um backup válido.');
    }
  };
  f.click();
}

/* 36-campos */
function setByKey(k, rawVal) {
  const prevMax = max();
  const parts = k.split('.');
  const isNum =
    k === 'nex' ||
    k === 'def' ||
    k === 'dt' ||
    parts[0] === 'attr' ||
    parts[0] === 'cur' ||
    parts[0] === 'max' ||
    parts[0] === 'bonusRes' ||
    (parts[0] === 'sk' && parts[2] === 'x');
  let val = isNum ? Math.trunc(+rawVal) || 0 : rawVal;
  if (parts[0] === 'attr') val = Math.max(ATTR_MIN, Math.min(ATTR_MAX, val));
  if (k === 'nex')
    val = Math.max(S.classe === 'Mundano' ? 0 : 5, Math.min(S.classe === 'Sobrevivente' ? 25 : 99, val));

  if (k === 'origem') {
    if (val !== S.origem) {
      delete S.premonitionSkill;
      delete S.scenePE;
    }
    const oldOriInfo = ORIGIN_DATA[S.origem];
    const newOriInfo = ORIGIN_DATA[val];

    if (oldOriInfo) {
      oldOriInfo.sk.forEach((s) => {
        if (sk(s).t === 1) S.sk[s] = { ...sk(s), t: 0 };
      });
      const pwrName = `${oldOriInfo.pow} (Origem: ${S.origem})`;
      S.hab = S.hab.filter((h) => h.n !== pwrName);
    }

    if (newOriInfo) {
      newOriInfo.sk.forEach((s) => {
        if (!S.sk[s]?.t) S.sk[s] = { ...sk(s), t: 1 };
      });
      const newPwrName = `${newOriInfo.pow} (Origem: ${val})`;
      if (!S.hab.some((h) => h.n === newPwrName)) {
        S.hab.push({ n: newPwrName, pe: originCost(val), desc: newOriInfo.desc });
      }
    }
  }

  if (parts[0] === 'sk') {
    S.sk[parts[1]] = { ...S.sk[parts[1]], [parts[2]]: val };
  } else if (parts[0] === 'rit' && parts[2]) {
    S.rit[+parts[1]][parts[2]] = parts[2] === 'el' ? normElement(val) : val;
  } else if (parts[1]) {
    if (!S[parts[0]]) S[parts[0]] = {};
    S[parts[0]][parts[1]] = val;
  } else {
    S[k] = val;
  }

  if (k === 'trilha' && !/Sem Trilha|Nenhuma/.test(String(val)) && S.nex < 10) {
    S.trilha = TRILHAS[S.classe]?.[0] || 'Sem Trilha';
  }

  if (k === 'classe') {
    const validTrilhas = TRILHAS[val] || ['Sem Trilha'];
    if (!validTrilhas.includes(S.trilha)) S.trilha = validTrilhas[0];
    if (val === 'Mundano') S.nex = 0;
    else if (val === 'Sobrevivente' && S.nex > 25) S.nex = 5;
    else if (val !== 'Mundano' && S.nex === 0) S.nex = 5;
  }

  if (k === 'cur.pv') {
    if (val > 0) S.morrendoPts = 0;
  }
  if (k === 'cur.san') {
    if (val > 0) S.insanoPts = 0;
  }

  if (S.auto && k !== 'cur.pv' && k !== 'cur.pe' && k !== 'cur.san') {
    const nextMax = max();
    ['pv', 'pe', 'san'].forEach((rk) => {
      if (S.cur[rk] == null || S.cur[rk] === prevMax[rk]) {
        S.cur[rk] = nextMax[rk];
      }
    });
  }
}

/* 37-seletor-de-cor */
function hexToHsv(hex) {
  const c = hexToRgb(hex);
  const r = c[0] / 255,
    g = c[1] / 255,
    b = c[2] / 255;
  const mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    d = mx - mn;
  let h = 0;
  if (d) {
    if (mx === r) {
      h = ((g - b) / d) % 6;
    } else if (mx === g) {
      h = (b - r) / d + 2;
    } else {
      h = (r - g) / d + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: h, s: mx ? d / mx : 0, v: mx };
}
function hsvToHex(h, s, v) {
  h = ((h % 360) + 360) % 360;
  const c = v * s,
    x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
    m = v - c;
  let r = 0,
    g = 0,
    b = 0;
  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  const t = (n) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return '#' + t(r) + t(g) + t(b);
}
let pk = null;
function pkRecent() {
  try {
    const a = JSON.parse(localStorage.getItem('opRecentColors') || '[]');
    return Array.isArray(a)
      ? a
          .filter(function (x) {
            return /^#[0-9a-f]{6}$/i.test(x);
          })
          .slice(0, 11)
      : [];
  } catch (e) {
    return [];
  }
}
function pkPushRecent(hx) {
  try {
    const a = pkRecent().filter(function (x) {
      return x.toLowerCase() !== hx.toLowerCase();
    });
    a.unshift(hx);
    localStorage.setItem('opRecentColors', JSON.stringify(a.slice(0, 11)));
  } catch (e) {}
}
const PK_BARS = { pv: '#b02433', san: '#862699', pe: '#db7612' };
function pkVal(attr, key) {
  if (attr === 'cbar') return (S.customBars || PK_BARS)[key] || PK_BARS[key];
  return getActiveColors()[key];
}
function pkApplyLive(hex) {
  if (pk.attr === 'cbar') {
    if (!S.customBars) S.customBars = Object.assign({}, PK_BARS);
    S.customBars[pk.key] = hex;
    const pid = pk.key === 'pv' ? '#prevPv' : pk.key === 'san' ? '#prevSan' : '#prevPe';
    const pill = document.querySelector(pid);
    if (pill) pill.style.background = hex;
  } else {
    if (!S.customColors) S.customColors = snapColors();
    S.customColors[pk.key] = hex;
  }
  const hx = document.querySelector('[data-hex="' + pk.key + '"]');
  if (hx) hx.textContent = hex;
  const sw = document.querySelector('[data-sw="' + pk.attr + ':' + pk.key + '"]');
  if (sw) sw.style.background = hex;
  applyAppearance();
}
function pkVariations(h, s, v) {
  const L = (k) => hsvToHex(h, Math.max(0, s * (1 - k)), Math.min(1, v + (1 - v) * k));
  const D = (k) => hsvToHex(h, s, v * (1 - k));
  return [
    ['Claro 2', L(0.55)],
    ['Claro 1', L(0.28)],
    ['Escuro 1', D(0.28)],
    ['Escuro 2', D(0.55)],
    ['Complementar', hsvToHex(h + 180, s, v)],
    ['Análoga −', hsvToHex(h - 30, s, v)],
    ['Análoga +', hsvToHex(h + 30, s, v)],
    ['Tríade −', hsvToHex(h - 120, s, v)],
    ['Tríade +', hsvToHex(h + 120, s, v)],
    ['Suave', hsvToHex(h, s * 0.45, Math.min(1, v * 0.95 + 0.1))],
  ];
}
function pkSwBtn(label, hex) {
  return (
    '<button type="button" class="cpk-sw" data-a="cpset" data-i="' +
    hex +
    '" style="background:' +
    hex +
    '" title="' +
    hex +
    '"><i>' +
    label +
    '</i></button>'
  );
}
function pkBuild() {
  const fams = [350, 0, 22, 42, 95, 150, 175, 198, 220, 265, 305];
  const rows = [
    [0.3, 1],
    [0.52, 0.96],
    [0.74, 0.9],
    [0.9, 0.78],
    [0.95, 0.62],
    [0.9, 0.45],
    [0.85, 0.3],
  ];
  let pal = '';
  rows.forEach(function (r) {
    fams.forEach(function (f) {
      const hx = hsvToHex(f, r[0], r[1]);
      pal +=
        '<button type="button" class="cpk-pal-sw" data-a="cpset" data-i="' +
        hx +
        '" style="background:' +
        hx +
        '" title="' +
        hx +
        '"></button>';
    });
  });
  for (let i = 0; i < 11; i++) {
    const hx = hsvToHex(0, 0, 1 - i / 10);
    pal +=
      '<button type="button" class="cpk-pal-sw" data-a="cpset" data-i="' +
      hx +
      '" style="background:' +
      hx +
      '" title="' +
      hx +
      '"></button>';
  }
  const th =
    pkRecent()
      .map(function (hx) {
        return (
          '<button type="button" class="cpk-pal-sw" data-a="cpset" data-i="' +
          hx +
          '" style="background:' +
          hx +
          '" title="' +
          hx +
          '"></button>'
        );
      })
      .join('');
  closeCsel();
  $('#cpDlg').innerHTML =
    '<h3>Selecionar Cor</h3><div class="cpk-sub">' +
    esc(pk.label) +
    '</div>' +
    '<div class="cpk-cmp"><div id="cpkOld"><span>Atual</span></div><div id="cpkNew"><span>Nova</span></div></div>' +
    '<div class="cpk-sv" id="cpkSv"><div class="cpk-handle" id="cpkHandle"></div></div>' +
    '<input type="range" class="cpk-hue" id="cpkHue" min="0" max="360" step="1">' +
    '<div class="cpk-row"><label>HEX</label><input type="text" id="cpkHex" maxlength="7" spellcheck="false" autocomplete="off"><code class="cpk-rgb" id="cpkRgb"></code></div>' +
    '<div class="color-group-lbl">Variações da cor</div><div class="cpk-var" id="cpkVar"></div>' +
    '<div class="color-group-lbl">Paleta</div><div class="cpk-pal">' +
    pal +
    '</div>' +
    (th ? `<div class="color-group-lbl">Cores recentes</div><div class="cpk-themes">${th}</div>` : '') +
    '<div class="cpk-foot"><button type="button" class="mini-btn" data-a="cpcancel">Cancelar</button><button type="button" class="mini-btn cpk-ok" data-a="cpok">Aplicar</button></div>';
  const sv = $('#cpkSv');
  const mv = function (e) {
    const r = sv.getBoundingClientRect();
    pk.s = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    pk.v = 1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    pkCommit(false, false);
  };
  sv.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    sv.setPointerCapture(e.pointerId);
    pk.drag = true;
    mv(e);
  });
  sv.addEventListener('pointermove', function (e) {
    if (pk.drag) mv(e);
  });
  const up = function () {
    if (pk && pk.drag) {
      pk.drag = false;
      pkCommit(false, true);
    }
  };
  sv.addEventListener('pointerup', up);
  sv.addEventListener('pointercancel', up);
  $('#cpkHue').addEventListener('input', function (e) {
    pk.h = +e.target.value;
    pkCommit(false, false);
  });
  $('#cpkHue').addEventListener('change', function () {
    pkCommit(false, true);
  });
  $('#cpkHex').addEventListener('input', function (e) {
    let v = e.target.value.trim();
    if (v[0] !== '#') v = '#' + v;
    if (/^#[0-9a-fA-F]{6}$/.test(v)) {
      const o = hexToHsv(v);
      pk.h = o.h;
      pk.s = o.s;
      pk.v = o.v;
      pkCommit(true, true);
    }
  });
}
function pkCommit(skipHex, final) {
  pk.hex = hsvToHex(pk.h, pk.s, pk.v);
  pkLight(skipHex);
  if (final) {
    pkHeavy();
    return;
  }
}
function pkLight(skipHex) {
  const hex = pk.hex,
    c = hexToRgb(hex);
  const sv = $('#cpkSv');
  if (!sv) return;
  sv.style.setProperty('--hue', hsvToHex(pk.h, 1, 1));
  const hd = $('#cpkHandle');
  hd.style.left = pk.s * 100 + '%';
  hd.style.top = (1 - pk.v) * 100 + '%';
  hd.style.background = hex;
  const nw = $('#cpkNew');
  nw.style.background = hex;
  nw.style.color = contrastFg(hex);
  if (!skipHex) $('#cpkHex').value = hex;
  $('#cpkRgb').textContent = 'RGB ' + c[0] + ', ' + c[1] + ', ' + c[2];
}
function pkHeavy() {
  if (!pk) return;
  const o = $('#cpkOld');
  o.style.background = pk.orig;
  o.style.color = contrastFg(pk.orig);
  $('#cpkHue').value = Math.round(pk.h);
  $('#cpkVar').innerHTML = pkVariations(pk.h, pk.s, pk.v)
    .map(function (x) {
      return pkSwBtn(x[0], x[1]);
    })
    .join('');
  pkApplyLive(pk.hex);
}
function pkRender(skipHex) {
  pkLight(skipHex);
  pkHeavy();
}
document.addEventListener(
  'close',
  function (e) {
    if (!e.target || e.target.id !== 'cpDlg' || !pk) return;
    const was = pk;
    pk = null;
    if (!was.ok) {
      S.customColors = was.snapC ? JSON.parse(was.snapC) : undefined;
      S.customBars = was.snapB ? JSON.parse(was.snapB) : undefined;
      if (!was.snapC) delete S.customColors;
      if (!was.snapB) delete S.customBars;
      save();
      applyAppearance();
    }
    if ($('#dlg') && $('#dlg').open) ACTIONS.cfg();
  },
  true,
);

let catG = 'all',
  catQ = '';

/* 39-migracoes */
// O contador de usos é independente das caixas de munição e dos carregadores.
const itemUses = new Map([
  ...CAT_ITEMS.exp.map(([name]) => [name, 1]),
  ...CAT_ITEMS.par.filter(([name]) => name.startsWith('Catalisador ')).map(([name]) => [name, 1]),
  ['Cicatrizante', 3],
  ...[
    'Alimento energético',
    'Antibiótico',
    'Antídoto',
    'Antiemético',
    'Anti-histamínico',
    'Anti-inflamatório',
    'Antitérmico',
    'Broncodilatador',
    'Coagulante',
  ].map((n) => [n, 1]),
  ...['Spray de pimenta', 'Taser', 'Pistola de dardos', 'Pistola sinalizadora'].map((n) => [n, 2]),
]);
const itemDefaults = new Map(CAT_ITEMS.ope.map((row) => [row[0], row[3]]));
const correctedText = new Map([
  [
    'Empunhando duas armas (ao menos uma leve), pode atacar com cada uma ao usar Agredir. Sofre -20 nos testes de ataque até seu próximo turno.',
    'Empunhando duas armas (ao menos uma leve), pode atacar com cada uma ao usar Agredir. Sofre −1d20 nos testes de ataque até seu próximo turno.',
  ],
  [
    'Ao atacar, pode adotar postura defensiva: até seu próximo turno, +5 na Defesa e -20 nos testes de ataque.',
    'Ao atacar, pode adotar postura defensiva: até seu próximo turno, +5 na Defesa e −1d20 nos testes de ataque.',
  ],
  [
    'Ao facilitar uma investigação, gaste 1 PE para usar Força ou Agilidade no lugar do atributo-base. Se tiver sucesso, o próximo aliado que aproveitar seu bônus também recebe +20 no teste.',
    'Ao facilitar uma investigação, gaste 1 PE para usar Força ou Agilidade no lugar do atributo-base. Se tiver sucesso, o próximo aliado que aproveitar seu bônus também recebe +1d20 no teste.',
  ],
  [
    'Recebe +20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição em cada cena.',
    'Recebe +1d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição em cada cena.',
  ],
  [
    'Acelera o tempo ao redor das feridas do alvo, estancando hemorragias e regenerando tecidos instantaneamente (o alvo envelhece 1 ano).',
    'O alvo recupera 3d8+3 PV e envelhece um ano. Na forma discente, a cura aumenta para 5d8+5 PV. Na verdadeira, aumenta para 7d8+7 PV.',
  ],
  [
    'Dispara uma corrente elétrica contra o alvo, causando dano de eletricidade e deixando-o vulnerável por uma rodada (Fortitude parcial). Dobro de dano em objetos eletrônicos.',
    'O alvo sofre 3d6 de dano de eletricidade e fica vulnerável por uma rodada. Se passar em Fortitude, sofre metade do dano e evita a condição. Objetos eletrônicos sofrem o dobro do dano.',
  ],
  [
    'Invade a mente do alvo com sigilos cortantes, causando dano de Conhecimento e atordoamento.',
    'Escolha entre causar 6d6 de dano de Conhecimento e atordoar o alvo por uma rodada ou estabelecer comunicação telepática entre duas pessoas voluntárias. Na primeira opção, Vontade reduz o dano à metade e evita o atordoamento.',
  ],
  [
    'Ao realizar um ataque, gaste PE para receber bônus no teste de ataque ou na rolagem de dano. Cada +5 pode ser distribuído livremente entre ataque e dano.',
    'Ao realizar um ataque, gaste PE para receber bônus no teste de ataque ou na rolagem de dano. A cada +5, escolha se aplica essa parcela ao ataque ou ao dano. Por exemplo, +10 permite somar +5 a cada um.',
  ],
  [
    'Ao fazer um teste de perícia em que não é treinado, gaste PE para receber os benefícios de ser treinado nela.',
    'Ao testar uma perícia em que não é treinado, você pode gastar 2 PE para ser considerado treinado apenas nesse teste.',
  ],
  [
    'Escolha duas perícias em que é treinado (exceto Luta e Pontaria). Ao testar uma delas, gaste PE para somar um dado ao resultado.',
    'Escolha duas perícias em que é treinado (exceto Luta e Pontaria). Ao testar uma delas, você pode gastar 2 PE para somar 1d6 ao resultado. Em NEX mais alto, pode escolher um dado maior pelo custo indicado.',
  ],
]);
function updateCatalogEntries(sheet) {
  const origin = ORIGIN_DATA[sheet.origem];
  if (origin && origin.pow) {
    const h = sheet.hab.find((h) => h.n === `${origin.pow} (Origem: ${sheet.origem})`);
    if (h && h.desc === oldOriginText[sheet.origem] && h.desc) {
      if (sheet.origem === 'Profetizado' && sheet.sk['Religião']?.t === 1 && !sheet.premonitionSkill) {
        // Preserve the previous selection, but allow replacing it without retaining a free training.
        sheet.premonitionSkill = 'Religião';
        sheet.sk['Religião'].t = 0;
      }
      h.desc = origin.desc;
    }
    if (h && h.desc === origin.desc && h.pe === 0 && !h.manualCost) h.pe = originCost(sheet.origem);
  }
  for (const weapon of sheet.arm) {
    // Retira somente o texto automático do catálogo antigo. Preserva notas pessoais.
    const base = CAT_ARM.find((e) => e[0] === weapon.n);
    if (base) {
      const [main, second] = base[2].split('/');
      if (second && weapon.dano === base[2]) weapon.dano = main;
      if (typeof weapon.desc === 'string') {
        if (base[10] && weapon.desc.startsWith(base[10]))
          weapon.desc = weapon.desc.slice(base[10].length).trimStart();
        if (second) weapon.desc = weapon.desc.replace('Dano alternativo: ' + second + '.', '').trim();
      }
    }
    if (weapon.n === 'Motoserra') {
      weapon.n = 'Motosserra';
      if (sheet.favArm === 'Motoserra') sheet.favArm = weapon.n;
    }
    if (weapon.n === 'Lança-chamas' && weapon.tipo === 'Fogo') weapon.tipo = 'F';
  }
  for (const r of sheet.rit) {
    if (correctedText.has(r.desc)) r.desc = correctedText.get(r.desc);
    const base = LIB.find(
      (x) => x.n === r.n && (x.desc === r.desc || (r.desc && oldRitualText[x.n] === r.desc)),
    );
    if (base && oldRitualText[r.n] === r.desc) r.desc = base.desc;
    if (base?.cd && r.cd == null) r.cd = 1;
    if (base?.cv && r.cv == null) r.cv = 1;
  }
  sheet.inv = sheet.inv.filter(it => !isKitMelhoria(it) || (it.desc && !it.desc.startsWith('Ferramentas e componentes para melhorar ou amaldiçoar armas.')));
  for (const it of sheet.inv) {
    // A ficha antiga tinha um uso por frasco. Mantenha as aplicações já gastas.
    if (
      it.n === 'Cicatrizante' &&
      it.desc === itemDefaults.get(it.n).replace('três aplicações', 'uma aplicação')
    ) {
      it.desc = itemDefaults.get(it.n);
      if (+it.usesMax === 1) {
        it.usesMax = 3;
        it.usesLeft = +it.usesLeft === 0 ? 2 : 3;
      }
    }
    if (it.usesMax != null || it.mun || (it.qm != null && it.qm !== '')) continue;
    const original = itemDefaults.get(it.n);
    if (!it.desc && original) it.desc = original;
    it.usesMax = itemUses.get(it.n) || 0;
    it.usesLeft = it.usesMax;
  }
  for (const entry of sheet.hab) {
    if (correctedText.has(entry.desc)) entry.desc = correctedText.get(entry.desc);
  }
}

/* 40-consumo */
function useCount(value) {
  return Math.max(0, Math.min(9999, Math.trunc(Number(value) || 0)));
}
function countMeter(left, max, label) {
  const percent = ((100 * left) / max).toFixed(1);
  return `<div class="wp-am-line" role="meter" aria-label="${label}" title="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${left}">
    <i style="width:${percent}%"></i><b>${left}/${max}</b>
  </div>`;
}
const isInventoryAmmo = (it) =>
  !!it &&
  (Boolean(it.mun && it.mun !== 'Nenhuma') ||
    (it.qm != null && it.qm !== '') ||
    CAT_ITEMS.mun.some((e) => loadName(e[0]) === loadName(it.n)));
function inventoryCount(it) {
  const ammo = it.qm != null && it.qm !== '';
  const max = ammo ? qmDen(it) : useCount(it.usesMax);
  const left = Math.min(max, ammo ? Math.max(0, Number(it.qm) || 0) : useCount(it.usesLeft));
  return { ammo, max, left };
}
function itemUsesHtml(it, i) {
  const { ammo, max, left } = inventoryCount(it);
  if (!max) return '';
  return `<div class="wp-ammo">
    ${countMeter(left, max, ammo ? 'Munição' : 'Usos')}
    <button type="button" class="use-btn sm" data-a="consumeItem" data-i="${i}" ${left ? '' : 'disabled'}><b>${left ? 'Usar' : 'Esgotado'}</b></button></div>`;
}
function ammoState(w) {
  const cap = Math.max(0, +w.cap || 0),
    m = w.mun && w.mun !== 'Nenhuma' ? w.mun : '';
  if (!cap || !m) return null;
  let c = w.carga == null || w.carga === '' ? cap : +w.carga;
  return { cap, m, c: Math.max(0, Math.min(cap, c || 0)) };
}
function qmDen(it) {
  return Math.max(
    +it.qmax || CAT_ITEMS.mun.find((x) => x[0] === (it.mun || it.n))?.[4] || 1,
    +it.qm || 0,
  );
}
function ammoBoxes(m) {
  return S.inv.filter((it) => it.qm !== '' && it.qm != null && (it.mun || it.n) === m && +it.qm > 0);
}
function ammoReserve(type) {
  return ammoBoxes(type).reduce((total, box) => total + Number(box.qm), 0);
}
function ammoHtml(w, i) {
  const a = ammoState(w);
  if (!a) return '';
  const tot = ammoReserve(a.m);
  const info = `${esc(a.m)}: ${a.c}/${a.cap}, reserva ${tot}`;
  return `<div class="wp-ammo">
    ${countMeter(a.c, a.cap, info)}
    ${/^Balas/.test(a.m) && modReqOk('auto', w) ? `<button type="button" class="use-btn sm" data-a="rajada" data-i="${i}" title="Rajada: gasta 10 balas e causa +2 dados de dano (regra opcional de munição)"${a.c >= 10 ? '' : ' disabled'}>Rajada</button>` : ''}
    <button type="button" class="use-btn sm" data-a="${a.c ? 'usar' : 'reload'}" data-i="${i}"${a.c || tot ? '' : ' disabled'}><b>${a.c ? 'Usar' : tot ? 'Recarregar' : 'Sem reserva'}</b></button>
  </div>`;
}

// O consumo manual e a recarga operam sobre a mesma unidade do inventário.
function takeFromStock(item, amount = 1) {
  const index = S.inv.indexOf(item);
  if (index < 0 || amount <= 0) return 0;
  const { ammo, max, left } = inventoryCount(item);
  const taken = Math.min(amount, left);
  if (!taken) return 0;
  if (taken === left) S.inv.splice(index, 1);
  else if (ammo) {
    item.qmax = max;
    item.qm = left - taken;
  } else item.usesLeft = left - taken;
  return taken;
}
function reloadWeapon(weapon) {
  const state = weapon && ammoState(weapon);
  if (!state || state.c === state.cap) return false;
  let charge = state.c;
  let mods=charge?weapon.modsMunicao||[]:null;
  for (const box of ammoBoxes(state.m)) {
    const picks=['Dum Dum','Explosiva'].filter(n=>box.mods?.includes(n));
    if(mods&&mods.join()!==picks.join())continue;
    mods=picks;
    charge += takeFromStock(box, state.cap - charge);
    if (charge === state.cap) break;
  }
  if (charge === state.c) return false;
  weapon.modsMunicao=mods;
  weapon.carga = charge;
  return true;
}
function spendAmmo(weapon, count) {
  const state = weapon && ammoState(weapon);
  if (!state || state.c < count) return false;
  weapon.carga = state.c - count;
  return true;
}
function inventoryChange(changed) {
  if (!changed) return;
  save();
  // A carga altera os totais de perícias quando o agente deixa de estar sobrecarregado.
  render();
}

/* 41-catalogo */
let catSub = '';
const CAT_SUBS = [
  ['', 'Todas'],
  ['Luta', 'Corpo a corpo'],
  ['Pontaria', 'Disparo'],
];
function catEntries(g) {
  const q = loadName(catQ);
  const groups =
    g === 'all'
      ? CAT_TABS.filter(([key]) => key !== 'all' && (isMixed() || key !== 'arm')).map(([key]) => key)
      : [g];
  return groups
    .flatMap((group) =>
      (group === 'arm' ? CAT_ARM : CAT_ITEMS[group] || []).map((e, i) => ({ e, i, group })),
    )
    .filter(
      ({ e, group }) =>
        (!q || loadName(e[0]).includes(q)) &&
        (g !== 'arm' || !catSub || group !== 'arm' || e[7] === catSub),
    );
}
function catListHtml() {
  const rows = catEntries(catG);
  if (!rows.length) return catQ.trim() ? '<div class="cb-empty">Nada encontrado para essa busca.</div>' : '';
  const tile = ({ e, i, group }) => {
    const n = (group === 'arm' ? S.arm : S.inv).filter((x) => x.n === e[0]).length;
    if (group === 'arm') {
      const alc = e[4] && e[4] !== '—' ? e[4] : 'Corpo a corpo';
      const mun = e[8] ? `${e[8]} · ${e[9]} tiros` : '';
      const agility = agileWeapon({ n: e[0], sk: e[7] }) ? 'Ágil' :
        isBayonet({ n: e[0] }) ? 'Ágil quando fixada' : '';
      return previewCard({ name: e[0], i, action: 'catadd', group, badge: e[1], owned: n,
        detail: previewInfo('Dano ' + e[2], 'Crít ' + e[3], alc, TIPO_DANO[e[5]] || e[5],
          agility, e[7], e[6] + ' esp.', mun) });
    }
    const count = itemUses.get(e[0]);
    const meta = ['Cat. ' + e[1], e[2] + ' esp.']
      .concat(count ? [count === 1 ? '1 uso' : count + ' usos'] : [])
      .concat(e[4] ? ['caixa com ' + e[4]] : [])
      .concat(e[5] ? [e[5]] : [])
      .join(' • ');
    return previewCard({ name: e[0], i, action: 'catadd', group, badge: e[1], owned: n,
      detail: previewInfo(meta) + (group === 'mun' ? '' : previewText(e[3])) });
  };
  if (catG !== 'arm' && catG !== 'all') return rows.map(tile).join('');
  const groups =
    catG === 'arm' ? ['0', 'I', 'II', 'III', 'IV'].map((c) => [c, 'Categoria ' + c]) : CAT_TABS.slice(1);
  return groups
    .map(([key, label]) => {
      const items = rows.filter((r) => (catG === 'arm' ? r.e[1] : r.group) === key);
      return items.length
        ? `<div class="cat-group"><span>${label}</span><i>${items.length}</i></div>${items.map(tile).join('')}`
        : '';
    })
    .join('');
}
function openCatalog(g) {
  if (g) catG = g;
  const mix = isMixed(),
    items = catG !== 'arm' || mix;
  const heading = mix
    ? 'Catálogo de Armas e Inventário'
    : catG === 'arm'
      ? 'Catálogo de Armas'
      : 'Catálogo de Itens';
  catalogModal(
    heading,
    `
    <div class="cat-top">
      ${
        items
          ? `<div class="cat-tabs cat-categories" role="group" aria-label="Categorias do catálogo">${CAT_TABS.filter(
              ([k]) => mix || k !== 'arm',
            )
              .map(
                ([k, l]) =>
                  `<button type="button" class="mini-btn${k === catG ? ' on' : ''}" aria-pressed="${k === catG}" data-a="cattab" data-l="${k}">${l}</button>`,
              )
              .join('')}</div>`
          : ''
      }
      ${catG === 'arm' ? `<div class="cat-subs" role="group" aria-label="Tipos de arma">${CAT_SUBS.map(([k, l]) => `<button type="button" class="mini-btn${k === catSub ? ' on' : ''}" aria-pressed="${k === catSub}" data-a="catsub" data-l="${k}">${l}</button>`).join('')}</div>` : ''}
      <input id="catQ" class="cat-q" type="search" value="${esc(catQ)}" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Buscar ${catG === 'arm' ? 'arma' : 'item'}…" aria-label="Buscar no catálogo">
    </div>
    <div class="cat-list cat-grid dlg-grid-2" id="catList">${catListHtml()}</div>`,
  );
}

/* 42-buscas */
// Cada busca descreve apenas o estado, a lista e o contador que controla.
// Campos com botões de limpeza mantêm o foco após limpar ou pressionar Escape.
const searchFields = new Map([
  [
    'q',
    {
      clear: 'qClear',
      value: () => q,
      update: (value) => {
        q = value;
      },
      list: '#rl',
      html: ritList,
      count: '#qCount',
      label: ritCountLabel,
    },
  ],
  [
    'hq',
    {
      clear: 'hClear',
      value: () => hq,
      update: (value) => {
        hq = value;
        habRefresh();
      },
      count: '#hCount',
      label: habCountLabel,
    },
  ],
  [
    'ppQ',
    {
      clear: 'ppClear',
      value: () => pwQ,
      update: (value) => {
        pwQ = parQ = value;
      },
      list: '#ppList',
      html: ppLista,
      count: '#ppCount',
      label: ppCountLabel,
      dialog: true,
    },
  ],
  [
    'libQ',
    {
      value: () => libQ,
      update: (value) => {
        libQ = value;
      },
      list: '#libList',
      html: libLista,
    },
  ],
  [
    'catQ',
    {
      update: (value) => {
        catQ = value;
      },
      list: '#catList',
      html: catListHtml,
    },
  ],
  [
    'hbSearch',
    {
      update: (value) => {
        hbQ = value;
      },
      list: '#hbList',
      html: hbListHtml,
    },
  ],
]);
const searchClear = new Map(
  Array.from(searchFields)
    .filter(([, field]) => field.clear)
    .map(([id, field]) => [field.clear, id]),
);

const clearButtonSelector = Array.from(searchClear.keys(), (id) => '#' + id).join(',');

function refreshSearch(field, input) {
  field.update(input.value);
  const list = field.list && $(field.list);
  if (list) {
    list.innerHTML = field.html();
    if (field.html === ritList) prepareCards(list);
  }
  const count = field.count && $(field.count);
  if (count) count.textContent = field.label();
  if (field.clear) input.closest('.rit-search')?.classList.toggle('has-q', !!input.value);
}
document.addEventListener('input', (event) => {
  const field = searchFields.get(event.target.id);
  if (field) refreshSearch(field, event.target);
});
document.addEventListener('click', (event) => {
  const clear = event.target.closest?.(clearButtonSelector);
  if (!clear) return;
  const id = searchClear.get(clear.id);
  const input = document.getElementById(id);
  if (!input) return;
  input.value = '';
  input.focus();
  refreshSearch(searchFields.get(id), input);
});
function handleSearchEscape(event, dialog) {
  if (event.key !== 'Escape') return;
  const field = searchFields.get(event.target.id);
  if (!field?.clear || !!field.dialog !== dialog || !field.value()) return;
  event.preventDefault();
  if (dialog) event.stopPropagation();
  document.getElementById(field.clear)?.click();
}
// Nos diálogos, limpar a busca tem prioridade sobre o fechamento da janela.
document.addEventListener('keydown', (event) => handleSearchEscape(event, true), true);
document.addEventListener('keydown', (event) => handleSearchEscape(event, false));

/* 43-nuvem */
const apiBase = String(window.OP_API_BASE || '').replace(/\/$/, '');
const onlineBackup =
  !!window.validarFicha &&
  (apiBase
    ? /^https:\/\/[^/?#]+(?:\/functions\/v1\/fichas)?$/.test(apiBase)
    : location.protocol !== 'file:' &&
      !location.hostname.endsWith('.github.io') &&
      typeof window.OP_API_BASE === 'string');
const NUVEM_KEY = 'ficha_op_nuvem_v2:' + (apiBase || location.origin);
let nuvMsg = '',
  nuvErro = false,
  nuvPendPub = null,
  nuvPull = false,
  nuvChaveVisivel = false;
const nuvemLer = () => {
  try {
    const o = JSON.parse(localStorage.getItem(NUVEM_KEY));
    return o && typeof o === 'object' ? o : {};
  } catch (e) {
    return {};
  }
};
const links = new Map(Object.entries(nuvemLer()));
const pending = new Map(),
  queues = new Map(),
  notices = new Map(),
  lastSaved = new Map();
function nuvemLink(id) {
  const item = links.get(id);
  return item?.codigo ? item : null;
}
function nuvemSalvarLink(id, link) {
  links.set(id, link);
  const all = nuvemLer();
  if (all[id]?.codigo === link.codigo && all[id]?.versao > link.versao) return;
  all[id] = link;
  try {
    localStorage.setItem(NUVEM_KEY, JSON.stringify(all));
  } catch {
    throw new Error('Não há espaço para guardar a chave. Copie a chave e o código antes de sair.');
  }
}
function ownerKey() {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}
async function nuvemApi(metodo, caminho, corpo, chave) {
  if (!onlineBackup)
    throw new Error(
      'O servidor de códigos ainda não está configurado. O salvamento local e a exportação JSON continuam disponíveis.',
    );
  const base = apiBase;
  const cab = { 'Content-Type': 'application/json' };
  if (chave) cab['X-Chave-Proprietario'] = chave;
  let r;
  try {
    r = await fetch(base + '/api/fichas' + caminho, {
      method: metodo,
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(30000),
      headers: cab,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch (e) {
    throw Object.assign(
      new Error(
        'Servidor de códigos indisponível. Abra a ficha pelo endereço do site (servidor ligado).',
      ),
      { rede: true },
    );
  }
  let dados = {};
  try {
    dados = await r.json();
  } catch (e) {}
  if (!r.ok)
    throw Object.assign(new Error(dados.erro || 'Falha na requisição (' + r.status + ').'), {
      status: r.status,
      dados,
    });
  if (metodo === 'GET' && !caminho.endsWith('/versoes') && !window.validarFicha(dados.ficha))
    throw new Error('O backup é inválido. Nenhuma ficha foi substituída.');
  if (
    !caminho.includes('/versoes') &&
    (!/^[A-Z0-9]{10}$/.test(dados.codigo) || !Number.isSafeInteger(dados.versao))
  )
    throw new Error('Resposta inválida do servidor de fichas.');
  return dados;
}
async function copiarTexto(txt) {
  try {
    await navigator.clipboard.writeText(txt);
    return true;
  } catch (e) {}
  try {
    const t = document.createElement('textarea');
    t.value = txt;
    t.style.cssText = 'position:fixed;opacity:0;top:0';
    (document.querySelector('dialog[open]') || document.body).appendChild(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  } catch (e) {
    return false;
  }
}
// Serializa por slot. Nunca usa a ficha ativa como destino de uma resposta atrasada.
function scheduleBackup(sheet, delay = 1200) {
  if (window.OP_SITE?.backups === false) return;
  if (Store.accountScope) return; // As contas têm um backup próprio; compartilhar por código continua manual.
  if (!onlineBackup || !Store.checked) return;
  clearTimeout(pending.get(sheet.id));
  pending.set(
    sheet.id,
    setTimeout(() => syncSheet(sheet).catch(() => {}), delay),
  );
}
function backupSnapshot(sheet) {
  // Inclui só a trilha do agente, sem levar a biblioteca pessoal de outros slots.
  if (sheet.backupTrail?.n === sheet.trilha && sheet.backupTrail?.classe === sheet.classe) return sheet;
  const { backupTrail, ...copy } = sheet;
  if (HB_APPLIED.includes(sheet.trilha)) {
    copy.backupTrail = { classe: sheet.classe, n: sheet.trilha, hab: EXP_TRILHAS[sheet.trilha] };
  }
  return copy;
}
function payload(sheet) {
  const { ts, ...content } = sheet;
  return JSON.stringify(content);
}
function syncSheet(sheet, explicit = false, privacy = null) {
  const id = sheet.id;
  clearTimeout(pending.get(id));
  pending.delete(id);
  const run = async () => {
    if (!Store.slots.includes(sheet)) return;
    if (!onlineBackup)
      throw new Error('Servidor de códigos não configurado. Seus dados continuam no dispositivo.');
    const snapshot = backupSnapshot(sheet);
    if (!window.validarFicha(snapshot))
      throw new Error('Ficha inválida para backup. Confira os campos ou exporte o JSON.');
    const content = payload(snapshot);
    if (!explicit && lastSaved.get(id) === content && !notices.has(id)) return;
    let link = links.get(id);
    if (!link) {
      const existing = nuvemLer()[id];
      if (existing)
        throw new Error(
          'Este agente foi vinculado em outra aba. Reabra a ficha para consultar o código.',
        );
      link = { chave: ownerKey() };
      nuvemSalvarLink(id, link);
    }
    const body = { ficha: snapshot };
    if (link.codigo) body.versaoBase = link.versao;
    if (link.chave && privacy !== null) body.publica = privacy;
    let remote;
    try {
      remote = await nuvemApi(
        link.codigo ? 'PUT' : 'POST',
        link.codigo ? '/' + link.codigo : '',
        body,
        link.chave,
      );
    } catch (e) {
      if (!link.codigo && e.status === 409 && e.dados?.codigo) {
        nuvemSalvarLink(id, {
          ...link,
          codigo: e.dados.codigo,
          versao: e.dados.versao,
          publica: e.dados.publica,
        });
      }
      throw e;
    }
    nuvemSalvarLink(id, {
      codigo: remote.codigo,
      versao: remote.versao,
      publica: remote.publica,
      chave: link.chave,
    });
    lastSaved.set(id, content);
    notices.delete(id);
    if (!explicit && S.id === id && $('#dlg').open && $('#cloudPanel') && nuvPendPub === null)
      nuvemTela();
    return remote;
  };
  const task = (queues.get(id) || Promise.resolve())
    .catch(() => {})
    .then(run)
    .catch((e) => {
      const msg =
        e.status === 409
          ? 'Outra pessoa atualizou a ficha. Sua edição ficou local. Duplique o agente para preservar as duas versões antes de baixar a da nuvem.'
          : e.message;
      notices.set(id, msg);
      if (S.id === id && !explicit && $('#dlg').open && $('#cloudPanel')) nuvemAviso(msg, true);
      throw new Error(msg);
    })
    .finally(() => {
      if (queues.get(id) === task) queues.delete(id);
    });
  queues.set(id, task);
  return task;
}
async function saveOnline() {
  const sheet = S,
    current = nuvemLink(sheet.id);
  if (nuvMsg === 'Salvando...' || nuvMsg === 'Baixando...') return;
  nuvemAviso('Salvando...');
  try {
    const r = await syncSheet(sheet, true, nuvPendPub);
    if (!r || S !== sheet || !$('#dlg').open || !$('#cloudPanel')) return;
    nuvPendPub = null;
    nuvChaveVisivel = false;
    nuvemAviso(
      current
        ? 'Backup salvo. Versão ' + r.versao + '.'
        : 'Backup criado. Guarde a chave do proprietário em Mais opções.',
    );
  } catch (e) {
    if (S === sheet && $('#dlg').open && $('#cloudPanel')) nuvemAviso(e.message, true);
  }
}
window.addEventListener('online', () =>
  Store.slots.filter((s) => notices.has(s.id)).forEach((s) => scheduleBackup(s, 0)),
);

function nuvemTela(focusTarget) {
  const link = nuvemLink(S.id);
  const ehDono = !!link?.chave;
  const oldPanel = $('#dlg[open] #cloudPanel');
  const open = !!oldPanel?.querySelector('#cloudOptions')?.open;
  const active = oldPanel?.contains(document.activeElement) ? document.activeElement : null;
  const focusAction = focusTarget || active?.dataset.a;
  const busy = nuvMsg === 'Salvando...' || nuvMsg === 'Baixando...';
  const disabled = busy ? ' disabled' : '';
  const action = (id, text, primary = false) =>
    `<button type="button" class="slot-action-card${primary ? ' accent' : ''}" data-a="${id}"${disabled}>${text}</button>`;
  const msg = `<p class="dlg-hint cloud-status${nuvErro ? ' cloud-error' : ''}" role="status">${esc(nuvMsg)}</p>`;
  const pub = nuvPendPub ?? link?.publica ?? false;
  const privacy = ehDono
    ? `<section class="cloud-option">
    <div class="dlg-section-title">Acesso à ficha</div>
    ${
      busy
        ? `<p class="dlg-hint">${pub ? 'Pública' : 'Privada'}</p>`
        : makeCsel({
            key: null,
            val: pub ? 'pub' : 'priv',
            variant: 'csel-box',
            options: [
              { val: 'priv', label: 'Privada' },
              { val: 'pub', label: 'Pública' },
            ],
            onPick: (v) => {
              nuvPendPub = (v === 'pub') === link.publica ? null : v === 'pub';
              nuvemTela('csel');
            },
          })
    }
    <p class="dlg-hint">${pub ? 'Qualquer pessoa com o código pode ver e editar.' : 'Só quem tem a chave do proprietário pode abrir.'}</p>
    ${nuvPendPub !== null ? action('nuvatualizar', 'Aplicar privacidade', true) : ''}
  </section>`
    : '';
  const key = ehDono
    ? `<section class="cloud-option">
    <div class="dlg-section-title">Chave do proprietário</div>
    <p class="dlg-hint">Guarde para recuperar a ficha em outro aparelho. Não compartilhe esta chave.</p>
    ${nuvChaveVisivel ? `<code class="cloud-key-value">${esc(link.chave)}</code>` : ''}
    <div class="cloud-buttons">
      ${action('nuvchavever', nuvChaveVisivel ? 'Ocultar chave' : 'Mostrar chave')}
      ${action('nuvchavecopiar', 'Copiar chave')}
    </div>
  </section>`
    : '';
  modal(
    'Compartilhar por código',
    `
    <div id="cloudPanel" class="cloud-ui" aria-busy="${busy}">
      ${msg}
      ${
        !onlineBackup
          ? `<p class="dlg-hint">Backup em nuvem indisponível nesta versão. Sua ficha continua salva no navegador.</p>${action('bak', 'Backup em JSON', true)}`
          : link
            ? `<div class="item-card cloud-code-card">
              <span class="cloud-code-meta">${link.publica ? 'Pública' : 'Privada'} · Versão ${link.versao}</span>
              <strong class="cloud-code-value" aria-label="Código da ficha">${esc(link.codigo)}</strong>
              ${action('nuvcopiar', 'Copiar código', true)}
            </div>
            <details id="cloudOptions" class="item-card cloud-secondary"${open ? ' open' : ''}>
              <summary>Mais opções</summary>
              <div class="cloud-options">
                ${privacy}${key}
                <section class="cloud-option">
                  <div class="dlg-section-title">Backup</div>
                  <div class="cloud-buttons">
                    ${nuvPendPub === null ? action('nuvatualizar', 'Salvar agora') : ''}
                    ${action('nuvpuxar', nuvPull ? 'Confirmar substituição' : 'Baixar da nuvem')}
                    ${nuvPull ? action('nuvcancelarpuxar', 'Cancelar substituição') : ''}
                    ${ehDono ? action('nuvhistorico', 'Histórico') : ''}
                  </div>
                </section>
              </div>
            </details>`
            : `<p class="dlg-hint">Gere um código para salvar esta ficha na nuvem. Ela começa privada.</p>${action('nuvgerar', 'Gerar código', true)}`
      }
    </div>`,
    null,
    { closeLabel: 'Fechar' },
  );
  const panel = $('#cloudPanel');
  if (focusAction)
    panel.querySelector(`[data-a="${focusAction}"]:not(:disabled)`)?.focus({ preventScroll: true });
  else if (active?.tagName === 'SUMMARY') panel.querySelector('summary')?.focus({ preventScroll: true });
  panel.querySelector('#cloudOptions')?.addEventListener('toggle', (event) => {
    if (!event.currentTarget.open) {
      nuvChaveVisivel = false;
      nuvPull = false;
      nuvPendPub = null;
      if (!busy) nuvemTela();
    }
  });
}
function abrirImportacaoCodigo() {
  if (!onlineBackup) {
    modal(
      'Importar por código',
      `<p class="dlg-hint">O backup por código precisa de um servidor configurado. Você pode importar uma ficha ou um arquivo com vários agentes em JSON neste dispositivo.</p>
      <button class="slot-action-card" data-a="slotimp">Importar JSON</button>`,
      null,
      { size: 'sm' },
    );
    return;
  }
  modal(
    'Importar por código',
    `
    <div id="cloudImportPanel" class="cloud-ui">
      <p id="impStatus" class="dlg-hint cloud-status" role="status"></p>
      <p class="dlg-hint">Use o código de 10 letras e números. A ficha entra como um novo agente.</p>
      <label>Código
        <input id="impCodigo" maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ex.: OP7K2M9X4B" aria-describedby="impStatus">
      </label>
      <details class="item-card cloud-secondary" id="impPrivado">
        <summary>Tenho a chave do proprietário</summary>
        <div class="cloud-options">
          <label>Chave do proprietário
            <input type="password" id="impChave" autocomplete="off" spellcheck="false" maxlength="43">
          </label>
          <p class="dlg-hint">Obrigatória para abrir uma ficha privada.</p>
        </div>
      </details>
      <button type="button" class="slot-action-card accent" data-a="nuvimportar">Importar ficha</button>
    </div>`,
    null,
    { closeLabel: 'Fechar' },
  );
  const panel = $('#cloudImportPanel');
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.matches('input')) {
      event.preventDefault();
      panel.querySelector('[data-a=nuvimportar]').click();
    }
  });
  $('#impCodigo').focus({ preventScroll: true });
}
function nuvemAviso(msg, erro) {
  nuvMsg = msg;
  nuvErro = !!erro;
  nuvemTela();
}

/* 44-comandos */
const ACTIONS = {
  close: () => {
    finishSettings(false);
    closeCsel();
    $('#dlg').close();
  },
  ok: () => {
    closeCsel();
    const result = onModalOk ? onModalOk() : undefined;
    if (result === false) return;
    $('#dlg').close();
    save();
    render();
    if (!$('#archive').hidden) archiveCards();
  },
  psec: selectSection,
};

/* 45-codigos */
Object.assign(ACTIONS, {
  arqcodigo: () => {
    nuvMsg = notices.get(S.id) || '';
    nuvErro = !!nuvMsg;
    nuvPendPub = null;
    nuvPull = false;
    nuvChaveVisivel = false;
    nuvemTela();
  },
  nuvgerar: saveOnline,
  nuvatualizar: saveOnline,
  nuvhistorico: async () => {
    const sheet = S,
      link = nuvemLink(S.id);
    if (!link?.chave) return;
    try {
      const result = await nuvemApi('GET', '/' + link.codigo + '/versoes', null, link.chave);
      if (S !== sheet || !$('#dlg').open || !$('#cloudPanel')) return;
      modal(
        'Histórico de versões',
        `<p class="dlg-hint">Abra uma das últimas 50 versões como cópia local. A ficha atual será mantida.</p>
      <div class="criar-menu">${result.versoes.map((v) => `<button type="button" data-a="nuvversao" data-i="${Number(v.versao)}"><span><b>Versão ${Number(v.versao)}</b><small>${esc(new Date(v.data).toLocaleString('pt-BR'))}</small></span></button>`).join('')}</div>`,
      );
    } catch (e) {
      if (S === sheet) nuvemAviso(e.message, true);
    }
  },
  nuvversao: async (version) => {
    const sheet = S,
      link = nuvemLink(S.id);
    if (!link?.chave) return;
    try {
      const old = await nuvemApi('GET', '/' + link.codigo + '/versoes/' + version, null, link.chave);
      if (S !== sheet || !$('#dlg').open || !$('#dlg [data-a=nuvversao]')) return;
      if (!canAddSlots()) return;
      S = Store.importSlot(old.ficha);
      $('#dlg').close();
      openAgent();
    } catch (e) {
      if (S === sheet) nuvemAviso(e.message, true);
    }
  },
  nuvcopiar: async () => {
    const link = nuvemLink(S.id);
    if (!link) return;
    nuvemAviso(
      (await copiarTexto(link.codigo))
        ? 'Código ' + link.codigo + ' copiado.'
        : 'Não foi possível copiar automaticamente. Selecione o código e copie.',
      false,
    );
  },
  nuvchavever: () => {
    nuvChaveVisivel = !nuvChaveVisivel;
    nuvemTela();
  },
  nuvchavecopiar: async () => {
    const link = nuvemLink(S.id);
    if (!link || !link.chave) return;
    nuvemAviso(
      (await copiarTexto(link.chave))
        ? 'Chave do proprietário copiada.'
        : 'Não foi possível copiar automaticamente.',
      false,
    );
  },
  nuvcancelarpuxar: () => {
    nuvPull = false;
    nuvemAviso('');
  },
  nuvpuxar: async () => {
    if (nuvMsg === 'Salvando...' || nuvMsg === 'Baixando...') return;
    const link = nuvemLink(S.id);
    if (!link) return;
    if (!nuvPull) {
      nuvPull = true;
      return nuvemAviso('Baixar da nuvem substitui a ficha deste aparelho. Confirme ou cancele.', false);
    }
    nuvPull = false;
    const sheet = S;
    clearTimeout(pending.get(S.id));
    nuvemAviso('Baixando...');
    try {
      await queues.get(sheet.id)?.catch(() => {});
      const r = await nuvemApi('GET', '/' + link.codigo, null, link.chave);
      if (S !== sheet || !$('#dlg').open || !$('#cloudPanel')) return;
      const next = sanitizeSheet(r.ficha);
      next.id = S.id;
      S = next;
      lastSaved.set(S.id, payload(S));
      notices.delete(S.id);
      save();
      nuvemSalvarLink(S.id, { ...link, versao: r.versao, publica: r.publica });
      render();
      if (!$('#archive').hidden) archiveCards();
      nuvemAviso('Ficha atualizada com a versão ' + r.versao + ' da nuvem.');
    } catch (e) {
      nuvemAviso(e.message, true);
    }
  },
  arqimportar: abrirImportacaoCodigo,
  nuvimportar: async () => {
    const panel = $('#cloudImportPanel');
    const button = panel?.querySelector('[data-a=nuvimportar]');
    if (!button || button.disabled) return;
    const codigoField = $('#impCodigo');
    const chaveField = $('#impChave');
    const codigo = codigoField.value.trim().toUpperCase();
    const chave =
      ($('#impPrivado').open ? chaveField.value.trim() : '') ||
      [...links.values()].find((l) => l.codigo === codigo && l.chave)?.chave ||
      '';
    const status = $('#impStatus');
    const aviso = (msg, erro = false) => {
      status.textContent = msg;
      status.classList.toggle('cloud-error', erro);
    };
    codigoField.value = codigo;
    codigoField.removeAttribute('aria-invalid');
    if (!/^[A-Z0-9]{10}$/.test(codigo)) {
      codigoField.setAttribute('aria-invalid', 'true');
      aviso('O código tem 10 letras e números.', true);
      codigoField.focus();
      return;
    }
    button.disabled = codigoField.disabled = chaveField.disabled = true;
    panel.setAttribute('aria-busy', 'true');
    aviso('Buscando ficha…');
    const aindaAberto = () => $('#dlg').open && $('#cloudImportPanel') === panel;
    try {
      const r = await nuvemApi('GET', '/' + codigo, null, chave);
      if (!aindaAberto()) return;
      if (!canAddSlots()) return;
      S = Store.importSlot(r.ficha);
      lastSaved.set(S.id, payload(S));
      nuvemSalvarLink(S.id, {
        codigo: r.codigo,
        versao: r.versao,
        publica: r.publica,
        chave: r.proprietario ? chave : '',
      });
      $('#dlg').close();
      openAgent();
    } catch (e) {
      if (!aindaAberto()) return;
      aviso(
        e.status === 404
          ? 'Código não encontrado, ou a ficha é privada. Confira o código e a chave.'
          : e.message,
        true,
      );
      if (e.status === 404) $('#impPrivado').open = true;
    } finally {
      if (aindaAberto()) {
        button.disabled = codigoField.disabled = chaveField.disabled = false;
        panel.removeAttribute('aria-busy');
      }
    }
  },
});

/* 46-agentes */
Object.assign(ACTIONS, {
  inicio: () => {
    if ($('#archive').hidden) flushChanges();
    showArchive();
    $('#archiveTitle').focus({ preventScroll: true });
  },
  agentoptions: (id) => {
    if ($('#archive').hidden) return;
    const selected = Store.switchTo(id);
    if (!selected) return;
    S = selected;
    applyAppearance();
    openAgentOptions(selected);
  },
  slotload: (id) => {
    const loaded = Store.switchTo(id);
    if (!loaded) return;
    S = loaded;
    if ($('#dlg')?.open) $('#dlg').close();
    openAgent();
  },
  slotnew: (mode) => {
    if (!canAddSlots()) return;
    S = Store.createSlot(mode === 'starter');
    if ($('#dlg')?.open) $('#dlg').close();
    openAgent();
  },
  slotdup: (id) => {
    if (!canAddSlots()) return;
    const copy = Store.duplicateSlot(id);
    if (!copy) return;
    $('#dlg').close();
    archiveCards();
    focusArchiveAgent(copy.id);
  },
  slotimp: () => {
    pickJsonFile((parsed) => {
      if (Array.isArray(parsed?.slots)) {
        if (!canAddSlots(parsed.slots.length)) return;
        parsed.slots.forEach(clampAttrs);
        if (!parsed.slots.length || !parsed.slots.every(window.validarFicha)) {
          showIssue('Backup inválido. Nenhuma ficha foi importada.');
          return;
        }
        // Reconstrói a coleção inteira antes de modificar os slots. Nunca substitui os originais.
        const active = Math.max(
          0,
          parsed.slots.findIndex((s) => s.id === parsed.activeId),
        );
        const copies = parsed.slots.map((s) => ({ ...sanitizeSheet(s), id: uid(), ts: Date.now() }));
        Store.slots = copies.concat(Store.slots);
        S = copies[active];
        Store.activeId = S.id;
        Store.persist();
      } else {
        clampAttrs(parsed);
        if (!window.validarFicha?.(parsed)) return showIssue('Arquivo de ficha inválido.');
        if (!canAddSlots()) return;
        S = Store.importSlot(parsed);
      }
      if ($('#dlg')?.open) $('#dlg').close();
      openAgent();
    });
  },
  ...createTrashActions({
    store: Store, openDb: idbOpen, dialog: modal, escape: esc, notify: showIssue,
    canAdd: canAddSlots, nameOf: agentName, newId: uid,
    refresh(sheet) {
      S = sheet;
      applyAppearance();
      render();
      $('#agentSearch').value = '';
      archiveCards();
      setTimeout(() => focusArchiveAgent(sheet.id), 0);
    }
  }),
});

/* 47-ferramentas */
Object.assign(ACTIONS, {
  criar: () => {
    if (!Store.slots.length) return openCreationModal();
    modal(
      'Criar',
      `
    <div class="criar-menu creation-options">
      <h3>${$('#archive').hidden ? 'Nesta ficha' : 'Na ficha: ' + esc(Store.getActive().personagem?.trim() || 'Agente sem nome')}</h3>
      <button type="button" data-a="new" data-l="rit"><span><b>Ritual</b><small>Elemento, círculo, custos e efeitos</small></span></button>
      <button type="button" data-a="new" data-l="arm"><span><b>Arma / Ataque</b><small>Ataque com dano, crítico e munição</small></span></button>
      <button type="button" data-a="new" data-l="inv"><span><b>Equipamento / Item</b><small>Categoria, espaços e usos restantes</small></span></button>
      <button type="button" data-a="new" data-l="hab"><span><b>Habilidade / Poder</b><small>Poder, habilidade de classe ou trilha</small></span></button>
      <h3>Biblioteca</h3>
      <button type="button" data-a="hbsub" data-l="itens" style="grid-column:1/-1"><span><b>Minha biblioteca</b><small>Gerenciar criações e adicionar à ficha</small></span></button>
      <button type="button" data-a="hbnew" data-l="municoes"><span><b>Munição</b><small>Criar pacote na biblioteca</small></span></button>
      <button type="button" data-a="hbnew" data-l="trilhas"><span><b>Trilha</b><small>Criar habilidades por NEX na biblioteca</small></span></button>
    </div>`,
      null,
      { closeLabel: 'Fechar' },
    );
  },
  fullscreen: async () => {
    const el = document.documentElement;
    if (compactMode) compactMode = false;
    else if (document.fullscreenElement || document.webkitFullscreenElement) {
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      const request = el.requestFullscreen || el.webkitRequestFullscreen;
      try {
        if (request) await request.call(el);
        else compactMode = true;
      } catch {
        // Safari e navegadores incorporados podem recusar a tela cheia.
        compactMode = true;
      }
    }
    updateFsIcon();
    queueSheetViewport();
  },
  dice: () =>
    modal(
      'Rolador Rápido de Dados',
      `
    <div class="dlg-section-title first">Dados rápidos</div>
    <div class="dice-quick">
      ${['1d20', '1d100', '1d12', '1d10', '1d8', '1d6', '1d4', '3d6'].map((f) => `<button type="button" class="dice-btn" data-a="qroll" data-i="${f}">${f}</button>`).join('')}
    </div>
    <div class="dlg-section-title">Fórmula personalizada</div>
    <div class="dice-custom">
      <input id="customDice" placeholder="ex: 2d8+4, 4d6-1" value="1d20" aria-label="Fórmula de dados">
      <button type="button" class="dice-btn go" data-a="rollcustom">Rolar</button>
    </div>
    <div id="diceInlineRes" class="dice-result"><span class="dice-empty">Escolha um dado para rolar</span></div>
  `,
      null,
      { size: 'sm' },
    ),
  qroll: (f) => {
    const res = dmg(`Rolagem (${f})`, f);
    const box = $('#diceInlineRes');
    if (box && res)
      box.innerHTML = `<strong>${res.sum}</strong> <small>(${esc(f)}: ${res.parts.join(' ')})</small>`;
  },
  rollcustom: () => {
    const f = $('#customDice')?.value || '1d20';
    const res = dmg(`Rolagem (${f})`, f);
    const box = $('#diceInlineRes');
    if (box)
      box.innerHTML = res
        ? `<strong>${res.sum}</strong> <small>(${esc(f)}: ${res.parts.join(' ')})</small>`
        : 'Fórmula inválida';
  },
  trackability: (nex) => {
    const key = trackKey(+nex);
    const current = S.trackAbilities?.[key] || {};
    modal(
      `Habilidade da Trilha • NEX ${nex}%`,
      `
      <label>Nome da habilidade
        <input id="trackAbilityName" value="${esc(current.name || '')}" placeholder="Nome conforme o livro">
      </label>
      <label style="margin-top:8px">Descrição e efeito
        <textarea id="trackAbilityDesc" rows="5" placeholder="Cadastre o efeito da habilidade da sua trilha...">${esc(current.desc || '')}</textarea>
      </label>
      <small style="color:var(--muted)">O desbloqueio é automático; este cadastro permite inserir o texto da habilidade da sua edição/livro.</small>
    `,
      () => {
        S.trackAbilities = S.trackAbilities || {};
        S.trackAbilities[key] = {
          name: $('#trackAbilityName').value.trim(),
          desc: $('#trackAbilityDesc').value.trim(),
        };
      },
    );
  },
  applyori: () => {
    const info = ORIGIN_DATA[S.origem];
    if (!info) return;
    info.sk.forEach((s) => {
      if (sk(s).t < 1) S.sk[s] = { ...sk(s), t: 1 };
    });
    const pwrTitle = `${info.pow} (Origem: ${S.origem})`;
    if (!S.hab.some((h) => h.n === pwrTitle)) {
      S.hab.push({ n: pwrTitle, pe: originCost(S.origem), desc: info.desc });
    }
    save();
    render();
  },
  csel: (id, _, btn) => toggleCsel(id, btn),
  cselopt: (id, rawVal, option) => {
    const keyboard = option.matches(':focus-visible');
    const cfg = CSEL_REG[id];
    if (!cfg) return closeCsel();
    const matched = cfg.normOpts.find((o) => String(o.val) === String(rawVal));
    const finalVal = matched ? matched.val : rawVal;
    cfg.val = finalVal;
    if (cfg.onPick) {
      cfg.onPick(finalVal);
      const wrap = document.querySelector(`[data-csel="${id}"] .csel-val`);
      if (wrap) wrap.textContent = matched ? matched.label : String(finalVal);
      closeCsel();
    } else if (cfg.key) {
      setByKey(cfg.key, finalVal);
      closeCsel();
      save();
      render();
      // O seletor foi recriado. Retome a navegação no mesmo campo.
      if (keyboard) {
        const owner = document.querySelector(`#app [data-field="${CSS.escape(cfg.key)}"] .csel-btn`);
        owner?.focus({ preventScroll: true });
      }
    } else {
      closeCsel();
    }
  },
  avatar: () =>
    S.avatar ? openAvatarEditor(S.avatarSrc || S.avatar, S.avatarFit) : ACTIONS.avatarpick(),
  avatarpick: () => pickImage((u) => openAvatarEditor(u, null), 800, 0.86),
  avatarclear: () => {
    S.avatar = '';
    S.avatarSrc = '';
    S.avatarFit = null;
    $('#dlg').close();
    save();
    render();
  },
});

/* 48-personalizacao */
Object.assign(ACTIONS, {
  settheme: (th) => {
    S.theme = th;
    S.customColors = null;
    save();
    applyAppearance();
    ACTIONS.cfg();
  },
  savetheme: () => {
    const inp = document.getElementById('svThemeName');
    const name = ((inp && inp.value) || '').trim().slice(0, 24);
    if (!name) {
      if (inp) {
        inp.focus();
        inp.placeholder = 'Dê um nome ao tema';
      }
      return;
    }
    const list = getSavedThemes();
    const entry = {
      id: 'st' + Date.now().toString(36),
      name,
      colors: snapColors(),
      bars: currentBarColors(),
      panelAlpha: S.panelAlpha ?? 84,
    };
    const same = list.findIndex((t) => t.name.toLowerCase() === name.toLowerCase());
    if (same >= 0) {
      entry.id = list[same].id;
      list[same] = entry;
    } else list.push(entry);
    setSavedThemes(list);
    ACTIONS.cfg();
  },
  applysaved: (id) => {
    const t = getSavedThemes().find((x) => x.id === id);
    if (!t) return;
    S.customColors = JSON.parse(JSON.stringify(t.colors));
    S.customBars = JSON.parse(JSON.stringify(t.bars));
    if (t.panelAlpha != null) S.panelAlpha = t.panelAlpha;
    save();
    applyAppearance();
    ACTIONS.cfg();
  },
  delsaved: (id) => {
    const t = getSavedThemes().find((x) => x.id === id);
    if (!t) return;
    modal(
      'Excluir tema?',
      confirmBody(`Excluir o tema “${esc(t.name)}” dos temas salvos?`),
      () => {
        setSavedThemes(getSavedThemes().filter((x) => x.id !== id));
        ACTIONS.cfg();
        return false;
      },
      { size: 'sm', danger: true, okLabel: 'Excluir' },
    );
    const cancel = $('#dlg .dlg-foot [data-a="close"]');
    cancel.removeAttribute('data-a');
    cancel.onclick = () => ACTIONS.cfg();
  },
  resetcolors: () => {
    S.customColors = null;
    S.customBars = null;
    S.panelAlpha = 84;
    save();
    applyAppearance();
    ACTIONS.cfg();
  },
  togpwr: (p) => {
    const prevMax = max();
    if (!S.powers) S.powers = {};
    S.powers[p] = !S.powers[p];
    if (S.auto) {
      const nextMax = max();
      ['pv', 'pe', 'san'].forEach((rk) => {
        if (S.cur[rk] == null || S.cur[rk] === prevMax[rk]) S.cur[rk] = nextMax[rk];
      });
    }
    save();
    render();
    ACTIONS.cfg();
  },
  uploadbg: () =>
    pickImage(
      (u) => {
        S.bgImg = u;
        S.bgStyle = 'imagem';
        if ($('#dlg').open) ACTIONS.cfg();
      },
      2560,
      0.92,
    ),
  defwin: () => {
    const def = defTotal();
    const load = loadDetails();
    const trF = sk('Fortitude').t > 0,
      trR = sk('Reflexos').t > 0;
    const bloq = trF ? tot('Fortitude') : '–';
    const esq = trR ? def + tot('Reflexos') : '–';
    modal(
      'Defesa',
      `
      <div class="dlg-stats">
        <div class="dlg-stat"><strong>${def}</strong><span>Defesa</span></div>
        <div class="dlg-stat${trR ? '' : ' is-off'}"><strong>${esq}</strong><span>Esquiva</span></div>
        <div class="dlg-stat${trF ? '' : ' is-off'}"><strong>${bloq}</strong><span>Bloqueio (RD)</span></div>
      </div>
      <div class="dlg-section-title">Cálculo</div>
      <div class="dlg-rows">
        <div class="dlg-row"><b>Defesa</b><span>10 + AGI <em>${Number(S.attr.AGI) || 0}</em> + Proteção <em>${Number(S.def) || 0}</em>${S.origem === 'Policial' ? ' + Patrulha <em>2</em>' : ''}${load.overloaded ? ' − Sobrecarga <em>5</em>' : ''} − Condições <em>${condMax('def')}</em></span></div>
        <div class="dlg-row"><b>Esquiva</b><span>${trR ? `Defesa <em>${def}</em> + Reflexos <em>${tot('Reflexos')}</em>` : 'Requer treino em Reflexos.'}</span></div>
        <div class="dlg-row"><b>Bloqueio</b><span>${trF ? `Fortitude <em>${tot('Fortitude')}</em> de redução de dano` : 'Requer treino em Fortitude.'}</span></div>
      </div>
    `,
    );
  },
  anotmore: (i) => {
    const a = S.anot[+i];
    if (!a) return;
    if (openAnot.has(a)) openAnot.delete(a);
    else openAnot.add(a);
    render();
  },
  pinanot: (i) => {
    const a = S.anot[+i];
    if (!a) return;
    a.pin = !a.pin;
    save();
    render();
  },
  bgpreset: (k) => {
    S.bgStyle = k;
    save();
    applyAppearance();
    if ($('#dlg').open) ACTIONS.cfg();
  },
  clearbg: () => {
    S.bgImg = '';
    S.bgStyle = 'gradiente';
    save();
    applyAppearance();
    if ($('#dlg').open) ACTIONS.cfg();
  },
});

/* 49-personagem */
Object.assign(ACTIONS, {
  condwin: () =>
    modal(
      'Condições',
      `<p class="dlg-hint">Toque em uma condição para aplicá-la ou removê-la da ficha.</p><div class="cond-grid">${Object.entries(
        COND,
      )
        .map(
          ([n, c]) =>
            `<button type="button" class="cond-opt${(S.conditions || []).includes(n) ? ' on' : ''}" data-a="condadd" data-i="${n}"><b>${n}</b><small>${c.t}</small></button>`,
        )
        .join('')}</div>`,
    ),
  condadd: (n) => {
    let l = S.conditions || [];
    if (l.includes(n)) {
      l = l.filter((x) => x !== n);
      if (COND[n].next) l.push(COND[n].next);
    } else l = [...l, n];
    S.conditions = [...new Set(l)];
    $('#dlg').close();
    save();
    render();
  },
  conddel: (n) => {
    S.conditions = (S.conditions || []).filter((x) => x !== n);
    save();
    render();
  },
  attr: (k) => test(AT[k][0], (Number(S.attr[k]) || 0) - condDice(k), 0),
  skill: (n) => test(n, skillDice(n), tot(n)),
  train: (n) => {
    const cur = sk(n).t;
    const next = cur >= 3 ? 0 : cur + 1;
    S.sk[n] = { ...sk(n), t: next };
    save();
    render();
  },
  inc: (k) => {
    const full = max()[k];
    const now = S.cur[k] === '' || S.cur[k] == null ? full : +S.cur[k];
    // Não passa do máximo (um valor já acima, digitado à mão, é mantido como está).
    S.cur[k] = now >= full ? now : now + 1;
    if (k === 'pv' && S.cur[k] > 0) S.morrendoPts = 0;
    if (k === 'san' && S.cur[k] > 0) S.insanoPts = 0;
    save();
    render();
  },
  dec: (k) => {
    if (k === 'pe' && temporaryPE()) {
      spendPE(1);
      save();
      render();
      return;
    }
    const prev = S.cur[k] ?? max()[k];
    const next = Math.max(0, prev - 1);
    S.cur[k] = next;
    if (k === 'pv' && prev > 0 && next === 0) {
      S.morrendoPts = 0;
    }
    if (k === 'san' && prev > 0 && next === 0) {
      S.insanoPts = 0;
    }
    save();
    render();
  },
  zero: (k, _l, btn) => {
    const keys = k === 'all' ? ['pv', 'san', 'pe'] : [k];
    keys.forEach((rk) => {
      if (rk === 'pe' && temporaryPE()) S.scenePE = 0;
      S.cur[rk] = 0;
      if (rk === 'pv') S.morrendoPts = 0;
      if (rk === 'san') S.insanoPts = 0;
    });
    save();
    render();
    if (btn) {
      const old = btn.dataset.lbl || btn.textContent;
      btn.dataset.lbl = old;
      btn.textContent = '✔ Zerado';
      btn.classList.add('done');
      setTimeout(() => {
        if (btn.isConnected) {
          btn.textContent = old;
          btn.classList.remove('done');
        }
      }, 1200);
    }
  },
  conddot: (type, stepStr) => {
    const step = Number(stepStr) || 1;
    const key = type === 'morrendo' ? 'morrendoPts' : 'insanoPts';
    const curVal = Number(S[key]) || 0;
    const nextVal = curVal === step ? step - 1 : step;
    S[key] = Math.max(0, Math.min(3, nextVal));
    if (S[key] === 3) {
      if (type === 'morrendo') {
      } else {
      }
    }
    save();
    render();
  },
});

/* 50-habilidades */
Object.assign(ACTIONS, {
  fe: (e) => {
    fe = fe === e ? '' : e;
    render(['right']);
  },
  fc: (c) => {
    fc = fc === +c ? 0 : +c;
    render(['right']);
  },
  fclr: () => {
    fe = '';
    fc = 0;
    render(['right']);
  },
  hfil: (k) => {
    hf = k;
    render(['right']);
  },
  hsep: () => {
    S.habMerge = [];
    S.habMix = [];
    save();
    render(['right']);
  },
  premonition: () => {
    if (S.origem !== 'Profetizado') return;
    if (S.scenePE == null) S.scenePE = 2;
    else delete S.scenePE;
    save();
    render();
  },
  hcast: (i) => {
    const h = S.hab[+i];
    if (!h) return;
    const cost = habPE(h),
      pe = availablePE();
    if (!cost) return;
    if (pe < cost) {
      const b = document.querySelector(`.use-btn[data-a="hcast"][data-i="${+i}"]`);
      if (b) {
        b.classList.remove('shake');
        void b.offsetWidth;
        b.classList.add('shake');
      }
      return;
    }
    spendPE(cost);
    save();
    render();
  },
  new: (_, l) => {
    if (!$('#archive').hidden) ACTIONS.slotload(Store.activeId);
    openForm(l, null);
  },
  edit: (i, l) => {
    if (l !== 'anot' || !S.anot[i]) return;
    openForm(l, +i);
  },
  gearbox: (i,k) => gearEditor(i,k,()=>S,LIB,CAT_ITEMS,MOD_REQ,modReqOk,catEf,invRank,loadItemSpaces,fmtLoad,validateLoadSheet,loadWithEntry,esc,modal),
  lib: () => {
    libQ = '';
    libC = 0;
    libE = '';
    catalogModal('Grimório de Rituais', grimorioCatalogo());
  },
  libel: (e) => {
    libE = libE === e ? '' : e;
    filterCatalog('libel', libE, '#libList', libLista);
  },
  libtab: (k) => {
    libC = +k || 0;
    filterCatalog('libtab', libC, '#libList', libLista);
  },
  pwrlib: () => {
    pwQ = parQ = '';
    ppMode = 'all';
    catalogModal('Catálogo de Poderes', poderesParanormaisCatalogo());
  },
  ppmode: (k) => {
    if (!PP_MODES.some((m) => m[0] === k)) return;
    ppMode = k;
    filterCatalog('ppmode', ppMode, '#ppList', ppLista);
    const c = $('#ppCount');
    if (c) c.textContent = ppCountLabel();
  },
  paradd: (i) => {
    const e = PODERES_PARANORMAIS[+i];
    if (!e) return;
    const previous = max();
    S.hab.push({ n: e[0], desc: 'Poder de ' + e[1] + '. ' + e[4], pe: e[3] || 0, tipo: 'Paranormal' });
    adjustFullResources(previous);
    $('#dlg').close();
    save();
    render();
  },
  pwradd: (i) => {
    const e = (PODERES[S.classe] || [])[+i];
    if (!e) return;
    const previous = max();
    S.hab.push({ n: e[0], desc: e[1], pe: e[2] || 0, tipo: 'Poder' });
    adjustFullResources(previous);
    $('#dlg').close();
    save();
    render();
  },
  add: (i) => {
    S.rit.push({ ...LIB[+i] });
    $('#dlg').close();
    save();
    render();
  },
  rroll: (i, k) => showRoll(S.rit[+i].n, S.rit[+i][k]),
  tecfx: (k) => {
    tec[k] = ((tec[k] || 0) + 1) % (TEC_MAX[k] + 1);
    render();
  },
  tecuse: () => {
    const cost = 2 * Object.values(tec).reduce((a, b) => a + b, 0),
      pe = availablePE();
    if (!cost) return;
    if (pe < cost) {
      showIssue(`PE insuficiente: precisa de ${cost}, você tem ${pe}.`);
      return;
    }
    spendPE(cost);
    tec = {};
    save();
    render();
  },
});

/* 51-ataques */
Object.assign(ACTIONS, {
  favarm: (i) => {
    const n = S.arm[i].n;
    S.favArm = S.favArm === n ? '' : n;
    save();
    render();
  },
  conj: (i, lv, btn) => {
    const r = S.rit[+i],
      cost = +btn.dataset.pe;
    const pe = availablePE();
    if (pe < cost) {
      showIssue(`PE insuficiente para ${r.n}: precisa de ${cost}, você tem ${pe}.`);
      return;
    }
    spendPE(cost);
    save();
    render();
    if (r[lv] && !(r.n === 'Lâmina do Medo' && r.desc === LIB.find((x) => x.n === r.n)?.desc))
      showRoll(r.n, r[lv], 1, '', `−${cost} PE · Restam ${pe - cost} PE`);
  },
  cast: (c, s) => {
    const cost = +c,
      custoSan = +s || 0;
    const curPe = availablePE(),
      curSan = S.cur.san ?? max().san;
    if (!Number.isFinite(cost)) return;
    if (curPe < cost) {
      showIssue(`PE insuficiente: precisa de ${cost}, você tem ${curPe}.`);
      return;
    }
    if (curSan < custoSan) {
      showIssue(`Sanidade insuficiente: precisa de ${custoSan}, você tem ${curSan}.`);
      return;
    }
    spendPE(cost);
    if (custoSan) S.cur.san = curSan - custoSan;
    save();
    render();
  },
  weaponattr: (i, a) => {
    const w = S.arm[+i];
    if (!w || !agileWeapon(w) || !['FOR', 'AGI'].includes(a)) return;
    w.atributoArma = a;
    save();
    render();
    queueMicrotask(() =>
      document
        .querySelector(`.wp-card[data-oi="${+i}"] .attack-pick .csel-btn`)
        ?.focus({ preventScroll: true }),
    );
  },
  bayonet: (i) => {
    const w = S.arm[+i];
    if (!w || !isBayonet(w)) return;
    w.fixada = !w.fixada;
    save();
    render();
  },
  atk: (i) => {
    const w = S.arm[+i],
      info = weaponInfo(w);
    test(
      `${w.n} · Ataque / ${ATTR_NOME[info.attr]}`,
      (Number(S.attr[info.attr]) || 0) - condDice(info.attr, w.sk),
      tot(w.sk) + info.hit,
    );
  },
  dano: (i) => {
    const w = S.arm[+i],
      info = weaponInfo(w);
    showRoll(w.n + ' · Dano', info.dice, 1, info.extra);
  },
  crit: (i) => {
    const w = S.arm[+i],
      info = weaponInfo(w);
    showRoll(w.n + ' · Crítico ×' + info.mult, info.dice, info.mult, info.extra);
  },
});

/* 52-inventario */
Object.assign(ACTIONS, {
  cat: (_, g) => {
    catQ = '';
    catSub = '';
    openCatalog(g || 'all');
  },
  cattab: (_, g) => {
    openCatalog(g);
    $('#dlg .dlg-body').scrollTop = 0;
    $('#dlg [data-a=cattab][aria-pressed=true]')?.focus({ preventScroll: true });
  },
  catsub: (_, k) => {
    catSub = k || '';
    filterCatalog('catsub', catSub, '#catList', catListHtml);
  },
  catadd: (i, g, button) => {
    i = +i;
    let list, entry;
    if (g === 'arm') {
      const e = CAT_ARM[i];
      if (!e) return false;
      list = 'arm';
      entry = {
        n: e[0],
        sk: e[7],
        dano: e[2].split('/')[0],
        crit: e[3],
        cat: e[1],
        alc: e[4],
        tipo: e[5],
        esp: e[6],
        desc: '',
        mun: e[8] || 'Nenhuma',
        cap: e[9] || 0,
        carga: 0,
      };
    } else {
      const e = CAT_ITEMS[g] && CAT_ITEMS[g][i];
      if (!e) return false;
      list = 'inv';
      entry = { n: e[0], cat: e[1], esp: e[2], desc: g === 'mun' ? '' : e[3] };
      // Pacotes não são fundidos: cada pacote adicionado ocupa os espaços da sua descrição.
      if (itemUses.has(e[0])) entry.usesMax = entry.usesLeft = itemUses.get(e[0]);
      if (g === 'mun') Object.assign(entry, { mun: e[0], qm: e[4], qmax: e[4] });
    }
    if (!validateLoadSheet(loadWithEntry(S, list, entry))) return false;
    S[list].push(entry);
    save();
    render();
    if (button) {
      // Atualize só a quantidade para preservar o foco, a rolagem e os detalhes abertos.
      const count = S[list].filter(item => item.n === entry.n).length;
      button.closest('.preview-card').classList.add('on');
      button.querySelector('.preview-count').textContent = '×' + count;
      catalogFeedback(`${entry.n} · ${count} na ficha`);
    }
    return true;
  },
  catmun: (i) => {
    const nm = CAT_ARM[+i][8],
      k = CAT_ITEMS.mun.findIndex((x) => x[0] === nm),
      keep = catG;
    if (k < 0) return;
    if (ACTIONS.catadd(k, 'mun') === false) return;
    openCatalog(keep);
  },
  consumeItem: (i) => inventoryChange(takeFromStock(S.inv[+i])),
  reload: (i) => inventoryChange(reloadWeapon(S.arm[+i])),
  usar: (i) => inventoryChange(spendAmmo(S.arm[+i], 1)),
  rajada: (i) => {
    const w = S.arm[+i];
    if (!w || !modReqOk('auto', w) || !spendAmmo(w, 10)) return;
    save();
    render(['right']);
    const info = weaponInfo(w);
    const dice = info.dice.replace(/(\d*)d(\d+)/i, (_, q, f) => Number(q || 1) + 2 + 'd' + f);
    showRoll(w.n + ' · Rajada', dice, 1, info.extra);
  },
});

/* 53-preferencias */
const settingsView = { tab: 'cores', palette: false };
document.addEventListener(
  'toggle',
  (event) => {
    if (event.target.matches?.('#dlg .cfg-fold')) settingsView.palette = event.target.open;
  },
  true,
);

Object.assign(ACTIONS, {
  cpick: (i, l) => {
    const parts = String(i).split(':');
    const attr = parts[0],
      key = parts[1];
    const cur = pkVal(attr, key) || '#888888';
    const o = hexToHsv(cur);
    pk = {
      attr: attr,
      key: key,
      label: l || '',
      h: o.h,
      s: o.s,
      v: o.v,
      hex: cur,
      orig: cur,
      ok: false,
      drag: false,
      snapC: S.customColors ? JSON.stringify(S.customColors) : '',
      snapB: S.customBars ? JSON.stringify(S.customBars) : '',
    };
    pkBuild();
    $('#cpDlg').showModal();
    pkRender(false);
  },
  cpset: (hx) => {
    if (!pk) return;
    const o = hexToHsv(hx);
    pk.h = o.h;
    pk.s = o.s;
    pk.v = o.v;
    pkCommit(false, true);
  },
  cpok: () => {
    if (!pk) return;
    pkApplyLive(pk.hex);
    pkPushRecent(pk.hex);
    pk.ok = true;
    save();
    $('#cpDlg').close();
  },
  cpcancel: () => {
    $('#cpDlg').close();
  },
  cfgtab: (t) => {
    if (settingsView.tab === t) return;
    settingsView.tab = t;
    ACTIONS.cfg();
    $('#dlg .dlg-body').scrollTop = 0;
  },
  cfg: () => {
    startSettings();
    readBonuses();
    const c = getActiveColors();
    const cb = S.customBars || currentBarColors();
    const pwr = S.powers || {};
    const bRes = S.bonusRes || { pv: 0, pe: 0, san: 0 };
    const cTab = settingsView.tab || 'cores';

    const cpCard = (attr, key, label, hex) => `
      <button type="button" class="cp-item" data-a="cpick" data-i="${attr.replace('data-', '')}:${key}" data-l="${esc(label)}" style="margin:0">
        <span class="cp-sw" data-sw="${attr.replace('data-', '')}:${key}" style="background:${hex}"></span>
        <div class="cp-meta"><span>${label}</span><code data-hex="${key}">${hex}</code></div>
        <span class="cp-edit">&#9998;</span>
      </button>`;

    const seg = (k, cur, opts) =>
      `<div class="seg">${opts.map(([v, l]) => `<button type="button" class="seg-btn ${cur === v ? 'on' : ''}" data-a="cfgset" aria-pressed="${cur === v}" data-i="${k}" data-l="${v}">${l}</button>`).join('')}</div>`;
    const swRow = (key, title, sub) => `
      <button type="button" role="switch" aria-checked="${!!pwr[key]}" class="chk-pill ${pwr[key] ? 'on' : ''}" data-a="togpwr" data-i="${key}">
        <span class="chk-txt"><b>${title}</b><small>${sub}</small></span>
        <i class="sw" aria-hidden="true"></i>
      </button>`;
    const slider = (id, valId, label, min, max_, val) => `
      <div class="cfg-slider">
        <div><span>${label}</span><strong id="${valId}">${val}%</strong></div>
        <input type="range" class="op-range" aria-label="${esc(label)}" id="${id}" min="${min}" max="${max_}" value="${val}">
      </div>`;

    let tabBody = '';
    if (cTab === 'cores') {
      tabBody = `
        <div class="cfg-card">
          <div class="cfg-card-hdr">
            <div class="cfg-sec-title">Tema</div>
            <span class="cfg-cur">${S.customColors ? 'Personalizado' : THEMES[S.theme]?.label || THEMES[DEFAULT_THEME].label}</span>
          </div>
          <div class="theme-grid">
            ${THEME_GROUPS.map(
              ([g, keys]) =>
                `<b class="theme-grp">${g}</b>` +
                keys
                  .map((key) => {
                    const t = THEMES[key];
                    return `
              <button type="button" class="theme-pill ${S.theme === key && !S.customColors ? 'on' : ''}" style="--sw:${t.swatch}" data-a="settheme" aria-pressed="${S.theme === key && !S.customColors}" data-i="${key}">
                <span class="theme-swatch"></span>
                <span>${esc(t.label)}</span>
              </button>`;
                  })
                  .join(''),
            ).join('')}
          </div>
        </div>

        <div class="cfg-card">
          <div class="cfg-card-hdr"><div class="cfg-sec-title">Meus temas</div></div>
          <div class="sv-theme-new">
            <input type="text" id="svThemeName" maxlength="24" placeholder="Nome do tema atual" autocomplete="off">
            <button type="button" class="mini-btn primary" data-a="savetheme">Salvar tema</button>
          </div>
          <div class="sv-theme-list">
            ${
              getSavedThemes().length
                ? getSavedThemes()
                    .map(
                      (t) => `
              <div class="sv-theme-row">
                <button type="button" class="theme-pill sv-theme-pill" style="--sw:${esc(t.colors.accent)}" data-a="applysaved" data-i="${esc(t.id)}">
                  <span class="theme-swatch"></span>
                  <span>${esc(t.name)}</span>
                </button>
                <button type="button" class="mini-btn danger sv-theme-del" data-a="delsaved" data-i="${esc(t.id)}" aria-label="Excluir tema">&times;</button>
              </div>`,
                    )
                    .join('')
                : ''
            }
          </div>
        </div>

        <details class="cfg-card cfg-fold" ${settingsView.palette ? 'open' : ''}>
          <summary>
            <span class="cfg-sec-title">Cores personalizadas</span>
            <span class="cfg-chev">&#8964;</span>
          </summary>
          <div class="cfg-fold-body">
            <div class="color-group-lbl">Interface</div>
            <div class="color-custom-grid">
              ${cpCard('data-cp', 'accent', 'Destaque', c.accent)}
              ${cpCard('data-cp', 'accentHi', 'Brilho & Bordas', c.accentHi)}
              ${cpCard('data-cp', 'tabBg', 'Abas Ativas', c.tabBg)}
              ${cpCard('data-cp', 'tabFg', 'Texto da Aba Ativa', c.tabFg)}
            </div>
            <div class="color-group-lbl">Faixa das Abas</div>
            <div class="color-custom-grid">
              ${cpCard('data-cp', 'plate', 'Cor da Faixa', c.plate)}
              ${cpCard('data-cp', 'line', 'Traço da Faixa', c.line)}
            </div>
            <div class="color-group-lbl">Detalhes</div>
            <div class="color-custom-grid">
              ${cpCard('data-cp', 'muted', 'Texto Secundário', c.muted)}
              ${cpCard('data-cp', 'border', 'Bordas e Linhas', c.border)}
              ${cpCard('data-cp', 'avatar', 'Retrato', c.avatar)}
              ${cpCard('data-cp', 'hexLine', 'Contorno dos Atributos', c.hexLine)}
              ${cpCard('data-cp', 'hexFill', 'Fundo dos Atributos', c.hexFill)}
            </div>
            <div class="color-group-lbl">Superfícies</div>
            <div class="color-custom-grid">
              ${cpCard('data-cp', 'bg', 'Fundo da Tela', c.bg)}
              ${cpCard('data-cp', 'panelBase', 'Painéis', c.panelBase)}
              ${cpCard('data-cp', 'text', 'Texto', c.text)}
            </div>
            <div class="color-group-lbl">Barras</div>
            <div class="color-custom-grid">
              ${cpCard('data-cbar', 'pv', 'Vida', cb.pv)}
              ${cpCard('data-cbar', 'san', 'Sanidade', cb.san)}
              ${cpCard('data-cbar', 'pe', 'Esforço', cb.pe)}
            </div>
            <button type="button" class="mini-btn cfg-wide" data-a="resetcolors">Restaurar cores padrão</button>
          </div>
        </details>
      `;
    } else if (cTab === 'tela') {
      tabBody = `
        <div class="cfg-card">
          <div class="cfg-card-hdr"><div class="cfg-sec-title">Exibição</div></div>
          <div class="cfg-field">
            <div class="cfg-lbl">Layout da ficha</div>
            ${seg('layoutMode', S.layoutMode || 'auto', [
              ['auto', 'Automático'],
              ['paisagem', 'Paisagem'],
              ['retrato', 'Retrato'],
            ])}
          </div>
          ${slider('palpha', 'palphaVal', 'Transparência dos painéis', 30, 100, S.panelAlpha ?? 84)}
        </div>

        <div class="cfg-card">
          <div class="cfg-card-hdr"><div class="cfg-sec-title">Plano de fundo</div></div>
          <div class="bg-presets">
            <b class="theme-grp">Padrão</b>
            <button type="button" class="bg-sw ${S.bgStyle === 'gradiente' || !S.bgStyle ? 'on' : ''}" data-a="bgpreset" data-i="gradiente" title="Padrão (segue a cor do tema)" style="background:radial-gradient(circle at 12% 18%, var(--glow-1) 0%, transparent 60%), radial-gradient(circle at 90% 78%, var(--glow-2) 0%, transparent 60%), var(--bg)"><span>Padrão</span></button>
            ${BG_GROUPS.map(([g, keys]) => `<b class="theme-grp">${g}</b>` + keys.map(bgSwHtml).join('')).join('')}
          </div>
          <div class="cfg-row">
            <button type="button" class="mini-btn" style="flex:1;height:36px" data-a="uploadbg">${S.bgImg ? 'Trocar imagem' : 'Enviar imagem'}</button>
            ${S.bgImg ? `<button type="button" class="mini-btn danger" style="height:36px" data-a="clearbg">Remover</button>` : ''}
          </div>
          ${S.bgImg ? slider('bgd', 'bgdVal', 'Escurecimento da imagem', 0, 85, S.bgDim ?? 35) : ''}
        </div>
      `;
    } else {
      tabBody = `
        <div class="cfg-card">
          <div class="cfg-card-hdr"><div class="cfg-sec-title">Recursos</div></div>
          <div class="cfg-field">
            <div class="cfg-lbl">Cálculo de PV, PE e Sanidade<small>${S.auto ? 'Usa classe, trilha, origem e atributos.' : 'Você edita os máximos livremente.'}</small></div>
            ${seg('calc', S.auto ? 'auto' : 'manual', [
              ['auto', 'Automático'],
              ['manual', 'Manual'],
            ])}
          </div>
          <div class="cfg-field">
            <div class="cfg-lbl">Sobrevivendo ao Horror<small>${S.noSan ? 'Pontos de Determinação (PD) no lugar de Sanidade.' : 'Sanidade e Esforço normais.'}</small></div>
            ${seg('san', S.noSan ? 'pd' : 'san', [
              ['san', 'Padrão'],
              ['pd', 'Sem Sanidade (PD)'],
            ])}
          </div>
          <div class="cfg-field">
            <div class="cfg-lbl">Poderes de bônus<small>Os poderes da ficha já contam no cálculo automático. Ative aqui apenas para aplicar o bônus sem o cartão.</small></div>
            ${swRow('sangueFerro', 'Sangue de Ferro', '+2 PV por nível/NEX')}
            ${swRow('potencialAprimorado', 'Potencial Aprimorado', '+1 PE por nível/NEX')}
          </div>
          <div class="cfg-field" style="margin-bottom:0">
            <div class="cfg-lbl">Bônus permanentes<small>Itens, maldições, idade…</small></div>
            <div class="bonus-3">
              <div><small>PV</small><input id="bpv" type="number" aria-label="Bônus de vida" value="${bRes.pv || 0}"></div>
              <div><small>PE</small><input id="bpe" type="number" aria-label="Bônus de esforço" value="${bRes.pe || 0}"></div>
              <div><small>${S.noSan ? 'PD' : 'SAN'}</small><input id="bsan" type="number" aria-label="${S.noSan ? 'Bônus de determinação' : 'Bônus de sanidade'}" value="${bRes.san || 0}"></div>
            </div>
          </div>
        </div>

        <div class="cfg-card">
          <div class="cfg-card-hdr"><div class="cfg-sec-title">Zerar valores atuais</div></div>
          <div class="zero-grid">
            <button type="button" class="mini-btn zero-pv" data-a="zero" data-i="pv">PV</button>
            <button type="button" class="mini-btn zero-san" data-a="zero" data-i="san">${S.noSan ? 'PD' : 'SAN'}</button>
            <button type="button" class="mini-btn zero-pe" data-a="zero" data-i="pe">PE</button>
            <button type="button" class="mini-btn danger zero-all" data-a="zero" data-i="all">Zerar os três</button>
          </div>
          <div class="cfg-danger">
            <button type="button" class="mini-btn danger cfg-wide" data-a="wipe">Restaurar ficha inicial</button>
          </div>
        </div>
      `;
    }

    modal(
      'Configurações',
      `
      <div class="cfg-tabs">
        <button type="button" class="cfg-tab-btn ${cTab === 'cores' ? 'on' : ''}" data-a="cfgtab" aria-pressed="${cTab === 'cores'}" data-i="cores">Cores</button>
        <button type="button" class="cfg-tab-btn ${cTab === 'tela' ? 'on' : ''}" data-a="cfgtab" aria-pressed="${cTab === 'tela'}" data-i="tela">Tela</button>
        <button type="button" class="cfg-tab-btn ${cTab === 'regras' ? 'on' : ''}" data-a="cfgtab" aria-pressed="${cTab === 'regras'}" data-i="regras">Regras</button>
      </div>
      ${tabBody}
    `,
      () => {
        readBonuses();
        S.max = { ...max() };
        finishSettings(true);
      },
    );
  },
  cfgset: (k, v) => {
    readBonuses();
    if (k === 'layoutMode') S.layoutMode = v;
    else if (k === 'calc') {
      if (v === 'manual' && S.auto) S.max = { ...max() };
      S.auto = v !== 'manual';
    } else if (k === 'san') S.noSan = v === 'pd';
    save();
    render();
    ACTIONS.cfg();
  },
  wipe: () =>
    modal(
      'Restaurar ficha inicial?',
      confirmBody(
        'Os dados deste personagem serão apagados e restaurados ao padrão inicial. As outras fichas permanecerão intactas.',
      ),
      () => {
        const keepId = S.id;
        finishSettings(true);
        S = createBaseSheet(false);
        S.id = keepId;
      },
      { size: 'sm', danger: true, okLabel: 'Restaurar' },
    ),
});

/* 54-importacao */
Object.assign(ACTIONS, {
  bak: () => {
    const original = JSON.stringify(S);
    modal(
      'Backup da ficha',
      `
    <div class="backup-files">
      <button type="button" class="slot-action-card" data-a="bakdl">Baixar ficha</button>
      <button type="button" class="slot-action-card" data-a="bakall">Baixar todas (${Store.slots.length})</button>
    </div>
    <label>JSON da ficha · Cole outro conteúdo para restaurar.
      <textarea id="bk" rows="8">${esc(original)}</textarea>
    </label>
  `,
      () => {
        try {
          const parsed = JSON.parse($('#bk').value);
          clampAttrs(parsed);
          if (!window.validarFicha?.(parsed)) {
            showIssue('Ficha inválida. Nenhum dado foi alterado.');
            return false;
          }
          const next = sanitizeSheet(parsed);
          const current = S;
          next.id = current.id;
          modal(
            'Substituir ficha?',
            confirmBody(
              `A ficha “${esc(current.personagem || 'Agente sem nome')}” será substituída por “${esc(next.personagem || 'Agente sem nome')}”. Esta ação é permanente.`,
            ),
            () => {
              if (S !== current) return false;
              S = next;
            },
            { size: 'sm', danger: true, okLabel: 'Substituir ficha' },
          );
          return false;
        } catch (e) {
          showIssue('JSON inválido. A ficha foi mantida.');
          return false;
        }
      },
      { okLabel: 'Revisar restauração' },
    );
    const input = $('#bk');
    const review = $('#dlg [data-a=ok]');
    review.disabled = true;
    input.oninput = () => {
      review.disabled = !input.value.trim() || input.value === original;
    };
  },
  bakdl: () => {
    downloadJsonFile(S, `ficha_${slugifyName(S.personagem)}.json`);
  },
  bakall: () => {
    if (!Store.slots.length) return;
    downloadJsonFile(
      { activeId: Store.activeId, slots: Store.slots },
      `arquivo_agentes_ordem_${Store.slots.length}_slots.json`,
    );
  },
});

/* 55-navegacao */
Object.assign(ACTIONS, {
  all: () => selectTraining(false),
  only: () => selectTraining(true),
  tab: selectActionPanel,
});

/* 56-gestos */
/* Segurar ‹ zera o valor atual; segurar › leva o valor atual ao máximo */
(() => {
  let timer = null,
    held = null,
    sx = 0,
    sy = 0,
    blockUntil = 0;
  const clear = () => {
    clearTimeout(timer);
    timer = null;
    if (held) {
      held.classList.remove('holding');
      held = null;
    }
  };
  document.addEventListener('pointerdown', (e) => {
    blockUntil = 0;
    const btn = e.target.closest(
      '.res-bar[data-k] .res-step[data-a="dec"], .res-bar[data-k] .res-step[data-a="inc"]',
    );
    if (!btn || (e.pointerType === 'mouse' && e.button !== 0)) return;
    clear();
    held = btn;
    sx = e.clientX;
    sy = e.clientY;
    btn.classList.add('holding');
    const k = btn.dataset.i,
      toMax = btn.dataset.a === 'inc';
    timer = setTimeout(() => {
      timer = null;
      held = null;
      blockUntil = Date.now() + 500;
      if (navigator.vibrate) navigator.vibrate(40);
      if (toMax) {
        S.cur[k] = max()[k];
        if (k === 'pv') S.morrendoPts = 0;
        if (k === 'san') S.insanoPts = 0;
        save();
        render();
      } else {
        ACTIONS.zero(k, null, null);
      }
      const nb = document.querySelector('.res-bar[data-k="' + k + '"]');
      if (nb) {
        nb.classList.add('zeroed');
        setTimeout(() => nb.classList.remove('zeroed'), 500);
        const ab = nb.querySelector('.res-step[data-a="' + (toMax ? 'inc' : 'dec') + '"]');
        if (ab) {
          ab.classList.add('done');
          setTimeout(() => ab.classList.remove('done'), 500);
        }
      }
    }, 600);
  });
  document.addEventListener('pointermove', (e) => {
    if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clear();
  });
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, clear));
  document.addEventListener(
    'click',
    (e) => {
      if (Date.now() < blockUntil) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.res-bar')) e.preventDefault();
  });
})();

/* ===== Rolagem automática ao arrastar: a tela segue o dedo ===== */
function dragScroll(el, y, dt) {
  const root = document.scrollingElement || document.documentElement;
  const vh = window.visualViewport ? visualViewport.height : innerHeight;
  for (let p = el.parentElement; p; p = p.parentElement) {
    const isRoot = p === root || p === document.body;
    const sp = isRoot ? root : p;
    if (!isRoot && !/auto|scroll/.test(getComputedStyle(p).overflowY)) continue;
    const r = isRoot ? { top: 0, bottom: vh } : p.getBoundingClientRect();
    const top = Math.max(0, r.top),
      bot = Math.min(vh, r.bottom);
    const edge = Math.min(90, (bot - top) * 0.18);
    const k = y < top + edge ? -(top + edge - y) / edge : y > bot - edge ? (y - bot + edge) / edge : 0;
    const room = k < 0 ? sp.scrollTop > 0 : k > 0 && sp.scrollTop + sp.clientHeight < sp.scrollHeight - 1;
    if (room) {
      const m = Math.min(1, Math.abs(k));
      sp._acc = (sp._acc || 0) + ((60 + 390 * m * m) * dt) / 1000;
      const px = Math.floor(sp._acc);
      if (px) {
        sp._acc -= px;
        sp.scrollBy({ top: Math.sign(k) * px, behavior: 'instant' });
      }
      return;
    }
    if (isRoot) return;
  }
}

/* ===== Busca: segurar move o bloco, só um toque rápido abre o teclado ===== */
(() => {
  let box = null,
    t0 = 0,
    x = 0,
    y = 0;
  document.addEventListener('pointerdown', (e) => {
    box =
      e.pointerType !== 'mouse' && e.target.closest
        ? e.target.closest('.cb-blk .search-box, .cb-blk .dt-box')
        : null;
    if (!box || e.target.closest('button')) {
      box = null;
      return;
    }
    const i = box.querySelector('input');
    t0 = Date.now();
    x = e.clientX;
    y = e.clientY;
    if (i && document.activeElement !== i) i.readOnly = true;
  });
  document.addEventListener('pointerup', (e) => {
    if (!box) return;
    const i =
      box.matches('.search-box') || e.target.tagName === 'INPUT' ? box.querySelector('input') : null;
    box = null;
    if (i && Date.now() - t0 < 250 && Math.hypot(e.clientX - x, e.clientY - y) < 14) {
      i.readOnly = false;
      i.focus();
    }
  });
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest && e.target.closest('.cb-blk .search-box, .cb-blk .dt-box')) e.preventDefault();
  });
})();

// No Combate mesclado os grupos são apenas listas, sem cabeçalhos ou caixas internas.
const groupedCombatTitle = (target) => target.closest('.combat-group [data-mg] .inv-card-title h4');
function combatGroupFromTitle(target) {
  const group = target.closest('.combat-group');
  if (!group || !target.closest('.combat-grip > span, .combat-grip > i')) return null;
  return (
    group.querySelector(':scope > .mg-grp:has([data-org])') || group.querySelector(':scope > .mg-grp')
  );
}

/* 57-organizar-paineis */
(() => {
  const HOLD = 260,
    SLOP = 14;
  const movable = (blk) => {
    const c = blk && blk.parentElement;
    if (!c || !c.dataset || !c.dataset.ord) return false;
    return c.dataset.mov ? c.dataset.mov.split(',').includes(blk.dataset.blk) : true;
  };
  let pend = null,
    drag = null,
    blockClickUntil = 0;
  const scrollParent = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p).overflowY;
      if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return p;
    }
    return null;
  };
  const cancelPend = () => {
    if (pend) {
      clearTimeout(pend.t);
      pend = null;
    }
  };
  // Habilidades e Combate usam a mesma seleção de alvos e os mesmos gestos.
  const layouts = {
    habOrder: { field: 'habMix', keys: HAB_KEYS },
    cbOrder: { field: 'cbMix', keys: ['arm', 'itens'] },
  };
  const keysOf = (el) => [
    el.dataset.blk,
    ...Array.from(el.querySelectorAll(':scope>.mg-grp'), (child) => child.dataset.mg),
  ];
  const rememberGroup = (layout, keys) => {
    const present = layout.keys.filter((k) => keys.includes(k));
    S[layout.field] = present.length > 1 ? present : [];
    save();
  };
  const over = (el, x, y) => {
    const r = el.getBoundingClientRect();
    return y >= r.top && y <= r.bottom && x >= r.left && x <= r.right;
  };
  const mergeTarget = (blk, hit, y) => {
    const layout = layouts[blk.parentElement?.dataset.ord];
    if (
      !layout ||
      !hit ||
      !layout.keys.includes(blk.dataset.blk) ||
      !layout.keys.includes(hit.dataset.blk)
    )
      return null;
    const r = hit.getBoundingClientRect(),
      band = Math.min(14, r.height * 0.2);
    return y > r.top + band && y < r.bottom - band ? hit : null;
  };
  const outsideGroup = (par, x, y) => {
    const r = par.getBoundingClientRect();
    return (
      x < Math.max(12, r.left - 24) ||
      x > Math.min(innerWidth - 12, r.right + 24) ||
      y < r.top - 24 ||
      y > r.bottom + 24
    );
  };
  const flip = (par, skip, mutate) => {
    const els = [...par.children].filter((c) => c !== skip && c.classList.contains('cb-blk'));
    const first = new Map(els.map((c) => [c, c.getBoundingClientRect()]));
    mutate();
    els.forEach((c) => {
      const f = first.get(c),
        r = c.getBoundingClientRect(),
        dx = f.left - r.left,
        dy = f.top - r.top;
      if (!dx && !dy) return;
      c.style.transition = 'none';
      c.style.transform = `translate(${dx}px,${dy}px)`;
      c.getBoundingClientRect();
      c.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)';
      c.style.transform = '';
      clearTimeout(c._fl);
      c._fl = setTimeout(() => {
        c.style.transition = '';
      }, 260);
    });
  };
  const place = () => {
    const { blk } = drag;
    blk.style.transform = '';
    const n = blk.getBoundingClientRect();
    const dx = drag.x - drag.gx - n.left,
      dy = drag.y - drag.gy - n.top;
    blk.style.transform = `translate(${dx}px,${dy}px) scale(1.03)`;
  };
  const tick = () => {
    if (!drag) return;
    const { blk } = drag,
      par = blk.parentElement,
      y = drag.y,
      x = drag.x;
    const now = performance.now(),
      dt = Math.min(48, now - (drag.t || now - 16));
    drag.t = now;
    dragScroll(blk, y, dt);
    if (blk.classList.contains('mg-grp')) {
      const un = outsideGroup(par, x, y);
      if (un !== !!drag.un) {
        drag.un = un;
        blk.classList.toggle('blk-unmerge', un);
      }
      place();
      drag.raf = requestAnimationFrame(tick);
      return;
    }
    const sibs = [...par.children].filter((c) => c !== blk && c.classList.contains('cb-blk'));
    const pw = par.getBoundingClientRect().width;
    const hit = sibs.find((c) => over(c, x, y));
    let before = null,
      change = false;
    const merging = mergeTarget(blk, hit, y);
    if (drag.mg !== merging) {
      if (drag.mg) drag.mg.classList.remove('blk-merge');
      if (merging) merging.classList.add('blk-merge');
      drag.mg = merging;
    }
    // depois de trocar, só troca de novo quando o dedo sair dali
    const L = drag.lock;
    if (L && Math.hypot(x - L.x, y - L.y) > 24) {
      const r = L.el.getBoundingClientRect();
      if (L.el !== hit || x < r.left || x > r.right) drag.lock = null;
    }
    const busy = now < (drag.busy || 0); // espera a animação anterior terminar
    if (hit && !merging && !busy && !(drag.lock && drag.lock.el === hit)) {
      const r = hit.getBoundingClientRect(),
        wide = r.width > pw * 0.9;
      // lado a lado: troca assim que o dedo entra no outro bloco
      const first = wide
        ? y < r.top + r.height / 2
        : !(blk.compareDocumentPosition(hit) & Node.DOCUMENT_POSITION_FOLLOWING);
      before = first ? hit : hit.nextElementSibling;
      change = before !== blk && blk.nextElementSibling !== before;
    } else if (!hit && !merging && !busy && sibs.length) {
      // fora de todos os blocos: só vai para o começo ou o fim (sobre o próprio espaço, não mexe)
      const own = blk.style.transform;
      blk.style.transform = '';
      const slot = blk.getBoundingClientRect();
      blk.style.transform = own;
      const rs = sibs.map((c) => c.getBoundingClientRect()).concat(slot);
      if (y > Math.max(...rs.map((r) => r.bottom))) change = par.lastElementChild !== blk;
      else if (y < Math.min(...rs.map((r) => r.top))) {
        before = sibs[0];
        change = par.firstElementChild !== blk;
      }
    }
    if (change) {
      drag.lock = hit ? { el: hit, x, y } : null;
      drag.busy = now + 240;
    }
    if (change)
      flip(par, blk, () => {
        if (before) par.insertBefore(blk, before);
        else par.appendChild(blk);
      });
    place();
    drag.raf = requestAnimationFrame(tick);
  };
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const fromTitle = combatGroupFromTitle(e.target);
    const grp = fromTitle || e.target.closest('.mg-grp');
    const blk = grp || (e.target.closest && e.target.closest('.cb-blk'));
    if (!blk || (!grp && !movable(blk))) return;
    if (
      e.target.closest(
        'button,input:not([type="search"]):not([data-k="dt"]),select,textarea,.csel,.csel-menu,.org-x,[contenteditable]',
      )
    )
      return;
    const card = e.target.closest('[data-org]');
    if (card && !groupedCombatTitle(e.target) && S[card.dataset.org]?.length > 1) return; // o próprio cartão é arrastado
    cancelPend();
    pend = {
      blk,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t: setTimeout(() => {
        if (!pend) return;
        const r = blk.getBoundingClientRect();
        drag = {
          blk,
          id: pend.id,
          sp: scrollParent(blk),
          x: pend.x,
          y: pend.y,
          gx: pend.x - r.left,
          gy: pend.y - r.top,
          raf: 0,
        };
        pend = null;
        blk.style.transition = 'none';
        blk.style.transformOrigin = `${drag.gx}px ${drag.gy}px`;
        blk.style.willChange = 'transform';
        blk.classList.add('blk-drag');
        if (blk.contains(document.activeElement)) document.activeElement.blur(); // arrastar fecha o teclado
        try {
          blk.setPointerCapture(drag.id);
        } catch (_) {}
        if (navigator.vibrate) {
          try {
            navigator.vibrate(18);
          } catch (_) {}
        }
        place();
        drag.raf = requestAnimationFrame(tick);
      }, HOLD),
    };
  });
  document.addEventListener(
    'pointermove',
    (e) => {
      if (pend && e.pointerId === pend.id && Math.hypot(e.clientX - pend.x, e.clientY - pend.y) > SLOP)
        cancelPend();
      if (!drag || e.pointerId !== drag.id) return;
      e.preventDefault();
      drag.x = e.clientX;
      drag.y = e.clientY;
    },
    { passive: false },
  );
  document.addEventListener(
    'touchmove',
    (e) => {
      if (drag) e.preventDefault();
    },
    { passive: false },
  );
  document.addEventListener('contextmenu', (e) => {
    if (
      e.target.closest &&
      e.target.closest('.cb-blk') &&
      movable(e.target.closest('.cb-blk')) &&
      !e.target.closest('input,textarea')
    )
      e.preventDefault();
  });
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest && e.target.closest('.mg-grp')) e.preventDefault();
  });
  document.addEventListener(
    'click',
    (e) => {
      if (Date.now() < blockClickUntil) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
  const end = (e) => {
    if (pend && e.pointerId === pend.id) cancelPend();
    if (!drag || e.pointerId !== drag.id) return;
    const { blk, mg } = drag;
    cancelAnimationFrame(drag.raf);
    drag = null;
    if (e.type === 'pointercancel') {
      render();
      return;
    }
    blockClickUntil = Date.now() + 600;
    const con = blk.parentElement;
    const grouped = blk.classList.contains('mg-grp');
    const orderKey = (grouped ? con.parentElement : con)?.dataset.ord;
    const layout = layouts[orderKey];
    mg?.classList.remove('blk-merge');
    if (grouped) {
      blk.classList.remove('blk-unmerge');
      if (layout && outsideGroup(con, e.clientX, e.clientY)) {
        const key = blk.dataset.mg,
          host = con.dataset.blk;
        if (key !== host && Array.isArray(S[orderKey])) {
          S[orderKey] = S[orderKey].filter((k) => k !== key);
          const at = S[orderKey].indexOf(host);
          if (at >= 0) S[orderKey].splice(at, 0, key);
        }
        rememberGroup(
          layout,
          keysOf(con).filter((k) => k !== key),
        );
      }
    } else {
      const siblings = [...con.children].filter((c) => c !== blk && c.classList.contains('cb-blk'));
      const hit = siblings.find((c) => over(c, e.clientX, e.clientY));
      if (layout && mergeTarget(blk, hit, e.clientY)) {
        rememberGroup(layout, [...new Set([...keysOf(blk), ...keysOf(hit)])]);
      } else {
        const order = [...con.children].map((c) => c.dataset.blk).filter(Boolean);
        if (orderKey && order.length === +con.dataset.cnt) {
          S[orderKey] = order;
          save();
        }
      }
    }
    // assenta suavemente no lugar final
    blk.classList.remove('blk-drag');
    blk.style.transition = 'transform .2s cubic-bezier(.2,.8,.2,1)';
    blk.style.transform = '';
    setTimeout(() => render(), 210);
  };
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
})();

/* 58-ordenar-itens */
function orgMove(l, i, d) {
  const a = S[l],
    j = i + d;
  if (!a[i] || !a[j]) return;
  [a[i], a[j]] = [a[j], a[i]];
  save();
  render();
}

/* ===== Reordenar armas e inventário: segurar e arrastar (segure o cartão para mover) ===== */
(() => {
  const SLOP = 14;
  const CARD = '#app [data-org]';
  const SKIP = 'button,.xp-chev,input,select,textarea,[contenteditable],.csel,.org-x';
  let st = null,
    blockUntil = 0;

  const teardown = () => {
    clearTimeout(st.timer);
    cancelAnimationFrame(st.raf);
    st.card.classList.remove('org-ph');
    if (st.ghost) st.ghost.remove();
    document.body.classList.remove('org-dragging');
    try {
      st.card.releasePointerCapture(st.id);
    } catch (_) {}
  };

  const end = (apply) => {
    if (!st) return;
    const { list, from, to, drag, card, grid, home } = st;
    if (drag && card.isConnected && (!apply || to === from))
      flip(grid, () => grid.insertBefore(card, home && home.parentNode === grid ? home : null));
    teardown();
    st = null;
    if (!drag) return;
    blockUntil = Date.now() + 400;
    if (!apply || to == null || to === from || !S[list]) return;
    const [m] = S[list].splice(from, 1);
    S[list].splice(to, 0, m);
    if (navigator.vibrate) navigator.vibrate(15);
    save();
    render();
    const moved = document.querySelector('#app [data-org="' + list + '"][data-oi="' + to + '"]');
    if (moved) {
      moved.classList.add('org-dropped');
      setTimeout(() => moved.classList.remove('org-dropped'), 700);
    }
  };

  // anima os cartões que mudam de lugar
  const flip = (grid, mutate) => {
    if (reducedMotion.matches) return mutate();
    const els = [...grid.children].filter((c) => c.hasAttribute('data-org'));
    const first = new Map(els.map((c) => [c, c.getBoundingClientRect()]));
    els.forEach((c) =>
      c.getAnimations().forEach((a) => {
        if (a.id === 'org-flip') a.cancel();
      }),
    );
    mutate();
    els.forEach((c) => {
      const f = first.get(c),
        r = c.getBoundingClientRect(),
        dx = f.left - r.left,
        dy = f.top - r.top;
      if (dx || dy)
        c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], {
          duration: motionDuration(),
          easing: 'cubic-bezier(.2,.8,.2,1)',
          id: 'org-flip',
        });
    });
  };

  const update = () => {
    const { card, grid, list, from } = st;
    if (!card.isConnected) {
      end(false);
      return;
    }
    st.ghost.style.setProperty(
      'transform',
      `translate3d(${st.x - st.offX - st.ox}px,${st.y - st.offY - st.oy}px,0) scale(1.025)`,
      'important',
    );
    // só troca quando o dedo está sobre outro cartão que já parou de se mexer
    const hit = [...grid.children].find((c) => {
      if (
        c === card ||
        c.dataset.org !== list ||
        c.getAnimations().some((a) => a.id === 'org-flip' && a.playState === 'running')
      )
        return false;
      const r = c.getBoundingClientRect();
      return st.x >= r.left && st.x <= r.right && st.y >= r.top && st.y <= r.bottom;
    });
    const L = st.lock;
    if (L && Math.hypot(st.x - L.x, st.y - L.y) > 24 && L.el !== hit) st.lock = null;
    if (!hit || (st.lock && st.lock.el === hit)) return;
    const r = hit.getBoundingClientRect(),
      half = r.width < grid.getBoundingClientRect().width * 0.75;
    const after = half ? st.x > r.left + r.width / 2 : st.y > r.top + r.height / 2;
    const ref = after ? hit.nextElementSibling : hit;
    if (ref === card || ref === card.nextElementSibling) return;
    st.lock = { el: hit, x: st.x, y: st.y };
    flip(grid, () => grid.insertBefore(card, ref));
    const cards = [...grid.children].filter((c) => c.dataset.org === list),
      k = cards.indexOf(card);
    const next = cards[k + 1],
      prev = cards[k - 1];
    if (card.nextElementSibling === st.home) st.to = from;
    else if (next) st.to = +next.dataset.oi > from ? +next.dataset.oi - 1 : +next.dataset.oi;
    else if (prev) st.to = +prev.dataset.oi < from ? +prev.dataset.oi + 1 : +prev.dataset.oi;
  };

  const tick = () => {
    if (!st || !st.drag) return;
    const now = performance.now(),
      dt = Math.min(48, now - (st.t || now - 16));
    st.t = now;
    dragScroll(st.card, st.y, dt);
    update();
    if (st) st.raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (!st || st.drag) return;
    clearTimeout(st.timer);
    const card = st.card;
    if (!card.isConnected) {
      st = null;
      return;
    }
    const r = card.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    ['data-org', 'data-oi', 'tabindex'].forEach((a) => ghost.removeAttribute(a));
    const grid = card.parentElement;
    const home = card.nextElementSibling;
    ghost.style.cssText =
      'position:fixed!important;margin:0!important;left:0;top:0;transform:none!important;width:' +
      r.width +
      'px';
    grid.append(ghost);
    const o = ghost.getBoundingClientRect();
    ghost.style.removeProperty('transform');
    ghost.classList.add('org-ghost');
    const sel = window.getSelection && window.getSelection();
    if (sel) sel.removeAllRanges();
    Object.assign(st, {
      drag: true,
      ghost,
      home,
      ox: o.left,
      oy: o.top,
      offX: st.x - r.left,
      offY: st.y - r.top,
      grid,
      to: st.from,
    });
    card.classList.add('org-ph');
    document.body.classList.add('org-dragging');
    try {
      card.setPointerCapture(st.id);
    } catch (_) {}
    if (navigator.vibrate) navigator.vibrate(30);
    tick();
  };

  document.addEventListener('pointerdown', (e) => {
    if (st || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const card = e.target.closest && e.target.closest(CARD);
    if (!card || e.target.closest(SKIP) || groupedCombatTitle(e.target)) return;
    const list = card.dataset.org;
    if (!S[list] || S[list].length < 2) return;
    st = {
      card,
      list,
      from: +card.dataset.oi,
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      x: e.clientX,
      y: e.clientY,
      mouse: e.pointerType === 'mouse',
      drag: false,
    };
    st.timer = setTimeout(start, st.mouse ? 180 : 280);
  });
  document.addEventListener('pointermove', (e) => {
    if (!st || e.pointerId !== st.id) return;
    st.x = e.clientX;
    st.y = e.clientY;
    if (st.drag) {
      e.preventDefault();
      return;
    }
    if (Math.hypot(st.x - st.sx, st.y - st.sy) > SLOP) {
      if (st.mouse) start();
      else end(false); // no toque, mover antes da hora = rolagem normal
    }
  });
  document.addEventListener('pointerup', (e) => {
    if (st && e.pointerId === st.id) end(true);
  });
  document.addEventListener('pointercancel', (e) => {
    if (st && e.pointerId === st.id) end(false);
  });
  window.addEventListener('blur', () => end(false));
  document.addEventListener(
    'touchmove',
    (e) => {
      if (st && st.drag && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  document.addEventListener('contextmenu', (e) => {
    if (st) e.preventDefault();
  });
  document.addEventListener(
    'click',
    (e) => {
      if (Date.now() < blockUntil) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );

  // teclado: cartão focado + Alt + ↑/↓
  document.addEventListener('keydown', (e) => {
    const card = e.target.matches && e.target.matches(CARD) ? e.target : null;
    if (!card || !e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const l = card.dataset.org,
      i = +card.dataset.oi,
      d = e.key === 'ArrowUp' ? -1 : 1;
    if (!S[l] || !S[l][i + d]) return;
    orgMove(l, i, d);
    const nx = document.querySelector('#app [data-org="' + l + '"][data-oi="' + (i + d) + '"]');
    if (nx) nx.focus();
  });
})();

function orgX(l, i, label) {
  return `<button type="button" class="org-x" data-i="${i}" data-l="${l}" aria-label="Segure para remover ${esc(label || '')}" title="Segure para remover">✕</button>`;
}

/* 59-entrada */
ACTIONS.dtstep = (i) => {
  S.dt = (Number(S.dt) || 0) + (+i || 0);
  save();
  render();
};
ACTIONS.monsel = (el) => {
  if (S.monstEl) return;
  if (monstPend === el) {
    S.monstEl = el;
    monstPend = '';
    save();
  } else {
    monstPend = el;
  }
  render();
};
// Em telas de toque, o navegador pode redirecionar um toque no nome para
// o botão mais próximo. O pointerdown conserva as coordenadas originais.
let missedSkillDie = null;
document.addEventListener('pointerdown', (e) => {
  const die = e.target.closest('.sk-dots');
  missedSkillDie = die && !die.contains(document.elementFromPoint(e.clientX, e.clientY)) ? die : null;
});
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-a]');
  if (btn && ACTIONS[btn.dataset.a]) {
    if (btn === missedSkillDie && e.detail > 0) return;
    if (btn.matches('.preview-item') && (btn.disabled || e.detail > 1)) return;
    if (['psec', 'tab', 'train', 'inc', 'dec', 'qroll', 'rollcustom', 'agentoptions', 'fullscreen'].includes(btn.dataset.a)) pulse();
    ACTIONS[btn.dataset.a](btn.dataset.i, btn.dataset.l, btn);
    return;
  }
  if (!e.target.closest('.csel') && !e.target.closest('#cselMenu')) {
    closeCsel();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.target.matches?.('[data-a="defwin"]') && ['Enter', ' '].includes(e.key)) {
    e.preventDefault();
    if (!e.repeat) e.target.click();
    return;
  }
  if (activeCselId) {
    const owner = document.querySelector(`[data-csel="${activeCselId}"] .csel-btn`);
    const menu = cselMenuEl();
    if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.preventDefault();
      closeCsel();
      owner?.focus({ preventScroll: true });
      return;
    }
    if (
      ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key) &&
      (owner === e.target || menu.contains(e.target))
    ) {
      const options = Array.from(menu.querySelectorAll('.csel-opt'));
      if (!options.length) return;
      e.preventDefault();
      const index = options.indexOf(menu.contains(e.target) ? e.target : menu.querySelector('.sel'));
      const at =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? options.length - 1
            : (index + (e.key === 'ArrowUp' ? -1 : 1) + options.length) % options.length;
      options[at].focus({ preventScroll: true });
      options[at].scrollIntoView({ block: 'nearest' });
      return;
    }
  }
  if (e.key === 'Escape') {
    closeCsel();
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    flushChanges();
  }
});

window.addEventListener(
  'scroll',
  (e) => {
    if (e.target !== $('#cselMenu')) closeCsel();
  },
  true,
);
window.addEventListener('resize', closeCsel);
document.addEventListener('fullscreenchange', updateFsIcon);
document.addEventListener('webkitfullscreenchange', updateFsIcon);

// A saída de um campo numérico acontece entre pressionar e soltar o botão.
// Desenhar nesse intervalo removeria o próprio botão antes do clique.
let pointerInSheet = false;
let afterPointer;
function finishPointer() {
  pointerInSheet = false;
  if (!afterPointer) return;
  requestAnimationFrame(afterPointer);
  afterPointer = null;
}
document.addEventListener(
  'pointerdown',
  (e) => {
    if (e.isPrimary) pointerInSheet = !!e.target.closest('#app');
  },
  true,
);
for (const type of ['pointerup', 'pointercancel']) {
  document.addEventListener(
    type,
    (e) => {
      if (e.isPrimary) finishPointer();
    },
    true,
  );
}
window.addEventListener('blur', finishPointer);

document.addEventListener('change', (e) => {
  const el = e.target;
  const k = el.dataset.k;
  if (!k) return;
  setByKey(k, el.value);
  save();
  if (!['personagem', 'jogador'].includes(k)) {
    const sheet = S;
    const redraw = () => {
      if (sheet === S && el.isConnected && $('#archive').hidden) render();
    };
    if (pointerInSheet) afterPointer = redraw;
    else requestAnimationFrame(redraw);
  }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'bgd') {
    S.bgDim = Number(el.value);
    const lbl = $('#bgdVal');
    if (lbl) lbl.textContent = S.bgDim + '%';
    applyAppearance();
  } else if (el.id === 'palpha') {
    S.panelAlpha = Number(el.value);
    const lbl = $('#palphaVal');
    if (lbl) lbl.textContent = S.panelAlpha + '%';
    applyAppearance();
  } else if (el.dataset.cp) {
    if (!S.customColors) S.customColors = snapColors();
    S.customColors[el.dataset.cp] = el.value;
    const hexEl = document.querySelector(`[data-hex="${el.dataset.cp}"]`);
    if (hexEl) hexEl.textContent = el.value;
    save();
    applyAppearance();
  } else if (el.dataset.cbar) {
    if (!S.customBars) S.customBars = currentBarColors();
    S.customBars[el.dataset.cbar] = el.value;
    const hexEl = document.querySelector(`[data-hex="${el.dataset.cbar}"]`);
    if (hexEl) hexEl.textContent = el.value;
    const prevId =
      el.dataset.cbar === 'pv' ? '#prevPv' : el.dataset.cbar === 'san' ? '#prevSan' : '#prevPe';
    const prevPill = $(prevId);
    if (prevPill) prevPill.style.background = el.value;
    save();
    applyAppearance();
  }
});

/* 60-salvar */
// Um rascunho pertence à ficha que estava na tela quando o campo foi alterado.
// Formulários de diálogo só entram na ficha depois de confirmados.
let pendingEdit = null;
function cancelPendingEdit() {
  clearTimeout(pendingEdit?.timer);
  pendingEdit = null;
}
function commitEdit() {
  const edit = pendingEdit;
  cancelPendingEdit();
  if (!edit || edit.sheet !== S || !Store.checked) return;
  if (edit.key) setByKey(edit.key, edit.value);
  Store.saveCurrent(edit.sheet);
}
function flushChanges() {
  if (!Store.checked) return;
  commitEdit();
  if ($('#archive').hidden) scheduleBackup(settingsDraft?.original ?? S, 0);
}
document.addEventListener('input', ({ target }) => {
  const key = target.closest('#app') && target.dataset.k;
  if (key === 'personagem') updateAgentTitle(target.value);
  if (!key || settingsDraft) return;
  if (target.validity?.badInput || (target.type === 'number' && !target.value)) {
    cancelPendingEdit();
    return;
  }
  cancelPendingEdit();
  pendingEdit = { sheet: S, key, value: target.value, timer: setTimeout(commitEdit, 300) };
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushChanges();
});
window.addEventListener('pagehide', flushChanges);
window.addEventListener('blur', flushChanges);

async function loadAgentArchive() {
  let mirror = false;
  try {
    const snapshot = JSON.parse(await idbLoad());
    if (Store.restore(snapshot, { onlyIfNewer: true })) S = currentOrDefaults();
    mirror = true;
  } catch (error) {
    console.warn('Não foi possível ler a cópia local de segurança.', error);
  }
  navigator.storage?.persist?.().catch(() => {});
  Store.checked = true;
  // Não tente substituir uma cópia que o navegador não deixou ler.
  Store.persist({ mirror });
  applyAppearance();
  showArchive();
}

/* 61-criacao */
const HB_KEY = 'ficha_op_biblioteca_v1';
const HB_TYPES = {
  rituais: {
    label: 'Rituais',
    um: 'ritual',
    novo: 'Novo ritual',
    dica: 'Defina elemento, círculo, custos, efeitos e dados de cada versão.',
  },
  municoes: {
    label: 'Munições',
    um: 'pacote de munição',
    novo: 'Novo pacote',
    dica: 'Escolha uma munição compatível com sua arma e a quantidade do pacote.',
  },
  itens: {
    label: 'Itens',
    um: 'item',
    novo: 'Novo item',
    dica: 'Equipamentos, consumíveis e objetos próprios.',
  },
  armas: {
    label: 'Armas',
    um: 'arma',
    novo: 'Nova arma',
    dica: 'Armas e ataques com dano, crítico e munição.',
  },
  habs: {
    label: 'Habilidades',
    um: 'habilidade',
    novo: 'Nova habilidade',
    dica: 'Poderes, passivas e habilidades de origem ou classe.',
  },
  trilhas: {
    label: 'Trilhas',
    um: 'trilha',
    novo: 'Nova trilha',
    dica: 'Trilhas novas aparecem na lista de Trilha da classe escolhida, com as 4 habilidades por NEX.',
  },
};
let HB = Object.fromEntries(Object.keys(HB_TYPES).map((t) => [t, []]));
let hbSub = 'itens',
  hbQ = '',
  hbForm = {};
const HB_BUILTIN = new Set(Object.values(TRILHAS).flat());
let HB_APPLIED = [];

function hbRecord(type, item) {
  if (!item || typeof item.n !== 'string' || Array.isArray(item)) return null;
  if (type === 'trilhas') {
    if (!Object.hasOwn(TRILHAS, item.classe) || item.n in Object.prototype ||
        HB_BUILTIN.has(item.n) || !Array.isArray(item.hab)) return null;
    if (!item.hab.every(pair => Array.isArray(pair) && pair.every(v => typeof v === 'string'))) return null;
  } else if (Object.values(item).some(v => v != null && typeof v === 'object')) return null;
  return { ...item, id: typeof item.id === 'string' && item.id ? item.id : uid() };
}
function hbLoad() {
  try {
    const data = JSON.parse(localStorage.getItem(HB_KEY) || 'null');
    for (const type of Object.keys(HB)) {
      if (Array.isArray(data?.[type]))
        HB[type] = data[type].map(item => hbRecord(type, item)).filter(Boolean);
    }
  } catch {
    showIssue('Não foi possível ler a biblioteca deste navegador.');
  }
}
function hbSave(library) {
  try {
    localStorage.setItem(HB_KEY, JSON.stringify(library));
  } catch {
    showIssue('Biblioteca não salva. Verifique o espaço e as permissões do navegador.');
    return false;
  }
  HB = library;
  applyHbTrilhas();
  return true;
}

function applyHbTrilhas() {
  HB_APPLIED.forEach((n) => {
    delete EXP_TRILHAS[n];
  });
  Object.keys(TRILHAS).forEach((c) => {
    TRILHAS[c] = TRILHAS[c].filter((n) => HB_BUILTIN.has(n));
  });
  HB_APPLIED = [];
  HB.trilhas.forEach((t) => {
    if (!TRILHAS[t.classe] || HB_BUILTIN.has(t.n)) return;
    if (!TRILHAS[t.classe].includes(t.n)) TRILHAS[t.classe].push(t.n);
    EXP_TRILHAS[t.n] = TRACK_MILESTONES.map((_, i) => {
      const h = Array.isArray(t.hab) ? t.hab[i] : null;
      return [String((h && h[0]) || ''), String((h && h[1]) || '')];
    });
    HB_APPLIED.push(t.n);
  });
}

const HB_FORMS = {
  itens: [...FORMS.inv, ...USE_FIELDS],
  municoes: [
    ['n', 'Nome do pacote'],
    ['mun', 'Munição compatível', AM.slice(1)],
    ['cat', 'Categoria', ['0', 'I', 'II', 'III', 'IV']],
    ['esp', 'Espaços de carga (−2 alivia 2)'],
    ['qm', 'Quantidade por pacote', 'count'],
  ],
  armas: [
    ['n', 'Nome da Arma'],
    ['sk', 'Perícia de Ataque', ['Luta', 'Pontaria', 'Ocultismo']],
    ['agil', 'Arma ágil (Luta)', ['Automático', 'Sim', 'Não']],
    ['dano', 'Dano (ex: 1d10+3)'],
    ['crit', 'Crítico (ex: 19/x3)'],
    ['cat', 'Categoria', ['0', 'I', 'II', 'III', 'IV']],
    ['alc', 'Alcance (ex: Curto)'],
    ['tipo', 'Tipo de dano', Object.values(TIPO_DANO)],
    ['esp', 'Espaços de carga (−2 alivia 2)'],
    ['cap', 'Capacidade do carregador (0 = sem munição)'],
    ['mun', 'Munição usada', AM],
    ['desc', 'Modificações & Notas', 1],
  ],
  rituais: FORMS.rit,
  habs: FORMS.hab,
};
function hbDefault(t) {
  if (t === 'municoes') return { n: '', mun: AM[1], cat: '0', esp: 1, qm: 20, desc: '' };
  return t === 'itens'
    ? { n: '', cat: '0', esp: 1, desc: '' }
    : t === 'armas'
      ? {
          n: '',
          sk: 'Luta',
          dano: '1d8',
          crit: '19/x2',
          cat: '0',
          alc: '—',
          tipo: 'Impacto',
          esp: 1,
          cap: 0,
          mun: 'Nenhuma',
          desc: '',
        }
      : t === 'rituais'
        ? {
            n: '',
            el: 'Energia',
            c: 1,
            nor: '',
            dis: '',
            ver: '',
            pd: 2,
            pv: 5,
            exec: 'Padrão',
            alc: 'Toque',
            alvo: '1 ser',
            dur: 'Instantânea',
            desc: '',
          }
        : t === 'habs'
          ? { n: '', pe: 0, tipo: 'Poder', desc: '' }
          : { n: '', classe: 'Ocultista', hab: TRACK_MILESTONES.map(() => ['', '']) };
}
const hbFind = (t, id) => (HB[t] || []).find((x) => x.id === id);

function hbMeta(t, o) {
  if (t === 'municoes') return `${o.mun} • ${useCount(o.qm)} un. • Cat. ${o.cat} • ${o.esp} esp.`;
  if (t === 'itens')
    return (
      `Cat. ${o.cat} • ${o.esp} esp.` +
      (useCount(o.usesMax) ? ` • ${o.usesLeft ?? o.usesMax}/${o.usesMax}` : '')
    );
  if (t === 'armas')
    return `${o.dano} • Crít ${o.crit} • ${o.sk} • Cat. ${o.cat}${agileWeapon(o) ? ' • Força ou Agilidade' : ''}`;
  if (t === 'rituais') return `${o.el} • ${o.c}º círculo`;
  if (t === 'habs') return `${o.tipo || 'Poder'}${+o.pe ? ` • ${o.pe} PE` : ''}`;
  const n = (o.hab || []).filter((h) => h && (h[0] || h[1])).length;
  return `${o.classe} • ${n}/${TRACK_MILESTONES.length} habilidades`;
}
function hbDesc(t, o) {
  if (t === 'municoes') return '';
  if (t === 'trilhas')
    return (o.hab || [])
      .filter((h) => h && h[0])
      .map((h) => h[0])
      .join(' · ');
  return o.desc || '';
}
function hbDetails(type, o) {
  if (type === 'rituais') return ritualPreview(o);
  if (type === 'trilhas') return previewInfo(hbMeta(type, o)) +
    o.hab.map(([name, desc], i) => name || desc
      ? previewInfo('NEX ' + TRACK_MILESTONES[i] + '%', name) + previewText(desc) : '').join('');
  const extra = type === 'armas'
    ? [o.alc, o.tipo, o.esp + ' esp.', o.mun, o.cap ? o.cap + ' tiros' : ''] : [];
  const showText = type === 'habs' || (type === 'itens' && !isInventoryAmmo(o));
  return previewInfo(hbMeta(type, o), ...extra) + (showText ? previewText(o.desc) : '');
}
function hbListHtml() {
  const q = qNorm(hbQ);
  const all = HB[hbSub];
  const list = all.filter(
    (o) => !q || qNorm([o.n, hbMeta(hbSub, o), hbDesc(hbSub, o)].join(' ')).includes(q),
  );
  if (!all.length) return '';
  if (!list.length) return `<div class="hb-empty">Nada encontrado para "<b>${esc(hbQ)}</b>".</div>`;
  return list
    .map(
      (o) => previewCard({
        name: o.n, library: true, action: Store.slots.length ? 'hbadd' : '', i: o.id, group: hbSub,
        detail: hbDetails(hbSub, o) + `
    <div class="hb-btns">
      <button type="button" class="mini-btn" data-a="hbedit" data-i="${esc(o.id)}" data-l="${hbSub}">Editar</button>
      <button type="button" class="mini-btn danger" data-a="hbdel" data-i="${esc(o.id)}" data-l="${hbSub}">Excluir</button>
    </div>`,
      }),
    )
    .join('');
}
function hbBodyHtml() {
  const t = HB_TYPES[hbSub];
  const subs = Object.entries(HB_TYPES)
    .map(
      ([k, v]) =>
        `<button type="button" class="mini-btn${k === hbSub ? ' on' : ''}" data-a="hbsub" data-l="${k}">${v.label}${HB[k].length ? ` <b>${HB[k].length}</b>` : ''}</button>`,
    )
    .join('');
  return `<div class="hb-subs">${subs}</div>
    <div class="hb-actions">
      <button type="button" class="slot-action-card accent" data-a="hbnew" data-l="${hbSub}">Adicionar</button>
      <div class="search-box">
        <input id="hbSearch" type="search" enterkeyhint="search" placeholder="Buscar em ${esc(t.label)}…" value="${esc(hbQ)}" aria-label="Buscar na biblioteca">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
      </div>
    </div>
    ${!Store.slots.length && HB[hbSub].length ? '<p class="dlg-hint">Crie ou importe uma ficha para adicionar itens a ela.</p>' : ''}
    <div class="hb-list" id="hbList">${hbListHtml()}</div>
    <div class="hb-io">
      <button type="button" class="mini-btn" data-a="hbexp">Exportar biblioteca</button>
      <button type="button" class="mini-btn" data-a="hbimp">Importar biblioteca</button>
    </div>`;
}

function openHbForm(t, id) {
  if (!HB_TYPES[t]) return;
  const cur = id ? hbFind(t, id) : null;
  hbForm = JSON.parse(JSON.stringify(cur || hbDefault(t)));
  if (t === 'armas') hbForm.agil ||= 'Automático';
  let body;
  if (t === 'trilhas') {
    const classes = Object.keys(TRILHAS).filter((c) => c !== 'Mundano');
    if (!classes.includes(hbForm.classe)) hbForm.classe = classes[0];
    body = `<div class="form-grid-2">
      <div class="form-span-2 hb-trail-row"><span class="hb-lbl">Nome da Trilha</span><input id="f_n" value="${esc(hbForm.n)}"></div>
      <div class="form-span-2 hb-trail-row"><span class="hb-lbl">Classe</span>${makeCsel({
        key: '_hb.classe',
        val: hbForm.classe,
        options: classes,
        variant: 'csel-box',
        onPick: (v) => {
          hbForm.classe = v;
        },
      })}</div>
      ${TRACK_MILESTONES.map(
        (
          nex,
          i,
        ) => `<div class="form-span-2 hb-trail-row"><span class="hb-lbl">Habilidade — NEX ${nex}%</span>
        <input id="f_a${i}n" placeholder="Nome da habilidade" value="${esc((hbForm.hab[i] || [])[0] || '')}">
        <textarea id="f_a${i}d" rows="3" placeholder="Descrição e custos (ex.: 2 PE)">${esc((hbForm.hab[i] || [])[1] || '')}</textarea></div>`,
      ).join('')}
    </div>
    <p class="dlg-hint">Custos escritos como “2 PE” na descrição viram botão de uso na ficha.</p>`;
  } else {
    body =
      `<div class="form-grid-2">` +
      HB_FORMS[t]
        .map(([k, label, type]) => {
          const full = k === 'n' || type === 1;
          let ctrl;
          if (Array.isArray(type))
            ctrl = `<div style="margin-top:4px">${makeCsel({
              key: '_hb.' + k,
              val: hbForm[k],
              options: type,
              variant: 'csel-box',
              onPick: (v) => {
                hbForm[k] = v;
              },
            })}</div>`;
          else if (type === 'count')
            ctrl = countField(k, k === 'usesLeft' && !hbForm.usesMax ? '' : hbForm[k]);
          else if (type === 1) ctrl = `<textarea id="f_${k}" rows="3">${esc(hbForm[k])}</textarea>`;
          else ctrl = `<input id="f_${k}" value="${esc(hbForm[k])}">`;
          return `<label class="${full ? 'form-span-2' : ''}">${label}${ctrl}</label>`;
        })
        .join('') +
      `</div>`;
  }
  modal(
    (cur ? 'Editar ' : 'Criar ') + HB_TYPES[t].um,
    body,
    () => {
      const next = { ...hbForm };
      if (t === 'trilhas') {
        next.n = $('#f_n').value.trim() || 'Trilha sem nome';
        if (HB_BUILTIN.has(next.n)) next.n += ' (criada)';
        while (HB.trilhas.some((x) => x.id !== next.id && x.n === next.n)) next.n += ' 2';
        next.hab = TRACK_MILESTONES.map((_, i) => [
          $('#f_a' + i + 'n').value.trim(),
          $('#f_a' + i + 'd').value.trim(),
        ]);
      } else {
        HB_FORMS[t].forEach(([k, , type]) => {
          if (!Array.isArray(type)) next[k] = $('#f_' + k).value;
        });
        next.n = String(next.n).trim() || 'Sem nome';
        if (t === 'itens') {
          readUses(next);
        }
        if (t === 'municoes') next.qm = Math.max(1, useCount(next.qm));
        if (t === 'rituais') {
          next.c = +next.c || 1;
          next.el = normElement(next.el);
        }
      }
      next.id = next.id || uid();
      if (!hbRecord(t, next)) {
        showIssue('Confira os dados da criação e o nome da trilha.');
        return false;
      }
      const records = HB[t].slice();
      const i = records.findIndex(x => x.id === next.id);
      if (i < 0) records.unshift(next);
      else records[i] = next;
      if (!hbSave({ ...HB, [t]: records })) return false;
      hbSub = t;
      hbQ = '';
      setTimeout(() => openCreationModal(), 0);
    },
    { okLabel: 'Salvar' },
  );
}

Object.assign(ACTIONS, {
  hbsub: (_, k) => {
    if (HB_TYPES[k]) {
      hbSub = k;
      hbQ = '';
    }
    openCreationModal();
    const b = $('#dlg .dlg-body');
    if (b) b.scrollTop = 0;
  },
  hbnew: (_, t) => openHbForm(t, null),
  hbedit: (id, t) => openHbForm(t, id),
  hbdel: (id, t) => {
    const o = hbFind(t, id);
    if (!o) return;
    modal(
      'Excluir ' + HB_TYPES[t].um + '?',
      confirmBody(
        `Excluir <b>${esc(o.n)}</b> da biblioteca? Cópias já adicionadas às fichas não são removidas.`,
      ),
      () => {
        if (!hbSave({ ...HB, [t]: HB[t].filter(x => x.id !== id) })) return false;
        setTimeout(() => openCreationModal(), 0);
      },
      { size: 'sm', danger: true, okLabel: 'Excluir' },
    );
  },
  hbadd: (id, t) => {
    if (!Store.slots.length) return;
    const o = hbFind(t, id);
    if (!o) return;
    if (['itens', 'municoes', 'armas'].includes(t)) {
      const list = t === 'armas' ? 'arm' : 'inv';
      const entry =
        list === 'inv'
          ? { n: o.n, cat: o.cat, esp: loadStoredSpaces(o), desc: o.desc }
          : {
              n: o.n,
              sk: o.sk,
              agil: o.agil || 'Automático',
              dano: o.dano,
              crit: o.crit,
              cat: o.cat,
              alc: o.alc || '—',
              tipo: Object.keys(TIPO_DANO).find((k) => TIPO_DANO[k] === o.tipo) || 'I',
              esp: loadStoredSpaces(o),
              desc: o.desc,
              mun: o.mun || 'Nenhuma',
              cap: +o.cap || 0,
              carga: 0,
            };
      if (t === 'municoes') {
        entry.desc = '';
        entry.mun = o.mun;
        entry.qm = entry.qmax = Math.max(1, useCount(o.qm));
      } else if (t === 'itens' && o.usesMax != null) {
        entry.usesMax = useCount(o.usesMax);
        entry.usesLeft = Math.min(entry.usesMax, useCount(o.usesLeft ?? entry.usesMax));
      }
      if (!validateLoadSheet(loadWithEntry(S, list, entry))) {
        catalogFeedback('Limite excedido');
        return;
      }
      S[list].push(entry);
    } else if (t === 'rituais')
      S.rit.push(
        Object.assign(rit(o.n, o.el, +o.c || 1), {
          nor: o.nor,
          dis: o.dis,
          ver: o.ver,
          pd: o.pd,
          pv: o.pv,
          exec: o.exec,
          alc: o.alc,
          alvo: o.alvo,
          dur: o.dur,
          bon: o.bon || '',
          desc: o.desc,
        }),
      );
    else if (t === 'habs') S.hab.push({ n: o.n, pe: o.pe, tipo: o.tipo, desc: o.desc });
    else {
      if (S.classe !== o.classe) return catalogFeedback('Só para ' + o.classe);
      S.trilha = o.n;
      save();
      render();
      return catalogFeedback(+S.nex < 10 ? '✓ Aparece no NEX 10%' : '✓ Trilha definida');
    }
    save();
    render();
    if (!$('#archive').hidden) archiveCards();
    catalogFeedback(o.n + ' · Adicionado');
  },
  hbexp: () =>
    downloadJsonFile(
      { tipo: 'ficha_op_biblioteca', versao: 1, ...HB },
      'biblioteca_ordem_paranormal.json',
    ),
  hbimp: () =>
    pickJsonFile((r) => {
      const types = Object.keys(HB);
      if (!types.some(type => Array.isArray(r?.[type])))
        return showIssue('Selecione um arquivo de biblioteca.');
      const library = { ...HB };
      const trails = new Set(HB.trilhas.map(t => t.n));
      for (const type of types) {
        if (!(type in r)) continue;
        if (!Array.isArray(r[type])) return showIssue('Biblioteca inválida. Nada foi importado.');
        const records = library[type] = HB[type].slice();
        const ids = new Map(records.map(item => [item.id, item]));
        for (const raw of r[type]) {
          const item = hbRecord(type, raw);
          if (!item) return showIssue('Criação inválida. Nada foi importado.');
          const same = ids.get(item.id);
          if (same && JSON.stringify(same) === JSON.stringify(item)) continue;
          if (same) item.id = uid();
          if (type === 'trilhas') {
            let suffix = 2;
            while (trails.has(item.n)) item.n = raw.n + ' ' + suffix++;
            trails.add(item.n);
          }
          records.push(item);
          ids.set(item.id, item);
        }
      }
      if (!hbSave(library)) return;
      openCreationModal();
    }),
});

document.addEventListener('input', (e) => {
  if (e.target.id !== 'hbSearch') return;
  hbQ = e.target.value;
  const l = $('#hbList');
  if (l) l.innerHTML = hbListHtml();
});

/* 62-iniciar */
hbLoad();
applyHbTrilhas();
bindCards();
const guestReady = loadAgentArchive();
export const archiveAPI = {
  ready: guestReady,
  showArchive,
  agents: () => Store.slots,
  resourceSummary,
  classSummary,
  limits: max,
  progressLabel,
  openAgent: id => ACTIONS.slotload(id),
  newAgent: () => ACTIONS.slotnew('blank'),
  importFile: () => ACTIONS.slotimp(),
  importCode: abrirImportacaoCodigo,
  flush: flushChanges,
  fresh() {
    return { activeId: '', slots: [] };
  },
  switchTo(scope, snapshot) {
    finishSettings(false);
    flushChanges();
    cancelPendingEdit();
    Store.accountScope = scope;
    Store.deleted = new Set();
    Store.loadedAt = -1;
    if (!Store.restore(snapshot, { allowEmpty: true })) throw new Error('Arquivo de fichas inválido');
    S = currentOrDefaults();
    applyAppearance();
    showArchive();
  },
  snapshot() {
    commitEdit();
    return structuredClone({ activeId: Store.activeId, slots: Store.slots, deleted: [...Store.deleted] });
  },
  copyFrom(snapshot) {
    finishSettings(false);
    const copies = snapshot.slots.map(raw => ({ ...sanitizeSheet(raw), id: uid(), ts: Date.now() }));
    if (!copies.length) return 0;
    Store.slots = copies.concat(Store.slots);
    Store.activeId = copies[0].id;
    S = currentOrDefaults();
    applyAppearance();
    Store.persist();
    showArchive();
    return copies.length;
  },
  blockSheetDialog() {
    closeCsel();
    if ($('#dlg').open) $('#dlg').close();
  },
};
