// A mesma tela usa armazenamento local para visitantes ou uma RPC autenticada para a mesa online.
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
    if (acao === "listar")
      return lista.map((g) => ({
        ...g,
        count: g.members.length,
        next: g.agenda
          .filter((s) => !s.done && s.when >= new Date().toISOString())
          .map((s) => s.when)
          .sort()[0],
      }));
    let mesa = lista.find((g) => g.id === p.id);
    if (acao === "criar") {
      mesa = {
        ...p.dados,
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
      if (acao === "salvar") Object.assign(mesa, p.dados, { notes: p.notas });
      else if (acao === "agentes") mesa.members[0].agents = p.agentes;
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
  async function executar(acao, pedido = {}) {
    conferir();
    if (!conta) {
      return navigator.locks
        ? navigator.locks.request(chave, () => local(acao, pedido))
        : local(acao, pedido);
    }
    const { data, error } = await estado().db.rpc("op_campanhas", { acao, pedido: { ...pedido, conta } });
    conferir();
    if (error) throw error;
    if (!data?.archived && data?.members?.some((m) => !m.owner && m.agents.length && (m.me || data.owner))) {
      const permitidos = await ficha("permissoes", { id: data.id });
      for (const m of data.members) m.edicao = permitidos.includes(m.id);
    }
    return data;
  }
  return { conta, executar, ficha };
}
