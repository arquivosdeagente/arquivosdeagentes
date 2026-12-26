// Preferências de visualização ficam fora da ficha e dos backups compartilhados.
function prepararArquivo({ fichas, atualizar, nivel, nome, normalizar, escapar }) {
  const el = id => document.getElementById(id);
  const grade = el("archiveGrid"), busca = el("agentSearch"), ordem = el("archiveSort");
  const filtros = el("archiveFilters"), abrir = el("archiveFilter");
  const classe = el("archiveClass"), nex = el("archiveLevel"), mesa = el("archiveGame");
  const aviso = el("archiveNotice");
  const chave = () => "arquivo-v1:" + (fichas.accountScope || "visitante");
  const data = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });
  const instante = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
  let conta, favoritas, posicoes, visiveis, estado = {}, vinculos, consulta = 0, carregou = false;

  function ler() {
    conta = chave();
    let salvo;
    try { salvo = JSON.parse(localStorage.getItem(conta)); } catch {}
    favoritas = new Set(Array.isArray(salvo?.favoritas) ? salvo.favoritas : []);
    posicoes = Array.isArray(salvo?.ordem) ? salvo.ordem : [];
  }
  function salvar(id, controle) {
    if (conta !== chave()) return;
    const ids = new Set(fichas.slots.map(f => f.id));
    const preferencias = {
      favoritas: [...favoritas].filter(i => ids.has(i)),
      ordem: posicoes.filter(i => ids.has(i)),
    };
    try {
      localStorage.setItem(conta, JSON.stringify(preferencias));
      aviso.textContent = "";
    } catch {
      aviso.textContent = "Sem espaço para salvar a organização neste navegador.";
    }
    atualizar();
    const item = [...grade.children].find(e => e.dataset.id === id);
    item?.querySelector(controle)?.focus({ preventScroll: true });
    item?.scrollIntoView({ block: "nearest" });
  }
  window.addEventListener("storage", e => {
    if (e.key !== chave()) return;
    ler();
    if (!el("archive").hidden) atualizar();
  });
  window.addEventListener("portal-state", e => { estado = e.detail; });

  function opcoes(campo, valores) {
    const anterior = campo.value;
    campo.replaceChildren(campo.options[0], ...valores.map(valor => new Option(valor, valor)));
    if (valores.includes(anterior)) campo.value = anterior;
  }
  function preencher() {
    const unicos = lista => [...new Set(lista)];
    opcoes(classe, unicos(fichas.slots.map(f => f.classe).filter(Boolean)).sort((a,b) => a.localeCompare(b, "pt-BR")));
    opcoes(nex, unicos(fichas.slots.map(nivel)).sort((a,b) => a.localeCompare(b, "pt-BR", { numeric: true })));
  }

  // Consulta apenas ao abrir os filtros. Uma troca de conta invalida respostas em trânsito.
  async function campanhas() {
    const id = fichas.accountScope;
    if (!id || estado.user?.id !== id) {
      mesa.replaceChildren(new Option("Entre na conta para filtrar", ""));
      mesa.disabled = true;
      return;
    }
    const pedido = ++consulta;
    const selecionada = mesa.value;
    const fonte = dadosDasCampanhas(() => estado);
    mesa.disabled = true;
    aviso.textContent = selecionada ? "Consultando vínculo…" : "Carregando campanhas…";
    try {
      if (!selecionada) {
        const lista = await fonte.executar("listar");
        if (pedido !== consulta || id !== fichas.accountScope) return;
        mesa.replaceChildren(new Option(lista.length ? "Todas" : "Nenhuma campanha", ""),
          ...lista.map(c => new Option(c.title + (c.archived ? " (arquivada)" : ""), c.id)));
        carregou = true;
        mesa.disabled = !lista.length;
      } else {
        const detalhes = await fonte.executar("abrir", { id: selecionada });
        if (pedido !== consulta || id !== fichas.accountScope) return;
        const eu = detalhes.members.find(m => m.me);
        vinculos = new Set(eu?.agents.map(a => a.ref) || []);
        mesa.disabled = false;
      }
      aviso.textContent = "";
      atualizar();
    } catch {
      if (pedido !== consulta || id !== fichas.accountScope) return;
      mesa.value = "";
      mesa.disabled = !carregou;
      vinculos = null;
      aviso.textContent = "Não foi possível consultar a campanha. Feche e reabra os filtros para tentar de novo.";
      carregou = false;
      atualizar();
    }
  }
  function limpar() {
    consulta++;
    busca.value = classe.value = nex.value = mesa.value = "";
    mesa.disabled = !carregou || mesa.options.length < 2;
    vinculos = null;
    aviso.textContent = "";
  }
  function reiniciar() {
    limpar();
    if (conta !== chave()) ordem.value = "default";
    mesa.replaceChildren(new Option("Todas", ""));
    carregou = false;
    filtros.hidden = true;
    abrir.setAttribute("aria-expanded", "false");
    ler();
  }
  abrir.onclick = () => {
    filtros.hidden = !filtros.hidden;
    abrir.setAttribute("aria-expanded", String(!filtros.hidden));
    if (filtros.hidden) return;
    preencher();
    if (!carregou) campanhas();
  };
  el("archiveClear").onclick = () => {
    limpar();
    atualizar();
    if (!filtros.hidden && !carregou) campanhas();
  };
  busca.oninput = ordem.onchange = classe.onchange = nex.onchange = atualizar;
  mesa.onchange = () => {
    vinculos = null;
    if (mesa.value) campanhas();
    else atualizar();
  };

  function ordemManual() {
    const mapa = new Map(posicoes.map((id, i) => [id, i]));
    return [...fichas.slots].sort((a, b) =>
      Number(favoritas.has(b.id)) - Number(favoritas.has(a.id)) ||
      (mapa.get(a.id) ?? -1) - (mapa.get(b.id) ?? -1));
  }
  function filtrar() {
    if (conta !== chave()) reiniciar();
    if (!filtros.hidden) preencher();
    const ativos = [classe, nex, mesa].filter(c => c.value).length;
    abrir.querySelector("span").textContent = ativos ? "Filtros (" + ativos + ")" : "Filtros";
    const termo = normalizar(busca.value.trim());
    const itens = ordemManual().filter(f =>
      (!classe.value || f.classe === classe.value) &&
      (!nex.value || nivel(f) === nex.value) &&
      (!vinculos || vinculos.has(f.id)) &&
      (!termo || normalizar([nome(f), f.jogador, f.classe, f.trilha, f.origem].join(" ")).includes(termo)));
    const comparar = {
      name: (a,b) => nome(a).localeCompare(nome(b), "pt-BR"),
      changed: (a,b) => b.ts - a.ts,
      nex: (a,b) => b.nex - a.nex,
    }[ordem.value];
    if (comparar) itens.sort((a,b) => Number(favoritas.has(b.id)) - Number(favoritas.has(a.id)) || comparar(a,b));
    visiveis = itens.map(f => f.id);
    return itens;
  }

  function rodape(f) {
    const marcada = favoritas.has(f.id);
    const rotulo = marcada ? "Desfavoritar" : "Favoritar";
    const quando = new Date(f.ts);
    const mover = ordem.value === "default" && grupo(f.id).length > 1;
    return `<div class="agent-meta">
      <button type="button" class="agent-star" aria-pressed="${marcada}" aria-label="${rotulo} ${escapar(nome(f))}" title="${rotulo}">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.6l-5.7 2.9 1.1-6.3-4.6-4.5 6.4-.9Z"/></svg>
      </button>
      ${Number.isFinite(quando.getTime()) ? `<time datetime="${quando.toISOString()}" title="${instante.format(quando)}">Editada em ${data.format(quando)}</time>` : ""}
      ${mover ? `<button type="button" class="agent-grip" aria-label="Mover ${escapar(nome(f))}" aria-expanded="false" title="Arraste para mover ou use as setas">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path stroke-width="3" d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01"/></svg>
      </button>` : ""}
    </div>`;
  }
  // Ao mover com filtros ativos, preserva as posições das fichas fora do resultado.
  const grupo = id => visiveis.filter(i => favoritas.has(i) === favoritas.has(id));
  function mover(id, alvo) {
    const ids = grupo(id);
    if (!ids.includes(id) || !ids.includes(alvo) || id === alvo) return;
    const destino = ids.indexOf(alvo);
    ids.splice(ids.indexOf(id), 1);
    ids.splice(destino, 0, id);
    const alterados = new Set(ids);
    let i = 0;
    posicoes = ordemManual().map(f => alterados.has(f.id) ? ids[i++] : f.id);
    salvar(id, ".agent-grip");
  }
  grade.addEventListener("click", e => {
    if (e.target.closest("[data-clear]")) {
      el("archiveClear").click();
      busca.focus();
      return;
    }
    const item = e.target.closest(".agent-entry");
    if (!item) return;
    const id = item.dataset.id;
    if (e.target.closest(".agent-star")) {
      if (!favoritas.delete(id)) favoritas.add(id);
      salvar(id, ".agent-star");
      return;
    }
    const lista = grupo(id), i = lista.indexOf(id);
    const passo = e.target.closest("[data-step]");
    if (passo) mover(id, lista[i + Number(passo.dataset.step)]);
    const botao = e.target.closest(".agent-grip");
    if (!botao) return;
    const aberto = botao.getAttribute("aria-expanded") === "true";
    grade.querySelector(".agent-move")?.remove();
    grade.querySelector('.agent-grip[aria-expanded="true"]')?.setAttribute("aria-expanded","false");
    if (!aberto) {
      botao.setAttribute("aria-expanded","true");
      botao.parentElement.insertAdjacentHTML("afterend", `<div class="agent-move">
        <button type="button" data-step="-1" ${i === 0 ? "disabled" : ""}>Mover antes</button>
        <button type="button" data-step="1" ${i === lista.length - 1 ? "disabled" : ""}>Mover depois</button>
      </div>`);
    }
  });
  grade.addEventListener("keydown", e => {
    const passo = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
    if (!passo || !e.target.closest(".agent-grip")) return;
    e.preventDefault();
    const id = e.target.closest(".agent-entry").dataset.id;
    const lista = grupo(id);
    mover(id, lista[lista.indexOf(id) + passo]);
  });
  prepararArrasto(grade, grupo, mover);
  return { filtrar, rodape, reiniciar };
}

