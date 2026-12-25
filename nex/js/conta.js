function iniciarConta({ B, re }) {
  function Pe(e, a, o = "") {
    return Object.assign(document.createElement(e), { textContent: a, className: o });
  }
  function Td(e = {}, a = "") {
    let o = Pe("section", "", "op-pause"),
      t = e.ends || e.eta;
    if (
      (o.append(
        Pe("i", "", "op-seal"),
        Pe("strong", "ARQUIVOS DE AGENTES"),
        Pe("small", "SISTEMA TEMPORARIAMENTE INDISPONÍVEL"),
        Pe("h1", e.title || "Sistema em manutenção"),
        Pe("p", e.body || "O acesso aos arquivos está temporariamente interrompido."),
      ),
      e.reason && o.append(Pe("p", e.reason, "op-reason")),
      e.progress != null &&
        o.append(
          Object.assign(Pe("progress", ""), { max: 100, value: e.progress }),
          Pe("small", e.progress + "% concluído"),
        ),
      t &&
        (o.append(
          Pe(
            "p",
            (e.ends ? "Reabertura programada para " : "Previsão de retorno em ") +
              new Date(t).toLocaleString("pt-BR"),
          ),
        ),
        e.countdown))
    ) {
      let r = function () {
          let i = Math.max(0, Math.ceil((Date.parse(t) - Date.now()) / 1e3));
          ((s.textContent = [Math.floor(i / 3600), Math.floor(i / 60) % 60, i % 60]
            .map((n) => String(n).padStart(2, "0"))
            .join(":")),
            i &&
              setTimeout(() => {
                s.isConnected && r();
              }, 1e3));
        },
        s = Pe("time", "");
      (o.append(s), r());
    }
    return (a && o.append(Pe("small", a)), o);
  }
  function Nl(e, a) {
    let o = Pe("section", "", "op-message op-" + e.mode);
    return (
      o.append(Pe("strong", e.title), Pe("p", e.body)),
      a && o.append(Object.assign(Pe("button", "Dispensar"), { onclick: a, type: "button" })),
      o
    );
  }
  function zd() {
    let e = Pe("div", "", "op-messages");
    iniciarAvisosFicha(e, re);
    document.body.append(e);
    let a = new Map(),
      o = new Set();
    return function (r, s) {
      let i = r.map((n) => s + ":" + n.id);
      for (let [n, c] of a) i.includes(n) || (c.remove(), a.delete(n));
      for (let [n, c] of r.entries()) {
        let l = i[n];
        if (o.has(l) || a.has(l)) continue;
        try {
          if (sessionStorage.getItem(l)) continue;
        } catch {}
        let u = () => {
            o.add(l);
            try {
              sessionStorage.setItem(l, "1");
            } catch {}
            (a.get(l)?.remove(), a.delete(l));
          },
          f = Nl(c, u);
        if (c.mode === "modal") {
          if (document.querySelector("dialog[open]")) continue;
          let Q = Pe("dialog", "", "op-bulletin");
          (Q.append(f), (Q.oncancel = u), document.body.append(Q), a.set(l, Q), Q.showModal());
        } else
          (f.setAttribute("role", "status"),
            e.append(f),
            a.set(l, f),
            c.mode === "toast" && setTimeout(u, 15e3));
      }
    };
  }
  function ns(e, a) {
    return e === a
      ? !0
      : !e || !a || typeof e != "object" || typeof a != "object"
        ? !1
        : Array.isArray(e) === Array.isArray(a) &&
          Object.keys(e).length === Object.keys(a).length &&
          Object.keys(e).every((o) => Object.hasOwn(a, o) && ns(e[o], a[o]));
  }
  function Vl(e, a) {
    let { slots: o, ...t } = a,
      r = new Map(e.slots.map((l) => [l.id, l])),
      s = o.map((l) => l.id),
      i = Object.create(null);
    for (let l of o) {
      let u = r.get(l.id) || {},
        f = Object.keys(u).filter((g) => !Object.hasOwn(l, g)),
        Q = Object.fromEntries(Object.entries(l).filter(([g, m]) => !ns(u[g], m)));
      (f.length || Object.keys(Q).length) && (i[l.id] = { set: Q, remove: f });
    }
    let { slots: n, ...c } = e;
    return !Object.keys(i).length &&
      ns(t, c) &&
      ns(
        s,
        n.map((l) => l.id),
      )
      ? null
      : { meta: t, order: s, updates: i };
  }
  async function Od(e, a, o, t) {
    const enviar = (payload, parcial) => e("live", {
      expected_version: a, payload, parcial, resumos: B.resumosMesa(t.slots),
    });
    let r = () => enviar(t, false);
    if (!a || !o) return r();
    let s = Vl(o, t);
    if (!s) return { version: a };
    if (s.order.every((i) => s.updates[i]?.set.id === i) || JSON.stringify(s).length > 55e5) return r();
    try {
      return await enviar(s, true);
    } catch (i) {
      if (!["PGRST202","42883"].includes(i?.code)) throw i;
      return r();
    }
  }
  var wi = "nex:arquivo-confirmado:v1";
  function Io(e, a, o) {
    try {
      !e || !o || !a
        ? sessionStorage.removeItem(wi)
        : sessionStorage.setItem(wi, JSON.stringify({ owner: e, version: a, document: o }));
    } catch {}
  }
  async function Rd(e, a) {
    let o;
    try {
      o = JSON.parse(sessionStorage.getItem(wi));
    } catch {}
    if (
      o?.owner === a &&
      Number.isInteger(o.version) &&
      o.version > 0 &&
      Array.isArray(o.document?.slots) &&
      o.document.slots.length
    )
      try {
        let t = await e("cached_read", { known_version: o.version, owner_id: a });
        if (!t.unchanged) return t;
        if (t.version === o.version) return o;
      } catch (t) {
        if (t?.code !== "PGRST202") throw t;
      }
    return e("read");
  }
  (function () {
    var a = {
      url: "https://odwnsrppcdyedcbivdcy.supabase.co",
      key: "sb_publishable_Y6LVGArmBTjGNyx7fVTjeQ_hM6K4Sng",
    };
    a.key &&
      o(
        window.supabase.createClient(a.url, a.key, {
          auth: { flowType: "pkce", storageKey: "op-account-auth-v1" },
        }),
      );
    async function o(t) {
      await B.ready;
      let r = document.createElement("button");
      ((r.id = "op-account-open"), (r.type = "button"), (r.textContent = "Entrar"));
      let s = document.createElement("dialog");
      ((s.id = "op-account-dialog"), s.setAttribute("aria-labelledby", "op-account-title"));
      let i = document.createElement("div");
      ((i.id = "op-maintenance"), (i.hidden = !0));
      let n = zd(),
        c = R("div");
      c.className = "op-actions";
      let l = R("small");
      l.setAttribute("role", "status");
      let u = R("div");
      (i.append(u, c, l),
        document.querySelector("#archive .archive-tools-top").append(r),
        document.body.append(i, s));
      let f,
        Q = null,
        g = null,
        m = !1,
        h = !1,
        A = null,
        P = !1,
        E = null,
        p = 0,
        b,
        q = null,
        C = 0,
        V = "",
        S = !1,
        $ = {},
        N = null,
        L,
        w,
        y = "",
        M = Promise.resolve();
      function z(I) {
        let j = M.then(() => jd(I));
        return ((M = j.catch(() => {})), j);
      }
      let X = (I) => "op-account-draft-v1:" + I;
      function R(I, j) {
        return Object.assign(document.createElement(I), { textContent: j || "" });
      }
      function W(I, j) {
        let H = R("button", I);
        return (
          (H.type = "button"),
          H.addEventListener("click", async () => {
            H.disabled = !0;
            try {
              await j();
            } catch (me) {
              F(de(me));
            } finally {
              H.disabled = !1;
            }
          }),
          H
        );
      }
      function de(I) {
        return I?.code === "P0001"
          ? I.message
          : I?.code === "22023"
            ? "O arquivo está maior do que o limite da conta. Exporte o JSON para guardar uma cópia."
            : I?.code === "42501"
              ? "Acesso indisponível. Confira a conta e o estado de manutenção."
              : I?.code === "invalid_credentials"
                ? "E-mail ou senha incorretos."
                : I?.code === "email_not_confirmed"
                  ? "Confira o e-mail para confirmar a conta antes de entrar."
                  : I?.status === 429 || I?.code === "over_email_send_rate_limit"
                    ? "Limite de envios atingido. Aguarde antes de tentar novamente."
                    : I?.code === "weak_password"
                      ? "O servidor recusou esta senha. " + senhaNova.ajuda
                      : I?.code === "email_address_invalid"
                        ? "Confira o endereço de e-mail."
                        : I?.code === "signup_disabled"
                          ? "Cadastros temporariamente indisponíveis."
                          : I?.code === "email_address_not_authorized"
                            ? "O envio de e-mails ainda não está configurado no site."
                            : "Não foi possível concluir. Verifique a conexão e tente novamente.";
      }
      function F(I) {
        V = I;
        let j = s.querySelector("[role=status]");
        j && (j.textContent = I);
      }
      async function Xe(I, j) {
        let { data: H, error: me } = await t.rpc("op_account_" + I, j);
        if (me) throw me;
        return H;
      }
      function Aa() {
        if (!h || S) i.hidden = !0;
        else {
          i.hidden && (B.flush(), B.blockSheetDialog());
          let I = A
              ? "Há alterações não sincronizadas. Exporte o rascunho em Minha conta."
              : g
                ? "Não há alterações da conta aguardando envio neste dispositivo."
                : "As fichas locais dependem do armazenamento deste navegador. A sincronização da conta não foi verificada.",
            j = JSON.stringify([N, I]);
          (j !== y && (u.replaceChildren(Td(N || {}, I)), (y = j)), (i.hidden = !1));
        }
        for (let I of [
          document.getElementById("portal"),
          document.getElementById("archive"),
          document.querySelector(".stage"),
        ])
          I &&
            (i.hidden
              ? I.hasAttribute("data-op-was-inert") &&
                ((I.inert = I.getAttribute("data-op-was-inert") === "true"),
                I.removeAttribute("data-op-was-inert"))
              : (I.hasAttribute("data-op-was-inert") || I.setAttribute("data-op-was-inert", String(I.inert)),
                (I.inert = !0)));
        ((r.textContent = Q ? "Minha conta" : "Entrar"),
          (r.hidden = !i.hidden),
          window.dispatchEvent(
            new CustomEvent("portal-state", {
              detail: { user: Q, scope: g, blocked: !i.hidden, status: gt, db: t },
            }),
          ));
      }
      let ds = 0,
        gt,
        cs = 0;
      async function Yt() {
        cs = Date.now();
        let I = ++ds,
          j = performance.now(),
          H = await Xe("status").catch((er) => {
            throw (I === ds && ((gt = null), Aa()), er);
          });
        if (I !== ds) return;
        H.blocked &&
          Q &&
          (B.flush(),
          g &&
            (Io(null), (E = null), (g = null), (window.nexPlayerName = ""), B.switchTo(null, f), (f = null)),
          (A = null),
          (P = !1),
          (Q = null),
          C++,
          await t.auth.signOut({ scope: "local" }),
          F("Sessão encerrada. Entre novamente."),
          s.open && Ra());
        let me =
          h !== H.maintenance ||
          m !== H.admin ||
          S !== (H.bypass ?? H.admin) ||
          $.signup !== H.settings?.signup ||
          $.reports !== H.settings?.reports;
        ((gt = H),
          (gt.slow = performance.now() - j > 3500),
          (m = !!H.admin),
          (h = !!H.maintenance),
          (S = H.bypass ?? m),
          ($ = H.settings || {}),
          (window.OP_SITE = $),
          (N = H.plan),
          clearTimeout(L),
          clearTimeout(w));
        let Ae = Date.parse(N?.starts) - Date.now();
        Ae > 0 &&
          Ae <= 9e4 &&
          !h &&
          ((L = setTimeout(
            () => {
              (B.flush(), ua());
            },
            Math.max(0, Ae - 3500),
          )),
          (w = setTimeout(() => ro().catch(() => {}), Ae + 250)));
        let so = Date.parse(N?.ends) - Date.now();
        (h && so > 0 && so <= 9e4 && (w = setTimeout(() => ro().catch(() => {}), so + 250)), Aa());
        let fe = [...(H.notices || [])];
        (Q &&
          $.welcome &&
          fe.push({ id: "welcome-" + $.version, title: "Boas-vindas", body: $.welcome, mode: "toast" }),
          n(i.hidden ? fe : [], Q?.id || "guest"),
          (c.lastChild.textContent = Q ? "Minha conta" : "Acesso administrativo"),
          s.open &&
            me &&
            (Q || (Oa === "signup" && !s.querySelector("button[type=submit]:disabled"))) &&
            Ra());
      }
      function ls(I) {
        Xe("event", { event_name: I }).catch(() => {});
      }
      function kd(I) {
        try {
          let j = JSON.parse(localStorage.getItem(X(I)));
          return j && Number.isInteger(j.version) && Array.isArray(j.data?.slots) ? j : null;
        } catch {
          return null;
        }
      }
      function ms(I, j) {
        try {
          if (j) {
            let H = j.dataJSON ?? JSON.stringify(j.data);
            localStorage.setItem(X(I), '{"version":' + JSON.stringify(j.version) + ',"data":' + H + "}");
          } else localStorage.removeItem(X(I));
        } catch {
          j && F("Sem espaço neste navegador. Exporte o JSON antes de fechar.");
        }
      }
      window.OP_ACCOUNT_DRAFT = (I, j) => {
        I !== g ||
          !Q ||
          Q.id !== I ||
          ((A = { version: p, dataJSON: j }), ms(I, A), clearTimeout(b), P || (b = setTimeout(ua, 900)));
      };
      async function ua() {
        if ((clearTimeout(b), q)) return (await q, A && !P ? ua() : void 0);
        if (!Q || !A || P || !g || (h && !S)) return;
        if (navigator.onLine === !1) return F("Offline. Envio pendente até a reconexão.");
        let I = Q.id,
          j = A,
          H = C;
        q = (async () => {
          try {
            let me = j.dataJSON ? JSON.parse(j.dataJSON) : j.data,
              Ae = await Od(Xe, p, E, me);
            if (H !== C) return;
            if (Ae?.conflict) {
              ((P = !0),
                ls("conflict"),
                F(
                  "Outra sessão salvou antes. Seu rascunho foi preservado. Baixe o JSON antes de recarregar a versão da conta.",
                ),
                s.open && Ra());
              return;
            }
            if (!Number.isInteger(Ae?.version)) throw new Error("invalid save response");
            ((E = me),
              p !== Ae.version && Io(I, Ae.version, me),
              (p = Ae.version),
              A === j && (A = null),
              A && (A.version = p),
              ms(I, A),
              F(A ? "Salvando…" : "Fichas salvas na conta."));
          } catch (me) {
            H === C && (ls("sync_error"), F(de(me) + " Suas alterações ainda não foram enviadas."));
          }
        })();
        try {
          await q;
        } finally {
          q = null;
        }
      }
      // Uma edição autorizada pode ter atualizado a versão na nuvem.
      // Só trocamos o arquivo com o portal aberto e sem rascunhos locais.
      B.atualizarConta = async (conta) => {
        const sessao = C;
        const livre = () => g === conta && Q?.id === conta && C === sessao &&
          !A && !P && !q && !kd(conta) && !document.querySelector("#portal").hidden;
        if (A || q) await ua();
        if (!livre()) return false;
        const atual = await Xe("read");
        if (!livre()) return false;
        if (atual.version > p && atual.document) {
          B.switchTo(g, atual.document);
          E = structuredClone(atual.document);
          p = atual.version;
          Io(g, p, E);
          F("Fichas atualizadas.");
        }
        return true;
      };
      function us(I, j = "fichas-da-conta.json") {
        let H = URL.createObjectURL(new Blob([JSON.stringify(I, null, 2)], { type: "application/json" }));
        (Object.assign(document.createElement("a"), { href: H, download: j }).click(),
          setTimeout(() => URL.revokeObjectURL(H), 1e3));
      }
      async function jd(I) {
        let j = I?.user || null;
        if ((j || Io(null), (j?.id || null) === (Q?.id || null) && (!j || g === j.id))) {
          await Yt();
          return;
        }
        j && Q && Q.id !== j.id && Io(null);
        let H = ++C;
        if (
          (clearTimeout(b),
          B.flush(),
          g &&
            ((g = null),
            (A = null),
            (P = !1),
            (p = 0),
            (window.nexPlayerName = ""),
            B.switchTo(null, f),
            (f = null)),
          (E = null),
          (Q = j),
          (gt = void 0),
          Aa(),
          (m = !1),
          (V = ""),
          s.open && Ra(),
          await Yt(),
          H === C)
        ) {
          if (Q && (!h || S)) {
            let me = await Rd(Xe, Q.id);
            if (H !== C) return;
            (B.flush(),
              (f = B.snapshot()),
              (E = me.document ? structuredClone(me.document) : null),
              (p = me.version),
              me.owner || Io(Q.id, p, E));
            let Ae = kd(Q.id);
            ((P = !!Ae && Ae.version !== p),
              (A = Ae),
              (g = Q.id),
              (window.nexPlayerName = String(Q.user_metadata?.player_name || "")
                .trim()
                .slice(0, 36)),
              B.switchTo(g, Ae?.data || me.document || B.fresh()),
              P && ls("conflict"),
              A && !P && ua(),
              F(
                P
                  ? "Há um rascunho local e uma versão mais recente na conta. Exporte o rascunho antes de recarregar."
                  : "Fichas da conta abertas.",
              ));
          }
          (Aa(), s.open && Ra());
        }
      }
      let Oa = "login",
        ps = "https://arquivosdeagente.github.io/arquivosdeagentes/",
        yi = location.protocol === "file:",
        Qs = yi ? ps : location.origin + location.pathname,
        $i;
      async function Ld(I) {
        $i ??= window.supabase.createClient(a.url, a.key, {
          auth: {
            flowType: "implicit",
            storageKey: "op-recovery-request",
            persistSession: !1,
            autoRefreshToken: !1,
            detectSessionInUrl: !1,
          },
        });
        let j = yi || Qs === ps ? ps + "recuperar.html" : new URL("?painel=recuperar", location.href).href,
          { error: H } = await $i.auth.resetPasswordForEmail(I, { redirectTo: j });
        if (H) throw H;
      }
      function Ra() {
        let I = s.open ? s.querySelector("input[type=email]")?.value : "";
        Q && (Oa = "login");
        let j = Oa === "signup",
          H = Oa === "recovery";
        s.replaceChildren();
        let me = W("", () => s.close());
        ((me.innerHTML = re("close")), me.setAttribute("aria-label", "Fechar"), (me.className = "op-close"));
        let Ae = R("h2", Q ? "Minha conta" : H ? "Recuperar senha" : j ? "Criar conta" : "Entrar na conta");
        Ae.id = "op-account-title";
        s.classList.toggle("auth-view", !Q);
        let so = R("div");
        ((so.className = "window-heading"), so.append(Ae, me), s.append(so));
        let fe = R("section"),
          er = R("p", V);
        if ((er.setAttribute("role", "status"), s.append(fe, er), !Q)) {
          let vs = function (qe, Vo) {
              No.append(
                W(qe, () => {
                  Z.querySelector("button[type=submit]:disabled") ||
                    ((Oa = Vo),
                    (V = ""),
                    Ra(),
                    s
                      .querySelector("input[autocomplete=nickname], input[type=email], .op-auth-links button")
                      ?.focus());
                }),
              );
            },
            Z = R("form"),
            Ee = Object.assign(R("input"), {
              type: "email",
              required: !0,
              autocomplete: "email",
              maxLength: 254,
            });
          Ee.placeholder = "seu@email.com";
          Ee.value = I || "";
          let fs = R("label", "E-mail");
          fs.append(Ee);
          let No = R("div");
          if (
            ((No.className = "op-auth-links"),
            j || H
              ? vs(H ? "Voltar para entrar" : "Entrar", "login")
              : (vs("Esqueceu sua senha?", "recovery"), vs("Cadastre-se", "signup")),
            H)
          ) {
            let qe = R("button", "Enviar link de recuperação");
            ((qe.type = "submit"),
              Z.append(
                R("p", "Informe o e-mail da sua conta para receber o link de redefinição de senha."),
                fs,
                qe,
                No,
              ),
              Z.addEventListener("submit", async (Vo) => {
                if ((Vo.preventDefault(), !qe.disabled)) {
                  ((qe.disabled = !0), (Ee.readOnly = !0), F("Solicitando link…"));
                  try {
                    (await Ld(Ee.value.trim()),
                      s.open &&
                        Z.isConnected &&
                        F(
                          "Se houver uma conta com esse e-mail, você receberá um link para redefinir a senha.",
                        ));
                  } catch (ar) {
                    s.open && Z.isConnected && F(de(ar));
                  } finally {
                    ((qe.disabled = !1), (Ee.readOnly = !1));
                  }
                }
              }),
              fe.append(Z));
            return;
          }
          if (j && (h || $.signup === !1)) {
            fe.append(R("p", "Novos cadastros estão temporariamente indisponíveis."), No);
            return;
          }
          let Pa = Object.assign(R("input"), {
              type: "password",
              required: !0,
              autocomplete: j ? "new-password" : "current-password",
              minLength: j ? 8 : 1,
              maxLength: 128,
            }),
            bt = R("div");
          ((bt.className = "op-password"), (Pa.id = "op-password"));
          Pa.placeholder = j ? "8 ou mais caracteres" : "Sua senha";
          let Mi = R("label", "Senha");
          Mi.htmlFor = Pa.id;
          let io = R("button");
          ((io.type = "button"), io.setAttribute("aria-controls", Pa.id));
          let gs = (qe) => {
            ((Pa.type = qe ? "text" : "password"),
              (io.textContent = qe ? "Ocultar" : "Mostrar"),
              io.setAttribute("aria-label", io.textContent + " senha"));
          };
          (gs(!1), io.addEventListener("click", () => gs(Pa.type === "password")), bt.append(Mi, Pa, io));
          let no = R("button", j ? "Criar conta" : "Entrar");
          if (j) {
            senhaNova.configurar(Pa);
            let qe = R("small", senhaNova.ajuda + " Enviaremos a confirmação por e-mail.");
            ((qe.id = "op-password-help"), Pa.setAttribute("aria-describedby", qe.id), bt.append(qe));
          }
          const playerField = R("label", "Nome do jogador"),
            playerInput = Object.assign(R("input"), {
              required: true,
              maxLength: 36,
              autocomplete: "nickname",
              placeholder: "Seu nome ou apelido",
              pattern: ".*[^ ]+.*",
            });
          if (j) {
            playerField.append(playerInput, R("small", "Esse nome ficará fixo nas suas fichas."));
            Z.append(playerField);
          }
          if (!j) {
            let forgot = No.firstElementChild;
            forgot.className = "forgot";
            bt.append(forgot);
          }
          No.prepend(document.createTextNode(j ? "Já tem uma conta? " : "Ainda não tem conta? "));
          ((no.type = "submit"),
            Z.append(fs, bt, no, No),
            Z.addEventListener("submit", async (qe) => {
              if ((qe.preventDefault(), no.disabled)) return;
              const playerName = playerInput.value.trim();
              if (j && !playerName) return F("Informe o nome do jogador.");
              if (j && !senhaNova.validar(Pa)) return Pa.reportValidity();
              ((no.disabled = !0), (Ee.readOnly = !0), gs(!1));
              let Vo = j,
                ar = Ee.value.trim(),
                bs = { email: ar, password: Pa.value };
              F(Vo ? "Solicitando cadastro…" : "Entrando…");
              try {
                if (Vo) {
                  if (!$.signup) {
                    if ((await Yt(), !s.open || !Z.isConnected || Oa !== "signup")) return;
                    if (!$.signup || h) {
                      F("Não foi possível iniciar o cadastro. Tente novamente mais tarde.");
                      return;
                    }
                  }
                  let { data: co, error: or } = await t.auth.signUp({
                    ...bs,
                    options: {
                      emailRedirectTo: Qs,
                      data: { player_name: playerName, full_name: playerName },
                    },
                  });
                  if (or) throw or;
                  if (co.session) return await z(co.session);
                  if (!s.open || !Z.isConnected) return;
                  (F(
                    "Se o endereço puder ser cadastrado, você receberá um link para confirmar. Confira também o spam. Depois, volte para entrar.",
                  ),
                    playerField.remove(),
                    bt.remove(),
                    no.remove());
                  let Fd = W("Reenviar confirmação", async () => {
                    let { error: Ii } = await t.auth.resend({
                      type: "signup",
                      email: ar,
                      options: { emailRedirectTo: Qs },
                    });
                    if (Ii) throw Ii;
                    Z.isConnected && F("Se a confirmação estiver pendente, confira seu e-mail.");
                  });
                  Z.insertBefore(Fd, No);
                } else {
                  let { error: co, data: or } = await t.auth.signInWithPassword(bs);
                  if (co) throw co;
                  await z(or.session);
                }
              } catch (co) {
                F(de(co));
              } finally {
                ((Pa.value = ""), (bs.password = ""), (Ee.readOnly = !no.isConnected), (no.disabled = !1));
              }
            }),
            fe.append(Z));
          return;
        }
        (fe.append(R("p", Q.email || "Conta autenticada")),
          $.version && fe.append(R("small", "Versão " + $.version)),
          m &&
            h &&
            (S
              ? fe.append(
                  W("Reabrir site", async () => {
                    if (!confirm("Encerrar a manutenção e liberar o acesso para todos?")) return;
                    let { data: Z, error: Ee } = await t.rpc("op_dev", { op: "reopen", p: {} });
                    if (Ee || !Z?.ok)
                      return F(
                        Z?.error ||
                          "Não foi possível reabrir. Confira a permissão de manutenção e o segundo fator na Central DEV.",
                      );
                    (await ro(),
                      F(
                        h
                          ? "A manutenção continua ativa. Verifique a Central DEV."
                          : "Site reaberto para todos.",
                      ));
                  }),
                )
              : fe.append(R("p", "Para reabrir o site, entre na Central DEV e confirme o segundo fator."))),
          m &&
            fe.append(
              W("Abrir central DEV", async () => {
                if ((B.flush(), await ua(), A)) return F("Resolva a sincronização antes de sair.");
                try {
                  let Z = getComputedStyle(document.documentElement);
                  sessionStorage.setItem(
                    "op-palette",
                    JSON.stringify(["--accent", "--accent-hi"].map((Ee) => Z.getPropertyValue(Ee).trim())),
                  );
                } catch {}
                location.assign(h ? "?painel=dev#plan" : "?painel=dev");
              }),
            ),
          $.reports &&
            !h &&
            fe.append(
              W("Denunciar ficha pública", async () => {
                let Z = prompt("Código público da ficha")?.trim().toUpperCase();
                if (!Z) return;
                let Ee = prompt("Descreva o problema (5 a 1000 caracteres)")?.trim();
                if (Ee) {
                  if (!/^[A-Z0-9]{10}$/.test(Z) || Ee.length < 5 || Ee.length > 1e3)
                    return F("Confira o código e a descrição.");
                  try {
                    (await Xe("event", { event_name: "report", details: { code: Z, reason: Ee } }),
                      F("Denúncia enviada para análise."));
                  } catch {
                    F("Confira se a ficha é pública e se já existe uma denúncia sua em aberto.");
                  }
                }
              }),
            ),
          g &&
            fe.append(
              W("Uso da conta e sincronização", () => {
                let Ee = (new Blob([JSON.stringify(B.snapshot())]).size / 1e6).toLocaleString("pt-BR", {
                  maximumFractionDigits: 3,
                });
                F(
                  "Arquivo local ≈ " +
                    Ee +
                    " MB (limite de envio de 6 MB) • Versão " +
                    p +
                    " • " +
                    (P ? "Conflito" : A ? "Envio pendente" : "Sem envios pendentes") +
                    " • " +
                    (navigator.onLine ? "Conectado" : "Offline"),
                );
              }),
            ),
          g && h && !S
            ? A && fe.append(W("Exportar rascunho", () => us(B.snapshot(), "rascunho-da-conta.json")))
            : g &&
              (f?.slots.length &&
                fe.append(
                  W("Copiar fichas deste navegador para a conta", () => {
                    if (f) {
                      if ($.maximum && f.slots.length + B.snapshot().slots.length > $.maximum)
                        return F("A cópia excederia o limite de fichas da conta.");
                      if (confirm("Copiar as fichas locais para a conta sem apagar os originais?")) {
                        let Z = B.copyFrom(f);
                        F(Z + " ficha(s) copiada(s).");
                      }
                    }
                  }),
                ),
              fe.append(
                W("Salvar agora", async () => {
                  (B.flush(), await ua(), A || F("Nenhuma alteração pendente."));
                }),
              ),
              B.agents().length && fe.append(W("Exportar fichas da conta", () => us(B.snapshot()))),
              P &&
                fe.append(
                  W("Exportar rascunho e carregar versão da conta", async () => {
                    if (!confirm("Baixar seu rascunho em JSON e abrir a versão que já está na conta?"))
                      return;
                    let Z = await Xe("read");
                    (us(B.snapshot(), "rascunho-da-conta.json"),
                      (A = null),
                      (P = !1),
                      (E = Z.document ? structuredClone(Z.document) : null),
                      (p = Z.version),
                      Io(g, p, E),
                      ms(g, null),
                      B.switchTo(g, Z.document || B.fresh()),
                      Ra(),
                      F("Versão da conta carregada."));
                  }),
                )),
          h && !S && fe.append(R("p", "O site está em manutenção.")),
          fe.append(
            W("Sair", async () => {
              if ((B.flush(), await ua(), A))
                return F(
                  "Ainda há alterações não enviadas. Exporte o JSON e resolva a sincronização antes de sair.",
                );
              let { error: Z } = await t.auth.signOut({ scope: "local" });
              if (Z) throw Z;
              (await z(null), F("Você saiu da conta."));
            }),
          ));
      }
      let Wt = () => {
        (Ra(), s.open || s.showModal());
      };
      (s.addEventListener("close", () => {
        let I = s.querySelector("#op-password");
        (I && (I.value = ""), (Oa = "login"), Q || (V = ""));
      }),
        window.addEventListener("account-open", (I) => {
          (I.preventDefault(), (Oa = I.detail?.signup === !0 ? "signup" : "login"), Wt());
        }),
        r.addEventListener("click", Wt),
        location.hash === "#conta" && Wt(),
        c.append(
          W("Verificar disponibilidade", async () => {
            l.textContent = "Verificando…";
            try {
              (await ro(),
                (l.textContent = "Última verificação • " + new Date().toLocaleTimeString("pt-BR")));
            } catch {
              l.textContent = "Falha na conexão. Tente novamente.";
            }
          }),
          W("Acesso administrativo", Wt),
        ),
        t.auth.onAuthStateChange((I, j) => {
          ["INITIAL_SESSION", "SIGNED_OUT", "SIGNED_IN", "USER_UPDATED"].includes(I) &&
            setTimeout(() => z(j).catch((H) => F(de(H))), 0);
        }));
      async function ro() {
        if ((await Yt(), g && !h && A && !P && (await ua()), Q && !g && (!h || S))) {
          let { data: I } = await t.auth.getSession();
          I.session && (await z(I.session));
        }
      }
      function _d() {
        if (document.hidden || !navigator.onLine) return;
        let I = h || A ? 3e4 : 12e4;
        Date.now() - cs >= I && ro().catch(() => {});
      }
      (setInterval(_d, 15e3),
        addEventListener("online", () => {
          ro().catch(() => {});
        }),
        document.addEventListener("visibilitychange", () => {
          document.visibilityState === "visible"
            ? Date.now() - cs >= 3e4
              ? ro().catch(() => {})
              : A && !h && ua()
            : g && (B.flush(), ua());
        }));
    }
  })();
}
