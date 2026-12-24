// O editor usa o mesmo formulário de Minhas Fichas, com um arquivo em memória
// de uma ficha só. A URL não transporta dados da mesa nem credenciais.
function editarFichaDaMesa({ painel, dados, gravar, concluir }) {
  if (!window.validarFicha(dados.ficha)) throw Error("agente");
  const modal = document.createElement("dialog");
  modal.className = "editor-mesa";
  modal.setAttribute("aria-label", "Editar ficha original");
  modal.innerHTML = `<header><button type="button">‹ Equipe</button>
    <span role="status">Abrindo ficha…</span>
    <button type="button" class="primary" disabled>Salvar na original</button></header>
    <iframe title="Ficha completa do jogador"></iframe>`;
  const frame = modal.querySelector("iframe");
  const status = modal.querySelector("[role=status]");
  const [voltar, salvar] = modal.querySelectorAll("button");
  let obter,
    inicial,
    enviando = false;
  function fechar() {
    clearTimeout(limite);
    painel.removeEventListener("close", fechar);
    modal.close();
    modal.remove();
  }
  function sair() {
    if (enviando) return;
    let alterada = !!obter;
    try {
      if (obter) alterada = JSON.stringify(obter()) !== JSON.stringify(inicial);
    } catch {}
    if (!alterada || confirm("Descartar as alterações que ainda não foram salvas?")) fechar();
  }
  modal.oncancel = (e) => {
    e.preventDefault();
    sair();
  };
  frame.sairMesa = voltar.onclick = sair;
  const limite = setTimeout(() => {
    status.textContent = "O editor demorou para abrir. Volte à equipe e tente novamente.";
  }, 15000);
  frame.iniciarMesa = (abrir) => {
    if (!modal.open) return;
    clearTimeout(limite);
    try {
      obter = abrir(dados.ficha);
      inicial = obter();
      status.textContent = "Ficha original · " + (dados.ficha.personagem || "Agente sem nome");
      salvar.disabled = false;
    } catch {
      status.textContent = "Não foi possível abrir a ficha. Nenhuma alteração foi enviada.";
    }
  };
  salvar.onclick = async () => {
    if (!obter || enviando) return;
    enviando = salvar.disabled = voltar.disabled = frame.inert = true;
    try {
      // Ao abrir uma ficha antiga o editor pode preencher valores padrão.
      // Preserve exatamente os campos que o mestre não editou.
      const atual = obter();
      const ficha = structuredClone(dados.ficha);
      for (const chave of new Set([...Object.keys(inicial), ...Object.keys(atual)])) {
        if (JSON.stringify(inicial[chave]) === JSON.stringify(atual[chave])) continue;
        if (Object.hasOwn(atual, chave)) ficha[chave] = atual[chave];
        else delete ficha[chave];
      }
      if (!window.validarFicha(ficha)) throw Error("agente");
      status.textContent = "Salvando…";
      await gravar(ficha, atual);
      if (!modal.open) return;
      fechar();
      concluir();
    } catch (e) {
      const mensagens = {
        conflito: "A conta foi atualizada. Volte à equipe e reabra a ficha antes de editar.",
        dialogo: "Conclua a edição aberta dentro da ficha antes de salvar.",
        espaco: "Sem espaço na conta do jogador. Reduza o tamanho das imagens.",
        agente: "Confira os campos da ficha antes de salvar.",
      };
      status.textContent =
        e.code === "42501"
          ? "Acesso encerrado. Não foi possível salvar."
          : mensagens[e.message] || "Falha ao salvar. Confira sua conexão e tente novamente.";
      enviando = salvar.disabled = voltar.disabled = frame.inert = false;
      if (e.code === "42501" || e.message === "conflito") salvar.disabled = true;
    }
  };
  painel.addEventListener("close", fechar);
  frame.src = "?painel=ficha-mesa";
  document.body.append(modal);
  modal.showModal();
}