function prepararArrasto(grade, grupo, mover) {
  let arrasto;
  const area = document.getElementById("archive");
  function encerrar() {
    if (!arrasto) return;
    cancelAnimationFrame(arrasto.frame);
    arrasto.item.classList.remove("moving");
    arrasto.item.style.removeProperty("translate");
    arrasto.alvo?.classList.remove("move-target");
    arrasto = null;
  }
  function desenhar() {
    const a = arrasto;
    if (!a?.item.isConnected || area.hidden || area.inert) return encerrar();
    const limite = 56;
    if (a.y < limite) area.scrollTop -= 12;
    if (a.y > innerHeight - limite) area.scrollTop += 12;
    a.item.style.translate = `${a.x - a.x0}px ${a.y - a.y0 + area.scrollTop - a.topo}px`;
    const alvo = document.elementFromPoint(a.x, a.y)?.closest(".agent-entry");
    a.alvo?.classList.remove("move-target");
    a.alvo = alvo && a.ids.includes(alvo.dataset.id) ? alvo : null;
    a.alvo?.classList.add("move-target");
    a.frame = requestAnimationFrame(desenhar);
  }
  grade.addEventListener("pointerdown", e => {
    const botao = e.target.closest(".agent-grip");
    if (!botao || !e.isPrimary || e.button !== 0) return;
    const item = botao.closest(".agent-entry");
    botao.setPointerCapture(e.pointerId);
    arrasto = { item, ids: grupo(item.dataset.id), ponteiro: e.pointerId, x0: e.clientX, y0: e.clientY, topo: area.scrollTop };
  });
  grade.addEventListener("pointermove", e => {
    const a = arrasto;
    if (a?.ponteiro !== e.pointerId) return;
    a.x = e.clientX;
    a.y = e.clientY;
    if (!a.frame && Math.hypot(a.x - a.x0, a.y - a.y0) > 6) {
      a.item.classList.add("moving");
      desenhar();
    }
  });
  grade.addEventListener("pointerup", e => {
    const a = arrasto;
    if (a?.ponteiro !== e.pointerId) return;
    const alvo = a.frame && document.elementFromPoint(e.clientX, e.clientY)?.closest(".agent-entry");
    encerrar();
    if (a.frame) {
      const bloquear = ev => { ev.stopImmediatePropagation(); ev.preventDefault(); };
      grade.addEventListener("click", bloquear, { capture: true, once: true });
      setTimeout(() => grade.removeEventListener("click", bloquear, true), 0);
      if (alvo && grade.contains(alvo)) mover(a.item.dataset.id, alvo.dataset.id);
    }
  });
  grade.addEventListener("lostpointercapture", encerrar);
  window.addEventListener("blur", encerrar);
  window.addEventListener("keydown", e => { if (e.key === "Escape") encerrar(); });
}
