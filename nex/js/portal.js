function iniciarPortal({ animarAba, Hi, kr, re, Rr, B, sr, U, ce, Or, ba, je, Cs, an, seletor }) {
  (function () {
    var a = (w) => document.querySelector(w),
      o = a("#portal"),
      t = a("#archive");
    o.innerHTML = Hi();
    var r = a("#panel");
    const tituloPortal = document.title;
    const pagina = document.createElement("section");
    pagina.id = "campanhas";
    pagina.hidden = true;
    pagina.setAttribute("aria-labelledby", "titulo-campanhas");
    o.querySelector("footer").before(pagina);
    const navCampanhas = o.querySelector('nav [data-route="games"]');
    r.addEventListener("cancel", kr);
    var s = {},
      i = {},
      n = 0,
      c,
      l,
      u = !1,
      f = (w) => {
        try {
          return JSON.parse(localStorage.getItem(w));
        } catch {
          return null;
        }
      },
      Q = (w, y) => localStorage.setItem(w, JSON.stringify(y)),
      g = () => (c ? "Desativar som ambiente" : "Ativar som ambiente"),
      m = (w) => (w ? re(c ? "on" : "sound") : "") + g(),
      h = () => {
        let w = a("#portal .audio");
        ((w.innerHTML = re(c ? "on" : "sound")),
          (w.title = g()),
          w.setAttribute("aria-label", w.title),
          w.setAttribute("aria-pressed", String(!!c)));
      };
    function A() {
      if (c) (c.close(), (c = null));
      else {
        c = new AudioContext();
        let w = c.createGain();
        (w.gain.setValueAtTime(0, c.currentTime),
          w.gain.linearRampToValueAtTime(0.024, c.currentTime + 2),
          w.connect(c.destination));
        for (let y of [55, 82.41, 110.3]) {
          let M = c.createOscillator();
          ((M.frequency.value = y), M.connect(w), M.start());
        }
      }
      h();
    }
    h();
    function P(w, y) {
      if (w !== "Menu") menu.setAttribute("aria-expanded", "false");
      (Rr(r),
        (r.className = w === "Menu" ? "side" : ""),
        (r.scrollTop = 0),
        (r.innerHTML = `<div class="panelHeading window-heading">
    <h2 id="panelTitle">${w}</h2>
    <button type="button" data-route="close" aria-label="Fechar">${re("close")}</button>
  </div>${y}<p role="alert"></p>`),
        r.open ? r.querySelector("[data-route=close]").focus({ preventScroll: !0 }) : r.showModal());
    }
    function E() {
      let w = a("#recent");
      if (!s.user) {
        w.replaceChildren();
        return;
      }
      let y = f("visits:" + l) || {},
        M = s.scope
          ? B.agents()
              .filter((z) => y[z.id] || z.personagem)
              .sort((z, X) => (y[X.id] || 0) - (y[z.id] || 0) || X.ts - z.ts)
              .slice(0, 3)
          : [];
      if (s.scope && !M.length) {
        w.replaceChildren();
        return;
      }
      sr(
        w,
        "<h2>Agentes recentes" +
          U("files", "Ver todos") +
          '</h2><div class="tiles">' +
          (M.map(
            (
              z,
            ) => `<article>${String(z.avatar).startsWith("data:image/") ? `<img loading="lazy" alt="" src="${ce(z.avatar)}">` : ""}<strong>${ce(z.personagem || "Agente sem nome")}</strong>${ce(B.classSummary(z))} · ${ce(B.progressLabel(z))}
 ${B.resourceSummary(z)}
 ${z.ts ? "Alterada em " + new Date(z.ts).toLocaleString("pt-BR") : ""}
 ${U("agent:" + ce(z.id), "Continuar", "primary")}</article>`,
          ).join("") ||
            '<p class="empty-message">' +
              (s.status === null ? "Sincronização indisponível." : "Sincronizando fichas…") +
              "</p>") +
          "</div>",
      );
    }
    function p() {
      let { user: w, status: y } = s,
        M = w?.user_metadata || {},
        z = i.photo || M.avatar_url,
        X = String(i.displayName || M.full_name || M.name || w?.email?.split("@")[0] || "Conta");
      (sr(
        a("#identity"),
        w
          ? U(
              "account",
              `<span>${/^data:image\//.test(z) ? `<img src="${ce(z)}" alt="">` : ce(X[0])}</span><b>${ce(X)}</b> ▾`,
              "profile",
            )
          : U("account", re("user") + "Entrar") +
              (y?.settings.signup ? U("signup", "Criar conta", "primary") : ""),
      ),
        a(".profile")?.setAttribute("aria-label", "Minha conta"));
      let R = !y || !navigator.onLine ? 0 : y.maintenance ? 4 : y.plan ? 3 : y.slow ? 2 : 1;
      ((a("#health").textContent = [
        "Status indisponível",
        "Operacional",
        "Instabilidade",
        "Manutenção programada",
        "Em manutenção",
      ][R]),
        a("#health").style.setProperty("--led", ["gray", "#6fbd87", "#dfc353", "#d78339", "#ce4343"][R]),
        (a(".version").textContent = y?.settings.version ? "Versão " + y.settings.version : ""));
      let W = {
        news: "Novidade",
        fix: "Correção",
        update: "Atualização",
        maintenance: "Manutenção",
        scheduled: "Manutenção programada",
        emergency: "Urgente",
      };
      (sr(
        a("#updates"),
        y
          ? (y.notices || [])
              .filter((de) => de.global)
              .map(
                (de) =>
                  `<article><small>${de.pinned ? "★ Destaque · " : ""}${W[de.kind] || "Comunicado"} · ${new Date(de.starts).toLocaleDateString("pt-BR")}</small><strong>${ce(de.title)}</strong>${ce(de.body)}</article>`,
              )
              .join("")
          : y === null
            ? "Comunicados indisponíveis."
            : "Consultando comunicados…",
      ),
        o.classList.toggle("still", !!i.still),
        o.hidden || E());
    }
    (addEventListener("portal-state", (w) => {
      const bloqueado = s.blocked;
      s = w.detail;
      let y = s.user?.id;
      const retomarMesa = y !== l && !pagina.hidden && !s.blocked;
      if (s.blocked || retomarMesa) sairCampanhas(false);
      ((y !== l || s.blocked) && (r.close(), c && A(), (i = {}), (n = 0), (u = !1)),
        (l = y),
        l
          ? (!r.open || !u) &&
            s.status &&
            !s.blocked &&
            (s.status.home?.revision || 0) >= n &&
            ((n = s.status.home?.revision || 0), (i = s.status.home?.content || {}), (u = !0))
          : ((!r.open || !u) && (i = f("portal-guest") || {}), (u = !0)),
        p());
      if (retomarMesa || (bloqueado && !s.blocked && location.hash === "#campanhas")) abrirCampanhas();
    }),
      addEventListener("offline", p),
      addEventListener("agent-open", (w) => {
        o.hidden = !0;
        try {
          let y = "visits:" + l;
          Q(y, { ...f(y), [w.detail]: Date.now() });
        } catch {}
      }));
    function b() {
      ((t.inert = !0), (o.hidden = !1), (o.scrollTop = 0), E());
    }
    ((a("#goHome").onclick = () => {
      (b(), a("#portal .brand").focus({ preventScroll: !0 }));
    }),
      B.ready.then(b));
    // A navegação do arquivo usa as mesmas ações do portal e mantém um único botão Início.
    const menuFichas = t.querySelector(".archive-masthead nav");
    for (const origem of o.querySelectorAll('header nav button:not([data-route="home"], [data-route="files"])')) {
      const atalho = origem.cloneNode(true);
      atalho.onclick = () => {
        b();
        origem.click();
      };
      menuFichas.append(atalho);
    }
    function gravarPreferencias(alteracoes) {
      const atual = { ...(f("portal-guest") || {}), ...alteracoes };
      Q("portal-guest", atual);
      return atual;
    }
    async function V(w) {
      if (!u) throw Error();
      let y;
      if (l) {
        let M = l;
        y = { ...i, ...w };
        let { data: z, error: X } = await s.db.rpc("op_home_save", { expected: n, payload: y });
        if (X || l !== M) throw Error();
        n = z;
      } else {
        const z = () => gravarPreferencias(w);
        if (((y = navigator.locks ? await navigator.locks.request("portal-guest", z) : z()), l)) return;
      }
      ((i = y), p());
    }
    async function N(w, y) {
      let M = r.firstChild;
      if (M.getAttribute("aria-busy") === "true") return;
      M.setAttribute("aria-busy", "true");
      let z = r.querySelector('button.primary'),
        X = z?.textContent,
        R = r.querySelectorAll("form :enabled, #fx:enabled");
      (R.forEach((W) => {
        W.disabled = !0;
      }),
        z && (z.textContent = z.matches(".danger") ? "Excluindo…" : "Salvando…"));
      try {
        (await V(w), r.open && r.firstChild === M && y());
      } catch (W) {
        if (
          (M.removeAttribute("aria-busy"),
          R.forEach((F) => {
            F.disabled = !1;
          }),
          z && (z.textContent = X),
          r.firstChild !== M)
        )
          return;
        let de = a("#panel [role=alert]");
        ((de.textContent =
          "Não foi possível salvar. Verifique a conexão e recarregue para sincronizar."),
          de.scrollIntoView({ block: "nearest" }));
      }
    }
    const campanhas = prepararCampanhas({
      animarAba, painel: pagina, portal: o, sair: sairCampanhas, arquivo: B, estado: () => s, escapar: ce, icone: re, seletor,
    });
    function sairCampanhas(limparRota = true) {
      if (pagina.hidden) return;
      pagina.hidden = true;
      document.title = tituloPortal;
      campanhas.encerrar();
      o.classList.remove("em-campanhas");
      navCampanhas.removeAttribute("aria-current");
      o.scrollTop = 0;
      if (limparRota && location.hash === "#campanhas")
        history.replaceState(history.state, "", location.pathname + location.search);
    }
    function abrirCampanhas() {
      if (o.hidden || s.blocked) return;
      if (location.hash !== "#campanhas") history.pushState(history.state, "", "#campanhas");
      o.classList.add("em-campanhas");
      navCampanhas.setAttribute("aria-current", "page");
      document.title = "Campanhas – Arquivos de Agentes";
      pagina.hidden = false;
      campanhas.iniciar();
    }
    function rotaCampanhas() {
      if (location.hash === "#campanhas") {
        if (pagina.hidden) abrirCampanhas();
      } else if (!pagina.hidden) {
        if (!campanhas.descartar()) {
          history.pushState(history.state, "", "#campanhas");
          return;
        }
        sairCampanhas(false);
        o.querySelector(".brand").focus({ preventScroll: true });
      }
    }
    B.ready.then(rotaCampanhas);
    addEventListener("hashchange", rotaCampanhas);
    const mostrarDocumento = prepararDocumentos({ painel: r, portal: o, abrir: P, arquivo: B });
    const { Dd } = criarGuia({ U, re });
    const menu = a('#portal .burger');
    menu.setAttribute('aria-haspopup', 'dialog');
    menu.setAttribute('aria-controls', 'panel');
    menu.setAttribute('aria-expanded', 'false');
    r.addEventListener('close', () => {
      if (!r.open || !r.classList.contains('side')) menu.setAttribute('aria-expanded', 'false');
    });
    ((o.onclick = (w) => {
      let y = w.target.closest("[data-route]")?.dataset.route;
      if (!y) return;
      let [M, z] = y.split(":");
      if (!pagina.hidden && ["games", "home", "news", "files", "new", "agent", "slotimp", "arqimportar"].includes(M)) {
        if (!campanhas.descartar()) return;
        if (M !== "games") sairCampanhas();
        if (M === "home") o.querySelector(".brand").focus({ preventScroll: true });
      }
      if (M === "guia") {
        P("Como jogar", Dd(z));
        let X = r.querySelector(".guia h3") || r.querySelector("#panelTitle");
        ((X.tabIndex = -1), X.focus({ preventScroll: !0 }));
        return;
      }
      if (M === "close" && r.matches(Or)) return ba(r);
      if (
        (M !== "audio" && r.close(),
        ["files", "new", "agent", "slotimp", "arqimportar"].includes(M))
      )
        ((o.hidden = !0),
          (t.inert = !1),
          M === "agent" && B.openAgent(y.slice(6)),
          M === "new" && B.newAgent(),
          M === "slotimp" && B.importFile(),
          M === "arqimportar" && B.importCode(),
          M === "files" && (B.showArchive(), a("#archiveTitle").focus({ preventScroll: !0 })));
      else if (M === "home") o.scrollTo({ top: 0, behavior: je.matches || i.still ? "instant" : "smooth" });
      else if (M === "menu") {
        menu.setAttribute("aria-expanded", "true");
        P(
          "Menu",
          Cs + U("guia", re("guia") + "Como jogar") + U("import", re("import") + "Importar ficha") +
            U("audio", m(!0), "menu-sound") +
            (!l && s.status?.settings.signup ? U("signup", "Criar conta") : ""),
        );
      } else if (M === "news")
        (a("#bulletins").focus({ preventScroll: !0 }),
          a("#bulletins").scrollIntoView({
            block: "start",
            behavior: je.matches || i.still ? "instant" : "smooth",
          }));
      else if (M === "audio") A();
      else if (M === "import")
        P(
          "Importar ficha",
          '<div class="choice-list">' +
            U("slotimp", re("import") + "Importar JSON") +
            U("arqimportar", re("files") + "Importar por código") +
            "</div>",
        );
      else if (M === "settings")
        (P(
          "Preferências do site",
          `<label><input type="checkbox" id="fx" aria-describedby="fx-status" ${i.still ? "" : "checked"}> Efeitos visuais</label><p id="fx-status"><span id="fx-site">${i.still ? "Ative para ver as animações entre seções." : "As animações entre seções estão ativadas."}</span><span id="fx-system">O dispositivo está com movimento reduzido. Para ver as animações, desative essa opção nas configurações de acessibilidade do dispositivo e mantenha os efeitos visuais ligados aqui.</span></p>${U("audio", g())}${l ? `<form><label>Nome de exibição<input name="displayName" maxlength="36" value="${ce(i.displayName)}"></label><label>Foto de perfil<input type="file" accept="image/jpeg,image/webp,image/png"></label><button class="primary">Salvar perfil</button></form>` : ""}`,
        ),
          l &&
            (a("#panel form").onsubmit = async (X) => {
              X.preventDefault();
              let R = X.target,
                W = R.querySelector("[type=file]").files[0],
                de = { displayName: R.elements.displayName.value.trim() };
              if (W)
                try {
                  if (W.size > 5 * 1024 * 1024) throw Error();
                  let F = await createImageBitmap(W),
                    Xe = document.createElement("canvas");
                  Xe.width = Xe.height = 128;
                  let Aa = Math.min(F.width, F.height);
                  (Xe.getContext("2d").drawImage(
                    F,
                    (F.width - Aa) / 2,
                    (F.height - Aa) / 2,
                    Aa,
                    Aa,
                    0,
                    0,
                    128,
                    128,
                  ),
                    F.close(),
                    (de.photo = Xe.toDataURL("image/jpeg", 0.8)));
                } catch {
                  R.isConnected &&
                    (a("#panel [role=alert]").textContent = "Selecione uma imagem válida de até 5 MB.");
                  return;
                }
              R.isConnected && r.open && N(de, () => r.close());
            }));
      else if (M === "books") an(P, r);
      else if (M === "games") abrirCampanhas();
      else if (["privacy", "terms", "credits"].includes(M)) mostrarDocumento(M);
      else if (M === "account" || M === "signup") {
        let X = new CustomEvent("account-open", { cancelable: !0, detail: { signup: M === "signup" } });
        window.dispatchEvent(X) &&
          P("Conta", "O serviço de contas ainda não está disponível. Tente novamente.");
      }
      M === "audio" &&
        r.open &&
        r.contains(w.target) &&
        (w.target.closest("button").innerHTML = m(r.classList.contains("side")));
    }),
      (r.onchange = (w) => {
        w.target.id === "fx" && N({ still: !w.target.checked }, () => r.close());
      }),
      setTimeout(() => {
        s.status === void 0 && ((s.status = null), p());
      }, 12e3));
  })();
}
