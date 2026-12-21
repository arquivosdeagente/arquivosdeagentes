import { $, rpc, fmt, icon, field, read, bind, date, saveFile, can } from './ui.js';
import { authConfig } from '../account-config.js';
const series = ['Cadastros', 'Acessos', 'Fichas'];
const colors = ['var(--accent-hi)', '#81d9ba', '#eac17f'];
function card(label, value, more, i) {
  const go = can(i === 'online' ? 'accounts' : i);
  const tag = go ? 'a' : 'section';
  return `<${tag} class="panel metric" ${go ? 'href="#' + i + '"' : ''}><div class="row">${label}${icon(i)}</div><strong>${value}</strong><small>${more}</small></${tag}>`;
}
function graph(root, points) {
  const area = root.querySelector('.graph');
  const keys = new Set([0, 1, 2]);
  area.innerHTML = `<div class="legend">${series.map((name, i) => `<button aria-pressed="true" style="--ink:${colors[i]}">${name}</button>`).join('')}</div>
 <div class="plot"></div><div class="ticks"></div><input aria-label="Explorar intervalo" type="range" min="0" max="${points.length - 1}" value="${points.length - 1}"><output></output>`;
  const plot = area.querySelector('.plot'),
    range = area.querySelector('input');
  function draw() {
    const top = Math.max(4, ...points.flatMap((p) => [...keys].map((i) => p[i + 1])));
    const max = Math.ceil(top / 4) * 4;
    const x = (i) => (points.length === 1 ? 500 : (i * 1000) / (points.length - 1));
    const y = (v) => 208 - (v * 200) / max;
    plot.innerHTML = `<svg viewBox="0 0 1000 216" preserveAspectRatio="none" aria-hidden="true">
    ${[...keys]
      .map((k) => {
        const line = points.map((p, i) => x(i) + ',' + y(p[k + 1])).join(' ');
        return `<polygon points="0,208 ${line} 1000,208" fill="${colors[k]}" opacity=".05"/>
      <polyline points="${line}" stroke="${colors[k]}" vector-effect="non-scaling-stroke" stroke-width="2" fill="none"/>`;
      })
      .join(
        '',
      )}</svg>${Array.from({ length: 5 }, (_, i) => `<span style="top:${y((i * max) / 4) / 2.16}%">${fmt((i * max) / 4)}</span>`).join('')}<i></i>`;
    update();
  }
  function update() {
    const row = points[+range.value];
    plot.querySelector('i').style.left =
      (points.length === 1 ? 50 : (range.value * 100) / (points.length - 1)) + '%';
    area.querySelector('output').innerHTML =
      `<time>${date(row[0])}</time>${[...keys].map((k) => `<span style="color:${colors[k]}">${series[k]} · ${fmt(row[k + 1])}</span>`).join('')}`;
  }
  range.oninput = update;
  plot.onpointermove = (e) => {
    range.value = Math.round(
      ((e.clientX - plot.getBoundingClientRect().left) / plot.clientWidth) * (points.length - 1),
    );
    update();
  };
  area.querySelectorAll('button').forEach(
    (b, k) =>
      (b.onclick = () => {
        if (keys.has(k)) {
          if (keys.size === 1) return;
          keys.delete(k);
        } else keys.add(k);
        b.setAttribute('aria-pressed', keys.has(k));
        draw();
      }),
  );
  const ticks = [...new Set([0, Math.round((points.length - 1) / 2), points.length - 1])];
  area.querySelector('.ticks').innerHTML = ticks.map((i) => `<small>${date(points[i][0])}</small>`).join('');
  draw();
}
export async function render(root, key) {
  const reports = key === 'stats';
  $('#tools').innerHTML =
    `<div class="period">${['24 h', '7 dias', '30 dias', 'Personalizado'].map((t, i) => `<button data-days="${[1, 7, 30, 0][i]}">${t}</button>`).join('')}</div>`;
  root.innerHTML = `<form hidden class="filters">${field('De', 'since', '', 'datetime-local', 'required')}${field('Até', 'until', '', 'datetime-local', 'required')}<button>Aplicar</button></form><div class="dashboard"></div>`;
  const custom = root.querySelector('form'),
    target = root.querySelector('.dashboard');
  let attempt = 0;
  async function load(days, params) {
    const ticket = ++attempt;
    custom.hidden = days !== 0;
    for (const b of $('#tools').querySelectorAll('button'))
      b.setAttribute('aria-pressed', Number(b.dataset.days) === days);
    if (!days && !params) {
      target.innerHTML = '<p>Escolha o início e o fim do período de até 366 dias.</p>';
      custom.elements.since.focus();
      return;
    }
    if (
      params &&
      (params.until <= params.since || Date.parse(params.until) - Date.parse(params.since) > 366 * 86400000)
    )
      throw Error('Escolha um intervalo positivo de até 366 dias.');
    target.innerHTML = '<p class="loading">Calculando indicadores…</p>';
    let data;
    try {
      data = await rpc('stats', params || { days });
    } catch {
      if (ticket !== attempt) return;
      target.textContent = 'Indicadores indisponíveis. Confira o período (até 366 dias) e sua conexão.';
      return;
    }
    if (!root.isConnected || ticket !== attempt) return;
    const total = data.slots + data.codes;
    target.innerHTML = `<div class="metrics">
    ${card('Contas', fmt(data.accounts), fmt(data.today) + ' hoje · Brasília', 'accounts')}
    ${card('Usuários online', fmt(data.online), 'Ativos nos últimos 90 s', 'online')}
    ${card('Fichas', fmt(total), fmt(data.public) + ' públicas · ' + fmt(total - data.public) + ' privadas', 'sheets')}
    ${card('Armazenamento', (data.bytes / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' MiB', 'Fichas, índices e cópias', 'storage')}
   </div>
   <div class="split"><section class="panel"><div class="row"><h2>Movimentação</h2><small>${days === 1 ? 'Últimas 24 horas' : days ? 'Últimos ' + days + ' dias' : date(params.since) + ' — ' + date(params.until)}</small></div><div class="graph"></div></section>
   <section class="panel health"><h2>Estado do sistema</h2>
    <div class="stamp">${icon('roles')}<b>${data.paused ? 'Manutenção' : 'Site aberto'}</b></div>
    <div class="row">Banco de dados <span class="good">Conectado</span></div>
    <div class="row">Servidor de códigos <span id="health">Verificando…</span></div>
    <div class="row">Falhas de sincronização <b>${fmt(data.errors)}</b></div>
    ${can('maintenance') ? '<a href="#plan">Gerenciar manutenção ' + icon('arrow') + '</a>' : ''}</section></div>
   <div class="split lower"><section class="panel"><h2>Contas por situação</h2>
    <div class="counts">${[
      ['Equipe administrativa', data.staff],
      ['Suspensas', data.suspended],
      ['Banidas', data.banned],
    ]
      .map(([name, value]) => `<div><strong>${fmt(value)}</strong>${name}</div>`)
      .join('')}</div>
   </section><section class="panel"><h2>Origem das fichas</h2>
   <div class="row">Contas <b>${fmt(data.slots)}</b></div><div class="row">Por código <b>${fmt(data.codes)}</b></div>
   <div class="row">Recuperáveis <b>${fmt(data.deleted)}</b></div></section></div>
   <p class="hint">Cada cópia por código é um registro independente. Fichas locais ficam fora dos totais. Acessos contam retornos autenticados após 90 s de ausência. O histórico de acessos e de novas fichas de conta começa na instalação da central.</p>`;
    graph(root, data.chart);
    if (reports) {
      target.insertAdjacentHTML(
        'beforeend',
        `<section class="panel"><div class="row"><h2>Dados do período</h2><button>Exportar JSON</button></div>
     <div class="scroll"><table><thead><tr><th>Início do intervalo</th><th>Cadastros</th><th>Acessos</th><th>Fichas</th></tr></thead>
     <tbody>${data.chart.map(([d, ...values]) => `<tr><td>${date(d)}</td>${values.map((x) => `<td>${fmt(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`,
      );
      target.lastElementChild.querySelector('button').onclick = () =>
        saveFile('estatisticas.json', { colunas: ['Início', ...series], ...data });
    }
    const status = target.querySelector('#health');
    try {
      const res = await fetch(authConfig.url + '/functions/v1/fichas/healthz', {
        cache: 'no-store',
        signal: AbortSignal.timeout(7000),
      });
      if (!res.ok || !(await res.json()).ok) throw Error();
      status.className = 'good';
      status.textContent = 'Operacional';
    } catch {
      status.textContent = 'Sem resposta';
    }
  }
  for (const b of $('#tools').querySelectorAll('button'))
    bind(b, 'click', () => load(Number(b.dataset.days)));
  bind(custom, 'submit', () => load(0, read(custom)));
  await load(7);
}
