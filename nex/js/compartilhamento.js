function criarCompartilhamento({ T, Zi, Ye, d, v, pe, xe, x, he, G }) {
  const rotulos = { priv: "Privada", leitura: "Somente leitura", colaborar: "Leitura e edição" };
  const acesso = (info) => !info?.publica ? "priv" : info.somenteLeitura ? "leitura" : "colaborar";
  const leitor = (info) => !info?.chave && acesso(info) === "leitura";
  const avisoLeitura = "Somente leitura. Suas alterações ficam na cópia local. Duplique a ficha para criar um backup próprio.";
  var ts = String(window.OP_API_BASE || "").replace(/\/$/, ""),
    Jt =
      !!window.validarFicha &&
      (ts
        ? /^https:\/\/[^/?#]+(?:\/functions\/v1\/fichas)?$/.test(ts)
        : location.protocol !== "file:" &&
          !location.hostname.endsWith(".github.io") &&
          typeof window.OP_API_BASE == "string"),
    xd = "ficha_op_nuvem_v2:" + (ts || location.origin),
    hi = () => {
      try {
        let e = JSON.parse(localStorage.getItem(xd));
        return e && typeof e == "object" ? e : {};
      } catch {
        return {};
      }
    },
    rs = new Map(Object.entries(hi())),
    pt = new Map(),
    Ut = new Map(),
    mt = new Map(),
    bi = new Map();
  function ao(e) {
    let a = rs.get(e);
    return a?.codigo ? a : null;
  }
  function ut(e, a) {
    rs.set(e, a);
    let o = hi();
    if (!(o[e]?.codigo === a.codigo && o[e]?.versao > a.versao)) {
      o[e] = a;
      try {
        localStorage.setItem(xd, JSON.stringify(o));
      } catch {
        throw new Error("Não há espaço para guardar a chave. Copie a chave e o código antes de sair.");
      }
    }
  }
  function yl() {
    return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "");
  }
  async function Qt(e, a, o, t) {
    if (!Jt)
      throw new Error(
        "O servidor de códigos ainda não está configurado. O salvamento local e a exportação JSON continuam disponíveis.",
      );
    let r = ts,
      s = { "Content-Type": "application/json" };
    t && (s["X-Chave-Proprietario"] = t);
    let i;
    try {
      i = await fetch(r + "/api/fichas" + a, {
        method: e,
        cache: "no-store",
        credentials: "omit",
        redirect: "error",
        signal: AbortSignal.timeout(3e4),
        headers: s,
        body: o ? JSON.stringify(o) : void 0,
      });
    } catch {
      throw Object.assign(
        new Error("Servidor de códigos indisponível. Abra a ficha pelo endereço do site (servidor ligado)."),
        { rede: !0 },
      );
    }
    let n = {};
    try {
      n = await i.json();
    } catch {}
    if (!i.ok)
      throw Object.assign(new Error(n.erro || "Falha na requisição (" + i.status + ")."), {
        status: i.status,
        dados: n,
      });
    if (e === "GET" && !a.endsWith("/versoes") && !window.validarFicha(n.ficha))
      throw new Error("O backup é inválido. Nenhuma ficha foi substituída.");
    if (!a.includes("/versoes") && (!/^[A-Z0-9]{10}$/.test(n.codigo) || !Number.isSafeInteger(n.versao)))
      throw new Error("Resposta inválida do servidor de fichas.");
    return n;
  }
  async function Ei(e) {
    try {
      return (await navigator.clipboard.writeText(e), !0);
    } catch {}
    let a = document.createElement("textarea");
    try {
      return (
        (a.value = e),
        (a.style.cssText = "position:fixed;opacity:0;top:0"),
        (document.querySelector("dialog[open]") || document.body).appendChild(a),
        a.select(),
        document.execCommand("copy")
      );
    } catch {
      return !1;
    } finally {
      a.remove();
    }
  }
  function oo(e, a = 1200) {
    if (leitor(ao(e.id)) || window.OP_SITE?.backups === !1 || T.accountScope || !Jt || !T.checked) return;
    let o = T.savedVersion(e);
    o &&
      (clearTimeout(pt.get(e.id)),
      pt.set(
        e.id,
        setTimeout(() => Pd(o).catch(() => {}), a),
      ));
  }
  function ss(e) {
    if (e.backupTrail?.n === e.trilha && e.backupTrail?.classe === e.classe) return e;
    let { backupTrail: a, ...o } = e;
    return (Zi(e.trilha) && (o.backupTrail = { classe: e.classe, n: e.trilha, hab: Ye[e.trilha] }), o);
  }
  function Ad(e) {
    let { ts: a, ...o } = e;
    return JSON.stringify(o);
  }
  function Pd(e, a = !1, o = null) {
    let t = e.id;
    (clearTimeout(pt.get(t)), pt.delete(t));
    let r = async () => {
        if (!T.savedVersion(e)) return;
        if (!Jt) throw new Error("Servidor de códigos não configurado. Seus dados continuam no dispositivo.");
        let i = ss(e);
        if (!window.validarFicha(i))
          throw new Error("Ficha inválida para backup. Confira os campos ou exporte o JSON.");
        let n = Ad(i);
        if (!a && bi.get(t) === n && !mt.has(t)) return;
        let c = rs.get(t);
        if (!c) {
          if (hi()[t])
            throw new Error(
              "Este agente foi vinculado em outra aba. Reabra a ficha para consultar o código.",
            );
          ((c = { chave: yl() }), ut(t, c));
        }
        let l = { ficha: i };
        if (leitor(c)) throw new Error(avisoLeitura);
        if (c.codigo) l.versaoBase = c.versao;
        if (c.chave && o !== null) {
          if (o === "priv") l.publica = false;
          else l.acesso = o;
        }
        let u;
        try {
          u = await Qt(c.codigo ? "PUT" : "POST", c.codigo ? "/" + c.codigo : "", l, c.chave);
        } catch (f) {
          if (!c.chave && f.status === 403 && f.dados?.somenteLeitura)
            ut(t, { ...c, somenteLeitura: true });
          throw (
            !c.codigo &&
              f.status === 409 &&
              f.dados?.codigo &&
              ut(t, { ...c, codigo: f.dados.codigo, versao: f.dados.versao, publica: f.dados.publica, somenteLeitura: !!f.dados.somenteLeitura }),
            f
          );
        }
        return (
          ut(t, { codigo: u.codigo, versao: u.versao, publica: u.publica, somenteLeitura: !!u.somenteLeitura, chave: c.chave }),
          bi.set(t, n),
          mt.delete(t),
          !a && d().id === t && v("#dlg").open && v("#cloudPanel") && pe().nuvPendPub === null && yo(),
          u
        );
      },
      s = (Ut.get(t) || Promise.resolve())
        .catch(() => {})
        .then(r)
        .catch((i) => {
          let n =
            i.status === 409
              ? "Outra pessoa atualizou a ficha. Sua edição ficou local. Duplique o agente para preservar as duas versões antes de baixar a da nuvem."
              : i.message;
          throw (
            mt.set(t, n),
            d().id === t && !a && v("#dlg").open && v("#cloudPanel") && Re(n, !0),
            new Error(n)
          );
        })
        .finally(() => {
          Ut.get(t) === s && Ut.delete(t);
        });
    return (Ut.set(t, s), s);
  }
  async function xi() {
    let e = d(),
      a = ao(e.id);
    if (!(pe().nuvMsg === "Salvando..." || pe().nuvMsg === "Baixando...")) {
      Re("Salvando...");
      try {
        const pedido = pe().nuvPendPub;
        let o = await Pd(e, !0, pedido);
        if (o && pedido && acesso(o) !== pedido)
          throw new Error("O servidor não confirmou o acesso solicitado. Não compartilhe o código.");
        if (!o || d() !== e || !v("#dlg").open || !v("#cloudPanel")) return;
        (xe({ nuvPendPub: null }),
          xe({ nuvChaveVisivel: !1 }),
          Re(
            a
              ? "Backup salvo. " + rotulos[acesso(o)] + " · Versão " + o.versao + "."
              : "Backup criado. Guarde a chave do proprietário em Mais opções.",
          ));
      } catch (o) {
        d() === e && v("#dlg").open && v("#cloudPanel") && Re(o.message, !0);
      }
    }
  }
  window.addEventListener("online", () => T.slots.filter((e) => mt.has(e.id)).forEach((e) => oo(e, 0)));
  function yo(e) {
    let a = ao(d().id),
      o = !!a?.chave,
      t = v("#dlg[open] #cloudPanel"),
      r = !!t?.querySelector("#cloudOptions")?.open,
      s = t?.contains(document.activeElement) ? document.activeElement : null,
      i = e || s?.dataset.a,
      n = pe().nuvMsg === "Salvando..." || pe().nuvMsg === "Baixando...",
      c = n ? " disabled" : "",
      l = (h, A, P = !1) =>
        `<button type="button" class="slot-action-card${P ? " accent" : ""}" data-a="${h}"${c}>${A}</button>`,
      u = `<p class="dlg-hint cloud-status${pe().nuvErro ? " cloud-error" : ""}" role="status">${x(pe().nuvMsg)}</p>`,
      f = pe().nuvPendPub ?? acesso(a),
      Q = o
        ? `<section class="cloud-option">
    <div class="dlg-section-title">Acesso à ficha</div>
    ${
      n
        ? `<p class="dlg-hint">${rotulos[f]}</p>`
        : he({
            key: null,
            val: f,
            variant: "csel-box",
            options: Object.entries(rotulos).map(([val, label]) => ({ val, label })),
            onPick: (h) => {
              (xe({ nuvPendPub: h === acesso(a) ? null : h }), yo("csel"));
            },
          })
    }
    <p class="dlg-hint">${f === "leitura" ? "Quem tem o código pode baixar uma cópia. Só você altera o original." : f === "colaborar" ? "Qualquer pessoa com o código pode ver e editar o original." : "Só quem tem a chave do proprietário pode abrir."}</p>
    ${pe().nuvPendPub !== null ? l("nuvatualizar", "Aplicar privacidade", !0) : ""}
  </section>`
        : "",
      g = o
        ? `<section class="cloud-option">
    <div class="dlg-section-title">Chave do proprietário</div>
    <p class="dlg-hint">Guarde para recuperar a ficha em outro aparelho. Não compartilhe esta chave.</p>
    ${pe().nuvChaveVisivel ? `<code class="cloud-key-value">${x(a.chave)}</code>` : ""}
    <div class="cloud-buttons">
      ${l("nuvchavever", pe().nuvChaveVisivel ? "Ocultar chave" : "Mostrar chave")}
      ${l("nuvchavecopiar", "Copiar chave")}
    </div>
  </section>`
        : "";
    G(
      "Compartilhar por código",
      `
    <div id="cloudPanel" class="cloud-ui" aria-busy="${n}">
      ${u}
      ${leitor(a) ? `<p class="dlg-hint">${avisoLeitura}</p>` : ""}
      ${
        Jt
          ? a
            ? `<div class="item-card cloud-code-card">
              <span class="cloud-code-meta">${rotulos[acesso(a)]} · Versão ${a.versao}</span>
              <strong class="cloud-code-value" aria-label="Código da ficha">${x(a.codigo)}</strong>
              ${l("nuvcopiar", "Copiar código", !0)}
            </div>
            <details id="cloudOptions" class="item-card cloud-secondary"${r ? " open" : ""}>
              <summary>Mais opções</summary>
              <div class="cloud-options">
                ${Q}${g}
                <section class="cloud-option">
                  <div class="dlg-section-title">Backup</div>
                  <div class="cloud-buttons">
                    ${!leitor(a) && pe().nuvPendPub === null ? l("nuvatualizar", "Salvar agora") : ""}
                    ${l("nuvpuxar", pe().nuvPull ? "Confirmar substituição" : "Baixar da nuvem")}
                    ${pe().nuvPull ? l("nuvcancelarpuxar", "Cancelar substituição") : ""}
                    ${o ? l("nuvhistorico", "Histórico") : ""}
                  </div>
                </section>
              </div>
            </details>`
            : `<p class="dlg-hint">Gere um código para salvar esta ficha na nuvem. Ela começa privada.</p>${l("nuvgerar", "Gerar código", !0)}`
          : `<p class="dlg-hint">Backup em nuvem indisponível nesta versão. Sua ficha continua salva no navegador.</p>${l("bak", "Backup em JSON", !0)}`
      }
    </div>`,
      null,
      { closeLabel: "Fechar" },
    );
    let m = v("#cloudPanel");
    (i
      ? m.querySelector(`[data-a="${i}"]:not(:disabled)`)?.focus({ preventScroll: !0 })
      : s?.tagName === "SUMMARY" && m.querySelector("summary")?.focus({ preventScroll: !0 }),
      m.querySelector("#cloudOptions")?.addEventListener("toggle", (h) => {
        h.currentTarget.open ||
          (xe({ nuvChaveVisivel: !1 }), xe({ nuvPull: !1 }), xe({ nuvPendPub: null }), n || yo());
      }));
  }
  function is() {
    if (!Jt) {
      G(
        "Importar por código",
        `<p class="dlg-hint">O backup por código precisa de um servidor configurado. Você pode importar uma ficha ou um arquivo com vários agentes em JSON neste dispositivo.</p>
      <button class="slot-action-card" data-a="slotimp">Importar JSON</button>`,
        null,
        { size: "sm" },
      );
      return;
    }
    G(
      "Importar por código",
      `
    <div id="cloudImportPanel" class="cloud-ui">
      <p id="impStatus" class="dlg-hint cloud-status" role="status"></p>
      <p class="dlg-hint">Use o código de 10 letras e números. Em “Somente leitura”, suas alterações ficam na cópia local.</p>
      <label>Código
        <input id="impCodigo" maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ex.: OP7K2M9X4B" aria-describedby="impStatus">
      </label>
      <details class="item-card cloud-secondary" id="impPrivado">
        <summary>Tenho a chave do proprietário</summary>
        <div class="cloud-options">
          <label>Chave do proprietário
            <input type="password" id="impChave" autocomplete="off" spellcheck="false" maxlength="43">
          </label>
          <p class="dlg-hint">Obrigatória para abrir uma ficha privada.</p>
        </div>
      </details>
      <button type="button" class="slot-action-card accent" data-a="nuvimportar">Importar ficha</button>
    </div>`,
      null,
      { closeLabel: "Fechar" },
    );
    let e = v("#cloudImportPanel");
    (e.addEventListener("keydown", (a) => {
      a.key === "Enter" &&
        a.target.matches("input") &&
        (a.preventDefault(), e.querySelector("[data-a=nuvimportar]").click());
    }),
      v("#impCodigo").focus({ preventScroll: !0 }));
  }
  function Re(e, a) {
    (xe({ nuvMsg: e }), xe({ nuvErro: !!a }), yo());
  }
  function Cd(e) {
    return mt.get(e) || "";
  }
  async function qd(e) {
    (clearTimeout(pt.get(e)), pt.delete(e), await Ut.get(e)?.catch(() => {}));
  }
  function Ai(e) {
    (bi.set(e.id, Ad(e)), mt.delete(e.id));
  }
  function Sd(e) {
    return [...rs.values()].find((a) => a.codigo === e && a.chave)?.chave;
  }
  return { ao, ut, Qt, Ei, oo, ss, xi, yo, is, Re, Cd, qd, Ai, Sd };
}
