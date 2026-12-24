function prepararCampanhas({ painel, abrir, arquivo, estado, escapar: esc, icone }) {
  let fonte,
    mesa,
    lista,
    gestao = false,
    origemMesa = "agenda",
    tela = 0;
  const data = (valor) =>
    new Date(valor).toLocaleString("pt-BR", { dateStyle: "medium", timeStyle: "short" });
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
  const opcoes = { agenda: "Sessões", agentes: "Equipe", detalhes: "Missão" };
  const regra = "mestre-v1";
  const avisoEntrada = () => `<section class="bloco">
    <strong>Você entra como jogador</strong>
    <p>Ao entrar, você concorda que o mestre poderá ver e editar a ficha original vinculada, inclusive imagens e anotações. As mudanças ficam salvas na sua conta.</p>
    ${ajuda("Só o criador é mestre. Para encerrar o acesso, desvincule a ficha ou saia da campanha.")}</section>`;
  const avisos = {
    atualizar: "Atualize o site e entre novamente na campanha.",
    conflito: "A campanha mudou em outra aba ou dispositivo. Copie seu texto antes de atualizar.",
    convite: "Convite inválido ou desativado. Peça um código atual ao mestre.",
    conta: "A conta mudou. Feche e abra Campanhas de novo.",
    local: "Não foi possível ler o arquivo local. Nenhum dado foi substituído.",
    limite:
      "Limite atingido. Cada conta participa de até 60 campanhas e cada campanha guarda até 100 sessões e 128 KB de dados.",
    lotada: "A campanha atingiu o limite de 20 participantes.",
    sessao: "Confira a data, a hora e o nome da sessão.",
    agente: "Confira o agente escolhido.",
    sincronizar: "A ficha precisa estar salva na conta. Confira a sincronização em Minha conta.",
  };
  // A conexão pertence à aba Equipe. Se o WebSocket falhar, a consulta
  // periódica mantém a mesa atualizada até a reconexão.
  let pararEquipe;
  painel.addEventListener("close", () => pararEquipe?.());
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
    const ativa = () => !encerrado && painel.open && raiz.isConnected && fonte === origem;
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
        mesa = nova;
        const bloco = raiz.querySelector(".conteudo-equipe");
        const convite = bloco.querySelector("details[open]");
        const foco = bloco.contains(document.activeElement) && document.activeElement.dataset.mesa;
        const scroll = painel.scrollTop;
        bloco.innerHTML = equipe();
        raiz.querySelector(".identidade strong").textContent = mesa.title;
        if (convite) bloco.querySelector("details")?.setAttribute("open", "");
        if (foco)
          bloco.querySelector('[data-mesa="' + CSS.escape(foco) + '"]')?.focus({ preventScroll: true });
        painel.scrollTop = scroll;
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
  function descartar() {
    const form = painel.querySelector(".mesa form");
    return !form || !Array.from(form.elements).some((el) =>
      el.matches("input, textarea") && el.value !== el.defaultValue
    ) || window.confirm("Descartar as alterações não salvas?");
  }
  painel.addEventListener("cancel", (e) => {
    if (!descartar()) e.preventDefault();
  });
  painel.addEventListener("click", (e) => {
    if (e.target.closest('[data-route="close"]') && !descartar()) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  function mostrar(html) {
    pararEquipe?.();
    tela++;
    abrir(gestao ? "Painel do mestre" : "Campanhas", `<div class="mesa">${html}</div>`);
    painel.classList.add("painel-mesa");
    const raiz = painel.querySelector(".mesa");
    raiz.onclick = (e) => {
      const alvo = e.target.closest("[data-mesa]");
      if (alvo && descartar()) executar(() => acionar(...alvo.dataset.mesa.split(":")));
    };
    raiz.onsubmit = (e) => {
      e.preventDefault();
      const dados = Object.fromEntries(new FormData(e.target));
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
      executar(() => enviar(e.target.dataset.form, dados));
    };
    raiz.oninput = (e) => e.target.removeAttribute("aria-invalid");
  }
  function erro(texto) {
    const alerta = painel.querySelector("[role=alert]");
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
      if (!painel.open || tela !== atual || !raiz.isConnected) return;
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
    if (tela === atual && painel.open && raiz?.isConnected) retorno(resultado);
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
      <span><b>${esc(c.title)}</b>
      <small>${c.owner ? "Mestre" : "Jogador"} · ${c.count} ${c.count === 1 ? "participante" : "participantes"}</small>
      <span class="previsao">${c.archived ? "Arquivada" : c.next ? "Próxima sessão · " + data(c.next) : "Sem sessão marcada"}</span></span>
      ${icone("arrow")}</button>`;
    const grupo = (encerrada) =>
      lista.map((c, i) => (!!c.archived === encerrada ? cartao(c, i) : "")).join("");
    const ativas = grupo(false),
      antigas = grupo(true);
    const total = lista.filter((c) => !c.archived).length;
    const tituloLista = total ? "Ativas (" + total + ")" : "Minhas campanhas";
    mostrar(`<div class="cabecalho"><strong>${tituloLista}</strong>${botao("lista", "Atualizar", "texto")}</div>
      ${linha(botao("nova", icone("plus") + "Nova campanha", "primary"), fonte.conta ? botao("entrar", "Entrar com código") : "")}
      ${lista.length > 4 ? '<input type="search" aria-label="Buscar campanha" placeholder="Buscar campanha" class="busca-mesa"><p role="status"></p>' : ""}
      ${ativas}
      ${!lista.length ? `<div class="vazio"><b>Comece sua primeira missão</b>
        <p>Reúna os agentes, marque sessões e guarde as pistas da investigação.</p></div>` : ""}
      ${antigas ? `<details><summary>Arquivadas (${lista.length - total})</summary>${antigas}</details>` : ""}
      ${fonte.conta ? "" : `<div class="acesso-local">${ajuda("Campanhas salvas neste navegador. Para jogar online, entre na sua conta.")}${botao("login", "Entrar na conta")}</div>`}`);
    const busca = painel.querySelector(".busca-mesa");
    if (busca) {
      const limpar = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
      const arquivadas = painel.querySelector("details");
      let expandido = false;
      busca.oninput = () => {
        const termo = limpar(busca.value);
        let total = 0;
        for (const item of painel.querySelectorAll(".registro")) {
          item.hidden = !limpar(item.querySelector("b").textContent).includes(termo);
          if (!item.hidden) total++;
        }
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
      campo("Descrição da missão", "description", c?.description, 2000, 3) +
      `<label>Jogadores e convidados<input name="players" maxlength="500" value="${esc(c?.players)}" placeholder="Opcional"></label>` +
      (c?.sessions ? campo("Registros anteriores", "sessions", c.sessions) : "");
  }
  function criar() {
    mostrar(voltar() + `<form data-form="dados">
      <strong>Nova campanha</strong>
      ${fonte.conta ? apelido() + ajuda("Você será o mestre. Quem entrar por convite será jogador.") : ""}
      ${camposCampanha()}
      ${ajuda(fonte.conta ? "A equipe poderá ler esses dados." : "Esta campanha fica salva apenas neste navegador.")}
      ${salvar("Criar campanha")}</form>`);
  }
  function detalhe(aba = "agenda") {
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
    const secoes = gestao ? { detalhes: "Campanha", agenda: "Sessões", agentes: "Equipe" } : opcoes;
    const abas = Object.entries(secoes)
      .map(
        ([id, label]) =>
          `<button type="button" data-mesa="${id}" aria-pressed="${aba === id}">${label}</button>`,
      )
      .join("");
    const aoVivo = aba === "agentes" && fonte.conta && !mesa.archived;
    const emEdicao = gestao && aba === "detalhes" && !mesa.archived;
    const conteudo = aba === "agenda" ? agenda() : aba === "agentes" ? equipe() : detalhes();
    mostrar(
      linha(
        gestao ? voltar("mesa", "Voltar à mesa") : voltar(),
        aoVivo
          ? '<small class="estado-equipe">Atualização automática</small>'
          : botao("atualizar:" + aba, "Atualizar", "texto"),
      ) +
        `${emEdicao ? "" : `<div class="identidade"><small>${mesa.owner ? "Mestre" : "Jogador"} · ${mesa.archived ? "Arquivada" : fonte.conta ? "Mesa online" : "Neste navegador"}</small>
       <strong>${esc(mesa.title)}</strong></div>`}
      ${mesa.owner && !gestao ? botao("mestre:" + aba, "Painel do mestre " + icone("arrow"), "primary") : ""}
      <div class="abas" role="group" aria-label="Seções da campanha">${abas}</div>${aoVivo ? `<div class="conteudo-equipe">${conteudo}</div>` : conteudo}`,
    );
    if (aoVivo) acompanharEquipe();
  }
  function agenda() {
    const itens = mesa.agenda
      .map((sessao, i) => ({ ...sessao, i }))
      .sort((a, b) => a.when.localeCompare(b.when));
    const abertas = itens.filter((s) => !s.done);
    const fechadas = itens.filter((s) => s.done).reverse();
    const agora = new Date();
    const futuras = abertas.filter((s) => new Date(s.when) >= agora);
    const pendentes = abertas.filter((s) => new Date(s.when) < agora);
    const proxima = futuras[0];
    const cartao = (s) => {
      const inicio = new Date(s.when);
      const estado = s.done ? "Realizada" : s === proxima ? "Próxima sessão" : inicio < agora ? "Pendente" : "Agendada";
      return `<section class="bloco sessao ${s === proxima ? "proxima" : ""}">
        <small>${estado}<time datetime="${esc(s.when)}">${data(s.when)}</time></small>
        <strong>${esc(s.title)}</strong>
        ${s.log ? `<p>${esc(s.log)}</p>` : ""}
        ${gestao && !mesa.archived ? linha(botao("sessao:" + s.i, "Editar"), botao("concluir:" + s.i, s.done ? "Reabrir" : "Concluir")) : ""}
      </section>`;
    };
    return (
      (gestao && !mesa.archived ? botao("sessao", icone("plus") + "Agendar sessão", "primary") : "") +
      (futuras.map(cartao).join("") ||
        ajuda(mesa.owner && !gestao && !mesa.archived ? "Agende uma sessão no Painel do mestre." : "Nenhuma sessão agendada.")) +
      pendentes.map(cartao).join("") +
      (fechadas.length
        ? `<details open><summary>Histórico (${fechadas.length})</summary>${fechadas.map(cartao).join("")}</details>`
        : "") +
      (mesa.sessions
        ? `<section class="bloco"><strong>Registros anteriores</strong><p>${esc(mesa.sessions)}</p></section>`
        : "")
    );
  }
  function formularioSessao(i) {
    const sessao = mesa.agenda[i];
    const hora = sessao ? new Date(sessao.when) : null;
    const local = hora ? new Date(+hora - hora.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
    mostrar(
      voltar("agenda", "Sessões") +
        `<form data-form="sessao">
      <strong>${sessao ? "Editar sessão" : "Agendar sessão"}</strong>
      <input type="hidden" name="indice" value="${i ?? ""}">
      ${titulo("Nome da sessão", sessao?.title)}
      <label>Data e hora locais<input name="when" type="datetime-local" required value="${local}" min="1900-01-01T00:00" max="9999-12-31T23:59"></label>
      ${campo("Resumo e pistas da equipe", "log", sessao?.log)}
      ${ajuda("A mesa vê o resumo e o horário no fuso de cada participante.")}
      ${salvar(sessao ? "Salvar sessão" : "Agendar sessão")}
      ${sessao ? botao("apagarSessao:" + i, "Excluir sessão", "danger") : ""}
      </form>`,
    );
  }
  function detalhes() {
    const texto = `<section class="bloco"><strong>Missão</strong><p>${esc(mesa.description) || "Sem descrição."}</p>
      ${mesa.players ? `<small>Jogadores e convidados</small><p>${esc(mesa.players)}</p>` : ""}</section>`;
    if (!gestao) return texto + (mesa.owner ? "" : botao("sair", "Sair da campanha", "danger"));
    const editor = mesa.archived
      ? texto + `<section class="bloco"><strong>Notas do mestre</strong><p>${esc(mesa.notes) || "Sem notas."}</p></section>`
      : `<form data-form="gestao">
          <div class="campos-mestre">
            <section><small>Visível para a equipe</small>${camposCampanha(mesa)}</section>
            <section><small>Somente você</small>${campo("Notas do mestre", "notas", mesa.notes, 16000, 5)}</section>
          </div>
          ${salvar("Salvar alterações")}
        </form>`;
    return editor + `<details class="opcoes-mesa"><summary>Gerenciar campanha</summary>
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
  function cartao(m, i, a, j) {
    const editar = !mesa.archived && gestao && !m.me && m.edicao;
    const proprio = m.me && !mesa.archived;
    const nome = esc(a.name);
    const [tipo, ...valor] = a.level.split(" ");
    return `<article class="resumo">
      <div class="agente-mesa">
        <span class="selo" aria-hidden="true"><span class="arq-sym"></span></span>
        <div><b>${nome}</b><small>${esc(a.class)}</small></div>
        <span class="nivel"><small>${esc(tipo)}</small><b>${esc(valor.join(" "))}</b></span>
      </div>
      ${barras(a.stats)}
      ${editar ? botao("ficha:" + i, "Editar ficha " + icone("arrow"), "primary") : ""}
      ${proprio ? botao("propria:" + j, "Abrir ficha " + icone("arrow"), "primary") : ""}
      ${proprio && !m.owner ? (m.edicao ? ajuda("O mestre pode editar a ficha original. Desvincule para encerrar o acesso.") : ajuda("Ficha indisponível. Verifique a sincronização ou troque de ficha.")) : ""}
      ${proprio ? linha(botao("vincular:" + j, fonte.conta ? "Trocar ficha" : "Atualizar resumo", "texto"), botao("retirar:" + j, "Desvincular", "texto")) : ""}
      ${!mesa.archived && mesa.owner && !m.me && !m.edicao ? "<small>Somente resumo · Aguardando a entrada do jogador ou a atualização da ficha.</small>" : ""}
    </article>`;
  }
  function equipe() {
    const adicionar = !mesa.archived && (mesa.owner ? minhaEquipe().length < 12 : !minhaEquipe().length);
    const membros = mesa.members.map((m, i) => {
      const identificacao = fonte.conta
        ? `<div class="jogador"><strong>${esc(m.alias)}</strong>
          <small>${m.owner ? "Mestre" : "Jogador"}${m.me ? " · Você" : ""}</small></div>`
        : "";
      const remover = gestao && !m.me && !mesa.archived ? botao("remover:" + i, "Remover jogador", "texto") : "";
      if (!m.agents.length)
        return `<section class="bloco sem-ficha">${identificacao}${ajuda("Sem agente vinculado.")}${remover}</section>`;
      return m.agents
        .map((a, j) => `<section class="bloco">${identificacao}${cartao(m, i, a, j)}${remover}</section>`)
        .join("");
    });
    return (
      linha(convite(), adicionar ? botao("vincular", icone("plus") + "Vincular agente") : "") +
      '<div class="equipe-mesa">' +
      membros.filter((_, i) => mesa.members[i].agents.length).join("") +
      membros.filter((_, i) => !mesa.members[i].agents.length).join("") +
      "</div>" +
      ajuda(
        fonte.conta
          ? "As fichas da equipe são atualizadas automaticamente após cada salvamento."
          : "Use Atualizar resumo após editar sua ficha.",
      )
    );
  }
  async function edicao(i) {
    const atual = tela;
    const origem = fonte;
    const alvo = { id: mesa.id, membro: mesa.members[i].id };
    const dados = await origem.ficha("ler", alvo);
    if (atual !== tela || !painel.open || origem !== fonte) return;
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
        `<form data-form="vincular">
      <input type="hidden" name="indice" value="${i ?? ""}">
      <label>Escolha sua ficha<select name="ref">${opcoes.join("")}</select></label>
      <div class="bloco" id="previa-agente"></div>
      ${ajuda(!fonte.conta ? "Esta ficha fica neste navegador." : mesa.owner ? "Os jogadores verão apenas este resumo." : "O mestre poderá editar a ficha original selecionada. Se você trocar de ficha, o acesso à anterior termina. Os demais jogadores verão apenas o resumo.")}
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
    mesa = resultado;
    if (!mesa.owner) gestao = false;
    detalhe(aba);
  }
  const mudar = (acao, p, aba = "agentes") =>
    pedir(acao, { ...referencia(), ...p }, (c) => atualizar(c, aba));
  function salvarDados(patch, aba, notas = mesa.notes) {
    const { title, description, players, sessions, agenda, archived } = mesa;
    return mudar(
      "salvar",
      { dados: { title, description, players, sessions, agenda, archived, ...patch }, notas },
      aba,
    );
  }
  function enviar(tipo, campos) {
    const { title, description, players, sessions = "", apelido, indice } = campos;
    if (tipo === "entrar")
      return pedir("entrar", { codigo: campos.codigo.toUpperCase(), apelido, regra }, (c) =>
        atualizar(c, "agentes"),
      );
    if (tipo === "dados") {
      const dados = { title, description, players, sessions };

      return pedir("criar", { dados: { ...dados, agenda: [], archived: false }, apelido }, (c) =>
        atualizar(c, "agenda"),
      );
    }
    if (tipo === "gestao" && gestao && mesa.owner && !mesa.archived)
      return salvarDados({ title, description, players, sessions }, "detalhes", campos.notas).then(() => {
        const form = painel.querySelector('[data-form="gestao"]');
        form?.insertAdjacentHTML("afterbegin", '<p role="status">Alterações salvas.</p>');
        form?.addEventListener("input", () => form.querySelector("[role=status]")?.remove(), { once: true });
      });
    if (tipo === "sessao") {
      const agenda = [...mesa.agenda];
      if (indice === "" && agenda.length >= 100) throw Error("limite");
      agenda[indice === "" ? agenda.length : Number(indice)] = {
        title,
        when: new Date(campos.when).toISOString(),
        log: campos.log,
        done: !!agenda[indice]?.done,
      };
      return salvarDados({ agenda }, "agenda");
    }
    if (tipo === "vincular") {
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
        origemMesa = i;
        gestao = true;
        return detalhe(i === "agentes" ? "agentes" : "detalhes");
      case "mesa":
        gestao = false;
        return detalhe(origemMesa);
      case "login":
        painel.close();
        return window.dispatchEvent(
          new CustomEvent("account-open", { cancelable: true, detail: { signup: false } }),
        );
      case "entrar":
        return mostrar(
          voltar() +
            `<form data-form="entrar">
        <label>Código de convite<input name="codigo" autocomplete="off" required maxlength="40" autocapitalize="characters" spellcheck="false"></label>
        ${apelido()}${ajuda("Seu apelido ficará visível para a equipe.")}
        ${avisoEntrada()}
        ${salvar("Entrar na campanha")}</form>`,
        );
      case "abrir":
        return pedir("abrir", { id: lista[i].id }, (c) => atualizar(c, "agenda"));
      case "propria": {
        const ref = minhaEquipe()[i].ref;
        if (fonte.conta && !(await arquivo.atualizarConta(fonte.conta))) throw Error("sincronizar");
        if (!painel.open || !arquivos().some((a) => a.id === ref)) throw Error("agente");
        painel.close();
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
      case "agenda":
      case "agentes":
      case "detalhes":
        return detalhe(acao);
      case "sessao":
        return formularioSessao(i);
      case "concluir":
        return salvarDados(
          { agenda: mesa.agenda.map((s, j) => (j === +i ? { ...s, done: !s.done } : s)) },
          "agenda",
        );
      case "apagarSessao":
        return confirmar(
          acao,
          i,
          "Excluir a sessão “" + mesa.agenda[i].title + "” e seu resumo?",
          "Excluir sessão",
          "agenda",
        );
      case "sim-apagarSessao":
        return salvarDados({ agenda: mesa.agenda.filter((_, j) => j !== +i) }, "agenda");
      case "vincular":
        if (fonte.conta && !mesa.owner) {
          const atual = tela;
          if (!(await arquivo.atualizarConta(fonte.conta))) throw Error("sincronizar");
          if (!painel.open || atual !== tela) return;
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
          "agentes",
        );
      case "sim-retirar":
        return mudar("agentes", { agentes: minhaEquipe().filter((_, j) => j !== +i) });
      case "arquivar":
        return mesa.archived
          ? salvarDados({ archived: false }, "detalhes")
          : confirmar(
              acao,
              i,
              "Arquivar a campanha? As sessões serão preservadas. O convite e as permissões de edição serão encerrados.",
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
          "detalhes",
        );
      case "excluir":
        return confirmar(
          acao,
          i,
          "Excluir permanentemente a campanha, as sessões e as notas para todos? As fichas continuarão salvas.",
          "Excluir",
          "detalhes",
        );
      case "sim-excluir":
      case "sim-sair":
        return pedir(acao.slice(4), referencia(), carregar);
    }
  }
  return function iniciar() {
    gestao = false;
    fonte = dadosDasCampanhas(estado);
    mostrar('<p class="carregando" role="status">Abrindo campanhas…</p>');
    executar(carregar);
  };
}
