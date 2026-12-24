// A mesma tela usa armazenamento local para visitantes ou uma RPC autenticada para a mesa online.
function jogadoresLocais(nomes) {
  const unicos = new Set((nomes || "").split(/[,;\n]/).map(n => n.trim()).filter(Boolean));
  return Array.from(unicos, nome => ({ id: "local-" + nome, nome }));
}

function dadosDasCampanhas(estado) {
  const conta = estado().user?.id;
  const chave = "portal-guest";
  const conferir = () => {
    if (estado().blocked || conta !== estado().user?.id) throw Error("conta");
  };

  function ler() {
    const salvo = JSON.parse(localStorage.getItem(chave) || "{}");
    if (
      !salvo ||
      typeof salvo !== "object" ||
      Array.isArray(salvo) ||
      (salvo.games !== undefined && !Array.isArray(salvo.games))
    )
      throw Error("local");
    const games = (salvo.games || []).map((g, i) => ({
      description: "",
      players: "",
      sessions: "",
      agenda: [],
      archived: false,
      notes: "",
      members: [{ me: true, owner: true, alias: "Mestre", agents: [] }],
      ...g,
      id: g.id || "anterior-" + i,
      owner: true,
      version: g.version || 1,
    }));
    return { ...salvo, games };
  }

  function local(acao, p) {
    conferir();
    const salvo = ler();
    const lista = salvo.games;
    if (acao === "listar") return lista;
    let mesa = lista.find((g) => g.id === p.id);
    if (acao === "criar") {
      mesa = {
        ...p.dados,
        fundo: p.fundo ?? null,
        id: crypto.randomUUID(),
        version: 1,
        owner: true,
        notes: "",
        members: [{ me: true, owner: true, alias: "Mestre", agents: [] }],
      };
      lista.unshift(mesa);
    } else {
      if (!mesa) throw Error("conflito");
      if (acao === "abrir") return mesa;
      if (mesa.version !== p.version) throw Error("conflito");
      if (acao === "salvar") {
        Object.assign(mesa, p.dados, { notes: p.notas });
        if (p.fundo !== undefined) mesa.fundo = p.fundo;
        if (mesa.iniciativa?.length) {
          const ids = new Set(jogadoresLocais(mesa.players).map(j => j.id));
          mesa.iniciativa = mesa.iniciativa.filter(j => j.id.startsWith("extra-") || ids.has(j.id));
          if (!mesa.iniciativa.some(j => j.id === mesa.turno))
            mesa.turno = mesa.iniciativa[0]?.id ?? null;
        }
      } else if (acao === "iniciativa") {
        mesa.iniciativa = p.iniciativa;
        mesa.turno = p.turno;
      } else if (acao === "agentes") mesa.members[0].agents = p.agentes;
      else if (acao === "excluir") lista.splice(lista.indexOf(mesa), 1);
      else throw Error("conta");
      mesa.version++;
    }
    localStorage.setItem(chave, JSON.stringify(salvo));
    return acao === "excluir" ? null : mesa;
  }

  async function ficha(acao, pedido) {
    conferir();
    if (!conta) throw Error("conta");
    const { data, error } = await estado().db.rpc("op_ficha_mesa", { acao, pedido: { ...pedido, conta } });
    conferir();
    if (error) throw error;
    return data;
  }
  let capa;
  async function executar(acao, pedido = {}) {
    conferir();
    if (!conta) {
      return navigator.locks
        ? navigator.locks.request(chave, () => local(acao, pedido))
        : local(acao, pedido);
    }
    const cache = capa && capa.id === pedido.id ? capa : null;
    const { data, error } = await estado().db.rpc("op_campanhas", {
      acao, pedido: { ...pedido, conta, fundoRev: cache?.rev },
    });
    conferir();
    if (error) throw error;
    if (data?.id) {
      if (cache && data.fundoRev === cache.rev && !("fundo" in data)) data.fundo = cache.url;
      capa = { id: data.id, rev: data.fundoRev, url: data.fundo };
    }
    if (!data?.archived && data?.members?.some((m) => !m.owner && m.agents.length && (m.me || data.owner))) {
      const permitidos = await ficha("permissoes", { id: data.id });
      for (const m of data.members) m.edicao = permitidos.includes(m.id);
    }
    return data;
  }
  return { conta, executar, ficha };
}
