// Reutiliza a área dos comunicados do site. Os recados não entram nos dados da ficha.
function iniciarAvisosFicha(area, icone) {
  let estado = {}, encerrar, sessao = 0;
  const fechar = () => {
    encerrar?.();
    encerrar = null;
  };
  window.addEventListener("portal-state", ({detail}) => {
    if (detail.blocked || detail.scope !== estado.scope || detail.user?.id !== estado.user?.id) fechar();
    estado = detail;
  });
  window.addEventListener("agent-close", fechar);
  window.addEventListener("agent-open", ({detail: ficha}) => {
    fechar();
    const {scope: dono, db} = estado;
    if (!ficha || !db || !dono || dono !== estado.user?.id || estado.blocked) return;
    const id = ++sessao;
    const chave = "ultimo-recado:" + dono + ":" + ficha;
    let lido = "0", apos = null, canal, conectado = false;
    let timer, expirar, buscando = false, pendente = false, aviso, atual;
    try {
      const salvo = localStorage.getItem(chave);
      if (/^\d{1,19}$/.test(salvo)) lido = salvo;
    } catch {}

    const ativa = () => id === sessao && !document.hidden;
    const remover = () => {
      clearTimeout(expirar);
      aviso?.remove();
      aviso = atual = null;
    };
    function agendar(ms = 100) {
      clearTimeout(timer);
      if (ativa()) timer = setTimeout(buscar, ms);
    }
    function dispensar() {
      if (!atual) return;
      lido = apos = atual.numero;
      try { localStorage.setItem(chave, lido); } catch {}
      remover();
      agendar(0);
    }
    function exibir(lista) {
      const item = lista[0];
      if (!item) return remover();
      if (atual?.numero !== item.numero) {
        remover();
        atual = item;
        aviso = document.createElement("section");
        aviso.className = "op-message recado-ficha";
        aviso.setAttribute("role", "status");
        aviso.innerHTML = `<div>${icone("games")}<strong>Mestre</strong><span></span>
          <button type="button" aria-label="Dispensar mensagem do mestre">${icone("close")}</button>
        </div><p></p><small></small>`;
        aviso.querySelector("span").textContent = item.titulo;
        aviso.querySelector("p").textContent = item.texto;
        const botao = aviso.querySelector("button");
        botao.onclick = dispensar;
        area.prepend(aviso);
        // Não feche durante a leitura de textos extensos, foco ou interação.
        const contar = () => {
          clearTimeout(expirar);
          if (aviso && !aviso.matches(":hover, :focus-within") &&
              aviso.scrollHeight <= aviso.clientHeight + 1)
            expirar = setTimeout(dispensar, Math.max(15000, item.texto.length * 65));
        };
        aviso.onmouseenter = botao.onfocus = () => clearTimeout(expirar);
        aviso.onmouseleave = botao.onblur = contar;
        contar();
      }
      const data = new Date(item.quando);
      const hora = data.toDateString() === new Date().toDateString()
        ? data.toLocaleTimeString("pt-BR", {hour:"2-digit",minute:"2-digit"})
        : data.toLocaleString("pt-BR", {dateStyle:"short",timeStyle:"short"});
      aviso.querySelector("small").textContent = (item.todos ? "Toda a equipe" : "Reservada") + " · " + hora +
        (lista.length > 1 ? " · +" + (lista.length - 1) : "");
    }
    // Realtime sinaliza alterações. Apenas a consulta autenticada devolve conteúdo.
    function acompanhar() {
      if (canal) return;
      try {
        canal = db.channel("recados-ficha-" + id);
        canal.on("postgres_changes", {event:"UPDATE", schema:"public", table:"op_mesa_eventos"},
          () => agendar()).subscribe(status => {
            conectado = status === "SUBSCRIBED";
            agendar();
          });
      } catch { conectado = false; }
    }
    async function buscar() {
      if (!ativa()) return;
      if (buscando) { pendente = true; return; }
      buscando = true;
      const cursor = apos;
      let intervalo = 30000;
      try {
        const {data, error} = await db.rpc("op_recados_ficha", {dono, ficha, apos:cursor});
        if (!ativa() || cursor !== apos) return;
        if (error) throw error;
        if (!data.vinculada) {
          remover();
          if (canal) db.removeChannel(canal);
          canal = null;
          conectado = false;
          return;
        }
        acompanhar();
        intervalo = conectado ? 25000 : 2500;
        const lista = data.mensagens.filter(m => BigInt(m.numero) > BigInt(lido));
        if (apos === null) apos = lista.length ? String(BigInt(lista[0].numero) - 1n) : lido;
        exibir(lista);
      } catch (erro) {
        if (ativa() && erro.code === "42501") remover();
        intervalo = 6000;
      } finally {
        buscando = false;
        agendar(pendente ? 50 : intervalo);
        pendente = false;
      }
    }
    function retomar() {
      if (document.hidden) remover();
      agendar(0);
    }
    document.addEventListener("visibilitychange", retomar);
    window.addEventListener("online", retomar);
    encerrar = () => {
      sessao++;
      clearTimeout(timer);
      remover();
      if (canal) db.removeChannel(canal);
      document.removeEventListener("visibilitychange", retomar);
      window.removeEventListener("online", retomar);
    };
    agendar(0);
  });
}
