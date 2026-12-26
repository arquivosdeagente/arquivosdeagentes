// Preferências de visualização ficam fora da ficha e dos backups compartilhados.
function prepararArquivo({ fichas, atualizar, nivel, nome, normalizar }) {
  const el = id => document.getElementById(id);
  const grade = el("archiveGrid"), busca = el("agentSearch"), ordem = el("archiveSort");
  const filtros = el("archiveFilters"), abrir = el("archiveFilter");
  const classe = el("archiveClass"), nex = el("archiveLevel"), mesa = el("archiveGame");
  const aviso = el("archiveNotice");
  const chave = () => "arquivo-v1:" + (fichas.accountScope || "visitante");
  let conta, favoritas, posicoes, visiveis, estado = {}, vinculos, consulta = 0, carregou = false;

  function ler() {
    conta = chave();
    let salvo;
    try { salvo = JSON.parse(localStorage.getItem(conta)); } catch {}
    favoritas = new Set(Array.isArray(salvo?.favoritas) ? salvo.favoritas : []);
    posicoes = Array.isArray(salvo?.ordem) ? salvo.ordem : [];
  }
  function salvar(id) {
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
    item?.querySelector(".agent-options")?.focus({ preventScroll: true });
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

  function podeMover(id) {
    return ordem.value === "default" && grupo(id).length > 1;
  }
  function favoritar(id) {
    if (!favoritas.delete(id)) favoritas.add(id);
    salvar(id);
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
    salvar(id);
  }
  grade.addEventListener("click", e => {
    if (e.target.closest("[data-clear]")) {
      el("archiveClear").click();
      busca.focus();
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
  return { filtrar, reiniciar, podeMover, favoritar, favorita: id => favoritas.has(id) };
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
