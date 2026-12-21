import { AT, ELEMENTS } from './rules.js';
import { EL_IMG } from './rituals.js';

export function pentagramSVG(portal = false, preview = null) {
  const ring = preview ? 'archiveRing' + preview.index : portal ? 'portalRing' : 'runeRing';
  const cx = 144,
    cy = 137;
  const pts = Object.values(AT).map(([, x, y]) => [x, y]);
  const starOrder = [0, 2, 4, 1, 3, 0];
  const starPath = starOrder.map((idx, i) => `${i === 0 ? 'M' : 'L'}${pts[idx][0]},${pts[idx][1]}`).join(' ');
  const polyPath = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ') + ' Z';

  const hexShield = ([x, y]) => {
    const outer = [
      [0, -39],
      [33.8, -19.5],
      [33.8, 19.5],
      [0, 39],
      [-33.8, 19.5],
      [-33.8, -19.5],
    ]
      .map(([dx, dy]) => `${x + dx},${y + dy}`)
      .join(' ');
    const inner = [
      [0, -33],
      [28.5, -16.5],
      [28.5, 16.5],
      [0, 33],
      [-28.5, 16.5],
      [-28.5, -16.5],
    ]
      .map(([dx, dy]) => `${x + dx},${y + dy}`)
      .join(' ');
    return `<polygon points="${outer}" style="fill:var(--hex-fill,#121212);stroke:var(--hex-line,#ffffff)" stroke-width="2.6"/>
            <polygon points="${inner}" fill="none" style="stroke:var(--hex-line,#ffffff);stroke-opacity:.65" stroke-width="1.1"/>`;
  };

  return `
  <svg class="pentagram-svg" viewBox="0 0 288 274">
    <defs>
      <path id="${ring}" d="M 144,137 m -96,0 a 96,96 0 1,1 192,0 a 96,96 0 1,1 -192,0"/>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="102" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
    <circle cx="${cx}" cy="${cy}" r="90" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1.3"/>
    <text font-size="7.4" fill="rgba(255,255,255,0.62)" letter-spacing="2.8" font-family="'Special Elite','Courier New',monospace">
      <textPath href="#${ring}">✦ ORDO ❖ REALITAS ✦ TENEBRAE ❖ SANGUIS ✦ SCIENTIA ❖ VIS ✦</textPath>
    </text>
    <path d="${polyPath}" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.4"/>
    <path d="${starPath}" fill="none" stroke="rgba(255,255,255,0.52)" stroke-width="1.8"/>
    <circle cx="${cx}" cy="${cy}" r="41" fill="#ffffff"/>
    <circle cx="${cx}" cy="${cy}" r="36" fill="none" stroke="#121212" stroke-width="1.2" stroke-dasharray="3 2"/>
    ${portal ? '' : `<text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#101010" font-family="'Special Elite','Courier New',monospace" font-weight="800" font-size="11" letter-spacing="0.5">ATRIBUTOS</text>`}
    ${pts.map(hexShield).join('')}
    ${preview ? Object.entries(AT).map(([key, [, x, y]]) => `
      <g text-anchor="middle" fill="var(--hex-line,#fff)" font-family="var(--f-title)">
        <text x="${x}" y="${y + 2}" font-size="29">${Number(preview.attr[key]) || 0}</text>
        <text x="${x}" y="${y + 21}" font-size="16">${key}</text>
      </g>`).join('') : ''}
  </svg>`;
}

export function emblem() {
  return (
    pentagramSVG(true) +
    '<span class="arq-sym"></span>' +
    Object.values(AT)
      .map(
        ([, x, y], i) =>
          `<img alt="" src="${EL_IMG[ELEMENTS[i]]}" style="left:${(x / 288) * 100}%;top:${(y / 274) * 100}%">`,
      )
      .join('')
  );
}
