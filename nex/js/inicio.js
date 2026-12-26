// As rotas compartilham o SDK, sem abrir uma sessão da ficha na recuperação.
(() => {
  const panelId =
    new URLSearchParams(location.hash.slice(1)).get("type") === "recovery"
      ? "recuperar"
      : new URLSearchParams(location.search).get("painel");

  // A inicialização e os módulos precisam usar a mesma versão em caches do Pages.
  const versao = new URL(document.currentScript.src).search;
  function carregar(nome) {
    const script = document.createElement("script");
    script.async = false;
    script.src = "nex/js/" + nome + ".js" + versao;
    document.body.append(script);
  }

  if (panelId === "dev" || panelId === "recuperar") {
    const dev = panelId === "dev";
    if (dev) {
      const robots = document.createElement("meta");
      robots.name = "robots";
      robots.content = "noindex,nofollow";
      document.head.append(robots);
    }
    const painel = document.getElementById("painel-" + panelId);
    document.documentElement.removeAttribute("class");
    document.documentElement.style.removeProperty("--txt");
    document.title = dev ? "Central DEV • Arquivos de Agentes" : "Redefinir senha • Arquivos de Agentes";
    document.querySelector('meta[name="viewport"]').content = "width=device-width,initial-scale=1";
    document.querySelectorAll("link[data-ficha]").forEach((link) => link.remove());
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "nex/css/paineis.css";
    document.body.hidden = true;
    css.onload = css.onerror = () => {
      document.body.hidden = false;
    };
    document.head.append(css);
    document.body.replaceChildren(painel.content);
    if (dev) carregar("editor");
    carregar(dev ? "central" : "recuperar");
    return;
  }

  const iconURL = getComputedStyle(document.documentElement).getPropertyValue("--icone-ordem").trim();
  const iconMatch = iconURL.match(/^url\(["']?([^"')]+)["']?\)$/);
  if (iconMatch) document.getElementById("icone-site").href = iconMatch[1];

  /* Espelha #portal.still em body.nex-still: evita body:has(), que recalculava o estilo da pagina inteira a cada mudanca. */
  (() => {
    const portal = document.getElementById("portal");
    if (!portal) return;
    const sync = () => document.body.classList.toggle("nex-still", portal.classList.contains("still"));
    new MutationObserver(sync).observe(portal, { attributes: true, attributeFilter: ["class"] });
    sync();
  })();

  carregar("personagens");
  carregar("rituais");
  for (const modulo of ["guia", "documentos", "campanhas-dados", "arquivo", "campanhas-editor", "campanhas-painel", "campanhas-avisos", "campanhas", "portal", "conta", "compartilhamento"]) carregar(modulo);
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), 2500);
  const cache = "nex.catalogo.v1";
  async function carregarCatalogo() {
    try {
      const res = await fetch("https://odwnsrppcdyedcbivdcy.supabase.co/rest/v1/rpc/nex_catalogo", {
        method: "POST",
        signal: controle.signal,
        body: "{}",
        headers: {
          "Content-Type": "application/json",
          apikey: "sb_publishable_Y6LVGArmBTjGNyx7fVTjeQ_hM6K4Sng",
        },
      });
      if (!res.ok) throw Error();
      const { itens } = await res.json();
      try {
        localStorage.setItem(cache, JSON.stringify(itens));
      } catch {}
      return itens;
    } catch {
      try {
        return JSON.parse(localStorage.getItem(cache));
      } catch {
        return null;
      }
    } finally {
      clearTimeout(limite);
    }
  }

  carregarCatalogo().then((dados) => {
    globalThis.nexDadosIniciais = dados;
    carregar("ficha");
  });
})();
