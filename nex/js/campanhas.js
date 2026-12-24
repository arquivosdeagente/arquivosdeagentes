function prepararCampanhas({ painel, abrir, arquivo, estado, escapar: esc, icone }) {
  let fonte,
    mesa,
    lista,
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
  const opcoes = { agenda: "Sessões", agentes: "Equipe", detalhes: "Detalhes" };
  const avisos = {
    conflito: "A campanha mudou em outra aba ou dispositivo. Copie seu texto antes de atualizar.",
    convite: "Convite inválido ou desativado. Peça um código atual ao mestre.",
    conta: "A conta mudou. Feche e abra Campanhas de novo.",
    local: "Não foi possível ler o arquivo local. Nenhum dado foi substituído.",
    limite:
      "Limite atingido. Cada conta participa de até 60 campanhas e cada campanha guarda até 100 sessões e 128 KB de dados.",
    lotada: "A campanha atingiu o limite de 20 participantes.",
    sessao: "Confira a data, a hora e o nome da sessão.",
    agente: "Confira o agente escolhido.",
  };
  function mostrar(html) {
    tela++;
    abrir("Campanhas", `<div class="mesa">${html}</div>`);
    painel.classList.add("painel-mesa");
    const raiz = painel.querySelector(".mesa");
    raiz.onclick = (e) => {
      const alvo = e.target.closest("[data-mesa]");
      if (alvo) executar(() => acionar(...alvo.dataset.mesa.split(":")));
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
    mesa = null;
    const cartao = (c, i) => `<button type="button" class="registro" data-mesa="abrir:${i}">
      <span class="selo">${icone("games")}</span>
      <span><small>${c.owner ? "Mestre" : "Jogador"} · ${c.count} ${c.count === 1 ? "participante" : "participantes"}</small>
      <b>${esc(c.title)}</b><small>${c.archived ? "Arquivada" : c.next ? "Próxima · " + data(c.next) : "Sem sessão marcada"}</small></span>
      ${icone("arrow")}</button>`;
    const grupo = (encerrada) =>
      lista.map((c, i) => (!!c.archived === encerrada ? cartao(c, i) : "")).join("");
    const ativas = grupo(false),
      antigas = grupo(true);
    mostrar(`<div class="cabecalho"><strong>Minhas campanhas</strong>${botao("lista", "Atualizar", "texto")}</div>
      ${linha(botao("nova", icone("plus") + "Nova campanha", "primary"), fonte.conta ? botao("entrar", "Entrar com código") : "")}
      ${
        ativas ||
        (!antigas
          ? `<div class="vazio">${icone("games")}<b>Comece sua primeira missão</b>
        <p>Reúna os agentes, marque sessões e guarde as pistas da investigação.</p></div>`
          : "")
      }
      ${antigas ? `<details><summary>Arquivadas (${lista.filter((c) => c.archived).length})</summary>${antigas}</details>` : ""}
      ${
        fonte.conta
          ? ajuda("Campanhas da sua conta. Use Atualizar para ver mudanças da mesa.")
          : ajuda(
              "Como visitante, suas campanhas ficam neste navegador. Entre na conta para criar uma mesa online ou usar um convite.",
            ) + botao("login", "Entrar na conta")
      }`);
  }
  function editar() {
    mostrar(
      voltar(mesa ? "detalhes" : "lista", mesa ? "Detalhes" : "Campanhas") +
        `<form data-form="dados">
      ${titulo("Nome da campanha", mesa?.title)}
      ${!mesa && fonte.conta ? apelido() : ""}
      ${campo("Descrição da missão", "description", mesa?.description, 2000, 3)}
      <label>Jogadores e convidados<input name="players" maxlength="500" value="${esc(mesa?.players)}" placeholder="Nomes ou apelidos (opcional)"></label>
      ${mesa?.sessions ? campo("Registros anteriores", "sessions", mesa.sessions) : ""}
      ${ajuda(fonte.conta ? "Os participantes poderão ler estes campos. Use as notas do mestre para guardar segredos." : "Esta campanha fica salva apenas neste navegador.")}
      ${salvar(mesa ? "Salvar alterações" : "Criar campanha")}</form>`,
    );
  }
  function detalhe(aba = "agenda") {
    const abas = Object.entries(opcoes)
      .map(
        ([id, label]) =>
          `<button type="button" data-mesa="${id}" aria-pressed="${aba === id}">${label}</button>`,
      )
      .join("");
    const conteudo = aba === "agenda" ? agenda() : aba === "agentes" ? equipe() : detalhes();
    mostrar(
      linha(voltar(), botao("atualizar:" + aba, "Atualizar", "texto")) +
        `<div class="identidade"><small>${mesa.owner ? "Mestre" : "Jogador"} · ${mesa.archived ? "Arquivada" : fonte.conta ? "Mesa online" : "Neste navegador"}</small>
       <strong>${esc(mesa.title)}</strong></div>
      <div class="abas" role="group" aria-label="Seções da campanha">${abas}</div>${conteudo}`,
    );
  }
  function agenda() {
    const itens = mesa.agenda
      .map((sessao, i) => ({ ...sessao, i }))
      .sort((a, b) => a.when.localeCompare(b.when));
    const abertas = itens.filter((s) => !s.done);
    const fechadas = itens.filter((s) => s.done).reverse();
    const cartao = (s) => `<section class="bloco">
        <small>${s.done ? "Realizada" : new Date(s.when) < new Date() ? "Pendente" : "Agendada"} · ${data(s.when)}</small>
        <strong>${esc(s.title)}</strong>
        ${s.log ? `<p>${esc(s.log)}</p>` : ""}
        ${mesa.owner && !mesa.archived ? linha(botao("sessao:" + s.i, "Editar"), botao("concluir:" + s.i, s.done ? "Reabrir" : "Concluir")) : ""}
      </section>`;
    return (
      (mesa.owner && !mesa.archived ? botao("sessao", icone("plus") + "Agendar sessão", "primary") : "") +
      (abertas.map(cartao).join("") || ajuda("Nenhuma sessão agendada.")) +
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
    if (!mesa.owner) return texto + botao("sair", "Sair da campanha", "danger");
    return (
      texto +
      (mesa.archived ? "" : botao("editar", "Editar campanha")) +
      `<section class="bloco"><strong>Notas do mestre</strong>
        <p>${esc(mesa.notes) || "Somente você pode ler estas notas na mesa."}</p>
        ${mesa.archived ? "" : botao("notas", "Editar notas")}</section>` +
      linha(
        botao("arquivar", mesa.archived ? "Reativar" : "Arquivar"),
        botao("excluir", "Excluir campanha", "danger"),
      )
    );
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
  function convite() {
    if (!fonte.conta || !mesa.owner || mesa.archived) return "";
    return mesa.invite
      ? `<section class="bloco"><label>Convite da mesa<input readonly id="codigo-mesa" value="${esc(mesa.invite)}"></label>
        ${ajuda("Qualquer pessoa com conta e código pode entrar. Envie em particular.")}
        ${linha(botao("copiar", "Copiar código", "primary"), botao("revogar", "Desativar"))}
        <small role="status"></small></section>`
      : botao("convidar", "Gerar código de convite", "primary");
  }
  function equipe() {
    const adicionar = !mesa.archived && (mesa.owner ? minhaEquipe().length < 12 : !minhaEquipe().length);
    return (
      convite() +
      (adicionar ? botao("vincular", icone("plus") + "Vincular agente") : "") +
      mesa.members
        .map(
          (m, i) => `<section class="bloco">
        ${
          fonte.conta
            ? `<small>${m.owner ? "Mestre" : "Jogador"}${m.me ? " · Você" : ""}</small>
        <strong>${esc(m.alias)}</strong>`
            : "<strong>Agentes da campanha</strong>"
        }
        ${
          m.agents
            .map(
              (
                a,
                j,
              ) => `<div class="resumo"><b>${esc(a.name)}</b><small>${esc(a.class)} · ${esc(a.level)}</small>
          <p>${esc(a.stats)}</p>
          ${m.me && !mesa.archived ? linha(botao("vincular:" + j, "Atualizar resumo"), botao("retirar:" + j, "Desvincular")) : ""}</div>`,
            )
            .join("") || ajuda("Sem agente vinculado.")
        }
        ${mesa.owner && !m.me ? botao("remover:" + i, "Remover jogador", "danger") : ""}</section>`,
        )
        .join("") +
      ajuda(
        "Os valores são do último resumo enviado. A ficha original e suas anotações ficam fora da campanha.",
      )
    );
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
      ${ajuda("Apenas este resumo será exibido na mesa. Use Atualizar resumo para enviar novos valores.")}
      ${salvar(i === undefined ? "Vincular agente" : "Atualizar resumo")}</form>`,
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
      return pedir("entrar", { codigo: campos.codigo.toUpperCase(), apelido }, (c) =>
        atualizar(c, "agentes"),
      );
    if (tipo === "dados") {
      const dados = { title, description, players, sessions };
      if (mesa) return salvarDados(dados, "detalhes");
      return pedir("criar", { dados: { ...dados, agenda: [], archived: false }, apelido }, (c) =>
        atualizar(c, "agenda"),
      );
    }
    if (tipo === "notas") return salvarDados({}, "detalhes", campos.notas);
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
      return mudar("agentes", { agentes });
    }
  }
  function acionar(acao, i) {
    switch (acao) {
      case "lista":
        return carregar();
      case "nova":
        mesa = null;
        return editar();
      case "editar":
        return editar();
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
        ${apelido()}${ajuda("Seu apelido ficará visível para todos os participantes. O convite é diferente do código da ficha.")}
        ${salvar("Entrar na campanha")}</form>`,
        );
      case "abrir":
        return pedir("abrir", { id: lista[i].id }, (c) => atualizar(c, "agenda"));
      case "atualizar":
        return pedir("abrir", { id: mesa.id }, (c) => atualizar(c, i));
      case "agenda":
      case "agentes":
      case "detalhes":
        return detalhe(acao);
      case "sessao":
        return formularioSessao(i);
      case "notas":
        return mostrar(
          voltar("detalhes", "Detalhes") +
            `<form data-form="notas">
        ${campo("Notas privadas do mestre", "notas", mesa.notes, 16000, 10)}${salvar("Salvar notas")}</form>`,
        );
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
        return vincular(i);
      case "convidar":
        return mudar("convidar", {});
      case "copiar": {
        const input = painel.querySelector("#codigo-mesa");
        const status = painel.querySelector(".mesa [role=status]");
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
          "Retirar o resumo da equipe? A ficha original será preservada.",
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
              "Arquivar a campanha? As sessões serão preservadas e os convites ficarão desativados.",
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
    fonte = dadosDasCampanhas(estado);
    mostrar('<p class="carregando" role="status">Abrindo campanhas…</p>');
    executar(carregar);
  };
}
