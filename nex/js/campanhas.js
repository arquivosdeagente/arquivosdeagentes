function prepararCampanhas({ animarAba, painel, portal, sair, arquivo, estado, escapar: esc, icone, seletor }) {
  let fonte,
    mesa,
    lista,
    gestao = false,
    tela = 0;
  const botao = (acao, texto, classe = "") =>
    `<button type="button" data-mesa="${acao}" class="${classe}">${texto}</button>`;
  const voltar = (destino = "lista", texto = "Campanhas") => botao(destino, "‹ " + texto, "voltar");
  const ajuda = (texto) => `<p class="orientacao">${texto}</p>`;
  const salvar = (texto) => `<button class="primary" type="submit">${texto}</button>`;
  const linha = (...acoes) => `<div class="linha">${acoes.join("")}</div>`;
  const titulo = (label, valor = "") =>
    `<label>${label}<input name="title" maxlength="100" required value="${esc(valor)}"></label>`;
  const campo = (label, nome, valor = "", max = 4000, rows = 4) =>
    `<label>${label}<textarea name="${nome}" rows="${rows}" maxlength="${max}">${esc(valor)}</textarea></label>`;
  const apelido = () =>
    `<label>Seu apelido na mesa<input name="apelido" maxlength="50" required autocomplete="off" value="${esc(window.nexPlayerName)}"></label>`;
  const referencia = () => ({ id: mesa.id, version: mesa.version });
  const minhaEquipe = () => mesa.members.find((m) => m.me).agents;
  const arquivos = () => (!fonte.conta || estado().scope === fonte.conta ? arquivo.agents() : []);
  const jogadores = (n) => n === 1 ? "1 jogador" : n + " jogadores";
  const recursos = recursosDaMesa({esc,botao,icone,ajuda,salvar,seletor});
  const regra = "mestre-v1";
  const avisoEntrada = () => `<section class="bloco">
    <strong>Você entra como jogador</strong>
    <p>Ao entrar, você concorda que o mestre poderá ver e editar a ficha original vinculada, inclusive imagens e anotações. As mudanças ficam salvas na sua conta.</p>
    ${ajuda("Só o criador é mestre. Para encerrar o acesso, desvincule a ficha ou saia da campanha.")}</section>`;
  const avisos = {
    atualizar: "Atualize o site e entre novamente na campanha.",
    conflito: "A campanha mudou em outra aba ou dispositivo. Copie seu texto antes de atualizar.",
    destinos: "Selecione pelo menos um jogador ou toda a equipe.",
    mensagem: "Escreva uma mensagem de até 2.000 caracteres.",
    fundo: "Escolha uma imagem JPG, PNG ou WebP de até 10 MB.",
    iniciativa: "Informe um nome e um valor de iniciativa para pelo menos um participante.",
    convite: "Convite inválido ou desativado. Peça um código atual ao mestre.",
    conta: "A conta mudou. Feche e abra Campanhas de novo.",
    local: "Não foi possível ler o arquivo local. Nenhum dado foi substituído.",
    limite:
      "Limite atingido. Cada conta participa de até 60 campanhas e cada campanha guarda até 128 KB de dados.",
    lotada: "A campanha atingiu o limite de 20 participantes.",
    agente: "Confira o agente escolhido.",
    sincronizar: "A ficha precisa estar salva na conta. Confira a sincronização em Minha conta.",
  };
  // A conexão pertence à aba Equipe. Se o WebSocket falhar, a consulta
  // periódica mantém a mesa atualizada até a reconexão.
  let pararEquipe;
  function acompanharEquipe() {
    const origem = fonte,
      id = mesa.id,
      db = estado().db;
    const raiz = painel.querySelector(".mesa");
    let canal,
      timer,
      emCurso = false,
      pendente = false,
      conectado = false,
      encerrado = false;
    const ativa = () => !encerrado && !painel.hidden && raiz.isConnected && fonte === origem;
    const agendar = (ms = 100) => {
      if (!ativa()) return;
      clearTimeout(timer);
      timer = setTimeout(buscar, ms);
    };
    const voltar = () => {
      if (!document.hidden) agendar(0);
    };
    pararEquipe = () => {
      encerrado = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", voltar);
      window.removeEventListener("online", voltar);
      if (canal) db.removeChannel(canal);
      pararEquipe = null;
    };
    const ocupada = () => raiz.inert || document.querySelector(".editor-mesa[open]");
    async function buscar() {
      if (!ativa() || document.hidden) return;
      if (emCurso) {
        pendente = true;
        return;
      }
      if (ocupada()) return agendar(1200);
      emCurso = true;
      try {
        const nova = await origem.executar("abrir", { id });
        if (!ativa()) return;
        if (ocupada() || nova.version < mesa.version) {
          pendente = true;
          return;
        }
        const aviso = raiz.querySelector(".estado-equipe");
        if (aviso) aviso.textContent = "Atualização automática";
        if (nova.archived || nova.retomar) return atualizar(nova, "agentes");
        if (JSON.stringify(nova) === JSON.stringify(mesa)) return;
        const anterior = mesa.members.find((m) => m.me);
        const atual = nova.members.find((m) => m.me);
        const recarregar = JSON.stringify(anterior?.agents) !== JSON.stringify(atual?.agents);
        const anteriorMesa = mesa;
        mesa = nova;
        const bloco = raiz.querySelector(".conteudo-equipe");
        const convite = bloco.querySelector(".convite-mesa[open]");
        const historico = bloco.querySelector(".anteriores[open]");
        const foco = bloco.contains(document.activeElement) && document.activeElement.dataset.mesa;
        const scroll = portal.scrollTop;
        bloco.innerHTML = equipe();
        recursos.animarOrdem(bloco, anteriorMesa, nova);
        raiz.querySelector(".identidade h1").textContent = mesa.title;
        recursos.aplicarFundo(raiz.querySelector(".topo-mesa"), mesa.fundo);
        if (convite) bloco.querySelector(".convite-mesa")?.setAttribute("open", "");
        if (historico) bloco.querySelector(".anteriores")?.setAttribute("open", "");
        if (foco)
          bloco.querySelector('[data-mesa="' + CSS.escape(foco) + '"]')?.focus({ preventScroll: true });
        portal.scrollTop = scroll;
        if (recarregar) await arquivo.atualizarConta(origem.conta);
      } catch (e) {
        if (!ativa()) return;
        if (e.code === "42501") {
          mostrar(botao("lista", "Voltar às campanhas"));
          erro("Você não tem mais acesso a esta campanha.");
          return;
        }
        raiz.querySelector(".estado-equipe").textContent = "Reconectando…";
        conectado = false;
      } finally {
        emCurso = false;
        agendar(pendente ? 100 : conectado ? 25000 : 2200);
        pendente = false;
      }
    }
    document.addEventListener("visibilitychange", voltar);
    window.addEventListener("online", voltar);
    try {
      canal = db.channel("equipe-" + id + "-" + tela);
      canal
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "op_mesa_eventos", filter: "campanha=eq." + id },
          () => agendar(),
        )
        .subscribe((status) => {
          conectado = status === "SUBSCRIBED";
          agendar();
        });
    } catch {}
    agendar(0);
  }
  function temAlteracoes(form) {
    return form && (form.dataset.alterado || seletor.selecao(form)?.selected.size || Array.from(form.elements).some((el) =>
      el.name === "fundo" ? el.value !== (mesa?.fundo || "") :
      el.matches("input, textarea") && el.value !== el.defaultValue
    ));
  }
  function descartar() {
    const editor = document.querySelector(".editor-mesa[open]");
    if (editor) {
      editor.dispatchEvent(new Event("cancel", { cancelable: true }));
      if (editor.open) return false;
    }
    return !temAlteracoes(painel.querySelector(".mesa form")) || window.confirm("Descartar as alterações não salvas?");
  }
  function posicaoAba(menu, alvo) {
    const base = menu.getBoundingClientRect();
    const caixa = alvo.getBoundingClientRect();
    return { x: caixa.left - base.left, y: caixa.top - base.top };
  }
  function moverAba(menu, anterior, secao) {
    const ativa = menu.querySelector("[aria-selected=true]");
    ativa.focus({ preventScroll: true });
    const destino = posicaoAba(menu, ativa);
    const dx = anterior.x - destino.x, dy = anterior.y - destino.y;
    const indicador = document.createElement("i");
    indicador.className = "mt-ind";
    indicador.setAttribute("aria-hidden", "true");
    // A aba não recorta o destaque, que se desloca no espaço do menu.
    Object.assign(indicador.style, {
      left: destino.x - menu.clientLeft + "px", top: destino.y - menu.clientTop + "px",
      width: ativa.offsetWidth + "px", height: ativa.offsetHeight + "px",
    });
    ativa.append(indicador);
    const movimento = animarAba(indicador, dx, true, false, dy);
    if (!movimento) return indicador.remove();
    const limpar = () => indicador.remove();
    movimento.finished.then(limpar, limpar);
    animarAba(secao, -Math.sign(dy || dx) * 14, false, !!dy);
  }
  function mostrar(html, trocaDeAba = false) {
    // O menu é recriado. Em cliques rápidos, continue da posição visível do indicador.
    const menuAntigo = trocaDeAba && painel.querySelector(".abas");
    const origem = menuAntigo && posicaoAba(menuAntigo,
      menuAntigo.querySelector(".mt-ind") || menuAntigo.querySelector("[aria-selected=true]"));
    const rolagem = portal.scrollTop;
    pararEquipe?.();
    seletor.limpar(painel);
    tela++;
    painel.innerHTML = `<div class="mesa">${html}</div><p role="alert"></p>`;
    if (!painel.querySelector("h1")) {
      const nome = gestao ? "Painel do mestre" : "Campanhas";
      painel.querySelector(".mesa").insertAdjacentHTML("afterbegin", `<h1>${nome}</h1>`);
    }
    const foco = painel.querySelector("h1");
    foco.id = "titulo-campanhas";
    foco.tabIndex = -1;
    portal.scrollTop = 0;
    const raiz = painel.querySelector(".mesa");
    if (mesa && !raiz.querySelector(".fundo-campo"))
      recursos.aplicarFundo(raiz.querySelector(".topo-mesa"), mesa.fundo);
    recursos.preparar(raiz, mesa);
    const menu = raiz.querySelector(".abas");
    if (menu) menu.onkeydown = navegarMenu;
    if (origem && menu) {
      const inicio = menu.getBoundingClientRect().top - portal.querySelector("header").getBoundingClientRect().bottom;
      portal.scrollTop = Math.min(rolagem, inicio);
      moverAba(menu, origem, raiz.querySelector("#secao-mestre"));
      raiz.querySelector(".iniciativa-mesa ol")?.classList.add("ordem-nova");
    } else foco.focus({ preventScroll: true });
    raiz.onclick = (e) => {
      const alvo = e.target.closest("[data-mesa]");
      if (!alvo || alvo.matches('[role=tab][aria-selected=true]') || !descartar()) return;
      executar(() => acionar(...alvo.dataset.mesa.split(":")));
    };
    raiz.onsubmit = (e) => {
      e.preventDefault();
      const dados = Object.fromEntries(new FormData(e.target));
      if (e.target.dataset.form === "mensagem") {
        const { selected, all } = seletor.selecao(e.target);
        if (!selected.size) {
          const botao = e.target.querySelector(".csel-btn");
          botao.setAttribute("aria-invalid", "true");
          botao.focus();
          erro(avisos.destinos);
          return;
        }
        dados.todos = all;
        dados.destinos = all ? [] : [...selected];
      }
      for (const nome of ["title", "apelido", "codigo"]) {
        if (!(nome in dados)) continue;
        dados[nome] = dados[nome].trim();
        if (!dados[nome]) {
          const input = e.target.elements.namedItem(nome);
          input.setAttribute("aria-invalid", "true");
          input.focus();
          erro("Preencha o campo indicado.");
          return;
        }
      }
      executar(() => enviar(e.target.dataset.form, dados, e.target));
    };
    raiz.oninput = (e) => {
      e.target.removeAttribute("aria-invalid");
      painel.querySelector(":scope > [role=alert]").textContent = "";
      raiz.querySelector(".mensagens-mesa [role=status]")?.remove();
    };
  }
  function erro(texto) {
    const alerta = painel.querySelector(":scope > [role=alert]");
    alerta.textContent = texto;
    alerta.scrollIntoView({ block: "nearest" });
  }
  async function executar(fn) {
    const raiz = painel.querySelector(".mesa");
    if (!raiz || raiz.hasAttribute("aria-busy")) return;
    const atual = tela;
    raiz.setAttribute("aria-busy", "true");
    raiz.inert = true;
    try {
      await fn();
    } catch (e) {
      if (painel.hidden || tela !== atual || !raiz.isConnected) return;
      const msg =
        e.code === "42501"
          ? "Acesso indisponível. Confira se ainda participa desta campanha."
          : e.name === "QuotaExceededError"
            ? "Sem espaço neste navegador. Nenhuma alteração foi salva."
            : avisos[e.message] || "Não foi possível concluir. Confira a conexão e tente novamente.";
      if (e.code === "42501" || raiz.querySelector(".carregando"))
        mostrar(botao("lista", "Voltar às campanhas"));
      else if (!raiz.querySelector('[data-mesa="lista"]')) raiz.insertAdjacentHTML("beforeend", voltar());
      erro(msg);
    } finally {
      raiz.removeAttribute("aria-busy");
      raiz.inert = false;
    }
  }
  async function pedir(acao, pedido, retorno) {
    const atual = tela;
    const raiz = painel.querySelector(".mesa");
    const resultado = await fonte.executar(acao, pedido);
    if (tela === atual && !painel.hidden && raiz?.isConnected) retorno(resultado);
  }
  const carregar = () =>
    pedir("listar", {}, (itens) => {
      lista = itens;
      listar();
    });
  function listar() {
    gestao = false;
    mesa = null;
    const cartao = (c, i) => `<button type="button" class="registro" data-mesa="abrir:${i}">
      <span class="simbolo">${icone(c.owner ? "games" : "user")}</span>
      <span><b>${esc(c.title)}</b>
      <small>${c.owner ? "Mestre" : "Jogador"} · ${jogadores(fonte.conta ? c.count - 1 : jogadoresLocais(c.players).length)}</small></span>
      <span class="abrir-mesa">Abrir campanha ${icone("arrow")}</span></button>`;
    const grupo = (encerrada) =>
      lista.map((c, i) => (!!c.archived === encerrada ? cartao(c, i) : "")).join("");
    const ativas = grupo(false),
      antigas = grupo(true);
    const total = lista.filter((c) => !c.archived).length;
    const nova = botao("nova", icone("plus") + "Nova campanha", "primary");
    const entrar = fonte.conta ? botao("entrar", icone("games") + "Entrar com código") : botao("login", icone("user") + "Entrar na conta");
    const inicio = '<button type="button" class="voltar" data-route="home">‹ Início</button>';
    mostrar(`<div class="trilha">${inicio}${botao("lista", "Atualizar", "texto")}</div>
      <div class="topo-mesa capa-mesas${lista.length ? "" : " vazio"}">
        <h1><span class="arq-sym" aria-hidden="true"></span>Campanhas</h1>
        ${lista.length ? `<small>${lista.length === 1 ? "1 campanha" : lista.length + " campanhas"}${fonte.conta ? "" : " neste navegador"}</small>` :
          ajuda(fonte.conta ? "Crie uma campanha ou entre com o código do mestre." :
          "Crie uma campanha neste navegador ou entre na conta para jogar online.")}
        ${linha(nova, entrar)}
      </div>
      ${lista.length ? `<div class="colecao-mesas">
        ${lista.length > 4 ? '<input type="search" aria-label="Buscar campanha" placeholder="Buscar campanha" class="busca-mesa"><p role="status"></p>' : ""}
        <section class="ativas">
          <h2>Ativas (${total})</h2>
          <div class="lista-mesas">${ativas || ajuda("Nenhuma campanha ativa.")}</div>
        </section>
        ${antigas ? `<details><summary>Arquivadas (${lista.length - total})</summary><div class="lista-mesas">${antigas}</div></details>` : ""}
      </div>` : ""}`);
    for (const cartao of painel.querySelectorAll(".registro")) {
      recursos.aplicarFundo(cartao, lista[Number(cartao.dataset.mesa.split(":")[1])].fundo);
    }
    const busca = painel.querySelector(".busca-mesa");
    if (busca) {
      const limpar = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
      const ativas = painel.querySelector(".ativas");
      const arquivadas = painel.querySelector(".colecao-mesas details");
      let expandido = false;
      busca.oninput = () => {
        const termo = limpar(busca.value);
        let total = 0;
        for (const item of painel.querySelectorAll(".registro")) {
          item.hidden = !limpar(item.querySelector("b").textContent).includes(termo);
          if (!item.hidden) total++;
        }
        ativas.hidden = !!termo && !ativas.querySelector(".registro:not([hidden])");
        if (arquivadas) {
          if (termo && !busca.dataset.ativa) expandido = arquivadas.open;
          arquivadas.hidden = !arquivadas.querySelector(".registro:not([hidden])");
          if (termo || busca.dataset.ativa) arquivadas.open = !!termo || expandido;
          busca.dataset.ativa = termo;
        }
        busca.nextElementSibling.textContent = total ? "" : "Nenhuma campanha encontrada.";
      };
    }
  }
  function camposCampanha(c) {
    return titulo("Nome da campanha", c?.title) +
      (fonte.conta ? "" : campo("Jogadores", "players", c?.players, 500, 3));
  }
  function criar() {
    mostrar(voltar() + `<h1><span class="arq-sym" aria-hidden="true"></span>Nova campanha</h1><form data-form="dados">
      <div class="campos-mestre">
        <section><h2>Dados da campanha</h2>
          ${camposCampanha()}
          ${fonte.conta ? apelido() : ""}
          ${ajuda(fonte.conta ? "Você será o mestre. Convide os jogadores depois de criar a campanha." : "A campanha fica salva neste navegador. Separe os jogadores por vírgulas.")}
        </section>
        <section><h2>Imagem de fundo</h2>${recursos.seletor}</section>
      </div>${salvar("Criar campanha")}</form>`);
  }
  function menuMestre(aba) {
    const itens = [
      ["detalhes", "Campanha", "files"],
      ["agentes", "Equipe", "user"],
    ];
    if (!mesa.archived) {
      itens.push(["iniciativa", "Iniciativa", "games"]);
      if (fonte.conta) itens.push(["mensagens", "Mensagens", "news"]);
    }
    return `<div class="abas" role="tablist" aria-label="Painel do mestre">
      ${itens.map(([id, nome, simbolo]) => `<button type="button" role="tab" id="aba-${id}"
        data-mesa="${id}" aria-selected="${id === aba}" tabindex="${id === aba ? 0 : -1}"
        aria-controls="secao-mestre">${icone(simbolo)}${nome}</button>`).join("")}
    </div>`;
  }
  // As setas movem o foco. A ativação com Enter ou espaço preserva a confirmação de edição.
  function navegarMenu(evento) {
    const botoes = [...evento.currentTarget.children];
    const indice = botoes.indexOf(evento.target);
    const duasLinhas = botoes[0].offsetTop !== botoes.at(-1).offsetTop;
    const destino = {
      ArrowLeft: (indice + botoes.length - 1) % botoes.length,
      ArrowRight: (indice + 1) % botoes.length,
      ArrowUp: duasLinhas ? (indice + 2) % 4 : undefined,
      ArrowDown: duasLinhas ? (indice + 2) % 4 : undefined,
      Home: 0,
      End: botoes.length - 1,
    }[evento.key];
    if (destino === undefined || evento.altKey || evento.ctrlKey || evento.metaKey) return;
    evento.preventDefault();
    botoes.forEach((botao, i) => botao.tabIndex = i === destino ? 0 : -1);
    botoes[destino].focus();
  }
  function detalhe(aba = "agentes") {
    // Participantes anteriores podem retirar o vínculo antes de entrar pela nova regra.
    if (mesa.retomar && !mesa.owner && !mesa.archived) {
      const agente = minhaEquipe()[0];
      const mestre = mesa.members.find((m) => m.owner);
      return mostrar(
        voltar() +
          `<div class="identidade"><strong>${esc(mesa.title)}</strong><small>Mestre · ${esc(mestre.alias)}</small></div>` +
          avisoEntrada() +
          (agente ? ajuda("Ficha vinculada · " + esc(agente.name)) : "") +
          botao("retomar", "Entrar na campanha", "primary") +
          linha(
            agente ? botao("retirar:0", "Desvincular ficha") : "",
            botao("sair", "Sair da campanha", "texto"),
          ),
      );
    }
    if (mesa.archived && aba !== "agentes") aba = "detalhes";
    const anterior = painel.querySelector(".abas [aria-selected=true]")?.dataset.mesa;
    const aoVivo = aba === "agentes" && fonte.conta && !mesa.archived;
    const conteudo = !gestao || aba === "agentes" ? equipe() :
      mesa.archived || aba === "detalhes" ? detalhes() :
      aba === "iniciativa" ? recursos.iniciativa(mesa, !!fonte.conta) : recursos.mensagens(mesa);
    const corpo = aoVivo ? `<div class="conteudo-equipe">${conteudo}</div>` : conteudo;
    mostrar(
      linha(
        gestao ? voltar("mesa", "Voltar à mesa") : voltar(),
        aoVivo
          ? '<small class="estado-equipe">Atualização automática</small>'
          : botao("atualizar:" + aba, "Atualizar", "texto"),
      ) +
        `<div class="topo-mesa">
          <div class="identidade"><small>${gestao ? "Painel do mestre" : mesa.owner ? "Mestre" : "Jogador"} · ${mesa.archived ? "Arquivada" : fonte.conta ? "Mesa online" : "Neste navegador"}</small>
            <h1>${esc(mesa.title)}</h1></div>
          ${mesa.owner && !gestao ? botao("mestre", "Painel do mestre " + icone("arrow"), "primary") : ""}
        </div>
      ${gestao ? menuMestre(aba) + `<div id="secao-mestre" role="tabpanel" aria-labelledby="aba-${aba}" tabindex="0">${corpo}</div>` : corpo}
      ${mesa.owner ? "" : botao("sair", "Sair da campanha", "texto")}`,
      gestao && anterior && anterior !== aba,
    );
    if (aoVivo) acompanharEquipe();
  }
  function detalhes() {
    const editor = mesa.archived
      ? `<section class="bloco"><strong>Notas do mestre</strong><p>${esc(mesa.notes) || "Sem notas."}</p></section>`
      : `<form data-form="gestao">
          <div class="campos-mestre">
            <section><h2>Dados da campanha</h2>${camposCampanha(mesa)}${recursos.seletor}</section>
            <section><h2>Notas do mestre</h2>${campo("Somente você pode ler", "notas", mesa.notes, 16000, 5)}</section>
          </div>
          ${salvar("Salvar alterações")}
        </form>`;
    const anteriores = !mesa.archived && minhaEquipe().length
      ? `<details><summary>Vínculos antigos do mestre</summary>${minhaEquipe().map((a, i) =>
          linha(esc(a.name), botao("retirar:" + i, "Desvincular"))).join("")}</details>`
      : "";
    return editor + anteriores + `<details class="opcoes-mesa"><summary>Gerenciar campanha</summary>
      ${linha(botao("arquivar", mesa.archived ? "Reativar" : "Arquivar"), botao("excluir", "Excluir campanha", "danger"))}
      </details>`;
  }
  function resumo(a) {
    const limites = arquivo.limits(a);
    const recursos = [
      ["pv", "PV"],
      ["pe", "PE"],
      ["san", a.noSan ? "PD" : "SAN"],
    ];
    return {
      ref: String(a.id),
      name: String(a.personagem || "Agente sem nome").slice(0, 180),
      class: arquivo.classSummary(a).slice(0, 180),
      level: arquivo.progressLabel(a),
      stats: recursos.map(([k, n]) => n + " " + (a.cur?.[k] ?? limites[k]) + "/" + limites[k]).join(" · "),
    };
  }
  arquivo.resumosMesa = (slots) => {
    const dados = Object.create(null);
    for (const item of slots) {
      try {
        dados[item.id] = resumo(item);
      } catch {}
    }
    return dados;
  };
  function convite() {
    if (!fonte.conta || !gestao || mesa.archived) return "";
    return mesa.invite
      ? `<details class="convite-mesa"><summary>Convite da mesa</summary><section class="bloco"><label>Código de convite<input readonly id="codigo-mesa" value="${esc(mesa.invite)}"></label>
        ${ajuda("Qualquer pessoa com conta e código pode entrar. Envie em particular.")}
        ${linha(botao("copiar", "Copiar código", "primary"), botao("revogar", "Desativar"))}
        <small role="status"></small></section></details>`
      : botao("convidar", "Gerar código de convite", "primary");
  }
  function barras(stats) {
    const cur = {},
      max = {};
    for (const [, nome, atual, total] of stats.matchAll(/\b(PV|PE|SAN|PD) (-?\d+)\/(\d+)/g)) {
      const chave = nome === "PD" ? "san" : nome.toLowerCase();
      cur[chave] = Number(atual);
      max[chave] = Number(total);
    }
    if (Object.keys(max).length !== 3) return "<p>" + esc(stats) + "</p>";
    return arquivo.resourceSummary(
      { cur, max, noSan: stats.includes("PD "), theme: "medo" },
      { detailed: true },
    );
  }
  function nivel(progresso) {
    const [tipo, ...valor] = progresso.split(" ");
    return `<span class="nivel"><small>${esc(tipo)}</small><b>${esc(valor.join(" "))}</b></span>`;
  }
  function jogador(nome, eu, vinculado) {
    return `<span class="jogador">${vinculado ? icone("user") : ""}<span>${esc(nome)}</span>${eu ? " · Você" : ""}</span>`;
  }
  function membro(m, i, a, j) {
    const editar = a && !mesa.archived && gestao && !m.me && m.edicao;
    const proprio = a && m.me && !mesa.archived;
    const remover = gestao && !m.me && !mesa.archived;
    const retirar = remover ? botao("remover:" + i, "Remover jogador", "texto") : "";
    return `<li>
      <div class="agente-mesa">
        <span class="simbolo" aria-hidden="true">${a ? '<span class="arq-sym"></span>' : icone("user")}</span>
        <div>
          ${a ? `<strong>${esc(a.name)}</strong>${mesa.owner ? `<small>${esc(a.class)}</small>` : ""}` : ""}
          ${jogador(m.alias, m.me, a)}
          ${a ? "" : ajuda("Sem agente vinculado.")}
        </div>
        ${a && mesa.owner ? nivel(a.level) : ""}
      </div>
      ${a && mesa.owner ? barras(a.stats) : ""}
      ${editar ? `<div class="acoes-agente">
        ${botao("ficha:" + i, "Editar ficha " + icone("arrow"), "primary")}
        <details name="opcoes-jogador">
          <summary aria-label="Opções de ${esc(m.alias)}" title="Opções">•••</summary>
          ${retirar}
        </details>
      </div>` : retirar}
      ${proprio ? botao("propria:" + j, "Abrir ficha " + icone("arrow"), "primary") : ""}
      ${proprio && !m.owner ? (m.edicao ? ajuda("O mestre pode editar a ficha original. Desvincule para encerrar o acesso.") : ajuda("Ficha indisponível. Verifique a sincronização ou troque de ficha.")) : ""}
      ${proprio ? linha(botao("vincular:" + j, fonte.conta ? "Trocar ficha" : "Atualizar resumo", "texto"), botao("retirar:" + j, "Desvincular", "texto")) : ""}
      ${a && !mesa.archived && mesa.owner && !m.me && !m.edicao ? ajuda("Somente resumo · Aguardando a entrada do jogador ou a atualização da ficha.") : ""}
    </li>`;
  }
  function equipe() {
    return recursos.recebidas(mesa) + recursos.turnos(mesa) + jogadoresDaEquipe();
  }
  function listaEquipe(total, itens, acoes, vazio) {
    return `<section class="area-equipe">
      <div class="cabecalho"><h2>Equipe</h2><small>${jogadores(total)}</small></div>
      ${acoes}
      ${total ? `<ul class="equipe-mesa">${itens}</ul>` : ajuda(vazio)}
    </section>`;
  }
  function jogadoresDaEquipe() {
    if (!fonte.conta) {
      const nomes = jogadoresLocais(mesa.players);
      return listaEquipe(nomes.length, nomes.map(({ nome }) => `<li><div class="agente-mesa"><span class="simbolo">${icone("user")}</span>${jogador(nome)}</div></li>`).join(""),
        gestao && !mesa.archived ? botao("detalhes", "Editar jogadores") : "", "Nenhum jogador informado.");
    }
    const adicionar = !mesa.archived && !mesa.owner && !minhaEquipe().length;
    // Os índices originais identificam o jogador nas ações de edição e remoção.
    const vinculados = [], pendentes = [];
    mesa.members.forEach((m, i) => {
      if (m.owner) return;
      if (!m.agents.length) pendentes.push(membro(m, i));
      else m.agents.forEach((a, j) => vinculados.push(membro(m, i, a, j)));
    });
    return listaEquipe(mesa.members.filter(m => !m.owner).length, vinculados.concat(pendentes).join(""),
      convite() || (adicionar ? botao("vincular", icone("plus") + "Vincular agente", "primary") : ""),
      mesa.archived ? "Nenhum jogador." : gestao ? "Compartilhe o código para convidar jogadores." : "Convide jogadores em Painel do mestre → Equipe.");
  }
  async function edicao(i) {
    const atual = tela;
    const origem = fonte;
    const alvo = { id: mesa.id, membro: mesa.members[i].id };
    const dados = await origem.ficha("ler", alvo);
    if (atual !== tela || painel.hidden || origem !== fonte) return;
    editarFichaDaMesa({
      painel,
      dados,
      gravar: (ficha, atual) =>
        origem.ficha("salvar", {
          ...alvo,
          revisao: dados.revisao,
          concessao: dados.concessao,
          ficha,
          resumo: resumo(atual),
        }),
      concluir: () =>
        executar(async () => {
          await mudar("abrir", { id: alvo.id });
          const raiz = painel.querySelector(".equipe-mesa");
          raiz?.insertAdjacentHTML(
            "beforebegin",
            '<p role="status">Ficha original e resumo atualizados.</p>',
          );
        }),
    });
  }
  function vincular(i) {
    const disponiveis = arquivos().filter(
      (a) => !minhaEquipe().some((m, j) => m.ref === a.id && String(j) !== i),
    );
    const opcoes = disponiveis.map(
      (a) =>
        `<option value="${esc(a.id)}" ${minhaEquipe()[i]?.ref === a.id ? "selected" : ""}>${esc(a.personagem || "Agente sem nome")} · ${esc(arquivo.progressLabel(a))}</option>`,
    );
    if (!opcoes.length)
      return mostrar(
        voltar("agentes", "Equipe") +
          ajuda("Não há outra ficha disponível. Crie um personagem ou abra suas fichas e tente novamente."),
      );
    mostrar(
      voltar("agentes", "Equipe") +
        `<h1>Vincular agente</h1><form data-form="vincular">
      <input type="hidden" name="indice" value="${i ?? ""}">
      <label>Escolha sua ficha<select name="ref">${opcoes.join("")}</select></label>
      <div class="bloco" id="previa-agente"></div>
      ${ajuda(!fonte.conta ? "Esta ficha fica neste navegador." : mesa.owner ? "Os jogadores verão apenas o nome do personagem." : "O mestre poderá editar a ficha original selecionada. Se você trocar de ficha, o acesso à anterior termina. Os demais jogadores verão apenas seu apelido e o nome do personagem.")}
      ${salvar(i === undefined ? "Vincular agente" : fonte.conta ? "Trocar ficha" : "Atualizar resumo")}</form>`,
    );
    const selecao = painel.querySelector("[name=ref]");
    selecao.onchange = () => {
      const a = resumo(disponiveis.find((f) => f.id === selecao.value));
      painel.querySelector("#previa-agente").innerHTML =
        `<strong>${esc(a.name)}</strong><small>${esc(a.class)} · ${esc(a.level)}</small><p>${esc(a.stats)}</p>`;
    };
    selecao.onchange();
  }
  function confirmar(acao, i, texto, rotulo, destino) {
    mostrar(
      `<section class="bloco"><strong>${esc(mesa.title)}</strong><p>${esc(texto)}</p></section>` +
        linha(botao(destino, "Cancelar"), botao("sim-" + acao + ":" + (i ?? ""), rotulo, "danger")),
    );
  }
  function atualizar(resultado, aba) {
    const anterior = mesa;
    mesa = resultado;
    if (!mesa.owner) gestao = false;
    detalhe(aba);
    if (aba === "iniciativa" && gestao) {
      recursos.animarOrdem(painel, anterior, mesa);
    }
  }
  // As duas abas já têm os dados da mesa. Uma leitura em curso pode atender a ambas.
  let leituraPainel;
  async function sincronizarPainel(aba) {
    const raiz = painel.querySelector(".mesa");
    const ativa = () => raiz.isConnected && !painel.hidden && !raiz.inert;
    if (leituraPainel?.mesa !== mesa)
      leituraPainel = { mesa, pedido: fonte.executar("abrir", { id: mesa.id }) };
    const leitura = leituraPainel;
    let nova;
    try {
      nova = await leitura.pedido;
    } catch (e) {
      if (!ativa()) return;
      if (e.code === "42501" || e.message === "conta") {
        mostrar(botao("lista", "Voltar às campanhas"));
        erro(e.message === "conta" ? avisos.conta : "Acesso indisponível. Confira se ainda participa desta campanha.");
      } else {
        painel.querySelector(":scope > [role=alert]").textContent =
          "Não foi possível atualizar a mesa. Confira a conexão e use Atualizar.";
      }
      return;
    } finally {
      if (leituraPainel === leitura) leituraPainel = null;
    }
    if (!ativa() || mesa !== leitura.mesa || nova.version < mesa.version) return;
    if (!nova.owner || nova.archived) return atualizar(nova, "agentes");
    if (JSON.stringify(nova) === JSON.stringify(mesa)) return;
    const secao = raiz.querySelector("#secao-mestre");
    const form = secao.querySelector("form");
    // O texto pode continuar em edição enquanto chegam novos destinatários.
    const rascunho = aba === "mensagens" && form && nova.members.some(m => !m.owner)
      && !seletor.selecao(form)?.selected.size && !form.querySelector(".csel:is(.open, :focus-within)");
    if (rascunho) {
      const modelo = document.createElement("template");
      modelo.innerHTML = recursos.mensagens(nova);
      seletor.limpar(form);
      form.querySelector("fieldset").replaceWith(modelo.content.querySelector("fieldset"));
      secao.querySelector(".mensagens-mesa section").replaceWith(modelo.content.querySelector("section"));
    } else if (temAlteracoes(form) || form?.matches(":focus-within") || secao.querySelector(".csel.open")) {
      if (nova.version !== mesa.version) painel.querySelector(":scope > [role=alert]").textContent = avisos.conflito;
      return;
    } else {
      seletor.limpar(secao);
      secao.innerHTML = aba === "iniciativa" ? recursos.iniciativa(nova, !!fonte.conta) : recursos.mensagens(nova);
      recursos.preparar(secao, nova);
      if (aba === "iniciativa") recursos.animarOrdem(secao, mesa, nova);
    }
    mesa = nova;
    raiz.querySelector(".identidade h1").textContent = mesa.title;
    recursos.aplicarFundo(raiz.querySelector(".topo-mesa"), mesa.fundo);
  }
  const mudar = (acao, p, aba = "agentes") =>
    pedir(acao, { ...referencia(), ...p }, (c) => atualizar(c, aba));
  function salvarDados(patch, aba, notas = mesa.notes, fundo) {
    const { title, description, players, sessions, agenda, archived } = mesa;
    return mudar(
      "salvar",
      { dados: { title, description, players, sessions, agenda, archived, ...patch }, notas, fundo },
      aba,
    );
  }
  function enviar(tipo, campos, form) {
    if (tipo === "iniciativa" && gestao) {
      const iniciativa = recursos.lerOrdem(form);
      const turno = iniciativa.some(p => p.id === mesa.turno) ? mesa.turno : iniciativa[0].id;
      return mudar("iniciativa", {iniciativa,turno}, "iniciativa");
    }
    if (tipo === "mensagem" && gestao && fonte.conta) {
      const texto = campos.texto.trim();
      if (!texto) throw Error("mensagem");
      return mudar("mensagem", {texto, todos: !!campos.todos, destinos: campos.destinos}, "mensagens").then(() => {
        painel.querySelector(".mensagens-mesa legend")?.insertAdjacentHTML("beforeend", '<span role="status">Mensagem enviada.</span>');
      });
    }
    const { title, players, apelido, indice } = campos;
    if (tipo === "entrar")
      return pedir("entrar", { codigo: campos.codigo.toUpperCase(), apelido, regra }, (c) =>
        atualizar(c, "agentes"),
      );
    if (tipo === "dados") {
      const dados = { title, description: "", players: players ?? "", sessions: "" };

      return pedir("criar", { dados: { ...dados, agenda: [], archived: false }, apelido, fundo: campos.fundo || null }, (c) =>
        atualizar(c, "agentes"),
      );
    }
    if (tipo === "gestao" && gestao && mesa.owner && !mesa.archived)
      return salvarDados({ title, players: players ?? mesa.players }, "detalhes", campos.notas, campos.fundo === (mesa.fundo || "") ? undefined : campos.fundo || null).then(() => {
        const form = painel.querySelector('[data-form="gestao"]');
        form?.insertAdjacentHTML("afterbegin", '<p role="status">Alterações salvas.</p>');
        form?.addEventListener("input", () => form.querySelector("[role=status]")?.remove(), { once: true });
      });
    if (tipo === "vincular" && !mesa.owner) {
      const agentes = [...minhaEquipe()];
      const ficha = arquivos().find((a) => a.id === campos.ref);
      if (!ficha) throw Error("agente");
      agentes[indice === "" ? agentes.length : Number(indice)] = resumo(ficha);
      return mudar("agentes", { agentes, regra });
    }
  }
  async function acionar(acao, i) {
    switch (acao) {
      case "lista":
        return carregar();
      case "nova":
        mesa = null;
        return criar();
      case "mestre":
        if (!mesa.owner) return;
        gestao = true;
        return detalhe("detalhes");
      case "mesa":
        gestao = false;
        return detalhe();
      case "login":
        return window.dispatchEvent(
          new CustomEvent("account-open", { cancelable: true, detail: { signup: false } }),
        );
      case "entrar":
        return mostrar(
          voltar() +
            `<h1>Entrar com código</h1><form data-form="entrar">
        <label>Código de convite<input name="codigo" autocomplete="off" required maxlength="40" autocapitalize="characters" spellcheck="false"></label>
        ${apelido()}${ajuda("Seu apelido ficará visível para a equipe.")}
        ${avisoEntrada()}
        ${salvar("Entrar na campanha")}</form>`,
        );
      case "abrir":
        return pedir("abrir", { id: lista[i].id }, (c) => atualizar(c, "agentes"));
      case "propria": {
        const ref = minhaEquipe()[i].ref;
        if (fonte.conta && !(await arquivo.atualizarConta(fonte.conta))) throw Error("sincronizar");
        if (painel.hidden || !arquivos().some((a) => a.id === ref)) throw Error("agente");
        sair();
        document.querySelector("#portal").hidden = true;
        document.querySelector("#archive").inert = false;
        return arquivo.openAgent(ref);
      }
      case "ficha":
        return edicao(i);
      case "retomar":
        return mudar("retomar", { regra });
      case "atualizar":
        if (fonte.conta && i === "agentes" && !mesa.owner) await arquivo.atualizarConta(fonte.conta);
        return pedir("abrir", { id: mesa.id }, (c) => atualizar(c, i));
      case "iniciativa":
      case "mensagens":
        if (!gestao || mesa.archived) return;
        detalhe(acao);
        void sincronizarPainel(acao);
        return;
      case "proximo": {
        const iniciativa = mesa.iniciativa;
        const indice = iniciativa.findIndex(p => p.id === mesa.turno);
        const rolagem = portal.scrollTop;
        const turno = iniciativa[(indice + 1) % iniciativa.length].id;
        return pedir("iniciativa", { ...referencia(), iniciativa, turno }, (nova) => {
          atualizar(nova, "iniciativa");
          portal.scrollTop = rolagem;
          painel.querySelector('[data-mesa="proximo"]')?.focus({ preventScroll: true });
        });
      }
      case "encerrar":
        if (window.confirm("Encerrar a iniciativa e limpar a ordem da mesa?"))
          return mudar("iniciativa", {iniciativa:[],turno:null}, "iniciativa");
        return;
      case "agentes":
      case "detalhes":
        return detalhe(acao);
      case "vincular":
        if (mesa.owner) return;
        if (fonte.conta) {
          const atual = tela;
          if (!(await arquivo.atualizarConta(fonte.conta))) throw Error("sincronizar");
          if (painel.hidden || atual !== tela) return;
        }
        return vincular(i);
      case "convidar":
        await mudar("convidar", {});
        painel.querySelector(".convite-mesa")?.setAttribute("open", "");
        return;
      case "copiar": {
        const input = painel.querySelector("#codigo-mesa");
        const status = painel.querySelector(".convite-mesa [role=status]");
        return Promise.resolve()
          .then(() => navigator.clipboard.writeText(input.value))
          .then(() => (status.textContent = "Convite copiado."))
          .catch(() => {
            if (!input.isConnected) return;
            input.closest(".mesa").inert = false;
            input.focus();
            input.select();
            status.textContent = "Selecione e copie o código acima.";
          });
      }
      case "revogar":
        return confirmar(
          acao,
          i,
          "Desativar o convite? Quem já entrou continuará na mesa.",
          "Desativar",
          "agentes",
        );
      case "sim-revogar":
        return mudar("revogar", {});
      case "remover":
        return confirmar(
          acao,
          i,
          "Remover " +
            mesa.members[i].alias +
            " e desativar o convite atual? As fichas do jogador serão preservadas.",
          "Remover",
          "agentes",
        );
      case "sim-remover":
        return mudar("remover", { membro: mesa.members[i].id });
      case "retirar":
        return confirmar(
          acao,
          i,
          mesa.owner
            ? "Retirar o resumo da equipe? Sua ficha continuará salva."
            : "Desvincular a ficha e encerrar o acesso do mestre? A ficha original e as alterações já salvas serão preservadas.",
          "Desvincular",
          mesa.owner ? "detalhes" : "agentes",
        );
      case "sim-retirar":
        return mudar("agentes", { agentes: minhaEquipe().filter((_, j) => j !== +i) }, mesa.owner ? "detalhes" : "agentes");
      case "arquivar":
        return mesa.archived
          ? salvarDados({ archived: false }, "detalhes")
          : confirmar(
              acao,
              i,
              "Arquivar a campanha? O convite e as permissões de edição serão encerrados.",
              "Arquivar",
              "detalhes",
            );
      case "sim-arquivar":
        return salvarDados({ archived: true }, "detalhes");
      case "sair":
        return confirmar(
          acao,
          i,
          "Sair da campanha e remover seu resumo da equipe? Sua ficha continuará salva.",
          "Sair",
          "agentes",
        );
      case "excluir":
        return confirmar(
          acao,
          i,
          "Excluir permanentemente a campanha e todos os seus dados? As fichas continuarão salvas.",
          "Excluir",
          "detalhes",
        );
      case "sim-excluir":
      case "sim-sair":
        return pedir(acao.slice(4), referencia(), carregar);
    }
  }
  function encerrar() {
    tela++;
    pararEquipe?.();
    painel.dispatchEvent(new Event("close"));
    seletor.limpar(painel);
    painel.replaceChildren();
    mesa = lista = fonte = leituraPainel = null;
    gestao = false;
  }
  function iniciar() {
    gestao = false;
    fonte = dadosDasCampanhas(estado);
    mostrar('<p class="carregando" role="status">Abrindo campanhas…</p>');
    executar(carregar);
  }
  return { iniciar, encerrar, descartar };
}
