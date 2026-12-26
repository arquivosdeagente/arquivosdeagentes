// Funções de apresentação. Só o servidor define os recados que cada conta pode ler.
function recursosDaMesa({ esc, botao, icone, ajuda, salvar, seletor: menu }) {
  function aplicarFundo(el, imagem) {
    if (!el) return;
    const valida = /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(imagem);
    el.classList.toggle("com-fundo", valida);
    if (valida) el.style.setProperty("--imagem-mesa", 'url("' + imagem + '")');
    else el.style.removeProperty("--imagem-mesa");
  }

  async function reduzir(arquivo) {
    if (!["image/png","image/jpeg","image/webp"].includes(arquivo.type) || arquivo.size > 10485760)
      throw Error("fundo");
    const imagem = await createImageBitmap(arquivo);
    try {
      const canvas = document.createElement("canvas");
      for (const largura of [1280, 960, 640, 420]) {
        const escala = Math.min(1, largura / imagem.width, largura / 2 / imagem.height);
        canvas.width = Math.max(1, Math.round(imagem.width * escala));
        canvas.height = Math.max(1, Math.round(imagem.height * escala));
        canvas.getContext("2d").drawImage(imagem, 0, 0, canvas.width, canvas.height);
        let url = canvas.toDataURL("image/webp", 0.8);
        if (!url.startsWith("data:image/webp")) url = canvas.toDataURL("image/jpeg", 0.78);
        if (url.length <= 100000) return url;
      }
      throw Error("fundo");
    } finally {
      imagem.close();
    }
  }
  const seletor = `<div class="fundo-campo">
    <div class="previa-fundo"></div>
    <div class="linha">
      <button type="button" data-escolher>${icone("plus")}<span>Escolher fundo</span></button>
      <button type="button" class="texto" data-limpar>Remover</button>
    </div>
    <input hidden type="file" accept="image/jpeg,image/png,image/webp" aria-label="Fundo da campanha">
    <input type="hidden" name="fundo">
    ${ajuda("Fundo opcional · JPG, PNG ou WebP de até 10 MB.")}
    <p aria-live="polite"></p></div>`;
  function prepararFundo(raiz, original) {
    const bloco = raiz.querySelector(".fundo-campo");
    if (!bloco) return;
    const arquivo = bloco.querySelector("[type=file]");
    const limpar = bloco.querySelector("[data-limpar]");
    const escolher = bloco.querySelector("[data-escolher]");
    const previa = bloco.querySelector(".previa-fundo");
    const cabecalho = raiz.querySelector(".topo-mesa");
    const nome = raiz.querySelector("[name=title]");
    const valor = bloco.querySelector("[name=fundo]");
    const alerta = bloco.querySelector("[aria-live]");
    const enviar = raiz.querySelector("[type=submit]");
    const atualizar = (url) => {
      valor.value = url || "";
      aplicarFundo(cabecalho || previa, url);
      previa.hidden = !!cabecalho || !url;
      limpar.hidden = !url;
      escolher.querySelector("span").textContent = url ? "Trocar fundo" : "Escolher fundo";
      alerta.textContent = "";
    };
    const titulo = () => {
      const alvo = cabecalho ? cabecalho.querySelector("h1") : previa;
      alvo.textContent = nome.value.trim() || "Nome da campanha";
    };
    nome.addEventListener("input", titulo);
    titulo();
    atualizar(original);
    escolher.onclick = () => arquivo.click();
    limpar.onclick = () => {
      atualizar(null);
      valor.dispatchEvent(new Event("input", { bubbles: true }));
    };
    arquivo.onchange = async () => {
      const foto = arquivo.files[0];
      if (!foto) return;
      enviar.disabled = escolher.disabled = limpar.disabled = true;
      try {
        atualizar(await reduzir(foto));
      } catch {
        alerta.textContent = "Não foi possível usar a imagem. Confira o formato e o tamanho.";
      } finally {
        enviar.disabled = escolher.disabled = limpar.disabled = false;
        arquivo.value = "";
      }
    };
  }

  const nomeJogador = (m) => m.agents[0]?.name || m.alias;
  function turnos(mesa, editar = false) {
    const ordem = mesa.iniciativa || [];
    if (!editar && !ordem.length) return "";
    const lista = ordem.map(p => {
      const atual = p.id === mesa.turno;
      return `<li ${atual ? 'aria-current="step"' : ""}>
        <b>${esc(p.valor)}</b><span>${esc(p.nome)}</span>${atual ? `<em>${editar ? icone("arrow") : ""}Vez atual</em>` : ""}
      </li>`;
    }).join("");
    const acoes = editar && lista ? `<div class="acoes-turno">
      ${botao("proximo", "Próximo turno" + icone("arrow"), "primary")}
      ${botao("encerrar", "Encerrar iniciativa", "texto")}</div>` : "";
    return `<section class="bloco ordem"><h2>Ordem de iniciativa</h2>
      ${lista ? "<ol>" + lista + "</ol>" : `<div class="ordem-vazia"><span class="simbolo">${icone("games")}</span>${ajuda("Salve os valores para mostrar a ordem e o turno atual à equipe.")}</div>`}
      ${acoes}</section>`;
  }
  // A sincronização recria a lista. Só animamos os participantes que mudaram de turno.
  function animarOrdem(raiz, anterior, nova) {
    const lista = raiz.querySelector(".ordem ol");
    if (!lista) return;
    if (!anterior?.iniciativa?.length) {
      lista.classList.add("ordem-nova");
    } else if (anterior.turno !== nova.turno) {
      const indice = nova.iniciativa.findIndex(p => p.id === anterior.turno);
      lista.children[indice]?.classList.add("turno-anterior");
      lista.querySelector("[aria-current]")?.classList.add("turno-novo");
    }
  }
  function combatente(p) {
    const extra = p.id.startsWith("extra-");
    return `<div class="combatente" data-pessoa="${esc(p.id)}">
      ${extra ? `<input aria-label="Nome do participante" maxlength="100" placeholder="Nome" required value="${esc(p.nome)}">` : `<b>${icone("user")}${esc(p.nome)}</b>`}
      <input aria-label="Iniciativa de ${esc(p.nome || "participante")}" type="number" min="-999" max="999" step="1" placeholder="—" value="${esc(p.valor ?? "")}" ${extra ? "required" : ""}>
      ${extra ? '<button type="button" class="texto" data-retirar aria-label="Remover participante">×</button>' : ""}
    </div>`;
  }
  function iniciativa(mesa, online) {
    const ordem = mesa.iniciativa || [];
    const lista = online
      ? mesa.members.filter(m => !m.owner).map(m => ({ id: m.id, nome: nomeJogador(m) }))
      : jogadoresLocais(mesa.players);
    for (const p of lista) p.valor = ordem.find(x => x.id === p.id)?.valor;
    lista.push(...ordem.filter(p => p.id.startsWith("extra-")));
    return `<div class="iniciativa-mesa">${turnos(mesa, true)}
      <form data-form="iniciativa" class="bloco">
        <h2>Participantes</h2>
        <div class="participantes">${lista.map(combatente).join("")}</div>
        ${ajuda("Deixe em branco quem não participa deste combate.")}
        <div class="linha"><button type="button" data-adicionar>${icone("plus")}Adicionar participante</button>
        ${salvar("Salvar ordem")}</div></form></div>`;
  }
  function prepararOrdem(form) {
    const lista = form.querySelector(".participantes");
    form.querySelector("[data-adicionar]").onclick = () => {
      if (lista.childElementCount >= 60) return;
      lista.insertAdjacentHTML("beforeend", combatente({id:"extra-"+crypto.randomUUID(),nome:""}));
      lista.lastElementChild.classList.add("participante-novo");
      lista.lastElementChild.querySelector("input").focus();
      form.dataset.alterado = "1";
    };
    lista.onclick = e => {
      if (!e.target.matches("[data-retirar]")) return;
      e.target.closest(".combatente").remove();
      form.dataset.alterado = "1";
    };
  }
  function lerOrdem(form) {
    const ordem = [];
    for (const linha of form.querySelectorAll(".combatente")) {
      const numero = linha.querySelector("[type=number]");
      if (numero.value === "") continue;
      const nome = (linha.querySelector("b")?.textContent ?? linha.firstElementChild.value).trim();
      if (!nome) throw Error("iniciativa");
      ordem.push({id:linha.dataset.pessoa,nome:nome.slice(0,100),valor:Number(numero.value)});
    }
    if (!ordem.length) throw Error("iniciativa");
    return ordem.sort((a,b)=>b.valor-a.valor);
  }

  function recado(m) {
    const destino = m.todos ? "Toda a equipe" : m.nomes ? m.nomes.map(esc).join(", ") : "Reservada";
    const quando = new Date(m.quando).toLocaleString("pt-BR", {dateStyle:"short",timeStyle:"short"});
    return `<div class="recado"><div class="cabecalho"><b>${destino}</b><time>${quando}</time></div><p>${esc(m.texto)}</p></div>`;
  }
  function recebidas(mesa) {
    const [ultima,...anteriores] = mesa.mensagens || [];
    if (mesa.owner || !ultima) return "";
    return `<section class="bloco recebidas"><h2>Mensagens do mestre</h2>
      <div aria-live="polite">${recado(ultima)}</div>
      ${anteriores.length ? `<details class="anteriores"><summary>Anteriores (${anteriores.length})</summary>${anteriores.map(recado).join("")}</details>` : ""}</section>`;
  }
  function mensagens(mesa) {
    const grupo = mesa.members.filter(m => !m.owner);
    const enviar = grupo.length ? `<form data-form="mensagem" class="bloco">
      <h2>Nova mensagem</h2>
      <fieldset><legend>Destinatários</legend>
        ${menu.criar({
          label: "Destinatários",
          placeholder: "Selecionar",
          allLabel: "Todos",
          options: grupo.map(m => ({
            val: m.id,
            label: m.alias + (m.agents.length ? " · " + nomeJogador(m) : ""),
          })),
        })}
      </fieldset>
      <label>Mensagem<textarea name="texto" maxlength="2000" rows="3" placeholder="Escreva para os jogadores selecionados…" required></textarea></label>
      ${salvar("Enviar mensagem")}
    </form>` : `<section class="bloco"><h2>Nova mensagem</h2>
        ${ajuda("Convide jogadores para enviar uma mensagem.")}${botao("agentes","Ir para a equipe" + icone("arrow"))}</section>`;
    return `<div class="mensagens-mesa">${enviar}
      <section class="bloco"><h2>Enviadas</h2>${mesa.mensagens?.map(recado).join("") || ajuda("Nenhuma mensagem enviada.")}</section></div>`;
  }
  function preparar(raiz, mesa) {
    prepararFundo(raiz, mesa?.fundo);
    const ordem = raiz.querySelector('[data-form="iniciativa"]');
    if (ordem) prepararOrdem(ordem);
  }
  return { aplicarFundo, seletor, preparar, turnos, animarOrdem, iniciativa, lerOrdem, recebidas, mensagens };
}
