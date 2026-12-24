(() => {
  const { Ca, Ie, pa, qa, lo, mo, Ze, Do, ve, Vi, ka, Di, Ge, uo, xs, As, To, Sa, Ti, Be } = criarCatalogoDePersonagens();
  var zi = {};
  var Oi = (e) => e === "Sem classe" || e === "Mundano",
    Ps = Object.freeze([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99]),
    Hd = Object.freeze([0, ...Ps]),
    Gd = Object.freeze([0]),
    Bd = Object.freeze(Ps.slice(0, 5));
  function tr(e) {
    return e === "Sem classe" ? Hd : e === "Mundano" ? Gd : e === "Sobrevivente" ? Bd : Ps;
  }
  var po = {
    Aniquilador: [[], [], [], []],
    Arqueiro: [[], [[2], [3, "+10", 65], [4, "+15", 99]], [[2], [1, "ataque extra"]], []],
    Enxadrista: [[[2]], [[2]], [[3, "uso extra"]], [[8]]],
    Estrategista: [[[2], [3, "+2+INT", 35], [5, "+5+INT", 65]], [[2]], [[5]], [[10]]],
    Pirotécnico: [[[2]], [[2, "duplo disparo"]], [[2, "em cadeia"]], [[5]]],
    "Atirador Silencioso": [[[2]], [[4]], [[3]], [[8]]],
    "Rastreador Noturno": [[[2]], [], [[3]], []],
    "Aríete de Batalha": [[[1]], [[2]], [], [[6]]],
    Retaliador: [[], [[2]], [], [[10]]],
    "Guerreiro de Ringue": [[[1]], [[2]], [[3]], [[6]]],
    Cartomante: [[[1]], [[2]], [[5]], []],
    Receptáculo: [[[2, "", 0, 1]], [[3]], [[3]], [[10]]],
    "Comandante de Campo": [[[2]], [[1, "por aliado"]], [[2]], [[5]]],
    Guerreiro: [
      [],
      [[2]],
      [
        [1, "manobra"],
        [1, "ataque extra"],
      ],
      [],
    ],
    "Operações Especiais": [[], [[2]], [[5]], []],
    "Tropa de Choque": [[], [[1]], [[2]], []],
    "Atirador de Elite": [[], [[1]], [[2]], []],
    Infiltrador: [[[1]], [], [[3]], [[3]]],
    "Médico de Campo": [[[2], [3, "+1d10", 40], [4, "+2d10", 65], [5, "+3d10", 99]], [[2]], [], [[10]]],
    Negociador: [[[1, "por alvo"]], [[4], [8, "+2d20", 65]], [], [[5]]],
    Técnico: [
      [],
      [[1]],
      [
        [2, "cat. 0"],
        [4, "cat. I"],
        [6, "cat. II"],
        [8, "cat. III"],
        [10, "cat. IV"],
      ],
      [
        [3, "cat. I"],
        [6, "cat. II"],
        [9, "cat. III"],
        [12, "cat. IV"],
      ],
    ],
    Conduíte: [[[2]], [[4]], [], []],
    Flagelador: [[], [[2]], [], []],
    Graduado: [[], [], [], []],
    Intuitivo: [[], [], [], []],
    "Lâmina Paranormal": [[], [], [[2]], []],
    "Agente Secreto": [[], [[2, "repetir teste"]], [[2]], [[0, "", 0, 5]]],
    Caçador: [[], [], [], []],
    Monstruoso: [[], [], [], []],
    Bibliotecário: [[[2]], [[2, "aumentar bônus"]], [], []],
    Perseverante: [[[2]], [], [[5]], [[5]]],
    Muambeiro: [[], [], [], [[5]]],
    Exorcista: [[], [[2, "repetir teste"]], [[2]], []],
    Possuído: [[], [[2]], [], [[6]]],
    Parapsicólogo: [[[2]], [], [[5]], [[5]]],
  };
  function Ri(e) {
    !e || typeof e != "object" || (Object.values(e).forEach(Ri), Object.freeze(e));
  }
  Ri(po);
  function rr(e, a) {
    return `${e.classe}|${e.trilha}|${a}`;
  }
  function Ud() {
    let e = [];
    function a(o, t, r, s, i, n, c) {
      e.push({ chave: o, grupo: t, nome: r, desc: s, rotulos: i, custos: n, aplicar: c });
    }
    for (let [o, t] of Object.entries(Ca))
      for (let r of t) {
        let s = r.n === "Engenhosidade",
          i = s ? [2, 4] : r.pe || [0],
          n = s ? ["Adicional veterano", "Adicional expert"] : r.lbl || ["Uso"];
        a(
          "classe:" +
            (r.min && ["Aumento de Atributo", "Grau de Treinamento", "Versatilidade"].includes(r.n)
              ? o + ":"
              : "") +
            r.n,
          "Classe",
          o + " · " + r.n,
          r.desc,
          n,
          i,
          (c, l) => {
            ((r.desc = c),
              s
                ? ((r.adicionais = l),
                  r.tiers.forEach((u, f) => (u[1] = u[1].replace(/^\+\d+ PE/, "+" + l[f] + " PE"))))
                : (r.pe || l[0]) &&
                  ((r.pe = l),
                  r.lbl || (r.lbl = ["uso"]),
                  r.tiers &&
                    !r.rituais &&
                    r.tiers.forEach((u, f) => (u[1] = u[1].replace(/^\d+ PE/, l[f] + " PE")))));
          },
        );
      }
    for (let [o, t] of Object.entries(Ge))
      t.forEach((r, s) => {
        let i = o === "Aniquilador" && s === 1,
          n = po[o][s],
          c = i ? [[2, "por efeito"]] : n.length ? n : [[0]],
          l = o === "Pirotécnico" && s === 0,
          u = [],
          f = [];
        for (let [Q, g, m, h] of c)
          (f.push((g || "Uso " + (f.length + 1)) + (m ? " · NEX " + m + "%" : "")),
            u.push(Q),
            h && (f.push("SAN"), u.push(h)));
        (l && (f.push("NEX 40%"), u.push(1)),
          a("trilha:" + o + ":" + s, "Trilha", o + " · NEX " + Be[s] + "% · " + r[0], r[1], f, u, (Q, g) => {
            r[1] = Q;
            let m = 0,
              h = c.map((A) => {
                let P = [...A];
                return ((P[0] = g[m++]), A[3] && (P[3] = g[m++]), P);
              });
            (l && h.push([g[m], "", 40]), (r[2] = h.filter((A) => A[0] || A[3] || l)));
          }));
      });
    for (let [o, t] of Object.entries(ve))
      a("origem:" + o, "Origem", o + " · " + t.pow, t.desc, ["Uso"], [ka(o)], (r, s) => {
        ((t.desc = r), (t.custo = s[0]));
      });
    for (let o of new Set(Object.values(Ie).flat())) {
      let t = Object.keys(Ie).filter((s) => Ie[s].includes(o)),
        r = pa.includes(o) ? "Geral" : t.join(" / ");
      a("poder:" + o[0], "Poder", o[0] + " · " + r, o[1], ["Uso"], [o[2]], (s, i) => {
        ((o[1] = s), (o[2] = i[0]));
      });
    }
    for (let o of qa)
      a("paranormal:" + o[0], "Paranormal", o[0] + " · " + o[1], o[4], ["Uso"], [o[3]], (t, r) => {
        ((o[4] = t), (o[3] = r[0]));
      });
    return e;
  }
  function ki(e) {
    if (!(!e || !Object.keys(e).length))
      for (let a of Ud()) {
        let o = e[a.chave];
        typeof o?.desc != "string" ||
          !o.desc.trim() ||
          o.desc.length > 6e3 ||
          !Array.isArray(o.custos) ||
          o.custos.length !== a.custos.length ||
          !o.custos.every((t) => Number.isInteger(t) && t >= 0 && t <= 999) ||
          a.aplicar(o.desc, o.custos.slice());
      }
  }
  ki(globalThis.nexDadosIniciais);
  delete globalThis.nexDadosIniciais;
  var ce = (e) => String(e ?? "").replace(/[&<>"']/g, (a) => "&#" + a.charCodeAt(0) + ";"),
    Jd = {
      guia: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9a3 3 0 1 1 4.5 2.6Q12 12.4 12 14m0 2.5v.1",
      home: "M3 10 12 2l9 8v11h-6v-7H9v7H3z",
      news: "M3 5h14v15H5a2 2 0 0 1-2-2zM17 9h4v9a2 2 0 0 1-2 2h-2M7 9h6M7 13h6M7 17h3",
      user: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2q0-5 8-5t8 5v2",
      close: "M5 5l14 14M5 19 19 5",
      search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6",
      lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
      new: "M14 3H5v18h9M14 3l5 5v3M14 3v5h5M8 12h5M8 16h3M18 14v8m-4-4h8",
      files: "M2 19V5h7l2 3h10v3M2 19l3-8h18l-3 8z",
      games:
        "M12 1 22 7v11l-10 5-10-5V7zM2 7l10-6 10 6-10-1zM12 6 6 17h12zM2 7l4 10-4 1m20-11-4 10 4 1M6 17l6 6 6-6",
      books: "M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1",
      import: "M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5",
      settings:
        "M10 2h4l1 3 2 1 3-.4 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3.5 2-2v-2l-2-2 2-3.5 3 .4 2-1zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
      plus: "M12 4v16M4 12h16",
      menu: "M2 5h20M2 12h20M2 19h20",
      arrow: "M9 5l7 7-7 7",
      sound: "M2 10h4l5-5v14l-5-5H2zM16 9l6 6m0-6-6 6",
      on: "M2 10h4l5-5v14l-5-5H2zM15 8q4 4 0 8m3-11q7 7 0 14",
    },
    re = (e) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${Jd[e]}"/></svg>`,
    U = (e, a, o = "") => `<button type="button" class="${o}" data-route="${e}">${a}</button>`,
    ji = new WeakMap();
  function sr(e, a) {
    (ji.get(e) === a && e.childElementCount) || ((e.innerHTML = a), ji.set(e, a));
  }
  function Kd(e, a, o) {
    let t = o
        ? ""
        : `<div class="campaign-tools">
    ${U("edit:" + a, "Editar")}${U("delete:" + a, "Excluir", "danger")}</div>`,
      r = ce(e.sessions),
      s = r
        ? r.length > 240 ||
          r.split(`
`).length > 4
          ? `<details><summary>Sessões e datas</summary><p>${r}</p></details>`
          : `<p>${r}</p>`
        : "";
    return `<article><strong>${ce(e.title)}</strong>${ce(e.players)}${s}${t}</article>`;
  }
  function Li(e, a, o) {
    let t = e[a],
      r = `<form>
    ${t ? '<strong class="edit-heading">Editando · ' + ce(t.title) + "</strong>" : ""}
    <label>Nome da campanha<input name="title" required maxlength="100" value="${ce(t?.title)}"></label>
    <label>Jogadores<input name="players" maxlength="500" value="${ce(t?.players)}"></label>
    <label>Sessões e datas<textarea name="sessions" maxlength="4000">${ce(t?.sessions)}</textarea></label>
    <button class="primary">${t ? "Salvar alterações" : "Criar campanha"}</button>
    ${t ? U("games", "Cancelar edição") : ""}
  </form>`,
      s = e.map((i, n) => (n === a ? r : Kd(i, n, !!t))).join("");
    return `${s ? `<div class="campaign-list">${s}</div>` : ""}
    ${t ? "" : r}
    <p class="storage-note">${o ? "Campanhas sincronizadas com sua conta." : "Suas campanhas de visitante ficam salvas neste navegador."}</p>`;
  }
  function _i(e, a) {
    return `<p>Excluir a campanha <strong>${ce(e.title)}</strong> e suas sessões? Esta ação é permanente.</p>
    <div class="campaign-tools">${U("games", "Cancelar")}${U("remove:" + a, "Excluir campanha", "danger")}</div>`;
  }
  var Xd = [
    ["guia", "Como jogar", "Crie sua ficha passo a passo"],
    ["games", "Campanhas", "Em breve"],
    ["books", "Biblioteca", "Conteúdo para consulta"],
    ["import", "Importar ficha", "Traga um agente salvo"],
    ["settings", "Configurações", "Ajuste do seu jeito"],
  ];
  function Fi(e, a = "") {
    return `<button type="button" class="campaign-notice ${a}" data-route="games" disabled>${e}</button>`;
  }
  var Zd =
      '<span class="arq-sym" aria-hidden="true"></span><span><small>Ordem Paranormal</small><strong>Arquivos de Agentes</strong></span>',
    Cs = ["home", "files", "games", "books", "news", "settings"]
      .map((e, a) =>
        e === "games"
          ? Fi(re(e) + "Campanhas<small>Em breve</small>")
          : U(
              e,
              re(e) +
                ["Início", "Minhas Fichas", "Campanhas", "Biblioteca", "Atualizações", "Configurações"][a],
            ),
      )
      .join("");
  function Yd([e, a, o]) {
    let t = `<span class="chip">${re(e)}</span><span class="txt"><b>${a}</b><small>${o}</small></span>`;
    return e === "games" ? Fi(t, "tile") : U(e, t + re("arrow"), "tile");
  }
  function Hi() {
    return `<header><div class="wrap">
   ${U("menu", re("menu") + "<span>Menu</span>", "burger")}
   ${U("home", Zd, "brand")}
   <nav aria-label="Navegação principal">${Cs}</nav>
   <div class="tools">${U("audio", re("sound"), "audio")}<div id="identity">${U("account", re("user") + "Entrar")}</div></div>
 </div></header>
 <div class="wrap">
 <section class="hero" aria-labelledby="motto">
   <span class="hero-emblem" aria-hidden="true"></span>
   <h1 id="motto">O impossível é real.</h1>
   <p>Crie seus agentes, organize suas fichas e enfrente os mistérios do Outro Lado.</p>
   <div class="ctas">${U("new", re("plus") + "Criar personagem", "primary")}${U("files", re("files") + "Minhas Fichas")}</div>
 </section>
 <section aria-label="Acesso rápido" class="shortcuts">
   ${Xd.map(Yd).join("")}
 </section>
 <section id="recent"></section>
 <section id="bulletins" tabindex="-1"><h2>Atualizações</h2><div id="updates">Consultando comunicados…</div></section>
 <footer>
 <div class="links">${U("terms", "Termos de uso")}${U("privacy", "Política de privacidade")}<a href="https://github.com/arquivosdeagente/arquivosdeagentes/issues/new" target="_blank" rel="noopener">Reportar problema</a>${U("credits", "Créditos")}</div>
 <span id="health">Status indisponível</span>
 <p>Projeto independente criado por fãs de Ordem Paranormal RPG.<span class="version"></span></p>
 </footer></div>
 <dialog id="panel" aria-labelledby="panelTitle"></dialog>`;
  }
  var v = (e) => document.querySelector(e),
    x = (e) => String(e ?? "").replace(/[&<>"']/g, (a) => "&#" + a.charCodeAt(0) + ";"),
    ye = () => "ag_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  var Wd = 0;
  function ir() {
    return ++Wd;
  }
  var je = matchMedia("(prefers-reduced-motion: reduce)");
  function nr() {
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--motion-ui")) || 180;
  }
  function zo() {
    if (!(je.matches || v("#portal.still") || !matchMedia("(pointer: coarse)").matches))
      try {
        navigator.vibrate?.(12);
      } catch {}
  }
  var Gi = new WeakMap(); // As abas preservam o sentido da navegação. Só o indicador percorre a distância inteira.
  function Oo(element, offset, indicator = false, vertical = false) {
    if (!element?.animate) return;
    Gi.get(element)?.cancel();
    if (!offset || je.matches || v("#portal.still")) return;
    const theme = getComputedStyle(document.documentElement);
    const duration = parseFloat(theme.getPropertyValue("--motion-section"));
    if (!duration) return;
    const easing = theme.getPropertyValue(indicator ? "--ease-settle" : "--ease-section").trim();
    const distance = indicator ? offset : Math.sign(offset) * Math.min(20, Math.abs(offset));
    const start = { transform: `translate${vertical ? "Y" : "X"}(${distance}px)` };
    const end = { transform: "none" };
    if (!indicator) {
      start.opacity = 0.32;
      end.opacity = 1;
    }
    const motion = element.animate([start, end], {
      duration: indicator ? 220 : duration,
      easing: easing || "ease-out",
    });
    Gi.set(element, motion);
    motion.onfinish = motion.oncancel = () => {
      if (Gi.get(element) === motion) Gi.delete(element);
    };
  }
  function nexEnterList(list) {
    Oo(list, 12, false, true);
  }
  var ws = [
    {
      name: "Destreinado (0)",
      svg: '<svg viewBox="0 0 24 24"><path fill="#7a7a86" d="M12 2l3.2 6.8L22 12l-6.8 3.2L12 22l-3.2-6.8L2 12l6.8-3.2z"/></svg>',
    },
    {
      name: "Treinado (+5)",
      svg: '<svg viewBox="0 0 24 24"><path fill="#ff6a1a" d="M12 2.2l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.4l-5.9 3.2 1.2-6.7-4.9-4.7 6.7-.9z"/></svg>',
    },
    {
      name: "Veterano (+10 — Req. NEX 35%)",
      svg: '<svg viewBox="0 0 24 24"><path fill="#e61c2e" d="M12 1L21.5 17.5H2.5ZM12 23L2.5 6.5H21.5Z"/></svg>',
    },
    {
      name: "Expert (+15 — Req. NEX 70%)",
      svg: '<svg viewBox="0 0 24 24"><path fill="#ffd000" d="M12 1.5l2.2 4.6 5-1.2-1.2 5 4.6 2.1-4.6 2.1 1.2 5-5-1.2L12 22.5l-2.2-4.6-5 1.2 1.2-5L1.4 12l4.6-2.1-1.2-5 5 1.2z"/></svg>',
    },
  ];
  function ec(e) {
    let a = e.match(/ d="([^"]+)"/)[1],
      o = [],
      t = [],
      r = 0,
      s = 0,
      i = null,
      n = (l, u) => {
        (o.push([r, s, l, u]), t.push([(r = l), (s = u)]));
      };
    for (let [, l, u] of a.matchAll(/([MLHVZ])([^MLHVZ]*)/gi)) {
      let f = (u.match(/-?(?:\d*\.)?\d+/g) || []).map(Number),
        Q = l.toUpperCase(),
        g = l !== Q;
      if (Q === "Z") n(...i);
      else if (Q === "H") n((g ? r : 0) + f[0], s);
      else if (Q === "V") n(r, (g ? s : 0) + f[0]);
      else
        for (let m = 0; m < f.length; m += 2) {
          let h = (g ? r : 0) + f[m],
            A = (g ? s : 0) + f[m + 1];
          Q === "M" && !m ? t.push((i = [(r = h), (s = A)])) : n(h, A);
        }
    }
    return {
      radius: (l) => {
        let u = Math.cos(l),
          f = Math.sin(l),
          Q = 0;
        for (let [g, m, h, A] of o) {
          let P = h - g,
            E = A - m,
            p = u * E - f * P;
          if (Math.abs(p) < 1e-9) continue;
          let b = ((g - 12) * E - (m - 12) * P) / p,
            q = ((g - 12) * f - (m - 12) * u) / p;
          q >= -1e-6 && q <= 1 + 1e-6 && (Q = Math.max(Q, b));
        }
        return Q;
      },
      angles: t.map(([l, u]) => Math.atan2(u - 12, l - 12)),
      color: e.match(/fill="(#\w{6})"/)[1],
      path: a,
    };
  }
  var mr = ws.map((e) => ec(e.svg)),
    lr = 2 * Math.PI,
    ys = [
      ...new Set(
        [...Array.from({ length: 48 }, (e, a) => (a * lr) / 48), ...mr.flatMap((e) => e.angles)].map(
          (e) => Math.round(((e + lr) % lr) * 1e6) / 1e6,
        ),
      ),
    ].sort((e, a) => e - a),
    qs = ys.flatMap((e) => [12 + 5.5 * Math.cos(e), 12 + 5.5 * Math.sin(e)]),
    ac = 350,
    oc = 80,
    Ss = 420,
    Bi = 100,
    Ui = [
      { count: 4, rise: 190, curve: 1.55, accent: 0 },
      { count: 5, rise: 155, curve: 1.85, accent: 0.03 },
      { count: 6, rise: 125, curve: 2.3, accent: 0.04 },
      { count: 8, rise: 140, curve: 2.05, accent: 0.14 },
    ].map(({ count: e, rise: a, curve: o, accent: t }) => ({
      rise: a,
      curve: o,
      delays: Array.from({ length: e }, (r, s) => {
        let i = s / (e - 1);
        return (Ss - a) * (i - t * i * (1 - i));
      }),
      sectors: ys.map((r) => {
        let s = (r / lr + 0.25) * e,
          i = Math.floor(s) % e,
          n = Math.min(1, Math.max(0, ((s % 1) - 0.32) / 0.36));
        return { index: i, next: (i + 1) % e, weight: n * n * (3 - 2 * n) };
      }),
      count: e,
    })),
    dr = mr.map((e) => ({
      points: ys.flatMap((a) => {
        let o = e.radius(a);
        return [12 + o * Math.cos(a), 12 + o * Math.sin(a)];
      }),
      rgb: [1, 3, 5].map((a) => parseInt(e.color.slice(a, a + 2), 16)),
    })),
    ht = new Map(),
    Et = (e, a, o) => e + (a - e) * o,
    cr = (e) => {
      let a = Math.max(0, Math.min(1, e));
      return a * a * (3 - 2 * a);
    };
  function tc(e, a) {
    return e >= 1 ? 1 : e ** a / (e ** a + (1 - e) ** a);
  }
  function Ji(e, a, o, t) {
    let r = new Array(qs.length);
    return (
      a.sectors.forEach(({ index: s, next: i, weight: n }, c) => {
        let l = Et(o[s], o[i], n),
          u = t ? Et(t[s], t[i], n) : 0;
        for (let f = 2 * c; f < 2 * c + 2; f++) {
          let Q = e.points[f];
          r[f] = Et(qs[f], Q, l) + (Q - 12) * u;
        }
      }),
      r
    );
  }
  function Ki(e, a, o) {
    let t = ht.get(e);
    if ((t && (cancelAnimationFrame(t.id), ht.delete(e)), a === o || je.matches || v("#portal.still")))
      return;
    let s = document.querySelector(`#sc .star-btn[data-i="${CSS.escape(e)}"]`)?.querySelector("svg"),
      i = s?.querySelector("path");
    if (!i || !dr[a] || !dr[o]) return;
    let n = t?.frame ?? dr[a],
      c = dr[o],
      l = Ui[a],
      u = Ui[o],
      f = new Array(l.count),
      Q = new Array(u.count),
      g = new Array(u.count),
      m = { frame: n, id: 0 };
    ht.set(e, m);
    let h = performance.now(),
      A = n.angle ?? 0,
      P = 360 * (Math.floor(A / 360) + 1),
      E = Math.max(160, (ac * (P - A)) / 360),
      p = E + oc,
      b = p + Ss + Bi;
    function q(C) {
      if (!s.isConnected) {
        ht.delete(e);
        return;
      }
      let V = Math.max(0, C - h);
      if (V >= b || je.matches || v("#portal.still")) {
        (i.removeAttribute("transform"),
          i.setAttribute("d", mr[o].path),
          i.setAttribute("fill", mr[o].color),
          ht.delete(e));
        return;
      }
      let S = V / E,
        $ = Et(A, P, tc(S, u.curve)),
        N;
      if (V < E) {
        for (let y = 0; y < f.length; y++) {
          let M = 0.12 + (0.57 * y) / (f.length - 1);
          f[y] = 1 - cr((S - M) / 0.31);
        }
        N = Ji(n, l, f);
      } else if (V < p) N = qs;
      else {
        for (let y = 0; y < Q.length; y++) {
          let M = V - p - u.delays[y],
            z = cr(M / u.rise);
          ((Q[y] = z), (g[y] = 0.05 * z * z * (1 - cr((M - u.rise) / Bi))));
        }
        N = Ji(c, u, Q, g);
      }
      let L = cr((V - E * 0.2) / (p + Ss * 0.65 - E * 0.2)),
        w = n.rgb.map((y, M) => Et(y, c.rgb[M], L));
      ((m.frame = { points: N, rgb: w, angle: $ }),
        S < 1 ? i.setAttribute("transform", `rotate(${$} 12 12)`) : i.removeAttribute("transform"),
        i.setAttribute("d", "M" + N.map((y) => y.toFixed(2)).join(" ") + "Z"),
        i.setAttribute("fill", `rgb(${w.map(Math.round).join(",")})`),
        (m.id = requestAnimationFrame(q)));
    }
    q(h);
  }
  var rc = Object.fromEntries(
      Object.entries(Ge).map(([e, a]) => [e, Object.freeze(a.map((o) => Object.freeze([...o])))]),
    ),
    Xi = new Set(Object.values(xs).flat()),
    Qo = (e) => Xi.has(e),
    Zi = (e) => Object.hasOwn(Ye, e) && !Xi.has(e),
    Ne,
    Ye;
  function ur(e) {
    let a = Object.fromEntries(Object.entries(xs).map(([t, r]) => [t, [...r]])),
      o = Object.assign(Object.create(null), rc);
    for (let t of e)
      !Object.hasOwn(a, t.classe) ||
        Qo(t.n) ||
        (a[t.classe].includes(t.n) || a[t.classe].push(t.n),
        (o[t.n] = Object.freeze(
          Be.map((r, s) => {
            let i = t.hab?.[s];
            return Object.freeze([String(i?.[0] || ""), String(i?.[1] || "")]);
          }),
        )));
    (Object.values(a).forEach(Object.freeze), (Ne = Object.freeze(a)), (Ye = Object.freeze(o)));
  }
  ur([]);
  var ae = (e, a, o, t = "II") => [a, t, 1, o, "", e],
    pr = "DT 15, +5 por uso adicional no dia",
    Yi = [
      ae(
        "Sangue",
        "Coração Pulsante",
        "Empunhado, use uma reação para reduzir à metade o dano recebido. Fortitude (" +
          pr +
          ") ou o coração se destrói. Drene diariamente o sangue acumulado.",
      ),
      ae(
        "Sangue",
        "Coroa de Espinhos",
        "Após uma semana de uso, uma vez por rodada, sua reação converte dano mental em Sangue. Enquanto vestir a coroa, descansar não recupera SAN.",
      ),
      ae(
        "Sangue",
        "Frasco de Vitalidade",
        "Em um minuto, sofra até 20 de dano para guardar essa quantidade de PV no frasco. Beba com ação padrão para recuperá-los. Fortitude DT 20 ou enjoado por uma rodada.",
      ),
      ae(
        "Sangue",
        "Pérola de Sangue",
        "Ação de movimento. Até o fim da cena, +5 em testes de AGI, FOR e VIG e suas perícias. Depois, Fortitude DT 20 ou fatigado pelo resto do dia. Falha por 5 ou mais causa parada cardíaca e a condição morrendo. Se morrer assim, torna-se criatura de Sangue.",
      ),
      ae(
        "Sangue",
        "Punhos Enraivecidos",
        "Desarmado, cause 1d8 de Sangue. Após acertar, repita contra o mesmo alvo pagando 2 PE por ataque já feito no turno. Pare ao errar ou atingir o limite de PE.",
      ),
      ae(
        "Sangue",
        "Seringa de Transfiguração",
        "Colete sangue adjacente com ação padrão e ataque corpo a corpo se o alvo resistir. Outra ação padrão imita a aparência do doador em outra pessoa adjacente por um dia. No fim, em 1 no d6, perde 1 PV permanente.",
      ),
      ae(
        "Morte",
        "Amarras Mortais",
        "Uma vez por rodada, ação padrão e 2 PE para agarrar um alvo Grande ou menor em alcance curto com +10 no teste oposto. Uma ação de movimento o traz para junto de você.",
      ),
      ae(
        "Morte",
        "Casaco de Lodo",
        "Resistência 5 a corte, impacto, Morte e perfuração. Vulnerabilidade a dano balístico e de Energia.",
      ),
      ae(
        "Morte",
        "Coletora",
        "Com ação completa, sacrifique uma pessoa morrendo para armazenar 1d8 PE, até 20. Pode usar os PE após uma semana portando o punhal. O descanso é sempre ruim.",
      ),
      ae(
        "Morte",
        "Crânio Espiral",
        "Empunhado, uma vez por rodada, ação livre para ganhar uma ação padrão. Vontade (" +
          pr +
          "). Na falha, ainda ganha a ação, envelhece 1d4 anos e perde o uso naquele dia.",
      ),
      ae(
        "Morte",
        "Frasco de Lodo",
        "Uso único, ação padrão. Ferida de até uma rodada recupera 6d8+20 PV. Para ferida anterior, resultado par cura 3d8+10 PV e ímpar causa 3d8+10 de Morte.",
      ),
      ae(
        "Morte",
        "Vislumbre do Fim",
        "Ação de movimento ao observar um ser. Veja o tempo estimado de vida de uma pessoa comum ou, para Marcados e criaturas, a menor resistência e as vulnerabilidades.",
      ),
      ae(
        "Conhecimento",
        "Anéis do Elo Mental",
        "Depois de 24 h de uso pelo par, os anéis concedem ligação telepática. Usem os melhores dados e bônus de Vontade entre os dois. Ambos sofrem os danos mentais e as condições mentais ou de medo de cada um.",
      ),
      ae(
        "Conhecimento",
        "Lanterna Reveladora",
        "Ação padrão e 1 PE para iluminar por uma cena com Terceiro Olho. Criaturas de Sangue iluminadas priorizam você entre alvos da mesma faixa de alcance.",
      ),
      ae(
        "Conhecimento",
        "Máscara das Pessoas nas Sombras",
        "Resistência 10 a Conhecimento. Ação de movimento e 2 PE para viajar de uma sombra adjacente até outra visível em alcance médio.",
      ),
      ae(
        "Conhecimento",
        "Munição Jurada",
        "Vincule uma bala a um ser conhecido em uma hora. Contra ele, +10 no ataque, margem de ameaça dobrada e +6d12 de Conhecimento. Contra outros, −2 em Defesa e ataques.",
      ),
      ae(
        "Conhecimento",
        "Pergaminho da Pertinácia",
        "Ação padrão para obter 5 PE temporários até o fim da cena. Ocultismo (" +
          pr +
          ") ou o pergaminho se desfaz.",
      ),
      ae(
        "Energia",
        "Arcabuz dos Moretti",
        "Arma de uma mão, alcance curto, crítico x3, +2 no ataque, sem munição. Role 1d6 por disparo. De 1 a 6, o dano é 2d4, 2d6, 2d8, 2d10, 2d12 ou 2d20, respectivamente.",
      ),
      ae(
        "Energia",
        "Bateria Reversa",
        "Ação padrão e 2 PE para esvaziar um eletrônico em alcance curto. Com a bateria cheia, uma ação padrão recarrega outro aparelho descarregado em alcance curto. Ocultismo (" +
          pr +
          ") ou explosão de 12d6 de Energia em 3 m.",
      ),
      ae(
        "Energia",
        "Peitoral da Segunda Chance",
        "Ao cair a 0 PV, gasta automaticamente 5 PE para recuperar 4d10 PV. Sem PE suficientes, falha. A cada ativação, 1 em 1d10 causa morte imediata.",
      ),
      ae(
        "Energia",
        "Relógio de Arnaldo",
        "Uma vez por rodada, repita um dado que resultou em 1. Custa 1 PE mais 1 PE por ativação anterior no mesmo dia.",
      ),
      ae(
        "Energia",
        "Talismã da Sorte",
        "Ao sofrer dano, reação e 3 PE para rolar 1d4. Em 2 ou 3, evite o dano. Em 4, evite e perca o talismã. Em 1, receba o dobro e perca o talismã.",
      ),
      ae(
        "Energia",
        "Teclado de Conexão Neural",
        "Conecte com ação de movimento. Ignore barreiras técnicas e de idioma, receba +10 para hackear e localize arquivos na metade do tempo. Sofra 1d6 de dano mental por rodada de uso.",
      ),
      ae(
        "Energia",
        "Tela do Pesadelo",
        "Ação padrão e 2 PE. A próxima pessoa a tocar a tela testa Vontade contra a DT do usuário +5. Cada falha atordoa e causa 4d6 de dano mental. Repete a cada rodada até passar, enlouquecer ou a tela ser destruída. Reative para novo uso.",
      ),
      ae(
        "Energia",
        "Veículo Energizado",
        "Dispensa combustível. Reação e Pilotagem DT 25 para atravessar um obstáculo com os ocupantes e evitar a colisão.",
      ),
      ae(
        "Medo",
        "Jaqueta de Veríssimo",
        "Única. Resistência 15 a dano paranormal. Reação e 2 PE para receber o dano de um aliado adjacente em seu lugar.",
        "IV",
      ),
      ae(
        "Variável",
        "Dedo Decepado",
        "Depois de uma semana vestindo, receba um poder paranormal do antigo dono e seu elemento. Ao dormir ou relaxar, 1 em 1d4 impede recuperar PV, PE e SAN. Se visível, −10 em Diplomacia.",
      ),
      ...["I", "II", "III", "IV"].map((e, a) =>
        ae(
          "Variável",
          "Selo Paranormal (" + (a + 1) + "º círculo)",
          "Empunhe e leia em voz alta. Use a maior ação entre padrão e execução do ritual. Conheça o ritual ou passe em Ocultismo DT 20 + custo em PE. Consome o selo, sem componentes. Se conhecer o ritual, pode pagar somente os adicionais das formas avançadas. Aplicam-se os riscos de conjuração.",
          e,
        ),
      ),
    ];
  var ja = { I: "Impacto", C: "Corte", P: "Perfuração", B: "Balístico", F: "Fogo" },
    We = [
      ["Coronhada", "0", "1d4/1d6", "x2", "—", "I", 0, "Luta", "", 0],
      ["Faca", "0", "1d4", "19", "Curto", "C", 1, "Luta", "", 0],
      ["Martelo", "0", "1d6", "x2", "—", "I", 1, "Luta", "", 0],
      ["Punhal", "0", "1d4", "x3", "—", "P", 1, "Luta", "", 0],
      ["Bastão", "0", "1d6/1d8", "x2", "—", "I", 1, "Luta", "", 0],
      ["Machete", "0", "1d6", "19", "—", "C", 1, "Luta", "", 0],
      ["Lança", "0", "1d6", "x2", "Curto", "P", 1, "Luta", "", 0],
      ["Cajado", "0", "1d6/1d6", "x2", "—", "I", 2, "Luta", "", 0],
      ["Arco", "0", "1d6", "x3", "Médio", "P", 2, "Pontaria", "Flechas", 20],
      ["Besta", "0", "1d8", "19", "Médio", "P", 2, "Pontaria", "Flechas", 1],
      ["Pistola", "I", "1d12", "18", "Curto", "B", 1, "Pontaria", "Balas curtas", 12],
      ["Revólver", "I", "2d6", "19/x3", "Curto", "B", 1, "Pontaria", "Balas curtas", 6],
      ["Fuzil de caça", "I", "2d8", "19/x3", "Médio", "B", 2, "Pontaria", "Balas longas", 4],
      ["Machadinha", "0", "1d6", "x3", "Curto", "C", 1, "Luta", "", 0],
      ["Nunchaku", "0", "1d8", "x2", "—", "I", 1, "Luta", "", 0],
      ["Corrente", "0", "1d8", "x2", "—", "I", 1, "Luta", "", 0],
      ["Espada", "I", "1d8/1d10", "19", "—", "C", 1, "Luta", "", 0],
      ["Florete", "I", "1d6", "18", "—", "C", 1, "Luta", "", 0],
      ["Machado", "I", "1d8", "x3", "—", "C", 1, "Luta", "", 0],
      ["Maça", "I", "2d4", "x2", "—", "I", 1, "Luta", "", 0],
      ["Acha", "I", "1d12", "x3", "—", "C", 2, "Luta", "", 0],
      ["Gadanho", "I", "2d4", "x4", "—", "C", 2, "Luta", "", 0],
      ["Katana", "I", "1d10", "19", "—", "C", 2, "Luta", "", 0],
      ["Marreta", "I", "3d4", "x2", "—", "I", 2, "Luta", "", 0],
      ["Montante", "I", "2d6", "19", "—", "C", 2, "Luta", "", 0],
      ["Motosserra", "I", "3d6", "x2", "—", "C", 2, "Luta", "", 0],
      ["Arco composto", "I", "1d10", "x3", "Médio", "P", 2, "Pontaria", "Flechas", 20],
      ["Balestra", "I", "1d12", "19", "Médio", "P", 2, "Pontaria", "Flechas", 1],
      ["Submetralhadora", "I", "2d6", "19/x3", "Curto", "B", 1, "Pontaria", "Balas curtas", 20],
      ["Espingarda", "I", "4d6", "x3", "Curto", "B", 2, "Pontaria", "Cartuchos", 6],
      ["Fuzil de assalto", "II", "2d10", "19/x3", "Médio", "B", 2, "Pontaria", "Balas longas", 30],
      ["Fuzil de precisão", "III", "2d10", "19/x3", "Longo", "B", 2, "Pontaria", "Balas longas", 1],
      ["Bazuca", "III", "10d8", "x2", "Médio", "I", 2, "Pontaria", "Foguete", 1],
      ["Lança-chamas", "III", "6d6", "x2", "Curto", "F", 2, "Pontaria", "Combustível", 10],
      ["Metralhadora", "II", "2d12", "19/x3", "Médio", "B", 2, "Pontaria", "Balas longas", 50],
    ],
    se = {
      pro: [
        ["Proteção leve", "I", 2, "Defesa +5. Jaqueta de couro pesada ou colete de kevlar."],
        [
          "Proteção pesada",
          "II",
          5,
          "Defesa +10, RD 2 (balístico, corte, impacto, perfuração). −5 em perícias com penalidade de carga.",
        ],
        [
          "Escudo",
          "I",
          2,
          "Defesa +2 (acumula com a proteção). Empunhado em uma mão; conta como proteção pesada para proficiência.",
        ],
      ],
      mun: [
        [
          "Balas curtas",
          "0",
          1,
          "Pistolas, revólveres e submetralhadoras. Um pacote tem munição para 20 ataques.",
          20,
        ],
        ["Balas longas", "I", 1, "Fuzis e metralhadoras. Um pacote tem munição para 20 ataques.", 20],
        ["Cartuchos", "I", 1, "Espingardas. Um pacote tem munição para 20 ataques.", 20],
        ["Combustível", "I", 1, "Tanque para lança-chamas. Um pacote tem munição para 20 ataques.", 20],
        ["Flechas", "0", 1, "Arcos e bestas. Um pacote tem munição para 20 ataques.", 20],
        ["Foguete", "I", 1, "Bazucas. Cada foguete serve para apenas 1 ataque.", 1],
      ],
      ace: [
        [
          "Kit de perícia",
          "0",
          1,
          "Ferramentas para uma perícia; sem o kit, −5 no teste. Um kit por perícia.",
        ],
        ["Utensílio", "I", 1, "+2 em uma perícia (exceto Luta e Pontaria). Precisa ser empunhado."],
        [
          "Vestimenta",
          "I",
          1,
          "+2 em uma perícia (exceto Luta e Pontaria). Até duas ao mesmo tempo. Vestir/despir: ação completa.",
        ],
      ],
      exp: [
        [
          "Granada de atordoamento",
          "0",
          1,
          "Seres na área (6m) ficam atordoados por 1 rodada (Fortitude DT Agi: ofuscado e surdo por 1 rodada).",
        ],
        ["Granada de fragmentação", "I", 1, "8d6 de perfuração em 6m (Reflexos DT Agi reduz à metade)."],
        ["Granada de fumaça", "0", 1, "Seres na área ficam cegos e sob camuflagem total. Dura 2 rodadas."],
        [
          "Granada incendiária",
          "I",
          1,
          "6d6 de fogo e em chamas (Reflexos DT Agi reduz o dano à metade e evita a condição).",
        ],
        [
          "Mina antipessoal",
          "I",
          1,
          "Cone de 6m, 12d6 de perfuração (Reflexos DT Int reduz à metade). Instalar: ação completa + Tática DT 15. Detone por ação padrão em alcance longo. Falha na instalação consome a mina. Percepção contra o resultado de instalação para detectar.",
        ],
      ],
      ope: [
        [
          "Algemas",
          "0",
          1,
          "Prende uma pessoa após agarrar e vencer novo teste de agarrar. Escapar: Acrobacia DT 30. Prenda os pulsos para impedir conjuração e impor −5 em testes com as mãos ou fixe um pulso a um objeto imóvel adjacente para impedir deslocamento.",
        ],
        ["Arpéu", "0", 1, "Pontaria DT 15 para fixar. Com a corda presa, +5 em Atletismo para subir o muro."],
        ["Bandoleira", "I", 1, "Uma vez por rodada, saque ou guarde um item do inventário como ação livre."],
        ["Binóculos", "0", 1, "+5 em Percepção para observar algo distante."],
        ["Bloqueador de sinal", "I", 1, "Bloqueia a conexão de celulares em alcance médio."],
        [
          "Cicatrizante",
          "I",
          1,
          "Como ação padrão, aplique em você ou em um ser adjacente para recuperar 2d8+2 PV. Cada frasco permite uma aplicação.",
        ],
        [
          "Corda",
          "0",
          1,
          "Corda de 10 m. +5 em Atletismo para descer de locais altos ou profundos. Permite amarrar pessoas inconscientes.",
        ],
        [
          "Equipamento de sobrevivência",
          "0",
          2,
          "Permite acampar e orientar-se sem treino e dá +5 em Sobrevivência nesses testes.",
        ],
        [
          "Lanterna tática",
          "I",
          1,
          "Ilumina o ambiente. Com ação de movimento, ofusque um ser em alcance curto por uma rodada. Ele fica imune à lanterna pelo resto da cena.",
        ],
        ["Máscara de gás", "0", 1, "+10 em Fortitude contra efeitos que dependam de respiração."],
        [
          "Mochila militar",
          "I",
          0,
          "Reduz a carga usada em 2 espaços, mesmo abaixo de zero. O desconto não se acumula.",
        ],
        ["Óculos de visão térmica", "I", 1, "Eliminam a penalidade em testes por camuflagem."],
        ["Pé de cabra", "0", 1, "+5 em Força para arrombar portas. Usado em combate como bastão."],
        [
          "Pistola de dardos",
          "I",
          1,
          "Dardo sonífero: se acertar, alvo inconsciente até o fim da cena (Fortitude DT Agi: desprevenido e lento por 1 rodada). Vem com 2 dardos.",
        ],
        ["Pistola sinalizadora", "0", 1, "Arma de disparo leve, alcance curto, 2d6 de fogo. 2 cargas."],
        [
          "Soqueira",
          "0",
          1,
          "+1 em rolagens de dano desarmado. Aceita modificações e maldições de arma corpo a corpo.",
        ],
        [
          "Spray de pimenta",
          "I",
          1,
          "Ação padrão em ser adjacente: cego por 1d4 rodadas (Fortitude DT Agi evita). 2 usos.",
        ],
        [
          "Taser",
          "I",
          1,
          "Ação padrão em ser adjacente: 1d6 de eletricidade e atordoado por 1 rodada (Fortitude DT Agi evita). 2 usos.",
        ],
        ["Traje hazmat", "I", 2, "+5 em resistência contra efeitos ambientais e resistência a químico 10."],
      ],
      par: [
        [
          "Amarras de (elemento)",
          "II",
          1,
          "Armadilha: ação completa + 2 PE, área 3x3m, Reflexos DT Int ou imóvel até o fim da cena. Laçar: ação padrão + 1 PE, Vontade DT Agi ou paralisado; manter custa 1 PE/rodada.",
        ],
        [
          "Câmara de aura paranormal",
          "II",
          1,
          "Foto: ação padrão + 1 PE. Revela auras paranormais na cor do elemento.",
        ],
        [
          "Componentes ritualísticos de (elemento)",
          "0",
          1,
          "Necessários para conjurar rituais do elemento (Sangue, Morte, Conhecimento ou Energia).",
        ],
        [
          "Emissor de pulsos paranormais",
          "II",
          1,
          "Ação completa + 1 PE. Atrai criaturas do mesmo elemento e afasta as do oposto (Vontade DT Pre evita).",
        ],
        [
          "Escuta de ruídos paranormais",
          "II",
          1,
          "Ação completa + 2 PE. Grava ruídos por até 24h. +5 em Ocultismo para identificar criatura.",
        ],
        [
          "Medidor de estabilidade da Membrana",
          "II",
          1,
          "Exige treino em Ocultismo. Avalia o estado da Membrana numa área e a chance de uma entidade se manifestar. (Categoria não consta na tabela.)",
        ],
        [
          "Scanner de manifestação paranormal de (elemento)",
          "II",
          1,
          "Ação padrão; consome 1 PE por rodada. Indica a direção das manifestações do elemento em alcance longo.",
        ],
      ],
    };
  We.push(
    [
      "Pregador pneumático",
      "0",
      "1d4",
      "x4",
      "Curto",
      "P",
      1,
      "Pontaria",
      "",
      0,
      "Ferramenta que pode ser empregada como arma em situação extrema: aparelho semelhante a uma pistola que dispara pregos sob pressão. Embora seja um dispositivo mecânico, conta como arma de fogo para seus poderes que afetam armas desse tipo. Armazena 300 pregos em rolo, o suficiente para durar uma missão inteira.",
    ],
    [
      "Estilingue",
      "0",
      "1d4",
      "x2",
      "Curto",
      "I",
      1,
      "Pontaria",
      "",
      0,
      "Permite que você aplique seu valor de Força às rolagens de dano. Dispara bolinhas, que podem ser reaproveitadas e, na falta delas, pedrinhas como munição; um pacote de bolinhas dura uma missão inteira, tem categoria 0 e ocupa o mesmo espaço do estilingue. Também pode lançar granadas; fazer isso permite arremessar uma granada em alcance longo.",
    ],
    [
      "Revólver compacto",
      "I",
      "2d4",
      "19/x3",
      "Curto",
      "P",
      1,
      "Pontaria",
      "Balas curtas",
      5,
      "Arma de baixo calibre, projetada para ser facilmente escondida no corpo. Se for treinado em Crime, você consegue carregar uma dessas armas sem que ela ocupe um espaço.",
    ],
    [
      "Baioneta",
      "0",
      "1d4",
      "19",
      "—",
      "P",
      1,
      "Luta",
      "",
      0,
      "Lâmina projetada para ser fixada em um fuzil ou arma similar. Você pode gastar uma ação de movimento para fixar a baioneta em uma arma de fogo de duas mãos. Se fizer isso, a baioneta se torna uma arma de duas mãos ágil e seu dano aumenta para 1d6. Você ainda pode atacar com a arma de fogo, mas sofre -1d20 em ataques à distância com ela.",
    ],
    [
      "Faca tática",
      "I",
      "1d6",
      "19",
      "Curto",
      "C",
      1,
      "Luta",
      "",
      0,
      "Faca balanceada para contra-ataques rápidos e bloqueios. Se usada na ação especial contra-atacar, fornece +2 no teste de ataque para contra-atacar. Se usada na ação especial bloqueio, você pode gastar 2 PE e sacrificar a faca tática para aumentar a RD do bloqueio em +20. É uma arma ágil e pode ser arremessada.",
    ],
    [
      "Gancho de carne",
      "0",
      "1d4",
      "x4",
      "—",
      "P",
      1,
      "Luta",
      "",
      0,
      "Usado para pendurar carne em frigoríficos, este gancho metálico pode servir como arma. Também pode ser amarrado a um pedaço de corda ou corrente; isso aumenta seu alcance para 4,5m e o transforma em um item de espaço 2.",
    ],
    [
      "Bastão policial",
      "I",
      "1d6",
      "x2",
      "Curto",
      "I",
      1,
      "Luta",
      "",
      0,
      "Essencialmente um bastão com uma guarda lateral, é a arma branca de uso padrão da maioria das forças policiais. Além de desferir golpes contundentes, pode ser usada para aparar ataques; quando usa a ação especial esquiva com um bastão policial, o bônus que você recebe na Defesa aumenta em +1. É uma arma ágil.",
    ],
    [
      "Picareta",
      "0",
      "1d6",
      "x4",
      "—",
      "P",
      1,
      "Luta",
      "",
      0,
      "Essencialmente uma ferramenta de mineração e demolição, pode ser empregada em combate na falta de armas apropriadas.",
    ],
    [
      "Shuriken",
      "I",
      "1d4",
      "x2",
      "Curto",
      "P",
      0.5,
      "Pontaria",
      "",
      0,
      'Pequenos projéteis metálicos em forma de estrelas ou dardos, usados por artistas marciais (e fãs de ninjas). Se for veterano em Pontaria, uma vez por rodada, quando ataca com uma shuriken, você poderá gastar 1 PE para fazer um ataque adicional com a shuriken contra o mesmo alvo. Uma única shuriken representa um "pacote" suficiente para duas cenas (ou 10 shurikens, se estiver usando a regra opcional de contagem de munição).',
    ],
    [
      "Pistola pesada",
      "I",
      "2d8",
      "18",
      "Curto",
      "B",
      1,
      "Pontaria",
      "Balas curtas",
      10,
      "Versão de calibre superior da tradicional pistola. Sua potência e recuo impõem uma penalidade de -1d20 em testes de ataque; empunhá-la com as duas mãos anula essa penalidade.",
    ],
    [
      "Espingarda de cano duplo",
      "II",
      "4d6",
      "x3",
      "Curto",
      "B",
      2,
      "Pontaria",
      "Cartuchos",
      2,
      "Geralmente usada para caça, essa versão da espingarda conta com dois canos paralelos, cada um com um gatilho e capacidade para um cartucho. Ao contrário de outras armas de fogo, você precisa gastar uma ação de movimento para recarregá-la após disparar seus dois cartuchos. Quando ataca com essa arma, você pode disparar os dois canos no mesmo alvo; se fizer isso, sofre -1d20 no teste de ataque, mas o dano da arma aumenta para 6d6.",
    ],
  );
  se.ace.push(
    [
      "Amuleto sagrado",
      "0",
      1,
      "Utensílio especial na forma de shimenawa, rosário, fio de contas, contas de oração ou qualquer outro objeto que reforce sua fé e ajude a blindá-lo das desgraças do dia a dia. Ocupa o espaço de um item vestido e fornece +2 em Religião e Vontade.",
    ],
    [
      "Celular",
      "0",
      1,
      "Utensílio especial. Serve para tirar fotos, gravar áudios e vídeos, acessar a internet e até ligar para outras pessoas. Se tiver acesso à internet, fornece +2 em testes de perícia que envolvam adquirir informações. Possui uma lanterna fraca que ilumina em um cone de 4,5m.",
    ],
    [
      "Chave de fenda universal",
      "0",
      1,
      "Ferramenta que pode ser considerada um milagre da engenharia humana. Fornece +2 em testes de perícia para criar ou reparar objetos, desde panelas de cozinha até motores de avião. Também fornece o bônus se usada como item de apoio em situações especiais, como lidar com cabos para hackear um servidor.",
    ],
    [
      "Chaves",
      "0",
      1,
      "Molhos de chaves (de casa, veículo, cadeados etc.). Usar o barulho de um molho de chaves para distrair alguém (jogando as chaves, por exemplo) fornece +2 em testes de Furtividade feitos na mesma rodada.",
    ],
    [
      "Documentos falsos",
      "I",
      1,
      "Conjunto de documentos (identidade funcional, carteira de habilitação, cartões de crédito etc.) em nome de uma identidade falsa. Você recebe +2 em testes de Diplomacia, Enganação e Intimidação para se passar pela pessoa representada pelos documentos.",
    ],
    [
      "Manual operacional",
      "I",
      1,
      "Livro com lições práticas sobre um assunto. Existe um manual operacional para cada perícia; gastar uma ação de interlúdio lendo um manual permite que você use essa perícia como se fosse treinado nela até o próximo interlúdio. Um manual operacional aprimorado também fornece +5 na perícia. Você só pode receber o benefício de um manual operacional por vez.",
    ],
    [
      "Notebook",
      "0",
      2,
      "Utensílio especial. Como um celular, se tiver acesso à internet fornece +2 em testes de perícia que envolvam adquirir informações. Por sua tela maior, pode ser usado para entretenimento de forma mais agradável; ao relaxar em cenas de interlúdio, você recupera 1 ponto adicional de Sanidade. A luz do monitor ilumina em um cone de 4,5m. Tablets estão inclusos como uma variação de notebook.",
    ],
  );
  se.exp.push(
    [
      "Dinamite",
      "I",
      1,
      "Artefato explosivo à base de nitroglicerina, ajeitado em um bastão com 20 cm de comprimento. Com a mesma ação padrão é possível acender seu pavio com uma das mãos e arremessá-la com a outra a um ponto em alcance médio. Afeta um raio de 6m: seres e objetos soltos na área sofrem 4d6 de impacto e 4d6 de fogo e ficam em chamas (Reflexos DT Agi reduz à metade e evita a condição).",
    ],
    [
      "Explosivo plástico",
      "I",
      1,
      "Massa adesiva do tamanho de uma esponja, com pinos e detonador remoto. Preparar: duas rodadas para fixar os pinos e grudar em uma superfície. Detonar: ação livre com o detonador (alcance longo) ou causando pelo menos 1 ponto de dano de fogo ou eletricidade nele. Causa 16d6 de impacto em seres e objetos em raio de 3m (Reflexos DT Int reduz à metade). Se usado por um especialista em explosivos (treinado em Crime ou Profissão adequada, a critério do mestre), causa o dobro de dano em objetos e estruturas e ignora sua RD.",
    ],
    [
      "Galão vermelho",
      "0",
      2,
      "Galão marcado com um símbolo de chama, carrega substâncias inflamáveis. Ao sofrer dano de fogo ou balístico, explode em uma esfera de 6m de raio: seres na área sofrem 12d6 de fogo e ficam em chamas (Reflexos DT 25 reduz à metade e evita a condição). A área fica em chamas (1d6 de fogo por rodada em seres e objetos) até ser apagada ou a cena acabar. Veja Fogo e Fumaça.",
    ],
    [
      "Granada de gás sonífero",
      "I",
      1,
      "Libera fumaça branca em raio de 6m a partir do ponto de impacto. Seres que comecem seus turnos na área ficam inconscientes e caídos ou, se envolvidos em atividade física intensa (como combate), ficam exaustos por 1 rodada, depois fatigados (em ambos os casos, Fortitude DT Agi reduz para fatigado por 1d4 rodadas). O gás permanece na área por 2 rodadas.",
    ],
    [
      "Granada de PEM",
      "I",
      1,
      "Emite um poderoso pulso eletromagnético que desativa todos os equipamentos elétricos em um raio de 18m até o fim da cena. Criaturas de Energia na área sofrem 6d6 de impacto e ficam atordoadas por 1 rodada (apenas uma vez por cena; Fortitude DT Agi reduz à metade e evita a condição).",
    ],
  );
  se.ope.push(
    [
      "Alarme de movimento",
      "0",
      1,
      "Pequeno objeto controlado por dispositivo móvel ou aplicativo de celular. Ação completa para posicionar e ativar; depois, sempre que houver movimento significativo em um cone de 30m para onde foi apontado, sinaliza o dispositivo de controle. Sensibilidade regulável (padrão: ser Pequeno ou maior se movendo na área). A sinalização pode ser discreta ou um alarme sonoro alto e agudo.",
    ],
    [
      "Alimento energético",
      "II",
      1,
      "Alimentos e suplementos de alta tecnologia que recuperam as energias mentais de um agente. Ação padrão para consumir: recupera 1d4 PE.",
    ],
    [
      "Aplicador de medicamentos",
      "I",
      1,
      "Bombas injetoras portáteis presas ao braço ou perna: aplica uma substância (cicatrizante ou medicamento) com uma ação de movimento. Tem espaço para três doses (já contabilizadas no espaço do item). Carregar uma dose é uma ação padrão.",
    ],
    [
      "Braçadeira reforçada",
      "I",
      1,
      "Absorve o impacto ao bloquear golpes com o braço. Aumenta em +2 a RD que você recebe por usar um bloqueio.",
    ],
    [
      "Cão adestrado",
      "I",
      0,
      "Um personagem treinado em Adestramento pode usar um cão adestrado como aliado. Bônus: +2 em Investigação e Percepção. Ladrar e Morder: 1 PE para o cão assumir uma postura defensiva ao seu redor; você recebe +2 na Defesa por 1 rodada.",
    ],
    [
      "Coldre saque rápido",
      "I",
      1,
      "Uma vez por rodada, você pode sacar ou guardar uma arma de fogo leve como uma ação livre.",
    ],
    [
      "Equipamento de escuta",
      "I",
      1,
      "Receptor (alcance 90m) e três transmissores que captam sons em raio de 9m. Instalar um transmissor demora alguns minutos e exige teste de Crime (DT 20); o resultado também é a DT para outras pessoas o encontrarem. Instalar discretamente com pessoas presentes: ação completa, Furtividade oposta à Percepção dos presentes, e a DT do teste de Crime aumenta em +5.",
    ],
    [
      "Estrepes (saco)",
      "0",
      1,
      "Usar um saco em combate: ação padrão para cobrir um quadrado de 1,5m. Quem pisar sofre 1d4 de perfuração e fica lento por um dia. Em perseguição, pode aplicar como parte da ação, mas sofre -1d20 no teste; o perseguidor que pisar sofre -1d20 em testes de perseguição até o fim da cena. Reflexos (DT Agi) evita. Não afeta seres que resistem a todo o dano.",
    ],
    [
      "Faixa de pregos",
      "I",
      2,
      "Trilha de hastes metálicas sanfonadas com pregos. Funciona como estrepes, mas ocupa uma linha de 9m. Veículos com pneus de borracha que passem pela faixa têm os pneus perfurados e o deslocamento reduzido pela metade.",
    ],
    [
      "Isqueiro",
      "0",
      0.5,
      "Ação de movimento para produzir uma pequena chama. Incendeia objetos inflamáveis e emite luz em um raio de 3m.",
    ],
    [
      "Antibiótico",
      "I",
      0.5,
      "Ação padrão, em você ou em um ser adjacente. Fortalece a imunidade contra vírus e bactérias. +5 no próximo teste de Fortitude contra efeitos de uma doença feito até o fim do dia.",
    ],
    [
      "Antídoto",
      "I",
      0.5,
      "Ação padrão, em você ou em um ser adjacente. +5 no próximo teste de Fortitude contra efeitos de um veneno até o fim do dia. Um antídoto feito para um veneno específico, em vez disso, remove completamente o veneno.",
    ],
    [
      "Antiemético",
      "I",
      0.5,
      "Ação padrão, em você ou em um ser adjacente. Remove a condição enjoado e fornece +5 em testes para evitar essa condição até o fim da cena. A critério do mestre, pode funcionar contra outras condições causadas por náuseas e vômitos.",
    ],
    [
      "Anti-histamínico",
      "I",
      0.5,
      "Ação padrão, em você ou em um ser adjacente. Reduz reações alérgicas perigosas. +5 no próximo teste contra efeitos de uma alergia feito até o fim do dia.",
    ],
    [
      "Anti-inflamatório",
      "I",
      0.5,
      "Ação padrão, em você ou em um ser adjacente. Reduz reações inflamatórias, diminuindo dor e inchaço. Fornece 1d8+2 PV temporários.",
    ],
    [
      "Antitérmico",
      "I",
      0.5,
      "Ação padrão, em você ou em um ser adjacente. Reduz reações febris perigosas e alivia dores de cabeça, permitindo um novo teste contra uma condição mental que o usuário esteja sofrendo. Só funciona uma vez por cena.",
    ],
    [
      "Broncodilatador",
      "I",
      0.5,
      "Ação padrão, em você ou em um ser adjacente. Auxilia na respiração. +5 em testes para evitar as condições asfixiado ou fatigado feitos até o fim do dia.",
    ],
    [
      "Coagulante",
      "I",
      0.5,
      "Ação padrão, em você ou em um ser adjacente. +5 em testes para se estabilizar da condição sangrando feitos até o fim do dia. Se usado com um teste de Medicina para remover a condição morrendo, também fornece +5 nesse teste.",
    ],
    [
      "Óculos de visão noturna",
      "I",
      1,
      "Alimentados por uma bateria, permitem enxergar no escuro, como se tivesse visão no escuro. O usuário recebe -1d20 em testes de resistência contra a condição ofuscado e efeitos baseados em luz (como uma granada de atordoamento).",
    ],
    ["Óculos escuros", "0", 1, "Um personagem vestindo óculos escuros não pode ser ofuscado."],
    [
      "Pá",
      "0",
      2,
      "Pesada ferramenta que fornece +5 em testes de Força para cavar buracos e mover detritos. Pode ser usada em combate como um bastão.",
    ],
    [
      "Paraquedas",
      "I",
      2,
      "Anula o dano de queda. Personagens veteranos em Acrobacia, Pilotagem, Reflexos, Tática ou uma Profissão específica sabem usá-lo. Caso contrário, ou em quedas muito curtas, é preciso um teste de Reflexos (DT 20); se falhar, o dano de queda é reduzido apenas à metade.",
    ],
    [
      "Traje de mergulho",
      "I",
      2,
      "Equipamento com suprimento de ar para respirar e se deslocar debaixo da água.",
    ],
    ["Traje espacial", "II", 5, "Traje pressurizado com suprimento de ar para operar no vácuo."],
  );
  se.par.push(
    ["Catalisador ampliador de (elemento)", "I", 0.5, ""],
    ["Catalisador perturbador de (elemento)", "I", 0.5, "A DT para resistir ao ritual aumenta em +2."],
    ["Catalisador potencializador de (elemento)", "I", 0.5, ""],
    ["Catalisador prolongador de (elemento)", "I", 0.5, ""],
    ["Ligação direta infernal", "II", 1, ""],
    ["Medidor de condição vertebral", "II", 1, ""],
    ["Pé de morto", "II", 1, ""],
    ["Pendrive selado", "II", 0.5, ""],
    ["Valete da salvação", "I", 0.5, ""],
  );
  (function () {
    let e = {
      "Catalisador ampliador de (elemento)":
        "Aumenta o alcance do ritual em um passo (apenas de curto para médio, de médio para longo ou de longo para extremo) ou dobra a área de efeito. Por exemplo, uma Dissonância Acústica ampliada tem seu alcance aumentado para longo ou sua área aumentada para 12m de raio. Consumido ao ser usado; só é possível usar um catalisador por ritual.",
      "Catalisador potencializador de (elemento)":
        "O dano do ritual aumenta em um dado do mesmo tipo. Consumido ao ser usado; só é possível usar um catalisador por ritual.",
      "Catalisador prolongador de (elemento)":
        "A duração do ritual dobra. Por exemplo, um Distorcer Aparência prolongado tem sua duração aumentada para duas cenas. Não funciona para rituais instantâneos ou sustentados. Consumido ao ser usado; só é possível usar um catalisador por ritual.",
      "Catalisador perturbador de (elemento)":
        "A DT para resistir ao ritual aumenta em +2. Consumido ao ser usado; só é possível usar um catalisador por ritual.",
      "Ligação direta infernal":
        "Um amontoado de fios de cobre contaminados com Sangue e Energia. Você pode gastar uma ação completa para usar os fios para ligar um veículo automaticamente. Isso faz os fios invadirem os controles do veículo animando-o de forma paranormal; o veículo recebe RD 20 (cumulativa com qualquer RD que já possua) e imunidade a Sangue, e você recebe +5 em testes de Pilotagem para conduzi-lo. Entretanto, nesse estado o veículo tentará causar o máximo de confusão possível; as consequências de qualquer falha nos testes de Pilotagem são amplificadas a critério do mestre (de forma geral, qualquer dano ou penalidade causado por uma falha é dobrado). Remover a ligação direta infernal de um veículo é uma ação completa.",
      "Medidor de condição vertebral":
        "Este item grotesco é uma coluna vertebral sustentada por Lodo de Morte e revestida com cabos e fios de Energia. Para ser usado, deve ser conectado à coluna vertebral, em um procedimento que exige uma ação completa e causa profunda dor e agonia, deixando o usuário atordoado por uma rodada. O medidor conta como uma vestimenta que fornece +2 em Fortitude. Além disso, uma vez conectado ele se ilumina em cores que vão do vermelho, na base, passando por amarelo no centro até verde no topo. Essas cores indicam a saúde do usuário, sendo verde a melhor condição. Além disso, se o usuário estiver sob um efeito paranormal, o item emitirá pulsos de luz lilás. Por fim, as informações fornecidas pelo item concedem um bônus de +5 em testes de Medicina feitos para auxiliar o usuário.",
      "Pé de morto":
        "Estas botas macabras foram costuradas com a pele de cadáveres amaldiçoados pela Morte. Com essa matéria grotesca, a bota mantém os passos do usuário leves e quase inaudíveis, como se ele fosse um fantasma se aproximando sem fazer barulho. Você recebe +5 em Furtividade e, em cenas de furtividade, qualquer ação chamativa que envolva apenas se mover (como correr ou saltar) aumenta a visibilidade em apenas +1.",
      "Pendrive selado":
        "Este dispositivo está gravado com sigilos dourados de Conhecimento. Graças à proteção desses sigilos, o pen drive não pode ser invadido ou afetado por rituais, seres e efeitos de Energia. Isso mantém seus arquivos protegidos, e permite que ele seja usado para invadir outros dispositivos sem ser contaminado pela entidade. Existem outros modelos de dispositivos selados, como HDs externos e celulares.",
      "Valete da salvação":
        "Assim como um valete servia a seus senhores, esta carta, um valete de ouros pintada de dourado e coberta com sigilos de Conhecimento, serve para salvá-lo de uma situação complicada. Para usá-la, você deve gastar uma ação padrão para atirá-la ao ar. Ela então irá voar em alcance médio, apontando para a melhor rota de fuga dentro deste alcance, e deixará de existir. Se a carta for gasta em uma cena de perseguição, você é bem-sucedido em uma ação de cortar caminho.",
    };
    (se.par.forEach((a) => {
      e[a[0]] && (a[3] = e[a[0]]);
    }),
      se.par.push(
        [
          "Catalisador ritualístico de Sangue",
          "I",
          0.5,
          "Componentes ritualísticos alterados pela exposição ao paranormal; são consumidos ao usar. Exemplos: larvas, vermes e outras pequenas criaturas vivas consumidas pelo Sangue; coração coberto de arame farpado inexplicavelmente batendo; faca usada por um serial killer famoso. Ao ser consumido, o catalisador derrete e se torna uma gosma vermelha e pulsante, completamente inútil.",
        ],
        [
          "Catalisador ritualístico de Morte",
          "I",
          0.5,
          "Componentes ritualísticos alterados pela exposição ao paranormal; são consumidos ao usar. Exemplos: crânio pequeno com Lodo escorrendo; cinzas de um luzidio; fruto misterioso paranormal apodrecido; raízes mortas entrelaçadas que se movem; um pequeno ser vivo filhote aprisionado em uma gaiola. Ao ser consumido, o catalisador envelhece rapidamente até se desintegrar em pó.",
        ],
        [
          "Catalisador ritualístico de Conhecimento",
          "I",
          0.5,
          "Componentes ritualísticos alterados pela exposição ao paranormal; são consumidos ao usar. Exemplos: pergaminho ancestral com textos escritos em sigilos de Conhecimento; joias paranormais encontradas na pirâmide de um faraó; balança dourada que nunca se move; um Existido inofensivo aprisionado. Ao ser consumido, o catalisador é inexistido da Realidade.",
        ],
        [
          "Catalisador ritualístico de Energia",
          "I",
          0.5,
          "Componentes ritualísticos alterados pela exposição ao paranormal; são consumidos ao usar. Exemplos: cubo mágico metálico caótico que não para de se embaralhar; cartas de baralho que mudam toda vez que você olha; uma brasa que nunca se apaga; celular contendo um vírus paranormal; uma pequena bola plasmática que nunca desliga. Ao ser consumido, o catalisador vibra até implodir e se tornar inútil.",
        ],
        [
          "Lente de revelação (modificação)",
          "0",
          0,
          "Modificação para câmera de aura paranormal. Uma câmera de aura modificada com esta lente permite ver seres invisíveis e incorpóreos e ignorar a camuflagem deles. Além disso, você pode gastar uma ação padrão e 1 PE para fotografar uma criatura em alcance curto. Até o fim da cena, a criatura fotografada perde camuflagem e invisibilidade e se torna corpórea (Vontade DT Pre evita).",
        ],
      ),
      (se.amal = [
        [
          "Ampulheta do tempo sofrido",
          "II",
          1,
          "Uma ampulheta de madeira trabalhada, com areia negra em seu interior. Quando é girada, os grãos assumem formas vagamente humanoides, que erguem os braços em desespero conforme são sugadas para a parte inferior do dispositivo. Se estiver empunhando a ampulheta do tempo sofrido, você pode gastar 5 PE para receber imediatamente os benefícios de uma ação de interlúdio a sua escolha. Uma vez usado a ampulheta, você não pode usá-la novamente até gastar uma ação de interlúdio para devolver o tempo que a Morte lhe emprestou.",
          "",
          "Morte",
        ],
        [
          "Arreio neural",
          "II",
          1,
          "Este conjunto de correias de couro e fivelas metálicas pode ser fixado à cabeça de uma pessoa de forma semelhante à cabeçada de um cavalo, expondo sua arcada dentária e mantendo seus olhos abertos. Um aparato amaldiçoado da era Vitoriana, este dispositivo converte certas correntes em estímulos cerebrais. Se estiver usando o arreio neural, sempre que sofrer 5 ou mais pontos de dano de eletricidade ou Energia, você recupera 1 PE. Você pode recuperar um máximo de PE desta forma igual ao dobro do seu Vigor no mesmo dia.",
          "",
          "Energia",
        ],
        [
          "Câmera obscura",
          "III",
          1,
          "Uma das versões mais antigas e usadas de todas as câmeras de aura paranormal. Reza a lenda de que essa Polaroid Model 95 capturou tantas auras que se tornou incrivelmente poderosa contra criaturas fantasmagóricas. Esta versão de câmera de aura paranormal possui a modificação lente de revelação, mas a DT para resistir a seu efeito aumenta em +10. Além disso, se falhar, a criatura também sofre 6d6 pontos de dano de frio conforme partes de sua forma são inexistidas. Apenas criaturas com alguma habilidade de invisibilidade, incorporeidade ou camuflagem sofrem esse dano.",
          "",
          "Conhecimento",
        ],
        [
          "Centrifugador existencial",
          "III",
          1,
          'Este pequeno dispositivo formado por dois círculos de cobre concêntricos foi criado por um inventor desconhecido do século XVII. Você pode gastar uma ação padrão e 3 PE para ativar o dispositivo, o que faz com que os dois círculos girem rapidamente em sentidos opostos. Quando isso acontece, você é dividido em duas possibilidades de futuro e recebe um turno adicional na última contagem de iniciativa desta rodada, estando brevemente em dois lugares ao mesmo tempo. Ambas as versões de você são consideradas sua "versão verdadeira", mas você deve sortear qual delas irá se dissipar ao final da rodada. Efeitos que afetarem qualquer uma das versões durante a rodada seguem afetando seu personagem, se aplicáveis. O seu "outro você" não é considerado outra pessoa adicional para qualquer efeito de jogo. Sempre que usar este item, você deve fazer um teste de Ocultismo (DT 15 + 5 por uso adicional no mesmo dia). Se falhar, você é separado em nível energético e perde metade de seus atributos (arredondado para baixo). Você recupera 1 ponto de cada atributo ao final de cada interlúdio.',
          "",
          "Energia",
        ],
        [
          "Conector de membros",
          "III",
          1,
          'Ninguém sabe que tipo de "cientista louco" desenvolveu esse aparato, composto por dois anéis metálicos de tamanhos adaptáveis, banhados em símbolos de Sangue e conectados por uma sanfona de tecido humano. Você pode usar esse item e uma ação padrão para reconectar um braço, perna ou cabeça decepados de uma pessoa ou animal, desde que o ferimento tenha ocorrido em até três rodadas. Reconectar a parte perdida não cura PV mas, se o alvo estava morrendo ou morto, ele perde estas condições e fica inconsciente e com 1 PV. Se o conector for removido, a parte é novamente decepada e não poderá ser reconectada por este item novamente. Quando é usado, o conector tem uma chance de 25% de conceder uma fagulha de "vida própria" à parte reconectada. Se isso acontecer e a parte for uma perna, o membro tentará andar em outras direções por conta própria. Se a parte for um braço, o alvo sofrerá uma penalidade de -1d20 em testes que exijam o uso daquele braço, pois o membro tentará tatear ao redor ou até mesmo atrapalhar a ação. Por fim, se a parte era a cabeça, no início de cada cena de grande tensão (como um combate ou uma perseguição), o alvo tem 25% de chance de ficar confuso. Há boatos de que estes efeitos podem ser removidos da parte reconectada, mas não se sabe exatamente como.',
          "",
          "Sangue",
        ],
        [
          "Dose d'A Praga",
          "III",
          1,
          "Um pequeno frasco de vidro reforçado contendo um líquido espesso vermelho que se rebate violentamente contra as paredes da sua pequena prisão. Você pode gastar uma ação padrão para abrir o frasco e fazer com que você ou um ser adjacente fique sob efeito dos poderes paranormais Arma de Sangue, Sangue de Ferro e Sangue Vivo até o fim da cena. Quando o efeito se encerra, o ser deve fazer um teste de Fortitude (DT 20 + 5 por dose anterior desde o último interlúdio). Se falhar, sofre 2d4 pontos de dano mental e mantém os poderes até o fim da próxima cena, ficando também sob efeito do ritual Ódio Incontrolável.",
          "",
          "Sangue",
        ],
        [
          "Enxame fantasmagórico",
          "III",
          1,
          "Um manto leve e quase imperceptível composto de traças e mariposas espectrais que foi tecido por algum bruxo de séculos passados. Enquanto estiver vestido, este manto amaldiçoado deixa seu usuário invisível. Contudo, o usuário se torna o alimento das traças e mariposas que formam a veste; enquanto estiver vestindo o manto, você sofre 1 ponto de dano mental no início de cada um de seus turnos. Esse dano mental ignora todo tipo de resistência a dano.",
          "",
          "Conhecimento",
        ],
        [
          "Espelho refletor",
          "II",
          1,
          "Esta pequena placa metálica foi adquirida de corpos de criaturas como o Ciborgue, e polida ritualisticamente até se tornar reflexiva. Um espelho refletor pode ser usado para refletir imagens em ângulos impossíveis; você pode gastar uma ação de movimento para observar um ponto ou ser fora de seu ângulo de visão em alcance médio; quando faz isso você recebe +1d20 em Percepção e tem uma chance de enxergar mesmo objetos e seres com cobertura total. Além disso, quando sofre dano de Energia, você pode sacrificar o espelho para evitar esse dano e refleti-lo de volta à sua origem.",
          "",
          "Energia",
        ],
        [
          "Fuzil alheio",
          "IV",
          2,
          'Com o ir e vir dos Alheios, certas ferramentas alienígenas ficaram para trás. Entre elas, armas paranormais adquiridas por agentes de limpeza após a derrota de alguns desses monstros do "outro mundo". Esta arma é um fuzil de precisão com mira telescópica e mira laser, que causa dano de Energia e não precisa de munição.',
          "",
          "Energia",
        ],
        [
          "Injeção de Lodo",
          "II",
          0.5,
          "Uma velha seringa de bronze enferrujado com uma grande agulha preenchida com o Lodo preto da Morte, que escorre sutilmente para fora. Você pode gastar uma ação padrão e o conteúdo da seringa para injetar o Lodo em você ou um ser adjacente voluntário. Até o fim da cena o ser recebe vulnerabilidade a dano balístico e de Energia mas, na próxima vez em que for reduzido a 0 PV nesta mesma cena, em vez disso é reduzido a 1 PV.",
          "",
          "Morte",
        ],
        [
          "Instantâneo mortal",
          "II",
          0.5,
          "Este item é uma fotografia que retrata um dos últimos momentos de uma pessoa antes de sua morte (como um condenado sendo preparado para a forca ou um paciente terminal prestes a expirar). Existem diversas versões deste item, algumas uma simples foto em papel, outras um quadro adornado por uma sólida moldura ou mesmo uma imagem digital. Cada instantâneo mortal retrata pessoas diferentes, em circunstâncias de morte variadas. Se estiver empunhando um instantâneo mortal e fizer um teste de perícia para procurar pistas, você pode olhar fixamente para a imagem e gastar 1 PE. Se o teste for de uma perícia relacionada às circunstâncias de morte da fotografia, a imagem da pessoa irá se mover discretamente, apontando em uma direção útil para o teste (efetivamente concedendo +1d20 no teste). Por exemplo, um teste de Crime para encontrar uma pista pode receber o bônus se você estiver segurando um instantâneo mortal com a imagem de um criminoso. O mestre tem a palavra final sobre as perícias que se relacionam a um determinado instantâneo mortal.",
          "",
          "Morte",
        ],
        [
          "Mandíbula agonizante",
          "II",
          1,
          "A parte inferior de um crânio, ainda com músculos e símbolos pintados com sangue, que emite sons perturbadores, como se estivesse sendo torturado. Você pode gastar uma ação padrão para pressionar a mandíbula, fazendo-a sentir mais dor, e arremessá-la em um ponto à sua escolha em alcance médio. O item começará a agonizar e gritar muito alto, acobertando qualquer outro som em um raio de 30 metros até o fim da cena. Se usar esse item em uma cena de furtividade, você passa automaticamente em um teste para distrair. Criaturas de Sangue, em especial, são fortemente atraídas pelos gritos da mandíbula, e precisam passar em um teste de Vontade (DT 35) para evitar ir até ela e comê-la. No fim da cena, a mandíbula para de gritar, volta a agonizar baixinho e só pode ser usada novamente após descansar por uma cena.",
          "",
          "Sangue",
        ],
        [
          "Primeira Adaga, A",
          "III",
          1,
          "Por milênios, adagas se tornaram um símbolo ritualístico poderoso, sendo associadas à conjuração de rituais e armas de ocultistas. Contudo, todo mito tem uma origem. Este item amaldiçoado é a primeira adaga que já foi usada em um ritual. Apesar de ser a origem de uma das idealizações mais profundas do ocultismo humano, esta arma não impressiona à primeira vista. É uma lâmina de pedra polida e cabo de madeira tão primitiva quanto os primeiros sacrifícios humanos para entidades sobrenaturais. Entretanto, qualquer um treinado em Ocultismo reconhece o horror que ela representa. Se for empregada como um componente ritualístico, ela concede ao ritual os efeitos dos catalisadores ampliador, perturbador, potencializador e prolongador. Além disso, o tempo de conjuração do ritual se torna 1 rodada (isso se aplica mesmo com as regras opcionais Conjuração Complexa e Combate Narrativo). Contudo, o poder fornecido pela adaga tem um preço: o conjurador perde uma quantidade de pontos de vida igual à metade de seus PV totais (esta perda conta como dano para efeitos de calcular dano massivo). É possível usar uma vítima de sacrifício para pagar esse preço em vida, mas isso é um ato de extrema crueldade ou desespero.",
          "",
          "Medo",
        ],
        [
          "Projétil de Lodo, curto",
          "I",
          1,
          "Um projétil forjado por mãos habilidosas que empregaram o Lodo como parte do processo de fundição do metal, fazendo com que ele carregue a Morte consigo, literalmente. Forjar uma dessas munições é um trabalho árduo, mas o resultado é uma ferramenta poderosa contra criaturas de Sangue. Projéteis de Lodo podem ser encontrados em versões curtas e longas. Usar um projétil de Lodo troca todo o dano da arma para Morte. Entretanto, ao fim da cena, a arma se degrada, sendo consumida pelo tempo até ser completamente desfeita.",
          "",
          "Morte",
        ],
        [
          "Projétil de Lodo, longo",
          "II",
          1,
          "Um projétil forjado por mãos habilidosas que empregaram o Lodo como parte do processo de fundição do metal, fazendo com que ele carregue a Morte consigo, literalmente. Forjar uma dessas munições é um trabalho árduo, mas o resultado é uma ferramenta poderosa contra criaturas de Sangue. Projéteis de Lodo podem ser encontrados em versões curtas e longas. Usar um projétil de Lodo troca todo o dano da arma para Morte. Entretanto, ao fim da cena, a arma se degrada, sendo consumida pelo tempo até ser completamente desfeita.",
          "",
          "Morte",
        ],
        [
          "Rádio chiador",
          "II",
          1,
          "Um pequeno rádio gravador de bolso que já captou o áudio de inúmeras vidas se esvaindo. É como se estivesse constantemente empoeirado e pela sua aparência sequer deveria estar funcionando, mas um chiado perturbador e constante pode ser escutado vindo de dentro. Funciona com pilhas que duram doze horas antes de se tornarem Lodo preto. Enquanto estiver ligado, emite chiados estáticos se houver qualquer criatura Paranormal em alcance extremo. O chiado se torna mais alto conforme a proximidade de um destes elementos, o que permite estimar sua direção e categoria de alcance aproximadas. Criaturas Paranormais tendem a se sentir atraídas pelo chiado uma vez que possam ouvi-lo. As funções normais do rádio gravador não funcionam, mas ele pode ficar desligado para não emitir barulho.",
          "",
          "Morte",
        ],
        [
          "Repositório do fracasso",
          "II",
          1,
          "Esta pequena caixinha de madeira se assemelha a um antigo porta-joias. Seu exterior, entretanto, é decorado com figuras espectrais que expressam um desespero profundo. Sempre que uma criatura Paranormal em alcance médio faz um teste, para cada resultado 1 nos d20 desse teste, o repositório do fracasso recebe uma carga, até um máximo de 6 cargas. Uma vez por rodada, você pode consumir uma dessas cargas para recuperar 1d4 PE. Sempre que faz isso, entretanto, você sofre uma penalidade cumulativa de -1 em Vontade até seu próximo interlúdio.",
          "",
          "Conhecimento",
        ],
        [
          "Retalho tenebroso",
          "II",
          1,
          "Este pedaço de carne retangular com pele e alguns pelos bestiais esparsos é impregnado de instintos primais. Você pode gastar uma ação padrão para aplicá-lo sobre seu rosto como se fosse uma máscara. Se fizer isso, recebe faro e visão no escuro, mas sofre vulnerabilidade a Morte e -2d20 em testes de perícias de interação social, como Diplomacia e Enganação. Além disso, conforme permanece em seu rosto, as energias do retalho parecem impregná-lo em fúria; para cada dia em sequência com o retalho tenebroso, você recebe um bônus cumulativo de +1 em rolagens de dano. Esse poder, entretanto, tem um custo, pois o retalho lentamente tenta se alimentar de sua carne; ao final de cada dia, você perde 1d6 pontos de vida (Fortitude DT 15, +5 a cada teste adicional em sequência, evita). Para remover o retalho você deve gastar uma ação padrão e passar em um teste de Fortitude (como acima). Se falhar, perde 1d6 pontos de vida. A perda de vida causada pelo retalho só pode ser recuperada após ele ser removido. O retalho se solta automaticamente se a pessoa em que estiver aplicado morrer.",
          "",
          "Sangue",
        ],
        [
          "Tábula do saber custoso",
          "II",
          1,
          "Esta pequena tábula, marcada com sigilos de Conhecimento, fornece conhecimento do Outro Lado às custas da integridade da mente de seu usuário. Se estiver empunhando a Tábula do Saber Custoso, você pode usá-la para receber os benefícios de ser treinado em uma perícia por um único teste. Se fizer isso, você perde uma quantidade de pontos de Sanidade igual ao seu valor no atributo-chave dessa perícia.",
          "",
          "Conhecimento",
        ],
      ].map((a) => [a[0], a[1], a[2], "(" + a[5] + ") " + a[3], "", a[5]])));
  })();
  se.amal.push(...Yi);
  se.ope.push(
    ["Caixa de dardos", "0", 1, "Dois dardos para a pistola de dardos."],
    ["Caixa de sinalizadores", "0", 1, "Duas cargas para a pistola sinalizadora."],
  );
  var Qr = [
    ["all", "Todos"],
    ["arm", "Armas"],
    ["pro", "Proteções"],
    ["mun", "Munições"],
    ["ace", "Acessórios"],
    ["exp", "Explosivos"],
    ["ope", "Operacionais"],
    ["par", "Paranormais"],
    ["amal", "Amaldiçoados"],
  ];
  var Ro = ["Nenhuma", "Balas curtas", "Balas longas", "Cartuchos", "Combustível", "Flechas", "Foguete"];
  var fo = {
      pro: [
        ["Antibombas", "+5 em resistência contra efeitos de área. Só pesada."],
        ["Blindada", "RD da proteção passa a 5. +1 espaço. Só pesada."],
        ["Discreta", "−1 espaço e +5 em Crime para ocultar, mesmo sem treino. Só leve."],
        ["Reforçada", "+2 Defesa e +1 espaço. Incompatível com Discreta."],
      ],
      ace: [
        ["Aprimorado", "O bônus de perícia passa a +5."],
        ["Discreto", "−1 espaço e +5 em Crime para ocultar, mesmo sem treino."],
        ["Função adicional", "+2 em outra perícia aprovada pelo mestre."],
        ["Aprimorado (função adicional)", "Aumenta para +5 o bônus da função adicional."],
        ["Instrumental", "Funciona também como kit de uma perícia à escolha."],
      ],
      mun: [
        ["Dum Dum", "+1 no multiplicador de crítico."],
        ["Explosiva", "+2d6 de dano."],
      ],
    },
    Le = "Conhecimento",
    ea = "Energia",
    La = "Morte",
    Qa = "Sangue",
    $s = { [Le]: "Intelecto", [ea]: "Agilidade", [La]: "Presença", [Qa]: "Força ou Vigor" },
    fr = {
      arm: [
        [
          "Antielemento",
          Le,
          "Escolha um elemento. Contra criatura desse elemento, 2 PE ao atacar para +4d8 se acertar.",
        ],
        [
          "Ritualística",
          Le,
          "Guarde um ritual de área ou com alvo ser pagando os PE normais. Ao acertar, ação livre para liberá-lo sobre o alvo ou centrado nele. Guarda um por vez.",
        ],
        [
          "Senciente",
          Le,
          "Movimento e 2 PE. A arma flutua e ataca uma vez por rodada com suas estatísticas, em alcance curto ou o da arma se maior. Mantenha por 1 PE no início do turno ou ela cai.",
        ],
        [
          "Empuxo",
          ea,
          "Corpo a corpo. Arremesse em alcance curto ou aumente o alcance existente em uma categoria. +1 dado de dano no arremesso. Retorna no turno, pegue com reação.",
        ],
        [
          "Energética",
          ea,
          "2 PE por ataque para +5 no ataque, ignorar resistência a dano e converter o dano em Energia.",
        ],
        [
          "Vibrante",
          ea,
          "Recebe Ataque Extra de Operações Especiais. Se já possui, diminui o custo em 1 PE.",
        ],
        [
          "Consumidora",
          La,
          "Acertos deixam lento pela cena. Por 2 PE ao atacar, um acerto imobiliza por uma rodada.",
        ],
        [
          "Erosiva",
          La,
          "+1d8 de Morte. Com 2 PE ao atacar, um acerto causa ainda 2d4 de Morte no início dos próximos dois turnos da vítima.",
        ],
        ["Repulsora", La, "+2 Defesa enquanto empunhada. Ao bloquear, gaste 2 PE para mais +5 de Defesa."],
        ["Lancinante", Qa, "+1d8 de Sangue. Multiplique também este dado no crítico."],
        [
          "Predadora",
          Qa,
          "Dobre a margem de ameaça antes dos demais bônus. +1 faixa de alcance à distância. Ignore camuflagem e cobertura, exceto total.",
        ],
        [
          "Sanguinária",
          Qa,
          "Cada acerto acumula 1d6 de sangramento por rodada. No crítico, o alvo fica fraco e você recebe 2d10 PV temporários.",
        ],
      ],
      pro: [
        [
          "Abascanta",
          Le,
          "+5 em resistência contra rituais. Uma vez por cena, reação e PE iguais ao custo do ritual para refleti-lo ao conjurador. Você toma as decisões.",
        ],
        [
          "Profética",
          Le,
          "Resistência 10 a Conhecimento. Gaste 2 PE para repetir um teste de resistência uma vez.",
        ],
        [
          "Sombria",
          Le,
          "+5 em Furtividade e sem penalidade de carga nessa perícia. Movimento e 1 PE para parecer roupa comum.",
        ],
        ["Cinética", ea, "+2 em Defesa e RD 2 para leve ou escudo, RD 5 para pesada."],
        [
          "Lépida",
          ea,
          "+10 em Atletismo e +3 m de deslocamento. Por 2 PE, até o fim do turno ignore terreno difícil e quedas de até 9 m, e escale com o deslocamento terrestre.",
        ],
        [
          "Voltaica",
          ea,
          "Resistência 10 a Energia. Movimento e 2 PE para causar 2d6 de Energia aos seres adjacentes ao fim de cada turno pela cena.",
        ],
        [
          "Letárgica",
          La,
          "+2 Defesa. Chance de ignorar o dano extra de críticos e furtivos de 25% em leve ou escudo e 50% em pesada.",
        ],
        [
          "Repulsiva",
          La,
          "Resistência 10 a Morte. Movimento e 2 PE para causar 2d8 de Morte a quem atacar você corpo a corpo pela cena.",
        ],
        ["Regenerativa", Qa, "Resistência 10 a Sangue. Movimento e 1 PE recuperam 1d12 PV."],
        [
          "Sádica",
          Qa,
          "No início do turno, +1 em ataque e dano por 10 pontos de dano sofridos desde o fim do turno anterior.",
        ],
      ],
      ace: [
        ["Carisma", Le, "+1 Presença sem PE extras."],
        [
          "Conjuração",
          Le,
          "Empunhe para conjurar um ritual de 1º círculo vinculado. Se já o conhece, −1 PE no custo.",
        ],
        ["Escudo Mental", Le, "Resistência mental 10."],
        [
          "Reflexão",
          Le,
          "Uma vez por rodada, pague o custo em PE de um ritual que o tenha como alvo para refleti-lo ao conjurador. Você toma as decisões.",
        ],
        ["Sagacidade", Le, "+1 Intelecto sem novas perícias."],
        ["Defesa", ea, "+5 Defesa."],
        ["Destreza", ea, "+1 Agilidade."],
        ["Potência", ea, "+1 na DT das magias e habilidades."],
        ["Esforço Adicional", La, "+5 PE após um dia de uso."],
        ["Disposição", Qa, "+1 Vigor."],
        ["Pujança", Qa, "+1 Força."],
        ["Vitalidade", Qa, "+15 PV após um dia de uso."],
        ...Object.keys($s).map((e) => ["Proteção Elemental · " + e, e, "Resistência 10 a " + e + "."]),
      ],
    };
  function Wi(e) {
    return e.some((a) => [Le, La].includes(a)) && e.some((a) => [Qa, ea].includes(a));
  }
  function Ms(e) {
    let a = Array.isArray(e.maldicoes) ? e.maldicoes.length : 0;
    return (Array.isArray(e.mods) ? e.mods.length : 0) + (a ? a + 1 : 0);
  }
  var vr = [
    ["Alongada", "+2 nos testes de ataque"],
    ["Calibre Grosso", "+1 dado do mesmo tipo de dano (exige munição de calibre grosso)"],
    ["Certeira", "+2 nos testes de ataque"],
    ["Compensador", "Anula a penalidade em testes de ataque por disparar rajadas (armas automáticas)"],
    ["Cruel", "+2 nas rolagens de dano"],
    ["Discreta", "−1 espaço ocupado, +5 em Crime para ser ocultada e permite teste destreinado"],
    ["Dum Dum", "+1 no multiplicador de crítico (só balas curtas e longas)"],
    ["Explosiva", "+2d6 de dano (só balas curtas e longas)"],
    ["Ferrolho Automático", "A arma se torna automática"],
    ["Mira Laser", "+2 na margem de ameaça"],
    ["Mira Telescópica", "+1 categoria de alcance e permite Ataque Furtivo em qualquer alcance"],
    ["Perigosa", "+2 na margem de ameaça"],
    ["Silenciador", "−10 na penalidade em Furtividade para se esconder no mesmo turno em que atacou"],
    ["Tática", "Pode sacar a arma como uma ação livre"],
    ["Visão de Calor", "Ignora qualquer camuflagem do alvo ao disparar"],
  ];
  var xt = (e) => (e >= 75 ? 3 : e >= 45 ? 2 : 1);
  function wa(e) {
    let a = String(e || "")
      .trim()
      .toLowerCase();
    return a === "morte"
      ? "Morte"
      : a === "sangue"
        ? "Sangue"
        : a === "conhecimento"
          ? "Conhecimento"
          : a === "medo"
            ? "Medo"
            : "Energia";
  }
  const { ritual: be, lista: $e, bonus: Is } = criarGrimorio(wa);
  var ko = (e) => String(e.bon || Is[e.n] || "").trim();
  var en = (e) => String(e).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  function an(e, a) {
    let o = ic();
    (e(
      "Biblioteca",
      `<div class="filters">
    <select aria-label="Categoria">${Object.keys(o)
      .map((n) => `<option>${ce(n)}</option>`)
      .join("")}</select>
    <label>${re("search")}<input type="search" placeholder="Buscar na biblioteca" aria-label="Buscar na biblioteca" enterkeyhint="search" autocomplete="off" spellcheck="false"></label>
    </div>
    <div id="resultCount" role="status"></div><div id="results"></div>`,
    ),
      a.classList.add("library"));
    let t = a.querySelector("input"),
      r = a.querySelector("select"),
      s = a.querySelector("#results"),
      i = () => {
        let n = en(t.value.trim()),
          c = o[r.value].filter(([l, u, f]) => en([l, u, f].join(" ")).includes(n));
        ((a.querySelector("#resultCount").textContent =
          c.length === 1 ? "1 resultado" : c.length + " resultados"),
          (s.innerHTML =
            c
              .map(([l, u, f]) => {
                let Q = f ? `<small>${ce(f)}</small>` : "";
                return `<details><summary><span>${ce(l)}</span>${Q}</summary><p>${ce(u)}</p></details>`;
              })
              .join("") || "<p>Nenhum resultado. Tente outro nome ou categoria.</p>"),
          (s.scrollTop = 0));
      };
    ((t.oninput = i),
      (r.onchange = () => {
        i();
        nexEnterList(s);
      }),
      i(),
      matchMedia("(pointer: fine)").matches && t.focus({ preventScroll: !0 }));
  }
  var ic = () => ({
    Origens: Object.entries(ve).map(([e, a]) => [e, a.pow + " — " + a.desc]),
    Classes: Object.entries(Ne).map(([e, a]) => [
      e,
      (Ca[e] || []).map((o) => o.n + " — " + o.desc).join(`
`) || a.join(", "),
    ]),
    Trilhas: Object.entries(Ne).flatMap(([e, a]) =>
      a.slice(1).map((o) => [
        o,
        (Ye[o] || []).map((t) => t.slice(0, 2).join(" — ")).join(`
`) || e,
        e,
      ]),
    ),
    Poderes: [
      ...Array.from(new Set(Object.values(Ie).flat()), ([e, a]) => [e, a]),
      ...qa.map(([e, a, , , o]) => [e, a + " — " + o]),
    ],
    Itens: Object.values(se)
      .flat()
      .map(([e, a, o, t]) => [e, t, "Cat. " + a + " · " + o + " esp."]),
    Melhorias: Object.entries({
      Armas: vr.filter(([e]) => !fo.mun.some(([a]) => a === e)),
      Proteções: fo.pro,
      Acessórios: fo.ace,
      Munições: fo.mun,
    }).flatMap(([e, a]) => a.map(([o, t]) => [o, t, e])),
    Maldições: Object.entries(fr).flatMap(([e, a]) =>
      a.map(([o, t, r]) => [o, r, { arm: "Armas", pro: "Proteções", ace: "Acessórios" }[e] + " · " + t]),
    ),
    Rituais: $e.map((e) => [e.n, e.c + "º círculo — " + e.desc, e.el]),
  });
  function gr(e) {
    let a = Object.freeze(e),
      o = a;
    return Object.freeze({
      ler: () => o,
      alterar(t) {
        for (let r of Object.keys(t))
          if (!Object.hasOwn(a, r)) throw new TypeError("Campo desconhecido: " + r);
        o = Object.freeze({ ...o, ...t });
      },
      limpar() {
        o = a;
      },
    });
  }
  function on() {
    let e = null,
      a,
      o = new WeakSet(),
      t = Object.freeze({}),
      r = gr({ only: !1, q: "", fe: "", fc: 0, hq: "", hf: "all", monstPend: "" }),
      s = gr({
        pwQ: "",
        parQ: "",
        ppMode: "all",
        aprender: !1,
        libQ: "",
        libC: 0,
        libE: "",
        catG: "all",
        catQ: "",
        catSub: "",
        hbQ: "",
      }),
      i = gr({ nuvMsg: "", nuvErro: !1, nuvPendPub: null, nuvPull: !1, nuvChaveVisivel: !1 }),
      n = gr({ pSec: "left", tab: "com", compactMode: !1 });
    function c(f) {
      e !== f && ((e = f), r.limpar(), s.limpar(), i.limpar(), (o = new WeakSet()), (t = Object.freeze({})));
    }
    function l(f) {
      (a === e && (a = f), (e = f));
    }
    function u() {
      return a === e ? !1 : ((a = e), !0);
    }
    return Object.freeze({
      fichaAtual: () => e,
      selecionarFicha: c,
      substituirPrevia: l,
      iniciouExibicao: u,
      filtros: r,
      catalogo: s,
      nuvem: i,
      navegacao: n,
      notaAberta: (f) => o.has(f),
      abrirNota: (f) => {
        o.add(f);
      },
      fecharNota: (f) => {
        o.delete(f);
      },
      tecnologiaAtual: () => t,
      definirTecnologia(f, Q) {
        t = Object.freeze({ ...t, [f]: Q });
      },
      limparTecnologia() {
        t = Object.freeze({});
      },
    });
  }
  var At = on(),
    {
      fichaAtual: d,
      selecionarFicha: ue,
      substituirPrevia: Ns,
      iniciouExibicao: tn,
      notaAberta: jo,
      abrirNota: br,
      fecharNota: rn,
      tecnologiaAtual: Pt,
      definirTecnologia: sn,
      limparTecnologia: nn,
    } = At,
    { ler: ge, alterar: Ve } = At.filtros,
    { ler: k, alterar: le } = At.catalogo,
    { ler: pe, alterar: xe } = At.nuvem,
    { ler: Se, alterar: De } = At.navegacao;
  var hr = ["hcls", "htr", "hpow"],
    dn = ["Poder", "Classe", "Trilha", "Origem", "Paranormal", "Outro"],
    _e = (e) => e.tipo || (/\(Origem:/.test(e.n || "") ? "Origem" : ""),
    aa = (e) => String(e.n || "").replace(/\s*\(Origem:[^)]*\)\s*$/, ""),
    Lo = (e) => Math.max(0, +e.pe || 0);
  var Er = {},
    nc = 0,
    oa = null;
  function he({
    key: e,
    val: a,
    options: o,
    variant: t = "csel-box",
    placeholder: r = "Selecionar...",
    onPick: s = null,
    label: i = "",
  }) {
    let n = "cs_" + ++nc,
      c = o.map((Q) => (typeof Q == "object" ? Q : { val: Q, label: String(Q) })),
      l = c.find((Q) => String(Q.val) === String(a)),
      u = l ? l.label : a ? String(a) : r;
    Er[n] = { key: e, val: a, normOpts: c, onPick: s };
    let f = `<span class="csel-val">${x(u)}</span><span class="csel-arrow">&#9662;</span>`;
    return `
  <div class="csel ${t}" data-csel="${n}"${e ? ` data-field="${x(e)}"` : ""}>
    <button type="button" class="csel-btn" data-a="csel" data-i="${n}" aria-haspopup="listbox" aria-controls="cselMenu" aria-expanded="false"${i ? ` aria-label="${x(i + " atual: " + u)}"` : ""}>
      ${e === "nex" ? `<span class="nex-chip">${f}</span>` : f}
    </button>
  </div>`;
  }
  function Vs() {
    let e = v("#cselMenu");
    return (
      e ||
        ((e = document.createElement("div")),
        (e.className = "csel-menu"),
        (e.id = "cselMenu"),
        e.setAttribute("role", "listbox"),
        e.setAttribute("aria-label", "Opções"),
        document.body.appendChild(e)),
      e
    );
  }
  function oe() {
    let e = v("#cselMenu");
    (e && e.parentElement !== document.body && document.body.appendChild(e),
      e && e.classList.remove("show"),
      document.querySelectorAll(".csel.open").forEach((a) => {
        (a.classList.remove("open"), a.querySelector(".csel-btn")?.setAttribute("aria-expanded", "false"));
      }),
      (oa = null));
  }
  function cn(e, a) {
    let o = Vs();
    if (oa === e && o.classList.contains("show")) {
      oe();
      return;
    }
    oe();
    let t = Er[e];
    if (!t || !a) return;
    ((oa = e),
      a.closest(".csel")?.classList.add("open"),
      a.setAttribute("aria-expanded", "true"),
      (o.innerHTML = t.normOpts
        .map(
          (m) => `
    <button type="button" role="option" aria-selected="${String(m.val) === String(t.val)}" class="csel-opt ${String(m.val) === String(t.val) ? "sel" : ""}" data-a="cselopt" data-i="${e}" data-l="${x(m.val)}">
      <span>${x(m.label)}</span>
      ${String(m.val) === String(t.val) ? "<span>✓</span>" : ""}
    </button>
  `,
        )
        .join("")),
      o.classList.add("show"));
    let r = document.querySelector("#dlg[open], #cpDlg[open]");
    r
      ? o.parentElement !== r && r.appendChild(o)
      : o.parentElement !== document.body && document.body.appendChild(o);
    let s = a.getBoundingClientRect(),
      i = Math.max(...t.normOpts.map((m) => String(m.label).length));
    (o.classList.toggle("csel-perfil", a.closest(".id-fields") !== null),
      o.classList.toggle("csel-compact", i <= 6),
      o.classList.toggle("csel-medium", i > 6 && i <= 14),
      (o.style.width = "max-content"),
      (o.style.minWidth = Math.min(s.width, window.innerWidth - 16) + "px"),
      (o.style.maxWidth = window.innerWidth - 16 + "px"));
    let n = Math.min(window.innerWidth - 16, Math.max(o.offsetWidth, s.width));
    o.style.width = n + "px";
    let c = s.left;
    (c + n > window.innerWidth - 10 && (c = window.innerWidth - n - 10),
      (o.style.left = Math.max(8, c) + "px"));
    let l = window.innerHeight - s.bottom - 10,
      u = s.top - 10,
      f = l < 220 && u > l,
      Q = f ? u : l;
    ((o.style.maxHeight = Math.max(0, Math.min(280, Q - 4)) + "px"),
      f
        ? ((o.style.top = "auto"), (o.style.bottom = window.innerHeight - s.top + 4 + "px"))
        : ((o.style.bottom = "auto"), (o.style.top = s.bottom + 4 + "px")));
    let g = o.querySelector(".sel");
    o.scrollTop = g ? Math.max(0, g.offsetTop - o.clientHeight / 2) : 0;
  }
  function ln(e) {
    return Er[e];
  }
  function _o(e) {
    for (let a of e.querySelectorAll("[data-csel]")) delete Er[a.dataset.csel];
  }
  function Ct(e) {
    return Ca[e.classe]?.find((a) => a.n === "Versatilidade");
  }
  function xr(e) {
    let a = Ct(e);
    if (!a || !(Number(e.nex) >= a.min)) return [];
    let o = Ie[e.classe]
        .filter((r) => !pa.includes(r))
        .map(([r, s, i, n, c]) => ({
          id: "poder:" + r,
          nome: r,
          desc: s,
          req: n,
          multi: c,
          custos: i ? [[i]] : [],
        })),
      t = Ne[e.classe]
        .slice(1)
        .filter((r) => r !== e.trilha && Ye[r]?.[0]?.[0])
        .map((r) => {
          let [s, i, n] = Ye[r][0],
            c = n || po[r]?.[0] || [];
          return (
            r === "Pirotécnico" && (c = [c[1] || [1]]),
            {
              id: "trilha:" + r,
              trilha: r,
              nome: s,
              desc: i,
              custos: c.filter((l) => !l[2] || l[2] <= e.nex),
            }
          );
        });
    return [...o, ...t];
  }
  function Fo(e) {
    let a = e.versatilidade?.[e.classe];
    return a && xr(e).find((o) => o.id === a);
  }
  function K(e) {
    let a = v("#dlg[open] .dlg-body");
    if (!a) {
      let r = v("#issueNotice") || document.createElement("div");
      ((r.id = "issueNotice"),
        r.setAttribute("role", "alert"),
        document.body.append(r),
        (r.textContent = e),
        clearTimeout(r.expiry),
        (r.expiry = setTimeout(() => r.remove(), 8e3)));
      return;
    }
    let t = a.parentElement.querySelector(".load-warning");
    (t ||
      ((t = document.createElement("div")),
      (t.className = "load-warning"),
      t.setAttribute("role", "alert"),
      a.before(t)),
      (t.textContent = e),
      clearTimeout(t.expiry),
      (t.expiry = setTimeout(() => t.remove(), 8e3)));
  }
  var dc = {
    Acrobacia: "Acrobático",
    Pilotagem: "Ás do Volante",
    Atletismo: "Atlético",
    Crime: "Dedos Ágeis",
    Intuição: "Detector de Mentiras",
    Medicina: "Especialista em Emergências",
    Atualidades: "Informado",
    Intimidação: "Interrogador",
    Enganação: "Mentiroso Nato",
    Investigação: "Observador",
    Adestramento: "Pai de Pet",
    Religião: "Palavras de Devoção",
    Tática: "Pensamento Tático",
    Ocultismo: "Personalidade Esotérica",
    Diplomacia: "Persuasivo",
    Ciências: "Pesquisador Científico",
    Iniciativa: "Proativo",
    Tecnologia: "Rato de Computador",
    Reflexos: "Resposta Rápida",
    Artes: "Talentoso",
    Vontade: "Teimosia Obstinada",
    Fortitude: "Tenacidade",
    Percepção: "Sentidos Aguçados",
    Sobrevivência: "Sobrevivencialista",
    Furtividade: "Sorrateiro",
  };
  function ya(e, a) {
    return !!a && e.hab.some((o) => (o.tipo === "Poder" || o.tipo === "Paranormal") && o.n === a);
  }
  function Ar(e, a) {
    let o =
        (a.classe === "Ocultista" && ["Ocultismo", "Vontade"].includes(e)) ||
        (a.origem === "Profetizado" && (e === "Vontade" || e === a.premonitionSkill)),
      t = Math.max(o ? 1 : 0, a.sk[e]?.t || 0),
      r = ya(a, dc[e]),
      s = t && r ? 2 : 0;
    return (
      e === "Vontade" && a.origem === "Profetizado" && (s += 2),
      e === "Diplomacia" && a.origem === "Diplomata" && (s += 2),
      e === "Fortitude" && ya(a, "Vitalidade Reforçada") && (s += 2),
      e === "Vontade" && ya(a, "Vontade Inabalável") && (s += 2),
      { t: Math.max(t, r ? 1 : 0), bonus: s }
    );
  }
  var cc = new Set(["Acrobacia", "Crime", "Furtividade"]),
    qt = (e, a = 0) => {
      if (e == null || e === "") return a;
      let o = Number(typeof e == "string" ? e.trim().replace(",", ".") : e);
      return Number.isFinite(o) ? o : a;
    },
    lc = (e) => Math.max(0, qt(e, 1)),
    Ce = (e) => String(Math.round((qt(e) + Number.EPSILON) * 100) / 100).replace(".", ","),
    Qe = (e) =>
      String(e || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim(),
    Pr = (e) =>
      Qe(
        String(e || "")
          .replace(/\s*\(Origem:[^)]*\)\s*$/, "")
          .replace(/\s+[—–-]\s+NEX\s+\d+%\s*$/i, ""),
      ),
    Cr = (e, a) => {
      let o = Pr(a);
      if (
        (e?.versatilidade && o && Pr(Fo(e)?.nome) === o) ||
        (e && Array.isArray(e.hab) ? e.hab : []).some((s) => Pr(s && s.n) === o)
      )
        return !0;
      let r = e && e.trackAbilities;
      return (
        !!r &&
        typeof r == "object" &&
        Object.values(r).some((s) => Pr(typeof s == "string" ? s : s && s.name) === o)
      );
    },
    Ds = (e) => Qe(e && e.n) === "mochila militar",
    Ts = (e) => ["mochila", "mochila militar"].includes(Qe(e && e.n)),
    Ho = (e) => (Ts(e) ? 0 : lc(e && e.esp)),
    vo = (e, a = d()) => {
      let o = Math.max(
        0,
        Ho(e) -
          Number(e?.mods?.some((t) => t === "Discreta" || t === "Discreto") || !1) +
          +!!e?.mods?.includes("Blindada") +
          +!!e?.mods?.includes("Reforçada"),
      );
      return e?.n === "Revólver compacto" && a.arm?.find((t) => t.n === e.n) === e && Ar("Crime", a).t > 0
        ? 0
        : Cr(a, "Inventário Organizado") && Math.abs(o - 0.5) < 1e-9
          ? 0.25
          : o;
    };
  function Ue(e = d()) {
    let a = Array.isArray(e.arm) ? e.arm : [],
      o = Array.isArray(e.inv) ? e.inv : [],
      t = Cr(e, "Inventário Organizado"),
      r = a.reduce((S, $) => S + vo($, e), 0),
      s = o.reduce((S, $) => S + vo($, e), 0),
      n = Math.max(0, qt(e.attr && e.attr.FOR, 0)),
      c = Math.max(0, qt(e.attr && e.attr.INT, 0)),
      l = Math.max(0, qt(e.nex, 0)),
      u = n > 0 ? 5 * n : 2,
      f = e.classe === "Especialista" && e.trilha === "Técnico" && l >= 10,
      Q = f ? n + c : n,
      g = f ? (Q > 0 ? 5 * Q : 2) : u,
      m = g - u,
      h = t ? c : 0,
      A = e.classe === "Especialista" && e.trilha === "Muambeiro" && l >= 10,
      P = A ? 5 : 0,
      E = o.filter(Ds).length,
      p = E > 0 ? 2 : 0,
      i = r + s - p,
      b = u + m + h + P,
      q = b * 2,
      C = i > b + 1e-9,
      V = i > q + 1e-9;
    return {
      usedArm: r,
      usedItems: s,
      used: i,
      forVal: n,
      intVal: c,
      nex: l,
      base: u,
      isTecnico: f,
      techEffectiveFor: Q,
      techBase: g,
      techBonus: m,
      organized: t,
      organizedBonus: h,
      isMuambeiro: A,
      muambeiroBonus: P,
      backpacks: E,
      backpackDiscount: p,
      cap: b,
      maximum: q,
      overloaded: C,
      excessive: V,
    };
  }
  function _a(e, a, o, t = null) {
    let r = { ...e, arm: [...(e.arm || [])], inv: [...(e.inv || [])] };
    return (
      (a !== "arm" && a !== "inv") || (t == null || t < 0 || t >= r[a].length ? r[a].push(o) : (r[a][t] = o)),
      r
    );
  }
  function Fa(e = d()) {
    let a = Ue(e);
    return a.excessive
      ? (K(
          `Limite de carga excedido: ${Ce(a.used)}/${Ce(a.maximum)} espaços. O máximo é o dobro da capacidade (${Ce(a.cap)} × 2).`,
        ),
        !1)
      : !0;
  }
  function zs(e, a = d()) {
    return cc.has(e) && Ue(a).overloaded ? 5 : 0;
  }
  function mn(e, a) {
    return zs(e, a) ? '<em class="cond-tag" title="Sobrecarga: −5 neste teste">−5 carga</em>' : "";
  }
  function un(e) {
    let a = String(e ?? "")
        .trim()
        .replace(",", "."),
      o = a.match(/(-?\d+(?:\.\d+)?)\s*m\b/i),
      t = a.match(/(-?\d+(?:\.\d+)?)\s*q\b/i),
      r = o ? Number(o[1]) : null,
      s = t ? Number(t[1]) : null;
    if ((r == null && s != null && (r = s * 1.5), s == null && r != null && (s = r / 1.5), r == null)) {
      let i = parseFloat(a);
      Number.isFinite(i) && ((r = i), (s = i / 1.5));
    }
    return { meters: r, squares: s };
  }
  function pn(e, a) {
    let o = [];
    return (
      e != null && Number.isFinite(e) && o.push(`${Ce(Math.max(0, e))}m`),
      a != null && Number.isFinite(a) && o.push(`${Ce(Math.max(0, a))}q`),
      o.join("/") || "—"
    );
  }
  var ie = (e) =>
    String(e ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  var mc =
      "Ferramentas e componentes para melhorar ou amaldiçoar armas. Sem este kit não é possível aplicar melhorias.",
    Qn = (e) =>
      /^kit de melhorias?$/.test(ie(e?.n)) &&
      e.cat === "I" &&
      Number(e.esp) === 1 &&
      (!e.grupo || e.grupo === "ace") &&
      (!e.desc || e.desc === mc) &&
      !e.mods?.length &&
      !e.maldicoes?.length &&
      !e.notaMod &&
      !e.usesMax;
  var fn = (e) => zi[e.trilha] || Be,
    qr = () => Ge.Aniquilador[1][2]?.[0]?.[0] ?? (Ge.Aniquilador[1][2] ? 0 : 2),
    vn = { amp: 5, des: 1, let: 2, per: 1 },
    Os = {
      Definhar: "Drena a vitalidade do alvo, deixando-o fatigado ou, se passar na Fortitude, vulnerável.",
      "Arma Atroz":
        "A arma pulsa com veias de Sangue, recebendo +2 em testes de ataque e +1 na margem de ameaça.",
      "Armadura de Sangue": "Cobre a pele com uma carapaça de sangue endurecido, concedendo +5 na Defesa.",
      Descarnar:
        "Lacera violentamente a carne do alvo com garras invisíveis de Sangue, causando hemorragia severa.",
      "Lâmina do Medo":
        "Manifesta uma lâmina impossível do próprio Medo que rasga a existência e a sanidade do alvo.",
      "Amaldiçoar Tecnologia":
        "Imbui o equipamento com caos energético, concedendo uma modificação temporária.",
      Cinerária:
        "Invoca uma névoa paranoica que enfraquece a Membrana: rituais conjurados dentro dela têm a DT aumentada em +5.",
      Decadência:
        "Espirais de trevas envolvem sua mão e definham o alvo, causando dano de Morte (Fortitude reduz à metade).",
      Cicatrização:
        "O alvo recupera 3d8+3 PV e envelhece um ano. Na forma discente, a cura aumenta para 5d8+5 PV. Na verdadeira, aumenta para 7d8+7 PV.",
      Eletrocussão:
        "O alvo sofre 3d6 de dano de eletricidade e fica vulnerável por uma rodada. Se passar em Fortitude, sofre metade do dano e evita a condição. Objetos eletrônicos sofrem o dobro do dano.",
    };
  var gn = new Map([
      ...se.exp.map(([e]) => [e, 1]),
      ...se.par.filter(([e]) => e.startsWith("Catalisador ")).map(([e]) => [e, 1]),
      ["Cicatrizante", 1],
      ...se.amal
        .filter(([e]) => e.startsWith("Selo Paranormal") || ["Frasco de Lodo", "Munição Jurada"].includes(e))
        .map(([e]) => [e, 1]),
      ["Caixa de dardos", 2],
      ["Caixa de sinalizadores", 2],
      ...[
        "Alimento energético",
        "Antibiótico",
        "Antídoto",
        "Antiemético",
        "Anti-histamínico",
        "Anti-inflamatório",
        "Antitérmico",
        "Broncodilatador",
        "Coagulante",
      ].map((e) => [e, 1]),
      ...["Spray de pimenta", "Taser", "Pistola de dardos", "Pistola sinalizadora"].map((e) => [e, 2]),
    ]),
    uc = new Map(se.ope.map((e) => [e[0], e[3]])),
    Sr = new Map([
      [
        "Empunhando duas armas (ao menos uma leve), pode atacar com cada uma ao usar Agredir. Sofre -20 nos testes de ataque até seu próximo turno.",
        "Empunhando duas armas (ao menos uma leve), pode atacar com cada uma ao usar Agredir. Sofre −1d20 nos testes de ataque até seu próximo turno.",
      ],
      [
        "Ao atacar, pode adotar postura defensiva: até seu próximo turno, +5 na Defesa e -20 nos testes de ataque.",
        "Ao atacar, pode adotar postura defensiva: até seu próximo turno, +5 na Defesa e −1d20 nos testes de ataque.",
      ],
      [
        "Ao facilitar uma investigação, gaste 1 PE para usar Força ou Agilidade no lugar do atributo-base. Se tiver sucesso, o próximo aliado que aproveitar seu bônus também recebe +20 no teste.",
        "Ao facilitar uma investigação, gaste 1 PE para usar Força ou Agilidade no lugar do atributo-base. Se tiver sucesso, o próximo aliado que aproveitar seu bônus também recebe +1d20 no teste.",
      ],
      [
        "Recebe +20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição em cada cena.",
        "Recebe +1d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição em cada cena.",
      ],
      [
        "Acelera o tempo ao redor das feridas do alvo, estancando hemorragias e regenerando tecidos instantaneamente (o alvo envelhece 1 ano).",
        "O alvo recupera 3d8+3 PV e envelhece um ano. Na forma discente, a cura aumenta para 5d8+5 PV. Na verdadeira, aumenta para 7d8+7 PV.",
      ],
      [
        "Dispara uma corrente elétrica contra o alvo, causando dano de eletricidade e deixando-o vulnerável por uma rodada (Fortitude parcial). Dobro de dano em objetos eletrônicos.",
        "O alvo sofre 3d6 de dano de eletricidade e fica vulnerável por uma rodada. Se passar em Fortitude, sofre metade do dano e evita a condição. Objetos eletrônicos sofrem o dobro do dano.",
      ],
      [
        "Invade a mente do alvo com sigilos cortantes, causando dano de Conhecimento e atordoamento.",
        "Escolha entre causar 6d6 de dano de Conhecimento e atordoar o alvo por uma rodada ou estabelecer comunicação telepática entre duas pessoas voluntárias. Na primeira opção, Vontade reduz o dano à metade e evita o atordoamento.",
      ],
      [
        "Ao realizar um ataque, gaste PE para receber bônus no teste de ataque ou na rolagem de dano. Cada +5 pode ser distribuído livremente entre ataque e dano.",
        "Ao realizar um ataque, gaste PE para receber bônus no teste de ataque ou na rolagem de dano. A cada +5, escolha se aplica essa parcela ao ataque ou ao dano. Por exemplo, +10 permite somar +5 a cada um.",
      ],
      [
        "Ao fazer um teste de perícia em que não é treinado, gaste PE para receber os benefícios de ser treinado nela.",
        "Ao testar uma perícia em que não é treinado, você pode gastar 2 PE para ser considerado treinado apenas nesse teste.",
      ],
      [
        "Escolha duas perícias em que é treinado (exceto Luta e Pontaria). Ao testar uma delas, gaste PE para somar um dado ao resultado.",
        "Escolha duas perícias em que é treinado (exceto Luta e Pontaria). Ao testar uma delas, você pode gastar 2 PE para somar 1d6 ao resultado. Em NEX mais alto, pode escolher um dado maior pelo custo indicado.",
      ],
    ]);
  function bn(e) {
    let a = ve[e.origem];
    if (a && a.pow) {
      let o = e.hab.find((t) => t.n === `${a.pow} (Origem: ${e.origem})`);
      (o &&
        o.desc === Vi[e.origem] &&
        o.desc &&
        (e.origem === "Profetizado" &&
          e.sk.Religião?.t === 1 &&
          !e.premonitionSkill &&
          ((e.premonitionSkill = "Religião"), (e.sk.Religião.t = 0)),
        (o.desc = a.desc)),
        a.custo == null && o && o.desc === a.desc && o.pe === 0 && !o.manualCost && (o.pe = ka(e.origem)));
    }
    for (let o of e.arm) {
      let t = We.find((r) => r[0] === o.n);
      if (t) {
        let [r, s] = t[2].split("/");
        (s && o.dano === t[2] && (o.dano = r),
          typeof o.desc == "string" &&
            (t[10] && o.desc.startsWith(t[10]) && (o.desc = o.desc.slice(t[10].length).trimStart()),
            s && (o.desc = o.desc.replace("Dano alternativo: " + s + ".", "").trim())));
      }
      (o.n === "Motoserra" && ((o.n = "Motosserra"), e.favArm === "Motoserra" && (e.favArm = o.n)),
        o.n === "Lança-chamas" && o.tipo === "Fogo" && (o.tipo = "F"));
    }
    for (let o of e.rit) {
      Sr.has(o.desc) && (o.desc = Sr.get(o.desc));
      let t = $e.find((r) => r.n === o.n && (r.desc === o.desc || (o.desc && Os[r.n] === o.desc)));
      (t && Os[o.n] === o.desc && (o.desc = t.desc),
        t?.cd && o.cd == null && (o.cd = 1),
        t?.cv && o.cv == null && (o.cv = 1));
    }
    for (let o = e.inv.length - 1; o >= 0; o--) Qn(e.inv[o]) && e.inv.splice(o, 1);
    for (let o of e.inv) {
      if (o.usesMax != null || o.mun || (o.qm != null && o.qm !== "")) continue;
      let t = uc.get(o.n);
      (!o.desc && t && (o.desc = t), (o.usesMax = gn.get(o.n) || 0), (o.usesLeft = o.usesMax));
    }
    for (let o of e.hab) Sr.has(o.desc) && (o.desc = Sr.get(o.desc));
  }
  function Go(e) {
    return gn.get(e);
  }
  var Rs;
  function hn(e) {
    if (Rs) throw new Error("Tela já conectada");
    Rs = e;
  }
  function Fe() {
    Rs();
  }
  var Ma = "ficha_op_slots_v3",
    pc = "ficha_op_v2",
    go;
  function En() {
    return (
      go ||
      ((go = new Promise((e, a) => {
        let o = indexedDB.open("ficha_op_db", 1);
        ((o.onupgradeneeded = () => o.result.createObjectStore("kv")),
          (o.onerror = () => a(o.error)),
          (o.onblocked = () => a(new Error("Banco local ocupado"))),
          (o.onsuccess = () => {
            let t = o.result;
            ((t.onversionchange = () => {
              (t.close(), (go = null));
            }),
              (t.onclose = () => {
                go = null;
              }),
              e(t));
          }));
      }).catch((e) => {
        throw ((go = null), e);
      })),
      go)
    );
  }
  async function xn() {
    let e = await En();
    return new Promise((a, o) => {
      let t = e.transaction("kv").objectStore("kv").get(Ma);
      ((t.onsuccess = () => a(t.result || null)), (t.onerror = () => o(t.error)));
    });
  }
  function $a(e) {
    function a(t) {
      t && typeof t == "object" && !Object.isFrozen(t) && (Object.freeze(t), Object.values(t).forEach(a));
    }
    let o = structuredClone(e);
    if (window.nexPlayerName) o.jogador = window.nexPlayerName;
    return (a(o), o);
  }
  function An({
    sanitizeSheet: e,
    createBaseSheet: a,
    uid: o,
    getCurrent: t,
    scheduleBackup: r,
    showIssue: s,
  }) {
    let i = !1,
      n = new WeakMap(),
      c = null;
    function l(m) {
      let h = n.get(m);
      if (h && h.ts === m.ts) return h.json;
      let A = JSON.stringify(m);
      return (n.set(m, { ts: m.ts, json: A }), A);
    }
    async function u(m, h) {
      try {
        let P = (await En()).transaction("kv", "readwrite");
        ((P.onabort = () => {
          h || f();
        }),
          P.objectStore("kv").put(m, Ma));
      } catch {
        h || f();
      }
    }
    function f() {
      i ||
        ((i = !0),
        s(
          "Não foi possível salvar neste navegador (armazenamento cheio, bloqueado ou modo privado). Use Salvar & Backup para exportar a ficha.",
        ));
    }
    let Q = {
        savedVersion(m) {
          return m && m === t() && m.id === this.activeId
            ? this.slots.find((h) => h.id === m.id)
            : this.slots.includes(m)
              ? m
              : void 0;
        },
        finishLoad(m) {
          ((this.checked = !0), this.persist(m));
        },
        switchAccount(m, h) {
          let A = this.deleted;
          this.deleted = new Set();
          try {
            if (!this.restore(h, { allowEmpty: !0 })) throw new Error("Arquivo de fichas inválido");
            this.accountScope = m;
          } catch (P) {
            throw ((this.deleted = A), P);
          }
        },
        prependSlots(m, h = 0) {
          if (!m[h]?.id) throw new Error("Ficha ativa inválida");
          return ((this.slots = m.map($a).concat(this.slots)), (this.activeId = m[h].id), m[h]);
        },
        checked: !1,
        accountScope: null,
        loadedAt: -1,
        slots: [],
        activeId: "",
        deleted: new Set(),
        restore(m, { onlyIfNewer: h = !1, allowEmpty: A = !1 } = {}) {
          if (
            !Array.isArray(m?.slots) ||
            (!m.slots.length && (!A || m.activeId !== "")) ||
            m.slots.some((b) => !b || typeof b != "object" || Array.isArray(b))
          )
            return !1;
          let P = Number.isSafeInteger(m.savedAt)
            ? m.savedAt
            : m.slots.reduce((b, q) => (Number.isSafeInteger(q?.ts) ? Math.max(b, q.ts) : b), 0);
          if (h && P <= this.loadedAt) return !1;
          if (Array.isArray(m.deleted)) for (let b of m.deleted) typeof b == "string" && this.deleted.add(b);
          let E = m.slots.map((b) => $a(e(b))),
            p = E.find((b) => b.id === m.activeId) || E[0];
          return (
            (n = new WeakMap()),
            (c = null),
            (this.slots = E),
            (this.activeId = p?.id || ""),
            (this.loadedAt = P),
            !0
          );
        },
        init() {
          try {
            if (this.restore(JSON.parse(localStorage.getItem(Ma)))) return;
          } catch {
            try {
              let h = localStorage.getItem(Ma);
              h && localStorage.setItem(Ma + "_corrupt_backup", h);
            } catch {}
          }
          try {
            let m = JSON.parse(localStorage.getItem(pc));
            if (m && typeof m == "object" && !Array.isArray(m)) {
              let h = e(m);
              ((this.slots = [$a(h)]), (this.activeId = h.id));
              return;
            }
          } catch {}
        },
        getActive() {
          let m = this.slots.find((h) => h.id === this.activeId) || this.slots[0];
          return ((this.activeId = m?.id || ""), m ? structuredClone(m) : null);
        },
        mergeStored({ refreshActive: m = !1 } = {}) {
          if (this.accountScope) return !1;
          let h;
          try {
            let E = localStorage.getItem(Ma);
            if (!m && E === c) return !1;
            ((c = null), (h = JSON.parse(E)));
          } catch {
            return !1;
          }
          if (!Array.isArray(h?.slots)) return !1;
          let A = !1;
          if (Array.isArray(h.deleted)) for (let E of h.deleted) typeof E == "string" && this.deleted.add(E);
          for (let E = this.slots.length - 1; E >= 0; E--) {
            let p = this.slots[E].id;
            this.deleted.has(p) && (m || p !== this.activeId) && (this.slots.splice(E, 1), (A = !0));
          }
          let P = (E) => (Number.isSafeInteger(E?.ts) ? E.ts : 0);
          return (
            h.slots.forEach((E, p) => {
              if (
                !E ||
                typeof E != "object" ||
                Array.isArray(E) ||
                typeof E.id != "string" ||
                this.deleted.has(E.id)
              )
                return;
              let b = this.slots.findIndex((q) => q.id === E.id);
              try {
                b < 0
                  ? (this.slots.splice(Math.min(p, this.slots.length), 0, $a(e(E))), (A = !0))
                  : (m || E.id !== this.activeId) &&
                    P(E) > P(this.slots[b]) &&
                    ((this.slots[b] = $a(e(E))), (A = !0));
              } catch {}
            }),
            A
          );
        },
        persist({ mirror: m = !0, edited: h = null } = {}) {
          if (!this.checked || !this.slots.length) return;
          (this.mergeStored(),
            h ? n.delete(h) : (n = new WeakMap()),
            (this.loadedAt = Math.max(Date.now(), this.loadedAt + 1)));
          let A;
          try {
            let E = JSON.stringify({ activeId: this.activeId, deleted: [...this.deleted].slice(-200) }),
              p = this.slots.map(l).join(",");
            ((A = E.slice(0, -1) + ',"slots":[' + p + "]}"),
              this.accountScope || (A = '{"savedAt":' + this.loadedAt + "," + A.slice(1)));
          } catch {
            f();
            return;
          }
          if (this.accountScope) {
            window.OP_ACCOUNT_DRAFT?.(this.accountScope, A);
            return;
          }
          let P = !0;
          try {
            (localStorage.setItem(Ma, A), (c = A));
          } catch {
            P = !1;
          }
          m ? u(A, P) : P || f();
        },
        saveCurrent(m) {
          if (!this.checked || m !== t() || m.id !== this.activeId) return;
          let h = this.slots.findIndex((P) => P.id === m.id);
          if (h < 0) return;
          m.ts = Date.now();
          let A = $a(m);
          ((this.slots[h] = A), this.persist({ edited: A }), r(A));
        },
        switchTo(m) {
          let h = this.slots.find((A) => A.id === m);
          return h
            ? (this.activeId !== h.id && ((this.activeId = h.id), this.persist()), structuredClone(h))
            : null;
        },
        createSlot(m = !1) {
          let h = a(m),
            A = $a(h);
          return (this.slots.unshift(A), (this.activeId = h.id), this.persist(), r(A), h);
        },
        importSlot(m) {
          let h = e(m);
          return (
            (h.id = o()),
            (h.ts = Date.now()),
            this.slots.unshift($a(h)),
            (this.activeId = h.id),
            this.persist(),
            h
          );
        },
        duplicateSlot(m) {
          let h = this.slots.find((q) => q.id === m);
          if (!h) return null;
          let A = e(JSON.parse(JSON.stringify(h)));
          A.id = o();
          let P = (A.personagem || "Agente").replace(/(?:\s*\(Cópia(?: \d+)?\))+$/, "").trim() || "Agente",
            E = P + " (Cópia)";
          for (let q = 2; this.slots.some((C) => C.personagem === E); q++) E = `${P} (Cópia ${q})`;
          ((A.personagem = E), (A.ts = Date.now()));
          let p = this.slots.findIndex((q) => q.id === m),
            b = $a(A);
          return (this.slots.splice(p + 1, 0, b), this.persist(), r(b), A);
        },
        deleteSlot(m) {
          if (this.slots.length <= 1) return !1;
          let h = this.slots.findIndex((A) => A.id === m);
          return h < 0
            ? !1
            : (this.slots.splice(h, 1),
              this.deleted.add(m),
              this.activeId === m && (this.activeId = this.slots[Math.max(0, h - 1)].id),
              this.persist(),
              !0);
        },
      },
      g = Object.entries(Q).filter(([, m]) => typeof m == "function");
    return Object.freeze({
      ...Object.fromEntries(g.map(([m, h]) => [m, h.bind(Q)])),
      get checked() {
        return Q.checked;
      },
      get accountScope() {
        return Q.accountScope;
      },
      get activeId() {
        return Q.activeId;
      },
      get slots() {
        return Object.freeze([...Q.slots]);
      },
      get deleted() {
        return Object.freeze([...Q.deleted]);
      },
    });
  }
  var Pn = "fundos/el_conhecimento-mini-UMV4EC5Q.webp";
  var Cn = "fundos/el_sangue-mini-3I5NKKYA.webp";
  var qn = "fundos/el_morte-mini-YRO6XERJ.webp";
  var Sn = "fundos/el_energia-mini-26ALGJHD.webp";
  var wn = "nex/imagens/mini-contemplacao.webp";
  var yn = "fundos/intencao-mini-2PCZJP3D.webp";
  var $n = "nex/imagens/mini-cinzas.webp";
  var Mn = "fundos/floresta-mini-AVSGZ6J3.webp";
  var In = "fundos/fundo-01.webp";
  var Nn = "fundos/fundo-02.webp";
  var Vn = "fundos/fundo-03.webp";
  var Dn = "fundos/fundo-04.webp";
  var Tn = "nex/imagens/conhecimento-paisagem.webp";
  var zn = "nex/imagens/conhecimento.webp";
  var On = "fundos/fundo-05.webp";
  var Rn = "nex/imagens/energia.webp";
  var kn = "fundos/fundo-06.webp";
  var jn = "nex/imagens/morte.webp";
  var Ln = "nex/imagens/sangue-paisagem.webp";
  var _n = "nex/imagens/sangue.webp";
  var Fn = "fundos/fundo-07.webp";
  var Hn = "fundos/fundo-08.webp";
  var Gn = "fundos/fundo-09.webp";
  var Bn = "fundos/fundo-10.webp";
  var ta = "preto",
    ra = {
      preto: {
        label: "Preto",
        swatch: "#111111",
        vars: {
          "--bg": "#000000",
          "--panel": "rgba(16, 16, 16, 0.86)",
          "--dlg-bg": "#111111",
          "--text": "#f4f4f4",
          "--accent": "#aaaaaa",
          "--accent-hi": "#f4f4f4",
          "--accent-soft": "rgba(255, 255, 255, 0.10)",
          "--accent-bar": "linear-gradient(180deg, #777777 0%, #aaaaaa 50%, #666666 100%)",
          "--glow-1": "rgba(255, 255, 255, 0.045)",
          "--glow-2": "rgba(255, 255, 255, 0.025)",
          "--glow-3": "transparent",
          "--avatar-bg": "#303030",
          "--tab-active-bg": "#f4f4f4",
          "--tab-active-fg": "#101010",
        },
      },
      rosa_isthela: {
        label: "Rosa",
        swatch: "#fab5d4",
        vars: {
          "--bg": "#050505",
          "--panel": "rgba(16,16,16,0.86)",
          "--dlg-bg": "#111111",
          "--text": "#f4f4f4",
          "--accent": "#fab5d4",
          "--accent-hi": "#ffd6e8",
          "--accent-soft": "rgba(250,181,212,0.28)",
          "--accent-bar": "linear-gradient(180deg,#a8587d 0%,#fab5d4 50%,#7d3b59 100%)",
          "--glow-1": "rgba(250,181,212,0.34)",
          "--glow-2": "rgba(214,122,165,0.40)",
          "--glow-3": "rgba(64,24,45,0.48)",
          "--avatar-bg": "#7a3857",
          "--tab-active-bg": "#fab5d4",
          "--tab-active-fg": "#1a0a12",
        },
      },
      carmesim: {
        label: "Carmesim",
        swatch: "#9e1d3c",
        vars: {
          "--bg": "#050505",
          "--panel": "rgba(16,16,16,0.86)",
          "--dlg-bg": "#111111",
          "--text": "#f4f4f4",
          "--accent": "#9e1d3c",
          "--accent-hi": "#ff9eb5",
          "--accent-soft": "rgba(158,29,60,0.28)",
          "--accent-bar": "linear-gradient(180deg,#6e1329 0%,#9e1d3c 50%,#5e1023 100%)",
          "--glow-1": "rgba(124,20,56,0.34)",
          "--glow-2": "rgba(118,16,52,0.42)",
          "--glow-3": "rgba(27,27,27,0.45)",
          "--avatar-bg": "#5c1122",
          "--tab-active-bg": "#ffffff",
          "--tab-active-fg": "#101010",
        },
      },
      sangue: {
        label: "Sangue",
        swatch: "#c41826",
        vars: {
          "--bg": "#050505",
          "--panel": "rgba(16,16,16,0.86)",
          "--dlg-bg": "#111111",
          "--text": "#f4f4f4",
          "--accent": "#c41826",
          "--accent-hi": "#ff7582",
          "--accent-soft": "rgba(196,24,38,0.28)",
          "--accent-bar": "linear-gradient(180deg,#7a0c15 0%,#c41826 50%,#59080f 100%)",
          "--glow-1": "rgba(180,22,36,0.38)",
          "--glow-2": "rgba(130,14,24,0.44)",
          "--glow-3": "rgba(60,10,16,0.48)",
          "--avatar-bg": "#700d16",
          "--tab-active-bg": "#ff3b4b",
          "--tab-active-fg": "#ffffff",
        },
      },
      energia: {
        label: "Energia",
        swatch: "#8f2de2",
        vars: {
          "--bg": "#050505",
          "--panel": "rgba(16,16,16,0.86)",
          "--dlg-bg": "#111111",
          "--text": "#f4f4f4",
          "--accent": "#8f2de2",
          "--accent-hi": "#cf9eff",
          "--accent-soft": "rgba(143,45,226,0.28)",
          "--accent-bar": "linear-gradient(180deg,#52148a 0%,#8f2de2 50%,#3a0d63 100%)",
          "--glow-1": "rgba(143,45,226,0.36)",
          "--glow-2": "rgba(95,28,175,0.42)",
          "--glow-3": "rgba(28,28,28,0.48)",
          "--avatar-bg": "#4d1482",
          "--tab-active-bg": "#b975ff",
          "--tab-active-fg": "#0d0d0d",
        },
      },
      conhecimento: {
        label: "Conhecimento",
        swatch: "#d4941c",
        vars: {
          "--bg": "#050505",
          "--panel": "rgba(16,16,16,0.86)",
          "--dlg-bg": "#111111",
          "--text": "#f4f4f4",
          "--accent": "#d4941c",
          "--accent-hi": "#ffd67a",
          "--accent-soft": "rgba(212,148,28,0.28)",
          "--accent-bar": "linear-gradient(180deg,#85590a 0%,#d4941c 50%,#5e3e06 100%)",
          "--glow-1": "rgba(212,148,28,0.32)",
          "--glow-2": "rgba(156,104,16,0.38)",
          "--glow-3": "rgba(58,42,14,0.45)",
          "--avatar-bg": "#754e09",
          "--tab-active-bg": "#f2b749",
          "--tab-active-fg": "#171005",
        },
      },
      morte: {
        label: "Morte (Lodo)",
        swatch: "#7d828c",
        vars: {
          "--bg": "#050505",
          "--panel": "rgba(16,16,16,0.86)",
          "--dlg-bg": "#111111",
          "--text": "#f4f4f4",
          "--accent": "#7d828c",
          "--accent-hi": "#d2d6de",
          "--accent-soft": "rgba(125,130,140,0.26)",
          "--accent-bar": "linear-gradient(180deg,#404040 0%,#7d828c 50%,#2a2a2a 100%)",
          "--glow-1": "rgba(130,135,145,0.22)",
          "--glow-2": "rgba(85,88,96,0.28)",
          "--glow-3": "rgba(33,33,33,0.45)",
          "--avatar-bg": "#343434",
          "--tab-active-bg": "#e2e5eb",
          "--tab-active-fg": "#0d0d0d",
        },
      },
      medo: {
        label: "Medo (Espectral)",
        swatch: "#57b8d9",
        vars: {
          "--bg": "#050505",
          "--panel": "rgba(16,16,16,0.86)",
          "--dlg-bg": "#111111",
          "--text": "#f4f4f4",
          "--accent": "#57b8d9",
          "--accent-hi": "#aee8fc",
          "--accent-soft": "rgba(87,184,217,0.26)",
          "--accent-bar": "linear-gradient(180deg,#296a82 0%,#57b8d9 50%,#1b4959 100%)",
          "--glow-1": "rgba(87,184,217,0.28)",
          "--glow-2": "rgba(52,126,156,0.34)",
          "--glow-3": "rgba(38,38,38,0.46)",
          "--avatar-bg": "#22586e",
          "--tab-active-bg": "#8cd9f5",
          "--tab-active-fg": "#101010",
        },
      },
      tenebris: {
        label: "Roxo",
        swatch: "#5d47b8",
        vars: {
          "--bg": "#050505",
          "--panel": "rgba(16,16,16,0.86)",
          "--dlg-bg": "#111111",
          "--text": "#f4f4f4",
          "--accent": "#5d47b8",
          "--accent-hi": "#b5a6ff",
          "--accent-soft": "rgba(93,71,184,0.3)",
          "--accent-bar": "linear-gradient(180deg,#33256b 0%,#5d47b8 50%,#1f1f1f 100%)",
          "--glow-1": "rgba(93,71,184,0.34)",
          "--glow-2": "rgba(46,35,105,0.42)",
          "--glow-3": "rgba(20,20,20,0.5)",
          "--avatar-bg": "#2f2363",
          "--tab-active-bg": "#9c8aff",
          "--tab-active-fg": "#0c0c0c",
        },
      },
      toxico: {
        label: "Transmissão",
        swatch: "#1fb886",
        vars: {
          "--bg": "#040807",
          "--panel": "rgba(14,14,14,0.87)",
          "--dlg-bg": "#101010",
          "--text": "#f4f4f4",
          "--accent": "#1fb886",
          "--accent-hi": "#7ff0c8",
          "--accent-soft": "rgba(31,184,134,0.28)",
          "--accent-bar": "linear-gradient(180deg,#0c4a36 0%,#1fb886 50%,#0c4a36 100%)",
          "--glow-1": "rgba(31,184,134,0.32)",
          "--glow-2": "rgba(12,74,54,0.45)",
          "--glow-3": "rgba(12,74,54,0.3)",
          "--avatar-bg": "#0c4a36",
          "--tab-active-bg": "#7ff0c8",
          "--tab-active-fg": "#0c0806",
        },
      },
      cobre: {
        label: "Contemplação",
        swatch: "#a8642f",
        vars: {
          "--bg": "#080504",
          "--panel": "rgba(14,14,14,0.87)",
          "--dlg-bg": "#101010",
          "--text": "#f4f4f4",
          "--accent": "#a8642f",
          "--accent-hi": "#dda06a",
          "--accent-soft": "rgba(168,100,47,0.28)",
          "--accent-bar": "linear-gradient(180deg,#4a2410 0%,#a8642f 50%,#4a2410 100%)",
          "--glow-1": "rgba(168,100,47,0.32)",
          "--glow-2": "rgba(74,36,16,0.45)",
          "--glow-3": "rgba(74,36,16,0.3)",
          "--avatar-bg": "#4a2410",
          "--tab-active-bg": "#dda06a",
          "--tab-active-fg": "#0c0806",
        },
      },
      intencao: {
        label: "Intenção",
        swatch: "#d3202e",
        vars: {
          "--bg": "#080304",
          "--panel": "rgba(14,14,14,0.87)",
          "--dlg-bg": "#101010",
          "--text": "#f4f4f4",
          "--accent": "#d3202e",
          "--accent-hi": "#ff8a6b",
          "--accent-soft": "rgba(211,32,46,0.28)",
          "--accent-bar": "linear-gradient(180deg,#5c0b12 0%,#d3202e 50%,#5c0b12 100%)",
          "--glow-1": "rgba(211,32,46,0.32)",
          "--glow-2": "rgba(92,11,18,0.45)",
          "--glow-3": "rgba(92,11,18,0.3)",
          "--avatar-bg": "#5c0b12",
          "--tab-active-bg": "#ff8a6b",
          "--tab-active-fg": "#0c0806",
        },
      },
      assombracao: {
        label: "Assombração",
        swatch: "#8aa3b4",
        vars: {
          "--bg": "#060708",
          "--panel": "rgba(14,14,14,0.87)",
          "--dlg-bg": "#101010",
          "--text": "#f4f4f4",
          "--accent": "#8aa3b4",
          "--accent-hi": "#cfe0ea",
          "--accent-soft": "rgba(138,163,180,0.28)",
          "--accent-bar": "linear-gradient(180deg,#2c3442 0%,#8aa3b4 50%,#2c3442 100%)",
          "--glow-1": "rgba(138,163,180,0.32)",
          "--glow-2": "rgba(44,52,66,0.45)",
          "--glow-3": "rgba(44,52,66,0.3)",
          "--avatar-bg": "#2c3442",
          "--tab-active-bg": "#cfe0ea",
          "--tab-active-fg": "#0c0806",
        },
      },
    },
    ks = [
      { val: "gradiente", label: "Gradiente Paranormal (Padrão)" },
      { val: "solido", label: "Escuro Sólido (Minimalista)" },
      { val: "abismo", label: "Abismo Profundo (Alto Contraste)" },
      { val: "imagem", label: "Imagem Personalizada" },
      { val: "nevoa", label: "Carmesim" },
      { val: "sangue", label: "Vermelho" },
      { val: "meianoite", label: "Azul" },
      { val: "floresta", label: "Transmissão (Arte)" },
      { val: "eter", label: "Roxo" },
      { val: "cinzas", label: "Assombração (Arte)" },
      { val: "ouro", label: "Dourado" },
      { val: "aurora", label: "Aurora Paranormal" },
      { val: "circulo", label: "Círculo Ritual" },
      { val: "grade", label: "Grade Arcana" },
      { val: "intencao", label: "Intenção (Arte)" },
      { val: "contemplacao", label: "Contemplação (Arte)" },
      { val: "el_energia", label: "Energia (Arte)" },
      { val: "el_morte", label: "Morte (Arte)" },
      { val: "el_sangue", label: "Sangue (Arte)" },
      { val: "el_conhecimento", label: "Conhecimento (Arte)" },
    ],
    Jn = [
      ["Elementos", ["morte", "sangue", "conhecimento", "energia", "medo"]],
      ["Sub-elementos", ["intencao", "cobre", "toxico", "assombracao"]],
      ["Cores", ["preto", "carmesim", "tenebris", "rosa_isthela"]],
    ],
    Kn = [
      ["Elementos (arte)", ["el_morte", "el_sangue", "el_conhecimento", "el_energia"]],
      ["Sub-elementos (arte)", ["intencao", "contemplacao", "floresta", "cinzas"]],
      ["Cores e efeitos", ["nevoa", "sangue", "ouro", "aurora", "meianoite", "eter", "circulo", "grade"]],
    ],
    Un = [
      "gradiente",
      "solido",
      "abismo",
      "imagem",
      "nevoa",
      "sangue",
      "ouro",
      "aurora",
      "meianoite",
      "eter",
      "circulo",
      "grade",
      "el_morte",
      "el_sangue",
      "el_conhecimento",
      "el_energia",
      "cinzas",
      "intencao",
      "contemplacao",
      "floresta",
    ];
  ks.sort((e, a) => Un.indexOf(e.val) - Un.indexOf(a.val));
  var Rc = (e) => `url("data:image/svg+xml,${encodeURIComponent(e)}")`,
    kc = {
      "cinzas-wide": In,
      cinzas: Nn,
      "contemplacao-wide": Vn,
      contemplacao: Dn,
      "el_conhecimento-wide": Tn,
      el_conhecimento: zn,
      "el_energia-wide": On,
      el_energia: Rn,
      "el_morte-wide": kn,
      el_morte: jn,
      "el_sangue-wide": Ln,
      el_sangue: _n,
      "floresta-wide": Fn,
      floresta: Hn,
      "intencao-wide": Gn,
      intencao: Bn,
    },
    we = (e) => () => "url('" + new URL(kc[e], document.baseURI).href + "')",
    St = {
      nevoa: {
        base: "#0d0508",
        img: "radial-gradient(ellipse at 20% 15%, rgba(190,30,60,.38), transparent 55%), radial-gradient(ellipse at 85% 85%, rgba(120,15,40,.45), transparent 60%), radial-gradient(ellipse at 55% 50%, rgba(60,10,25,.5), transparent 70%)",
      },
      sangue: {
        base: "#120406",
        img: "linear-gradient(180deg, rgba(110,10,20,.55) 0%, rgba(40,4,8,.2) 45%, rgba(90,8,16,.5) 100%), radial-gradient(circle at 50% 0%, rgba(200,30,40,.3), transparent 60%)",
      },
      meianoite: {
        base: "#070707",
        img: "radial-gradient(ellipse at 80% 10%, rgba(50,90,200,.35), transparent 55%), radial-gradient(ellipse at 10% 90%, rgba(20,40,110,.45), transparent 60%)",
      },
      floresta: {
        base: "#060606",
        dim: 0.25,
        mini: "url('" + Mn + "')",
        imgL: we("floresta-wide"),
        img: we("floresta"),
      },
      eter: {
        base: "#080808",
        img: "radial-gradient(ellipse at 70% 20%, rgba(140,60,220,.4), transparent 55%), radial-gradient(ellipse at 15% 85%, rgba(80,30,150,.45), transparent 60%)",
      },
      cinzas: {
        base: "#060606",
        dim: 0.25,
        mini: "url('" + $n + "')",
        imgL: we("cinzas-wide"),
        img: we("cinzas"),
      },
      ouro: {
        base: "#0d0804",
        img: "radial-gradient(ellipse at 25% 15%, rgba(210,150,40,.34), transparent 55%), radial-gradient(ellipse at 85% 85%, rgba(150,80,15,.42), transparent 60%)",
      },
      aurora: {
        base: "#070707",
        img: "radial-gradient(ellipse at 10% 20%, rgba(0,200,170,.26), transparent 50%), radial-gradient(ellipse at 90% 30%, rgba(150,60,220,.32), transparent 50%), radial-gradient(ellipse at 50% 100%, rgba(220,40,100,.3), transparent 55%)",
      },
      circulo: {
        base: "#080808",
        img: () =>
          Rc(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><g fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="2"><circle cx="400" cy="400" r="330"/><circle cx="400" cy="400" r="300"/><circle cx="400" cy="400" r="190"/><polygon points="400,70 662,592 138,592 400,70" transform="rotate(180 400 400)"/><polygon points="400,70 662,592 138,592"/><circle cx="400" cy="400" r="40"/></g></svg>',
          ) + ", radial-gradient(circle at 50% 50%, rgba(160,30,60,.3), transparent 65%)",
      },
      grade: {
        base: "#060606",
        img: "repeating-linear-gradient(0deg, rgba(255,255,255,.045) 0 1px, transparent 1px 38px), repeating-linear-gradient(90deg, rgba(255,255,255,.045) 0 1px, transparent 1px 38px), radial-gradient(circle at 50% 40%, rgba(90,60,200,.3), transparent 65%)",
      },
      intencao: {
        base: "#060606",
        dim: 0.25,
        mini: "url('" + yn + "')",
        imgL: we("intencao-wide"),
        img: we("intencao"),
      },
      contemplacao: {
        base: "#060606",
        dim: 0.25,
        mini: "url('" + wn + "')",
        imgL: we("contemplacao-wide"),
        img: we("contemplacao"),
      },
      el_energia: {
        base: "#0d0d0d",
        dim: 0.3,
        mini: "url('" + Sn + "')",
        imgL: we("el_energia-wide"),
        img: we("el_energia"),
      },
      el_morte: {
        base: "#0b0b0b",
        dim: 0.3,
        mini: "url('" + qn + "')",
        imgL: we("el_morte-wide"),
        img: we("el_morte"),
      },
      el_sangue: {
        base: "#12030a",
        dim: 0.3,
        mini: "url('" + Cn + "')",
        imgL: we("el_sangue-wide"),
        img: we("el_sangue"),
      },
      el_conhecimento: {
        base: "#120c05",
        dim: 0.3,
        mini: "url('" + Pn + "')",
        imgL: we("el_conhecimento-wide"),
        img: we("el_conhecimento"),
      },
    };
  function wr(e) {
    try {
      let a = String(e || "")
        .trim()
        .replace(/^#/, "");
      if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(a)) return !1;
      a.length === 3 &&
        (a = a
          .split("")
          .map((s) => s + s)
          .join(""));
      let o = parseInt(a.slice(0, 2), 16),
        t = parseInt(a.slice(2, 4), 16),
        r = parseInt(a.slice(4, 6), 16);
      return 0.2126 * o + 0.7152 * t + 0.0722 * r >= 130;
    } catch {
      return !1;
    }
  }
  function Xn(e) {
    let a = String(e || "").replace(/^#/, "");
    if (!/^(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(a)) return "#fff";
    let o = a.length === 3 ? a.replace(/./g, "$&$&") : a,
      [t, r, s] = o.match(/../g).map((i) => {
        let n = parseInt(i, 16) / 255;
        return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
      });
    return 0.2126 * t + 0.7152 * r + 0.0722 * s > 0.17912878475 ? "#000" : "#fff";
  }
  var Bo = (e = !1) => ({
      id: ye(),
      jogador: window.nexPlayerName || "",
      personagem: "",
      origem: "",
      classe: "Sem classe",
      trilha: "Sem Trilha",
      patente: "Nenhum",
      avatar: "",
      avatarSrc: "",
      avatarFit: null,
      theme: ta,
      layoutMode: "auto",
      customColors: null,
      customBars: null,
      panelAlpha: 84,
      bgStyle: "gradiente",
      bgImg: "",
      bgDim: 35,
      attr: { AGI: 1, INT: 1, VIG: 1, PRE: 1, FOR: 1 },
      nex: 0,
      desl: "9m/6q",
      cur: {},
      morrendoPts: 0,
      insanoPts: 0,
      max: { pv: 9, san: 8, pe: 2 },
      bonusRes: { pv: 0, pe: 0, san: 0 },
      powers: { sangueFerro: !1, potencialAprimorado: !1 },
      trackAbilities: {},
      auto: !0,
      noSan: !1,
      sk: {},
      rit: e
        ? $e
            .filter((a) => +a.c == 1)
            .slice(0, 3)
            .map((a) => ({ ...a }))
        : [],
      arm: [],
      hab: [],
      inv: [],
      anot: [],
      notas: "",
      def: 0,
      dt: 0,
      ts: Date.now(),
    }),
    wt = -100,
    yt = 100;
  function Uo(e) {
    let a = e && typeof e == "object" ? e.attr : null;
    if (a && typeof a == "object" && !Array.isArray(a))
      for (let o of ["AGI", "FOR", "VIG", "PRE", "INT"]) {
        let t = Number(a[o]);
        Number.isFinite(t) && (a[o] = Math.max(wt, Math.min(yt, Math.trunc(t))));
      }
    return e;
  }
  function fa(e) {
    let a = Bo(!1),
      o = Object.assign(a, structuredClone(e || {}));
    return (
      delete o.play,
      (o.id = o.id || ye()),
      (o.conditions = Array.isArray(o.conditions) ? o.conditions : []),
      (o.attr = Object.assign({ AGI: 1, INT: 1, VIG: 1, PRE: 1, FOR: 1 }, o.attr || {})),
      Uo(o),
      (o.cur = o.cur && typeof o.cur == "object" ? o.cur : {}),
      (o.max = Object.assign({ pv: 13, san: 20, pe: 5 }, o.max || {})),
      (o.bonusRes = Object.assign({ pv: 0, pe: 0, san: 0 }, o.bonusRes || {})),
      (o.powers = Object.assign({ sangueFerro: !1, potencialAprimorado: !1 }, o.powers || {})),
      (o.trackAbilities = o.trackAbilities && typeof o.trackAbilities == "object" ? o.trackAbilities : {}),
      (o.sk = o.sk && typeof o.sk == "object" ? o.sk : {}),
      (o.rit = Array.isArray(o.rit) ? o.rit : []),
      (o.arm = Array.isArray(o.arm) ? o.arm : []),
      (o.hab = Array.isArray(o.hab) ? o.hab : []),
      (o.inv = Array.isArray(o.inv) ? o.inv : []),
      (o.anot = Array.isArray(o.anot) ? o.anot : []),
      o.customColors && o.customColors.bg && wr(o.customColors.bg) && (o.customColors = null),
      (o.ts = o.ts || Date.now()),
      o
    );
  }
  function sa(e) {
    let a = String(e || "")
        .replace("#", "")
        .trim(),
      o =
        a.length === 3
          ? a
              .split("")
              .map((r) => r + r)
              .join("")
          : a,
      t = parseInt(o, 16);
    return Number.isNaN(t) ? [158, 29, 60] : [(t >> 16) & 255, (t >> 8) & 255, t & 255];
  }
  function jc(e) {
    let [a, o, t] = sa(e).map((g) => g / 255),
      r = Math.max(a, o, t),
      s = Math.min(a, o, t),
      i = r - s,
      n = 0,
      c = (r + s) / 2,
      l = i === 0 ? 0 : i / (1 - Math.abs(2 * c - 1));
    i &&
      (r === a ? (n = ((o - t) / i) % 6) : r === o ? (n = (t - a) / i + 2) : (n = (a - o) / i + 4),
      (n *= 60),
      n < 0 && (n += 360));
    let u = l < 0.15,
      f = u ? l * 100 : Math.max(l * 100, 48),
      Q = (g, m) => {
        let h = (n + g + 360) % 360,
          A = Math.min(70, f) / 100,
          P = Math.max(30, Math.min(58, 44 + m)) / 100,
          E = (1 - Math.abs(2 * P - 1)) * A,
          p = E * (1 - Math.abs(((h / 60) % 2) - 1)),
          b = P - E / 2,
          [q, C, V] =
            h < 60
              ? [E, p, 0]
              : h < 120
                ? [p, E, 0]
                : h < 180
                  ? [0, E, p]
                  : h < 240
                    ? [0, p, E]
                    : h < 300
                      ? [p, 0, E]
                      : [E, 0, p];
        return (
          "#" +
          [q, C, V]
            .map((S) =>
              Math.round((S + b) * 255)
                .toString(16)
                .padStart(2, "0"),
            )
            .join("")
        );
      };
    return { pv: Q(0, 0), san: Q(u ? 0 : -20, u ? -10 : -6), pe: Q(u ? 0 : 20, u ? 12 : 8) };
  }
  var Lc = { pv: "#b02433", san: "#862699", pe: "#db7612" },
    _c = [ta, "morte", "sangue", "conhecimento", "energia", "medo", "carmesim", "tenebris", "rosa_isthela"];
  function $t(e, a, o) {
    return !o && _c.indexOf(e) >= 0 ? Lc : jc(a);
  }
  function Ha(e, a) {
    let [o, t, r] = sa(e),
      s = (i) => Math.max(0, Math.min(255, Math.round(i + a)));
    return "#" + [s(o), s(t), s(r)].map((i) => i.toString(16).padStart(2, "0")).join("");
  }
  function Jo(e) {
    let [a, o, t] = sa(e);
    return (0.299 * a + 0.587 * o + 0.114 * t) / 255 > 0.58 ? "#101010" : "#ffffff";
  }
  function Zn(e) {
    let a = St[e];
    if (!a) return "";
    let o = (ks.find((r) => r.val === e) || { label: e }).label,
      t = a.mini ?? (typeof a.img == "function" ? a.img() : a.img);
    if (a.mini?.includes("data:image/")) {
      let r = "--mini-" + e,
        s = document.getElementById("dlg").style;
      (s.getPropertyValue(r) || s.setProperty(r, a.mini), (t = "var(" + r + ")"));
    }
    return `<button type="button" class="bg-sw ${d().bgStyle === e ? "on" : ""}" data-a="bgpreset" data-i="${e}" title="${o}" style="background-color:${a.base};background-image:${x(t)}"><span>${o.replace(/ \(.*\)$/, "")}</span></button>`;
  }
  var js = new Map();
  function Yn(e) {
    return e.querySelector(".panel-scroll, .sk-scroll") || e;
  }
  function Mt() {
    for (let e of document.querySelectorAll("#app > section"))
      e.offsetHeight && js.set(e.dataset.position, Yn(e).scrollTop);
  }
  function It() {
    for (let e of document.querySelectorAll("#app > section"))
      e.offsetHeight && (Yn(e).scrollTop = js.get(e.dataset.position) ?? 0);
  }
  function Nt() {
    let e = v(".stage"),
      a = e.dataset.view === "dual" && Se().pSec === "left" ? "right" : Se().pSec;
    e.dataset.section = v("#pnav").dataset.sec = a;
    for (let o of document.querySelectorAll("#pnav button")) {
      let t = o.dataset.i === a;
      (o.classList.toggle("on", t),
        t ? o.setAttribute("aria-current", "page") : o.removeAttribute("aria-current"),
        v("#app > .col-" + o.dataset.i)?.classList.toggle("p-active", t));
    }
  }
  function Vt() {
    document.querySelectorAll("#app .anot-desc.clamp:not(.has-img)").forEach((e) => {
      e.offsetParent === null ||
        e.scrollHeight > e.clientHeight + 1 ||
        (e.classList.remove("clamp"),
        e.nextElementSibling?.classList.contains("anot-more") && e.nextElementSibling.remove());
    });
  }
  function Wn() {
    js.clear();
  }
  function Ko() {
    let e = va();
    return (delete e.line, e);
  }
  var e1 = "opSavedThemes";
  function Ba() {
    try {
      let e = JSON.parse(localStorage.getItem(e1) || "[]");
      return Array.isArray(e) ? e : [];
    } catch {
      return [];
    }
  }
  function Fs(e) {
    try {
      localStorage.setItem(e1, JSON.stringify(e));
    } catch {}
  }
  function Xo() {
    let e = va(),
      a = $t(d().theme, e.accent, d().customColors),
      o = d().customBars || {};
    return { pv: o.pv || a.pv, san: o.san || a.san, pe: o.pe || a.pe };
  }
  function va(e = d()) {
    let a = ra[e.theme] || ra[ta],
      o = e.customColors && !(e.customColors.bg && wr(e.customColors.bg)) ? e.customColors : {};
    return {
      accent: o.accent || a.vars["--accent"],
      accentHi: o.accentHi || a.vars["--accent-hi"],
      bg: o.bg || a.vars["--bg"],
      panelBase: o.panelBase || a.vars["--dlg-bg"],
      text: o.text || a.vars["--text"] || "#f5f2f7",
      tabBg: o.tabBg || a.vars["--tab-active-bg"],
      tabFg: o.tabFg || Jo(o.tabBg || a.vars["--tab-active-bg"]),
      plate: o.plate || a.vars["--dlg-bg"],
      line: o.line || o.tabBg || a.vars["--tab-active-bg"],
      muted: o.muted || a.vars["--muted"] || "#a6a6a6",
      border: o.border || "#ffffff",
      avatar: o.avatar || Ha(o.accent || a.vars["--accent"], -45),
      hexLine: o.hexLine || "#ffffff",
      hexFill: o.hexFill || "#121212",
    };
  }
  var Ls;
  function a1(e) {
    let a = document.documentElement.clientWidth,
      o = a >= 1050 && (e === "paisagem" || (a > innerHeight && !nexRetrato())),
      t = e === "auto" && innerHeight <= 560 && a > innerHeight && !nexRetrato(),
      r = e === "retrato" || a < 700 || t ? "single" : o ? "triple" : "dual",
      s = v(".stage");
    s.dataset.view !== r && (Mt(), (s.dataset.view = r), Nt(), It());
  }
  var Ga = window.visualViewport,
    _s = null;
  function Hs() {
    if (!v(".stage")) return;
    if (!Ga || Math.abs(Ga.scale - 1) > 0.01 || Ga.height < 1) {
      (document.documentElement.style.removeProperty("--visible-height"),
        document.documentElement.style.removeProperty("--keyboard-inset"));
      return;
    }
    let a = Math.max(0, innerHeight - Ga.height - Ga.offsetTop);
    (document.documentElement.style.setProperty("--keyboard-inset", Math.round(a) + "px"),
      document.documentElement.style.setProperty("--visible-height", Math.floor(Ga.height) + "px"));
  }
  function Ia() {
    _s === null &&
      (_s = requestAnimationFrame(() => {
        ((_s = null), Hs());
      }));
  }
  Ga?.addEventListener("resize", Ia);
  Ga?.addEventListener("scroll", Ia, { passive: !0 });
  window.addEventListener("orientationchange", Ia);
  document.addEventListener("fullscreenchange", Ia);
  document.addEventListener("webkitfullscreenchange", Ia);
  window.addEventListener("pageshow", Ia);
  window.addEventListener("resize", () => {
    (Ia(),
      oa != null && oe(),
      Ls == null &&
        (Ls = requestAnimationFrame(() => {
          ((Ls = null), a1(d().layoutMode), o1(document.documentElement), Vt());
        })));
  });
  function Fc(e, a) {
    Object.entries(a.vars).forEach(([s, i]) => e.style.setProperty(s, i));
    let o = Math.max(0.25, Math.min(1, Number(d().panelAlpha ?? 84) / 100));
    if (d().customColors) {
      let s = va(),
        [i, n, c] = sa(s.accent),
        [l, u, f] = sa(s.panelBase);
      (e.style.setProperty("--accent", s.accent),
        e.style.setProperty("--accent-hi", s.accentHi),
        e.style.setProperty("--accent-soft", `rgba(${i},${n},${c},0.28)`),
        e.style.setProperty(
          "--accent-bar",
          `linear-gradient(180deg,${Ha(s.accent, -35)} 0%,${s.accent} 50%,${Ha(s.accent, -45)} 100%)`,
        ),
        e.style.setProperty("--glow-1", `rgba(${i},${n},${c},0.34)`),
        e.style.setProperty("--glow-2", `rgba(${i},${n},${c},0.42)`),
        e.style.setProperty("--bg", s.bg),
        e.style.setProperty("--dlg-bg", s.panelBase),
        e.style.setProperty("--panel", `rgba(${l},${u},${f},${o})`),
        e.style.setProperty("--avatar-bg", Ha(s.accent, -45)),
        e.style.setProperty("--text", s.text),
        e.style.setProperty("--tab-active-bg", s.tabBg),
        e.style.setProperty("--tab-active-fg", Jo(s.tabBg)));
    } else if (d().panelAlpha != null && d().panelAlpha !== 84) {
      let [s, i, n] = sa(a.vars["--dlg-bg"]);
      e.style.setProperty("--panel", `rgba(${s},${i},${n},${o})`);
    }
    let t = d().customColors || {},
      r = {
        "--plate": t.plate,
        "--strip-line": t.line,
        "--muted": t.muted,
        "--hex-line": t.hexLine,
        "--hex-fill": t.hexFill,
        "--hex-text": Xn(t.hexFill),
      };
    if (
      (t.tabFg && e.style.setProperty("--tab-active-fg", t.tabFg),
      t.avatar && e.style.setProperty("--avatar-bg", t.avatar),
      t.border)
    ) {
      let s = sa(t.border).join(",");
      ((r["--line"] = `rgba(${s},0.18)`), (r["--line-soft"] = `rgba(${s},0.09)`));
    } else r["--line"] = r["--line-soft"] = null;
    for (let [s, i] of Object.entries(r)) i ? e.style.setProperty(s, i) : e.style.removeProperty(s);
  }
  function Hc(e, a) {
    let o = d().customBars || {},
      t = d().customColors ? va().accent : a.vars["--accent"] || ra[ta].vars["--accent"],
      r = $t(d().theme, t, d().customColors);
    for (let s of ["pv", "san", "pe"]) {
      let i = o[s] || r[s];
      (e.style.setProperty(`--bar-${s}-1`, Ha(i, -32)), e.style.setProperty(`--bar-${s}-2`, i));
    }
  }
  function o1(e) {
    if (
      (e.style.setProperty("--bg-fit", d().bgStyle === "circulo" ? "contain" : "cover"),
      d().bgStyle === "solido")
    )
      (e.style.setProperty("--glow-1", "transparent"),
        e.style.setProperty("--glow-2", "transparent"),
        e.style.setProperty("--glow-3", "transparent"),
        e.style.setProperty("--custom-bg", "none"),
        e.style.setProperty("--bg-dim", "0"));
    else if (d().bgStyle === "abismo")
      (e.style.setProperty("--bg", "#050505"),
        e.style.setProperty("--glow-1", "rgba(255,255,255,0.03)"),
        e.style.setProperty("--glow-2", "transparent"),
        e.style.setProperty("--glow-3", "transparent"),
        e.style.setProperty("--custom-bg", "none"),
        e.style.setProperty("--bg-dim", "0"));
    else if (Object.hasOwn(St, d().bgStyle)) {
      let a = St[d().bgStyle];
      (e.style.setProperty("--bg", a.base),
        e.style.setProperty("--glow-1", "transparent"),
        e.style.setProperty("--glow-2", "transparent"),
        e.style.setProperty("--glow-3", "transparent"));
      let o = a.imgL && innerWidth > innerHeight ? a.imgL : a.img;
      (e.style.setProperty("--custom-bg", typeof o == "function" ? o() : o),
        e.style.setProperty("--bg-dim", String(a.dim || 0)));
    } else
      d().bgStyle === "imagem" && String(d().bgImg).startsWith("data:image/")
        ? (e.style.setProperty("--custom-bg", `url('${d().bgImg}')`),
          e.style.setProperty(
            "--bg-dim",
            String((Number.isFinite(d().bgDim) ? Math.min(85, Math.max(0, d().bgDim)) : 35) / 100),
          ))
        : (e.style.setProperty("--custom-bg", "none"), e.style.setProperty("--bg-dim", "0"));
  }
  function ne() {
    let e = document.documentElement,
      a = ra[d().theme] || ra[ta];
    (a1(d().layoutMode || "auto"), Fc(e, a), Hc(e, a), o1(e));
    let o = document.querySelector('meta[name="theme-color"]');
    o && (o.content = e.style.getPropertyValue("--bg") || ra[ta].vars["--bg"]);
  }
  var Dt = (e = d()) =>
      e.classe === "Mundano" || e.nex <= 0
        ? 1
        : e.classe === "Sobrevivente"
          ? Math.max(1, Math.min(5, Math.floor(e.nex / 5)))
          : e.nex >= 99
            ? 20
            : Math.max(1, Math.floor(e.nex / 5)),
    Tt = (e = d()) => {
      let a = e.classe === "Sobrevivente" ? 1 : Dt(e);
      return (e.origem === "Universitário" && (a += 1), a);
    };
  function Gs(e = d()) {
    let a = uo[e.classe] || uo.Ocultista,
      o = e.attr,
      t = Dt(e),
      r = Math.max(0, t - 1),
      s = Number(o.VIG) || 0,
      i = Number(o.PRE) || 0,
      n = String(e.trilha || ""),
      c = e.powers || {},
      l = e.bonusRes || { pv: 0, pe: 0, san: 0 },
      u = a[0] + s + r * (a[1] + s),
      f = a[2] + i + r * (a[3] + i),
      Q = a[4] + r * a[5],
      g = a[6] + i + r * (a[7] + i),
      m = [];
    if (
      (e.classe === "Sobrevivente" &&
        ((u = a[0] + s + r * a[1]), (f = a[2] + i + r * a[3]), (g = a[6] + i + r * a[7])),
      e.classe === "Combatente" &&
        n === "Tropa de Choque" &&
        e.nex >= 10 &&
        ((u += t), m.push(`Tropa de Choque (Casca Grossa): +${t} PV`)),
      e.classe === "Sobrevivente" &&
        n === "Durão" &&
        t >= 2 &&
        ((u += 2 * t), m.push(`Trilha Durão: +${2 * t} PV`)),
      e.classe === "Sobrevivente" &&
        n === "Esotérico" &&
        t >= 2 &&
        ((f += t), m.push(`Trilha Esotérico: +${t} PE`)),
      e.origem === "Mergulhador" && ((u += 5), m.push("Mergulhador: +5 PV")),
      e.origem === "Desgarrado" && ((u += t), m.push(`Origem Desgarrado (Calejado): +${t} PV`)),
      e.origem === "Vítima" &&
        ((Q += t), (g += t), m.push(`Origem Vítima (Cicatrizes Psicológicas): +${t} SAN/PD`)),
      e.origem === "Universitário")
    ) {
      let E = 1 + Math.floor(Math.max(0, t - 1) / 2);
      ((f += E), m.push(`Origem Universitário (Dedicação): +${E} PE`));
    }
    (e.origem === "Cultista Arrependido" &&
      ((Q -= Math.ceil(a[4] / 2)),
      (g -= Math.ceil((a[6] + i) / 2)),
      m.push("Origem Cultista Arrependido: metade da SAN/PD inicial")),
      ya(e, "Vitalidade Reforçada") && e.nex > 0 && (u += t),
      ya(e, "Vontade Inabalável") && (f += Math.floor(t / 2)),
      ya(e, "Personalidade Esotérica") && (f += 3),
      (c.sangueFerro || ya(e, "Sangue de Ferro")) && ((u += 2 * t), m.push(`Sangue de Ferro: +${2 * t} PV`)),
      (c.potencialAprimorado || ya(e, "Potencial Aprimorado")) &&
        ((f += t), m.push(`Potencial Aprimorado: +${t} PE`)));
    let h = Number(l.pv) || 0,
      A = Number(l.pe) || 0,
      P = Number(l.san) || 0;
    return (
      h && ((u += h), m.push(`Bônus Extra PV: ${h > 0 ? "+" : ""}${h}`)),
      A && ((f += A), m.push(`Bônus Extra PE: ${A > 0 ? "+" : ""}${A}`)),
      P && ((Q += P), (g += P), m.push(`Bônus Extra SAN/PD: ${P > 0 ? "+" : ""}${P}`)),
      {
        pv: Math.max(1, u),
        pe: Math.max(0, f),
        san: Math.max(0, e.noSan ? g : Q),
        pd: Math.max(0, g),
        sanRaw: Math.max(0, Q),
        notes: m,
      }
    );
  }
  function yr(e) {
    if (!d().auto) return;
    let a = Y();
    for (let o of ["pv", "pe"]) d().cur[o] != null && +d().cur[o] === e[o] && (d().cur[o] = a[o]);
  }
  function Y(e = d()) {
    if (!e.auto) return e.max;
    let a = Gs(e);
    return { pv: a.pv, pe: a.pe, san: a.san };
  }
  var te = (e, a = d()) => {
      let o = a.sk[e] || {};
      return { ...Ar(e, a), x: o.x || 0, a: o.a || Do.find((t) => t[0] === e)[1] };
    },
    Te = (e, a = d()) => {
      let o = te(e, a);
      return o.t * 5 + o.bonus + Number(o.x || 0) - zs(e, a);
    };
  function $r(e) {
    let a = v("#jsonFile");
    ((a.value = ""),
      (a.onchange = async () => {
        try {
          let o = a.files?.[0];
          if (!o) return;
          let t = await o.text(),
            r = JSON.parse(t);
          e(r);
        } catch {
          K("Não consegui ler esse arquivo JSON. Confira se é um backup válido.");
        }
      }),
      a.click());
  }
  function Zo(e, a) {
    let o = Y(),
      t = e.split("."),
      s =
        e === "nex" ||
        e === "def" ||
        e === "dt" ||
        t[0] === "attr" ||
        t[0] === "cur" ||
        t[0] === "max" ||
        t[0] === "bonusRes" ||
        (t[0] === "sk" && t[2] === "x")
          ? Math.trunc(+a) || 0
          : a;
    if (
      (t[0] === "attr" && (s = Math.max(wt, Math.min(yt, s))), !(e === "nex" && !tr(d().classe).includes(s)))
    ) {
      if (e === "origem") {
        s !== d().origem && (delete d().premonitionSkill, delete d().scenePE);
        let i = ve[d().origem],
          n = ve[s];
        if (i) {
          i.sk.forEach((l) => {
            te(l).t === 1 && (d().sk[l] = { ...te(l), t: 0 });
          });
          let c = `${i.pow} (Origem: ${d().origem})`;
          d().hab = d().hab.filter((l) => l.n !== c);
        }
        if (n) {
          n.sk.forEach((l) => {
            d().sk[l]?.t || (d().sk[l] = { ...te(l), t: 1 });
          });
          let c = `${n.pow} (Origem: ${s})`;
          d().hab.some((l) => l.n === c) || d().hab.push({ n: c, pe: ka(s), desc: n.desc });
        }
      }
      if (
        (t[0] === "sk"
          ? (d().sk[t[1]] = { ...d().sk[t[1]], [t[2]]: s })
          : t[0] === "rit" && t[2]
            ? (d().rit[+t[1]][t[2]] = t[2] === "el" ? wa(s) : s)
            : t[1]
              ? (d()[t[0]] || (d()[t[0]] = {}), (d()[t[0]][t[1]] = s))
              : (d()[e] = s),
        e === "trilha" &&
          !/Sem Trilha|Nenhuma/.test(String(s)) &&
          d().nex < 10 &&
          (d().trilha = Ne[d().classe]?.[0] || "Sem Trilha"),
        e === "classe")
      ) {
        let i = Ne[s] || ["Sem Trilha"];
        (i.includes(d().trilha) || (d().trilha = i[0]),
          Oi(s)
            ? (d().nex = 0)
            : s === "Sobrevivente" && d().nex > 25
              ? (d().nex = 5)
              : d().nex === 0 && (d().nex = 5));
      }
      if (
        (e === "cur.pv" && s > 0 && (d().morrendoPts = 0),
        e === "cur.san" && s > 0 && (d().insanoPts = 0),
        d().auto && e !== "cur.pv" && e !== "cur.pe" && e !== "cur.san")
      ) {
        let i = Y();
        ["pv", "pe", "san"].forEach((n) => {
          (d().cur[n] == null || d().cur[n] === o[n]) && (d().cur[n] = i[n]);
        });
      }
    }
  }
  function Mr(e) {
    v("#agentTitle").textContent = String(e).trim() || "Ficha";
  }
  var t1 = () => {};
  function r1(e) {
    t1 = e;
  }
  var T = An({
    sanitizeSheet: fa,
    createBaseSheet: Bo,
    uid: ye,
    getCurrent: () => d(),
    scheduleBackup: (e) => t1(e),
    showIssue: K,
  });
  function Ja(e = 1) {
    return !T.accountScope || T.slots.length + e <= (window.OP_SITE?.maximum ?? 500)
      ? !0
      : (K("Limite de fichas da conta atingido."), !1);
  }
  function Va() {
    return T.getActive() ?? Bo(!1);
  }
  T.init();
  ue(Va());
  var Na = null;
  function s1() {
    return Na?.original ?? d();
  }
  function i1() {
    if (Na) return;
    Yo();
    let e = structuredClone(d());
    ((Na = { original: d(), preview: e }), Ns(Na.preview));
  }
  function ia(e) {
    if (!Na) return;
    let { original: a, preview: o } = Na;
    ((Na = null), !(e || d() !== o) && (Ns(a), ne(), Fe()));
  }
  function Nr() {
    if (!v("#bpv")) return;
    let e = Y(),
      a = ["pv", "pe", "san"];
    if (
      ((d().bonusRes = Object.fromEntries(a.map((t) => [t, Math.trunc(+v("#b" + t).value) || 0]))), !d().auto)
    )
      return;
    let o = Y();
    for (let t of a) (d().cur[t] == null || d().cur[t] === e[t]) && (d().cur[t] = o[t]);
  }
  function D() {
    Na || (Ua(), T.saveCurrent(d()));
  }
  var Ir = null;
  function Ua() {
    (clearTimeout(Ir?.timer), (Ir = null));
  }
  function Yo() {
    let e = Ir;
    (Ua(), !(!e || e.sheet !== d() || !T.checked) && (e.key && Zo(e.key, e.value), T.saveCurrent(e.sheet)));
  }
  document.addEventListener("input", ({ target: e }) => {
    let a = e.closest("#app") && e.dataset.k;
    if ((a === "personagem" && Mr(e.value), !(!a || Na))) {
      if (e.validity?.badInput || (e.type === "number" && !e.value)) {
        Ua();
        return;
      }
      (Ua(), (Ir = { sheet: d(), key: a, value: e.value, timer: setTimeout(Yo, 300) }));
    }
  });
  function Bs(e, a) {
    return e == null || e === "" || !Number.isFinite(+e) ? a : Math.max(0, Math.trunc(+e));
  }
  var Wo = {
      Abalado: { t: "−1d20 em testes", d: [[1, "*"]], next: "Apavorado" },
      Agarrado: {
        t: "Desprevenido, imóvel, −1d20 em ataques (só armas leves)",
        d: [[1, "atk"]],
        inc: ["Desprevenido", "Imóvel"],
      },
      Alquebrado: { t: "+1 PE no custo de habilidades e rituais", pe: 1 },
      Apavorado: { t: "−2d20 em perícias; não se aproxima da fonte do medo", d: [[2, "per"]] },
      Atordoado: { t: "Desprevenido e sem ações", inc: ["Desprevenido"] },
      Caído: {
        t: "−2d20 em Luta, deslocamento 1,5m; Defesa −5 contra corpo a corpo, +5 contra distância",
        d: [[2, "Luta"]],
        mv: "cai",
      },
      Cego: {
        t: "Desprevenido, lento, −2d20 em perícias de AGI e FOR",
        d: [
          [2, "pAGI"],
          [2, "pFOR"],
        ],
        inc: ["Desprevenido", "Lento"],
      },
      Confuso: { t: "Role 1d6 no início do turno" },
      Debilitado: {
        t: "−2d20 em AGI, FOR e VIG",
        d: [
          [2, "AGI"],
          [2, "FOR"],
          [2, "VIG"],
        ],
        next: "Inconsciente",
      },
      Desprevenido: { t: "Defesa −5, −1d20 em Reflexos", def: 5, d: [[1, "Reflexos"]] },
      "Em Chamas": { t: "1d6 de fogo no início do turno" },
      Enjoado: { t: "Só uma ação padrão ou de movimento" },
      Enredado: { t: "Lento, vulnerável, −1d20 em ataques", d: [[1, "atk"]], inc: ["Lento", "Vulnerável"] },
      Esmorecido: {
        t: "−2d20 em INT e PRE",
        d: [
          [2, "INT"],
          [2, "PRE"],
        ],
      },
      Exausto: {
        t: "Debilitado, lento e vulnerável",
        inc: ["Debilitado", "Lento", "Vulnerável"],
        next: "Inconsciente",
      },
      Fascinado: { t: "−2d20 em Percepção; só observa", d: [[2, "Percepção"]] },
      Fatigado: { t: "Fraco e vulnerável", inc: ["Fraco", "Vulnerável"], next: "Exausto" },
      Fraco: {
        t: "−1d20 em AGI, FOR e VIG",
        d: [
          [1, "AGI"],
          [1, "FOR"],
          [1, "VIG"],
        ],
        next: "Debilitado",
      },
      Frustrado: {
        t: "−1d20 em INT e PRE",
        d: [
          [1, "INT"],
          [1, "PRE"],
        ],
        next: "Esmorecido",
      },
      Imóvel: { t: "Deslocamento 0m", mv: "zero" },
      Inconsciente: { t: "Indefeso e sem ações", inc: ["Indefeso"] },
      Indefeso: { t: "Defesa −10, falha em Reflexos", def: 10, inc: ["Desprevenido"] },
      Lento: { t: "Metade do deslocamento", mv: "half" },
      Ofuscado: {
        t: "−1d20 em ataques e Percepção",
        d: [
          [1, "atk"],
          [1, "Percepção"],
        ],
      },
      Paralisado: { t: "Imóvel e indefeso", inc: ["Imóvel", "Indefeso"] },
      Pasmo: { t: "Sem ações" },
      Petrificado: { t: "Inconsciente, RD 10", inc: ["Inconsciente"] },
      Sangrando: { t: "Teste de Vigor (DT 20) no turno ou perde 1d6 PV" },
      Surdo: { t: "Não ouve; −2d20 em Iniciativa", d: [[2, "Iniciativa"]] },
      Surpreendido: { t: "Desprevenido e sem ações", inc: ["Desprevenido"] },
      Vulnerável: { t: "Defesa −2", def: 2 },
    },
    Us = () => {
      let e = new Set(),
        a = (o) => {
          Wo[o] && !e.has(o) && (e.add(o), (Wo[o].inc || []).forEach(a));
        };
      return [];
    },
    ga = (e) => Math.max(0, ...Us().map((a) => a[e] || 0)),
    bo = (e, a) =>
      Math.max(
        0,
        ...Us().flatMap((o) =>
          (o.d || [])
            .filter(
              ([, t]) =>
                t === "*" ||
                t === e ||
                (a &&
                  (t === a ||
                    t === "per" ||
                    t === "p" + e ||
                    (t === "atk" && (a === "Luta" || a === "Pontaria")))),
            )
            .map((t) => t[0]),
        ),
      ),
    Vr = (e, a) => {
      let o = bo(e, a);
      return o ? `<em class="cond-tag">−${o}d20</em>` : "";
    };
  function n1(e) {
    let a = Ue(e),
      o = Us().map((c) => c.mv),
      t = un(e.desl),
      r = t.meters,
      s = t.squares;
    a.overloaded && r != null && ((r = Math.max(0, r - 3)), (s = r / 1.5));
    let i = !1;
    if (
      (o.includes("zero")
        ? ((r = 0), (s = 0), (i = !0))
        : o.includes("cai")
          ? ((r = 1.5), (s = 1), (i = !0))
          : o.includes("half") && r != null && ((r = Math.floor(r / 3) * 1.5), (s = r / 1.5), (i = !0)),
      !a.overloaded && !i)
    )
      return "";
    if (r == null) return a.overloaded ? '<em class="cond-tag" title="Sobrecarga: −3m">−3m</em>' : "";
    let n = [];
    return (
      a.overloaded && n.push("Sobrecarga: −3m"),
      o.includes("zero") && n.push("Imóvel: deslocamento 0m"),
      o.includes("cai") && n.push("Caído: deslocamento 1,5m"),
      o.includes("half") && n.push("Lento: metade do deslocamento"),
      `<em class="cond-tag" title="${x(n.join(" • "))}">agora ${pn(r, s)}</em>`
    );
  }
  var Dr = (e) => Math.min(100, Math.max(1, Math.trunc(e > 0 ? e : 2 + Math.abs(e)) || 2)),
    Tr = (e, a) => {
      let o = te(e, a).a;
      return (Number(a.attr[o]) || 0) - bo(o, e);
    };
  var zr =
      typeof ResizeObserver > "u"
        ? null
        : new ResizeObserver((e) => {
            for (let { target: a } of e)
              a.parentElement?.style.setProperty("--filters-height", a.offsetHeight + "px");
          }),
    Or = "#dlg.cat-dlg, #portal #panel.library",
    et = new WeakMap();
  function Rr(e) {
    let a = et.get(e);
    if (a) {
      (et.delete(e), clearTimeout(a.timer), e.removeAttribute("inert"));
      for (let o of a.motions) o.playState !== "idle" && ((o.playbackRate = 1), o.finish());
    }
  }
  function ba(e) {
    if (!e.open || et.has(e)) return;
    if (!e.matches(Or) || je.matches || v("#portal.still") || !e.getAnimations) {
      e.close();
      return;
    }
    let a = e.getAnimations().filter((r) => ["sheet-in", "dlgIn", "rise"].includes(r.animationName));
    if (!a.length) {
      e.close();
      return;
    }
    let o = { motions: a };
    (et.set(e, o), e.setAttribute("inert", ""));
    let t = () => {
      et.get(e) === o &&
        (et.delete(e), clearTimeout(o.timer), e.open && e.close(), e.removeAttribute("inert"));
    };
    o.timer = setTimeout(t, 350);
    for (let r of a) r.reverse();
    Promise.allSettled(a.map((r) => r.finished)).then(t);
  }
  function kr(e) {
    !e.cancelable ||
      e.defaultPrevented ||
      !e.currentTarget.matches(Or) ||
      (e.preventDefault(), ba(e.currentTarget));
  }
  var jr = new Map();
  function ee(e) {
    for (let [a, o] of Object.entries(e)) {
      if (jr.has(a)) throw new Error("Comando repetido: " + a);
      jr.set(a, o);
    }
  }
  function d1(e) {
    return jr.has(e);
  }
  function J(e, ...a) {
    return jr.get(e)(...a);
  }
  var zt;
  function G(e, a, o, t = {}) {
    (zr?.disconnect(), oe());
    let r = v("#dlg");
    (Rr(r), _o(r), delete r.dataset.loadForm);
    let s = r.open && r.dataset.title === e,
      i = (s && r.querySelector(".dlg-body")?.scrollTop) || 0,
      n =
        s &&
        r.querySelector(":is(.cfg-tab-btn, .theme-pill, .seg-btn, .chk-pill)[data-a]:focus-visible")?.dataset;
    ((r.dataset.title = e),
      (r.innerHTML = `
    <header class="dlg-head">
      <h3 id="dialogTitle">${e}</h3>
      <button type="button" class="dlg-x" data-a="close" aria-label="Fechar janela">${re("close")}</button>
    </header>
    <div class="dlg-body">${a}</div>
    ${
      t.catalog
        ? '<span class="catalog-notice" role="status"></span>'
        : `
    <footer class="dlg-foot">
      <button type="button" data-a="close">${t.closeLabel || (o ? "Cancelar" : "Fechar")}</button>
      ${o ? `<button type="button" data-a="ok" class="primary${t.danger ? " danger" : ""}">${t.okLabel || "Salvar"}</button>` : ""}
    </footer>`
    }`),
      (zt = o),
      r.classList.toggle("is-danger", !!t.danger),
      r.classList.toggle("is-sm", t.size === "sm"),
      r.classList.toggle("cat-dlg", !!t.catalog),
      r.classList.remove("hub-dlg"),
      r.open || r.showModal());
    let c = r.querySelector(".dlg-body");
    (c && (c.scrollTop = i),
      n &&
        Array.from(r.querySelectorAll("button[data-a]"))
          .find(({ dataset: u }) => u.a === n.a && u.i === n.i && u.l === n.l)
          ?.focus({ preventScroll: !0 }));
  }
  function Je(e) {
    return `<p class="dlg-confirm">${e}</p>`;
  }
  (() => {
    let e = v("#dlg"),
      a = !1;
    (e.addEventListener("pointerdown", (o) => {
      a = o.target === e;
    }),
      e.addEventListener("click", (o) => {
        (a && o.target === e && !zt && J("close"), (a = !1));
      }));
  })();
  var c1 = (e) => 1 + Math.floor(Math.random() * e);
  function Ot(e, a, o) {
    zo();
    let t = Dr(a),
      r = Array.from({ length: t }, () => c1(20)),
      s = a > 0 ? Math.max(...r) : Math.min(...r),
      i = Number(o) || 0,
      n = s + i;
    return (
      G(
        x(e),
        `
    <div class="dlg-stats">
      <div class="dlg-stat"><strong>${Ce(n)}</strong><span>Resultado total</span></div>
    </div>
    <div class="dlg-rows stack">
      <div class="dlg-row"><b>Dados d20</b><span>${r.join(", ")}; ${a > 0 ? "maior" : "menor"}: <em>${s}</em></span></div>
      <div class="dlg-row"><b>Bônus e penalidades</b><span>${i >= 0 ? "+" : ""}${Ce(i)}</span></div>
    </div>
  `,
        null,
        { size: "sm" },
      ),
      n
    );
  }
  function ho(e, a, o = 1) {
    let t = 0,
      r = [],
      s = String(a).toLowerCase().replace(/\s/g, ""),
      i = s.match(/^(\d+d\d+)×10$/);
    if (i) {
      let n = ho(e, i[1], o);
      return { sum: n.sum * 10, parts: [...n.parts, "× 10"] };
    }
    for (let n of s.matchAll(/([+-]?)(\d*)d(\d+)|([+-]?)(\d+)/g))
      if (n[3]) {
        let c = Math.min((n[2] === "" ? 1 : +n[2]) * o, 100),
          l = +n[3],
          u = n[1] === "-" ? -1 : 1,
          f = Array.from({ length: c }, () => c1(l));
        ((t += u * f.reduce((Q, g) => Q + g, 0)),
          r.push(`${n[1] === "-" ? "-" : ""}[${f.join("+") || "0"}]`));
      } else if (n[5]) {
        let c = +(n[4] + n[5]);
        ((t += c), r.push((c >= 0 ? "+" : "") + c));
      }
    return r.length ? { sum: t, parts: r } : null;
  }
  var Js = (e) => [
      ...new Set(
        (e.mods || []).map((a) => (a === "Dura-Dura" ? "Dum Dum" : a === "Contrapeso" ? "Compensador" : a)),
      ),
    ],
    l1 = (e) => ({ 0: 0, I: 1, II: 2, III: 3, IV: 4 })[String(e ?? "0")] ?? 0,
    m1 = (e) => ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][e] || String(e),
    Lr = (e) => e.tipo === "B" || /bala|cartucho/i.test(e.mun || ""),
    u1 = {
      Certeira: "contato",
      Cruel: "contato",
      Alongada: "fogo",
      "Calibre Grosso": "fogo",
      Compensador: "auto",
      "Dum Dum": "balas",
      Explosiva: "balas",
      "Ferrolho Automático": "fogo",
      "Mira Laser": "fogo",
      "Mira Telescópica": "fogo",
      Perigosa: "contato",
      Silenciador: "fogo",
      "Visão de Calor": "fogo",
    },
    at = (e, a) =>
      e === "fogo"
        ? Lr(a)
        : e === "balas"
          ? /balas (curtas|longas)/i.test(a.mun || "")
          : e === "auto"
            ? Lr(a) &&
              (/autom[aá]tic|rajada/i.test(a.desc || "") ||
                /autom[aá]tic|rajada/i.test(We.find((o) => o[0] === a.n)?.[10] || "") ||
                /metralhadora|fuzil de assalto/i.test(a.n || "") ||
                (a.mods || []).includes("Ferrolho Automático"))
            : e === "contato"
              ? !Lr(a) && (a.sk === "Luta" || /flecha/i.test(a.mun) || Qe(a.n) === "estilingue")
              : !0,
    Eo = (e) => (foraDaOrdem() ? "" : m1(l1(e.cat) + Ms(e))),
    ot = (e) => {
      if (foraDaOrdem()) return "";
      let o =
        d().trilha === "Aniquilador" && d().nex >= 10 && d().favArm === e.n
          ? d().nex >= 99
            ? 3
            : d().nex >= 45
              ? 2
              : 1
          : 0;
      return m1(Math.max(0, l1(e.cat) + Ms(e) - o));
    },
    Gc = new Set([
      "faca",
      "punhal",
      "cajado",
      "nunchaku",
      "florete",
      "katana",
      "faca tatica",
      "bastao policial",
    ]),
    xo = (e) => Qe(e.n) === "baioneta",
    Ao = (e) =>
      e.sk === "Luta" &&
      (e.agil === "Sim" ||
        (e.agil !== "Não" &&
          (Gc.has(Qe(e.n)) ||
            (xo(e) && e.fixada === !0) ||
            (["desarmado", "ataque desarmado", "soco"].includes(Qe(e.n)) && Cr(d(), "Artista Marcial"))))),
    na = (e, a) => !!(e.mods?.includes(a) || e.modsMunicao?.includes(a));
  function Ka(e) {
    let a = Ao(e),
      o = te(e.sk).a,
      t = [e.atributoArma, d().sk[e.sk]?.a].find((P) => P === "AGI" || P === "FOR"),
      r = a ? t || (Number(d().attr.AGI) >= Number(d().attr.FOR) ? "AGI" : "FOR") : o,
      s = na(e, "Alongada") || na(e, "Certeira") ? 2 : 0,
      i = Number(/x(\d+)/i.exec(e.crit)?.[1] || 2) + Number(na(e, "Dum Dum") || na(e, "Dura-Dura")),
      n = d().trilha === "Aniquilador" && d().nex >= 99 && d().favArm === e.n,
      c =
        Number(/^(\d+)/.exec(e.crit)?.[1] || 20) -
        (na(e, "Perigosa") || na(e, "Mira Laser") ? 2 : 0) -
        (n ? 2 : 0) -
        (e.maldicoes?.includes("Predadora") ? 21 - Number(/^(\d+)/.exec(e.crit)?.[1] || 20) : 0),
      l = c === 20 ? "x" + i : c + (i === 2 ? "" : "/x" + i),
      u = String(e.dano || "")
        .split("/")[0]
        .trim();
    xo(e) && e.fixada && u === "1d4" && (u = "1d6");
    let f = /^\s*\d*d\d+\s*$/i.test(u);
    (n && (u = u.replace(/(\d*)d(\d+)/i, (P, E, p) => Number(E || 1) + 1 + "d" + p)),
      na(e, "Calibre Grosso") && (u = u.replace(/(\d*)d(\d+)/i, (P, E, p) => Number(E || 1) + 1 + "d" + p)));
    let Q = e.sk === "Luta" && (a || We.some((P) => P[0] === e.n && P[7] === "Luta")),
      g =
        ((f && Q && Number(d().attr[a ? r : "FOR"])) || 0) +
        (na(e, "Cruel") ? 2 : 0) +
        (Lr(e) && d().origem === "Militar" ? 2 : 0);
    g && (u += (g > 0 ? "+" : "") + g);
    let m = (na(e, "Explosiva") ? "+2d6" : "") + (e.maldicoes?.includes("Erosiva") ? "+1d8" : "");
    e.maldicoes?.includes("Lancinante") && (u += "+1d8");
    let h = ["Curto", "Médio", "Longo", "Extremo"],
      A =
        (na(e, "Mira Telescópica") || e.maldicoes?.includes("Predadora")) && h.includes(e.alc)
          ? h[
              Math.min(
                3,
                h.indexOf(e.alc) + Number(na(e, "Mira Telescópica")) + +!!e.maldicoes?.includes("Predadora"),
              )
            ]
          : e.alc;
    return { agile: a, attr: r, hit: s, mult: i, crit: l, dice: u, extra: m, range: A };
  }
  function p1(e, a) {
    return xo(e)
      ? `<button type="button" class="bay-switch" data-a="bayonet" data-i="${a}" aria-pressed="${!!e.fixada}">${e.fixada ? "✓ " : ""}Fixada em arma de fogo de duas mãos</button>`
      : "";
  }
  function Q1(e, a) {
    let o = lo[a.attr] || a.attr,
      t = `type="button" data-a="atk" data-i="${e}" aria-label="Ataque / ${x(o)}"`;
    if (!a.agile) return `<button class="cb-roll" ${t}><b>Ataque</b><i>${x(o)}</i></button>`;
    let r = he({
      variant: "attack-pick",
      val: a.attr,
      label: "Atributo de ataque",
      options: ["FOR", "AGI"].map((s) => ({ val: s, label: lo[s] })),
      onPick: (s) => J("weaponattr", e, s),
    });
    return `<div class="cb-roll attack-cell">
    <button class="attack-roll" ${t}><b>Ataque</b></button>
    ${r}
  </div>`;
  }
  function Xa(e, a, o = 1, t = "", r = "") {
    zo();
    let s = ho(e, a, o);
    if (!s) {
      K("Não há uma fórmula de dados válida para rolar.");
      return;
    }
    let i = t && ho(e, t),
      n = a.replace(/(\d*)d(\d+)/gi, (l, u, f) => {
        let Q = (u === "" ? 1 : Number(u)) * o;
        return o === 1 && Q <= 100 ? l : Math.min(Q, 100) + "d" + f;
      }),
      c = s.parts.join(" ") + (i ? " + " + i.parts.join(" ") : "");
    G(
      x(e),
      `<div class="dlg-stats"><div class="dlg-stat"><strong>${s.sum + (i?.sum || 0)}</strong><span>Resultado total</span></div></div>
    <div class="dlg-rows stack"><div class="dlg-row"><b>Fórmula</b><span>${x(n + t)}</span></div>
    <div class="dlg-row"><b>Rolagem</b><span>${x(c)}</span></div>${r ? `<div class="dlg-row"><b>Esforço</b><span>${x(r)}</span></div>` : ""}</div>`,
      null,
      { size: "sm" },
    );
  }
  function He(e) {
    return Math.max(0, Math.min(9999, Math.trunc(Number(e) || 0)));
  }
  function f1(e, a, o) {
    let t = ((100 * e) / a).toFixed(1);
    return `<div class="wp-am-line" role="meter" aria-label="${o}" title="${o}" aria-valuemin="0" aria-valuemax="${a}" aria-valuenow="${e}">
    <i style="width:${t}%"></i><b>${e}/${a}</b>
  </div>`;
  }
  var tt = (e) =>
    !!e &&
    (!!(e.mun && e.mun !== "Nenhuma") ||
      (e.qm != null && e.qm !== "") ||
      se.mun.some((a) => Qe(a[0]) === Qe(e.n)));
  function v1(e) {
    let a = e.qm != null && e.qm !== "",
      o = a ? Bc(e) : He(e.usesMax),
      t = Math.min(o, a ? Math.max(0, Number(e.qm) || 0) : He(e.usesLeft));
    return { ammo: a, max: o, left: t };
  }
  function g1(e, a) {
    let { ammo: o, max: t, left: r } = v1(e);
    return t
      ? `<div class="wp-ammo">
    ${f1(r, t, o ? "Munição" : "Usos")}
    <button type="button" class="use-btn sm" data-a="consumeItem" data-i="${a}" ${r ? "" : "disabled"}><b>${r ? "Usar" : "Esgotado"}</b></button></div>`
      : "";
  }
  function Rt(e) {
    let a = Math.max(0, +e.cap || 0),
      o = e.mun && e.mun !== "Nenhuma" ? e.mun : "";
    if (!a || !o) return null;
    let t = e.carga == null || e.carga === "" ? a : +e.carga;
    return { cap: a, m: o, c: Math.max(0, Math.min(a, t || 0)) };
  }
  function Bc(e) {
    return Math.max(+e.qmax || se.mun.find((a) => a[0] === (e.mun || e.n))?.[4] || 1, +e.qm || 0);
  }
  function b1(e) {
    return d().inv.filter((a) => a.qm !== "" && a.qm != null && (a.mun || a.n) === e && +a.qm > 0);
  }
  function Ks(e) {
    return b1(e).reduce((a, o) => a + Number(o.qm), 0);
  }
  function h1(e, a) {
    let o = Rt(e);
    if (!o) return "";
    let t = Ks(o.m),
      r = `${x(o.m)}: ${o.c}/${o.cap}, reserva ${t}`;
    return `<div class="wp-ammo">
    ${f1(o.c, o.cap, r)}
    ${/^Balas/.test(o.m) && at("auto", e) ? `<button type="button" class="use-btn sm" data-a="rajada" data-i="${a}" title="Rajada: gasta 10 balas e causa +2 dados de dano (regra opcional de munição)"${o.c >= 10 ? "" : " disabled"}>Rajada</button>` : ""}
    <button type="button" class="use-btn sm" data-a="${o.c ? "usar" : "reload"}" data-i="${a}"${o.c || t ? "" : " disabled"}><b>${o.c ? "Usar" : t ? "Recarregar" : "Sem reserva"}</b></button>
  </div>`;
  }
  function Xs(e, a = 1) {
    let o = d().inv.indexOf(e);
    if (o < 0 || a <= 0) return 0;
    let { ammo: t, max: r, left: s } = v1(e),
      i = Math.min(a, s);
    return i
      ? (i === s ? d().inv.splice(o, 1) : t ? ((e.qmax = r), (e.qm = s - i)) : (e.usesLeft = s - i), i)
      : 0;
  }
  function E1(e) {
    let a = e && Rt(e);
    if (!a || a.c === a.cap) return !1;
    let o = a.c,
      t = o ? e.modsMunicao || [] : null;
    for (let r of b1(a.m)) {
      let s = ["Dum Dum", "Explosiva"].filter((i) => r.mods?.includes(i));
      if (!(t && t.join() !== s.join()) && ((t = s), (o += Xs(r, a.cap - o)), o === a.cap)) break;
    }
    return o === a.c ? !1 : ((e.modsMunicao = t), (e.carga = o), !0);
  }
  function Zs(e, a) {
    let o = e && Rt(e);
    return !o || o.c < a ? !1 : ((e.carga = o.c - a), !0);
  }
  function _r(e) {
    e && (D(), Fe());
  }
  var Fr = [
    ["usesMax", "Usos totais (0 desativa)", "count"],
    ["usesLeft", "Restantes (vazio = cheio)", "count"],
  ];
  function Hr(e, a) {
    return `<input type="number" inputmode="numeric" min="0" max="9999" step="1" id="f_${e}" value="${a == null || a === "" ? "" : He(a)}">`;
  }
  function Gr(e) {
    let a = v("#f_usesMax").value;
    e.usesMax = a === "" ? Go(String(e.n).trim()) || 0 : He(a);
    let o = v("#f_usesLeft").value;
    e.usesLeft = o === "" ? e.usesMax : Math.min(e.usesMax, He(o));
  }
  var Po = {
    rit: [
      ["n", "Nome do Ritual"],
      ["el", "Elemento", To],
      ["c", "Círculo (1 a 4)", [1, 2, 3, 4]],
      ["nor", "Dados – Normal (ex: 3d8+3)"],
      ["dis", "Dados – Discente (ex: 5d8+2)"],
      ["ver", "Dados – Verdadeiro (ex: 7d8+7)"],
      ["pd", "PE extra – Discente"],
      ["pv", "PE extra – Verdadeiro"],
      ["exec", "Execução (ex: Padrão)"],
      ["alc", "Alcance (ex: Curto)"],
      ["alvo", "Alvo / Área"],
      ["dur", "Duração (ex: Instantânea)"],
      ["res", "Resistência (ex: Vontade anula)"],
      ["bon", "Bônus (ex: +5 DT) — aparece no cartão se não houver dados"],
      ["desc", "Descrição & Efeitos", 1],
    ],
    arm: [
      ["n", "Nome da Arma / Ataque"],
      ["sk", "Perícia de Ataque", ["Luta", "Pontaria", "Ocultismo"]],
      ["agil", "Arma ágil (Luta)", ["Automático", "Sim", "Não"]],
      ["dano", "Fórmula de Dano (ex: 1d10+3)"],
      ["crit", "Crítico (ex: 19/x3)"],
      ["alc", "Alcance", ["—", "Curto", "Médio", "Longo", "Extremo"]],
      ["tipo", "Tipo de dano", ["—", "Impacto", "Corte", "Perfuração", "Balístico", "Fogo"]],
      ["cat", "Categoria", ["0", "I", "II", "III", "IV"]],
      ["esp", "Espaços de Carga (0 = não ocupa)"],
      ["cap", "Capacidade do carregador (0 = sem munição)"],
      ["mun", "Munição usada", Ro],
      ["desc", "Modificações & Notas", 1],
    ],
    hab: [
      ["n", "Nome da Habilidade / Poder"],
      ["pe", "Custo em PE (0 se passiva)"],
      ["tipo", "Tipo", dn],
      ["desc", "Descrição Mecânica", 1],
    ],
    anot: [
      ["n", "Título"],
      ["desc", "Anotações", 1],
    ],
    inv: [
      ["n", "Nome do Item"],
      ["cat", "Categoria", ["0", "I", "II", "III", "IV"]],
      ["esp", "Espaços de Carga"],
      ["desc", "Descrição / Modificações", 1],
    ],
  };
  var Br = /\[\[img:([a-z0-9]+)\]\]/g,
    Ys = (e, a) => {
      let o = e && Object.prototype.hasOwnProperty.call(e, a) ? String(e[a]) : "";
      return o.startsWith("data:image/") ? o : "";
    },
    Ws = (e) => String(e.desc || "").search(Br) >= 0;
  function kt(e, a) {
    return String(e.desc || "")
      .split(Br)
      .map((o, t) => {
        if (t % 2 === 0) return x(o);
        let r = Ys(e.imgs, o);
        if (!r) return "";
        let s = `<img src="${x(r)}" alt="Imagem da anotação">`;
        return a
          ? `<span class="an-fig" contenteditable="false" data-img="${o}">${s}<button type="button" class="an-del" aria-label="Remover imagem">✕</button></span>`
          : s;
      })
      .join("");
  }
  function x1(e) {
    let a = "",
      o = (t) =>
        t.childNodes.forEach((r) => {
          if (r.nodeType === 3) a += r.nodeValue;
          else {
            if (r.nodeType !== 1) return;
            r.dataset.img
              ? (a += `[[img:${r.dataset.img}]]`)
              : r.tagName === "BR"
                ? (a += `
`)
                : (/^(DIV|P)$/.test(r.tagName) &&
                    a &&
                    !a.endsWith(`
`) &&
                    (a += `
`),
                  o(r));
          }
        });
    return (o(e), a.replace(/\n$/, ""));
  }
  function A1(e) {
    let a = v("#f_desc");
    if (!a) return;
    let o = null,
      t = () => {
        let i = getSelection();
        i.rangeCount && a.contains(i.anchorNode) && (o = i.getRangeAt(0).cloneRange());
      };
    ["keyup", "pointerup", "input", "blur"].forEach((i) => a.addEventListener(i, t));
    let r = () => a.classList.toggle("vazio", !a.textContent && !a.querySelector("img"));
    (a.addEventListener("input", r),
      r(),
      a.addEventListener("beforeinput", (i) => {
        i.inputType === "insertParagraph" && (i.preventDefault(), document.execCommand("insertLineBreak"));
      }),
      a.addEventListener("paste", (i) => {
        (i.preventDefault(), document.execCommand("insertText", !1, i.clipboardData.getData("text/plain")));
      }),
      a.addEventListener("drop", (i) => i.preventDefault()),
      a.addEventListener("click", (i) => {
        let n = i.target.closest(".an-del");
        n && (n.parentElement.remove(), (o = null), r());
      }));
    let s = v("#anFile");
    (v("#anAdd").addEventListener("click", () => {
      ((s.value = ""), s.click());
    }),
      s.addEventListener("change", async () => {
        try {
          if (!s.files[0]) return;
          let i = await createImageBitmap(s.files[0]),
            n = Math.min(1, 900 / Math.max(i.width, i.height)),
            c = document.createElement("canvas");
          ((c.width = Math.max(1, Math.round(i.width * n))),
            (c.height = Math.max(1, Math.round(i.height * n))),
            c.getContext("2d").drawImage(i, 0, 0, c.width, c.height));
          let l = c.toDataURL("image/webp", 0.75);
          l.startsWith("data:image/webp") || (l = c.toDataURL("image/jpeg", 0.75));
          let u = ye()
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");
          e.imgs = { ...e.imgs, [u]: l };
          let f = document.createElement("div");
          f.innerHTML = kt({ desc: `[[img:${u}]]`, imgs: e.imgs }, !0);
          let Q = f.firstChild,
            g = document.createTextNode(`
`),
            m = o;
          ((!m || !a.contains(m.startContainer)) &&
            ((m = document.createRange()), m.selectNodeContents(a), m.collapse(!1)),
            m.deleteContents(),
            m.insertNode(g),
            m.insertNode(Q),
            m.setStart(g, 1),
            m.collapse(!0),
            (o = m),
            r(),
            a.focus({ preventScroll: !0 }));
          let h = getSelection();
          (h.removeAllRanges(), h.addRange(m));
        } catch {
          K("Não foi possível abrir essa imagem. Tente um arquivo JPG ou PNG.");
        }
      }));
  }
  var Jr = new WeakSet(),
    ai = new Set(),
    jt = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
  function q1() {
    ((Jr = new WeakSet()), ai.clear());
  }
  function Ur(e) {
    let { org: a, oi: o } = e.dataset;
    return a ? d()[a]?.[Number(o)] : null;
  }
  function S1(e, a) {
    e.classList.toggle("xp-open", a);
    let o = e.querySelector(":scope > .xp-body");
    ((o.inert = !a), e.classList.contains("rit-card") && e.classList.toggle("open", a));
    let t = e.querySelector(".preview-toggle,.xp-chev,.rit-chev");
    if (
      (t.classList.toggle("xp-on", a),
      t.setAttribute("aria-expanded", String(a)),
      !t.matches(".preview-toggle"))
    ) {
      let r = e.querySelector(".xp-head :is(h3,h4)").textContent.trim();
      t.setAttribute("aria-label", (a ? "Ocultar detalhes de " : "Mostrar detalhes de ") + r);
    }
  }
  function P1(e, ...a) {
    let o = document.createElement("div");
    return ((o.className = e), o.append(...a), o);
  }
  function Co(e) {
    for (let a of e.querySelectorAll(".wp-card,.inv-card.item-card,.rit-card,.hab2,.anot-card")) {
      if (a.classList.contains("xp-card")) continue;
      let o = a.querySelector(":scope > :is(.wp-top,.inv-card-top,.rit-main,.hab2-top,.item-top)");
      if (!o) continue;
      let t = Ur(a),
        r = a.querySelector(":scope > .rit-drawer"),
        s = r || document.createElement("div");
      (s.classList.add("xp-body"), (s.id = "details-" + ir()));
      let i = o.querySelectorAll(".inv-chips,.hab2-tags,.rit-rolls"),
        n = r ? [...r.children] : [...a.children].filter((u) => u !== o && !u.matches(".org-x")),
        c = P1("xp-pad", ...i, ...n);
      (s.replaceChildren(P1("xp-in", c)), o.after(s));
      let l = o.querySelector(".rit-chev") || document.createElement("button");
      (o.classList.add("xp-head"),
        a.dataset.org === "anot" &&
          o.addEventListener("click", (u) => {
            u.defaultPrevented ||
              u.target.closest("button") ||
              !window.getSelection()?.isCollapsed ||
              (u.preventDefault(), ei(a));
          }),
        (l.type = "button"),
        l.setAttribute("aria-controls", s.id),
        l.parentNode || ((l.className = "xp-chev"), o.append(l)),
        (l.innerHTML = jt),
        a.classList.add("xp-card"),
        t
          ? (l.title = "Toque para abrir ou segure para remover")
          : (a.dataset.cardKey = [d().classe, d().trilha, o.querySelector("h3,h4").textContent.trim()].join(
              "/",
            )),
        S1(a, t ? Jr.has(t) : ai.has(a.dataset.cardKey)));
    }
  }
  const nexReveal = new WeakMap();
  function ei(e) {
    const open = !e.classList.contains("xp-open"),
      key = Ur(e);
    if (key || e.dataset.cardKey) (key ? Jr : ai)[open ? "add" : "delete"](key || e.dataset.cardKey);
    const panel = e.closest(".panel-scroll,.dlg-body");
    if (panel) nexReveal.get(panel)?.abort();
    S1(e, open);
    if (!open || !panel) return;
    const job = new AbortController();
    nexReveal.set(panel, job);
    const cancel = () => job.abort();
    for (const type of ["pointerdown", "wheel", "touchmove", "keydown"])
      document.addEventListener(type, cancel, { passive: true, capture: true, signal: job.signal });
    job.signal.addEventListener("abort", () => nexReveal.delete(panel), { once: true });
    requestAnimationFrame(async () => {
      if (job.signal.aborted) return;
      const body = e.querySelector(":scope > .xp-body");
      const motions = (body?.getAnimations?.() || []).filter(
        (m) => m.transitionProperty === "grid-template-rows",
      );
      await Promise.allSettled(motions.map((m) => m.finished));
      if (job.signal.aborted) return;
      cancel();
      if (!e.isConnected || !e.classList.contains("xp-open") || !e.offsetHeight || panel.closest("[inert]"))
        return;
      const area = panel.getBoundingClientRect(),
        card = e.getBoundingClientRect();
      const delta = Math.min(card.top - area.top - 4, card.bottom - area.bottom + 8);
      if (delta > 1)
        panel.scrollBy({ top: delta, behavior: je.matches || v("#portal.still") ? "instant" : "smooth" });
    });
  }
  function C1(e, a) {
    let { org: o } = e.dataset;
    if (!e.isConnected || !Array.isArray(d()[o])) return;
    let t = d()[o].indexOf(a);
    t < 0 ||
      (d()[o].splice(t, 1),
      o === "arm" && d().favArm === a.n && !d().arm.some((r) => r.n === a.n) && (d().favArm = ""),
      D(),
      Fe());
  }
  function w1() {
    let e,
      a = null;
    function o(t) {
      !e ||
        (t?.pointerId != null && e.id !== t.pointerId) ||
        (clearTimeout(e.show),
        clearTimeout(e.erase),
        e.card.classList.remove("xp-xshow"),
        e.x.classList.remove("holding"),
        (e = null));
    }
    (document.addEventListener(
      "pointerdown",
      (t) => {
        (o(), (a = null));
        let r = t.target.closest(".xp-chev,.rit-chev,.org-x"),
          s = r?.closest("#app [data-org]");
        if (!s || !t.isPrimary || t.button !== 0) return;
        t.stopPropagation();
        let i = s.querySelector(".org-x"),
          n = Ur(s);
        if (!i || !n) return;
        let c = r === i;
        ((e = { card: s, x: i, id: t.pointerId, left: t.clientX, top: t.clientY }),
          (e.show = setTimeout(
            () => {
              a = s;
              const arrow = s.querySelector(".xp-chev,.rit-chev");
              if (arrow) {
                const box = s.getBoundingClientRect(),
                  rect = arrow.getBoundingClientRect();
                i.style.setProperty(
                  "--remove-x",
                  rect.left + rect.width / 2 - box.left - s.clientLeft + "px",
                );
                i.style.setProperty("--remove-y", rect.top + rect.height / 2 - box.top - s.clientTop + "px");
              }
              s.classList.add("xp-xshow");
              i.classList.add("holding");
            },
            c ? 0 : 350,
          )),
          (e.erase = setTimeout(
            () => {
              (o(), C1(s, n));
            },
            c ? 700 : 850,
          )));
      },
      !0,
    ),
      document.addEventListener(
        "pointermove",
        (t) => {
          e && Math.hypot(e.left - t.clientX, e.top - t.clientY) > 12 && o(t);
        },
        !0,
      ));
    for (let t of ["pointerup", "pointercancel"]) document.addEventListener(t, o, !0);
    (window.addEventListener("blur", o),
      document.addEventListener("visibilitychange", o),
      document.addEventListener("contextmenu", (t) => {
        t.target.closest(".xp-chev,.rit-chev,.org-x") && t.preventDefault();
      }),
      document.addEventListener("click", (t) => {
        let r = t.target.closest(".preview-toggle");
        if (r && !t.defaultPrevented) return ei(r.closest(".preview-card"));
        let s = t.target.closest(".xp-head");
        if (
          !s ||
          t.defaultPrevented ||
          (!t.target.closest(".xp-chev,.rit-chev") &&
            (t.target.closest("button,input,a,select,[data-a]") || !window.getSelection()?.isCollapsed))
        )
          return;
        let i = s.closest(".xp-card");
        (i && (a !== i || t.detail === 0) && ei(i), (a = null));
      }),
      document.addEventListener("keydown", (t) => {
        if (t.key !== "Delete" || !t.target.matches(".xp-chev,.rit-chev,.org-x")) return;
        let r = t.target.closest("[data-org]"),
          s = r && Ur(r);
        s &&
          (t.preventDefault(),
          G("Excluir da ficha?", Je(`Remover “${x(s.n)}”?`), () => C1(r, s), {
            danger: !0,
            okLabel: "Excluir",
            size: "sm",
          }));
      }));
  }
  function y1(e) {
    Jr.add(e);
  }
  function oi(e, a) {
    let o =
        d()[e][a] ||
        (e === "rit"
          ? be("", "Energia", 1)
          : e === "arm"
            ? {
                n: "",
                sk: "Luta",
                dano: "1d8+2",
                crit: "19/x2",
                cat: "0",
                esp: 1,
                desc: "",
                cap: 0,
                mun: "Nenhuma",
              }
            : e === "hab"
              ? { n: "", pe: 0, desc: "" }
              : e === "anot"
                ? { n: "", desc: "" }
                : { n: "", cat: "0", esp: 1, desc: "", qm: "" }),
      t = { ...o };
    (e === "arm" && ((t.agil ||= "Automático"), (t.alc ||= "—"), (t.tipo = ja[t.tipo] || t.tipo || "—")),
      (e === "arm" || e === "inv") && (Ts(t) ? (t.esp = 0) : (t.esp == null || t.esp === "") && (t.esp = 1)),
      e === "hab" && !t.tipo && (t.tipo = _e(o) || "Poder"));
    let r = e === "inv" && tt(o),
      s = e === "inv" && !r,
      i = Po[e].filter(([u]) => !(r && u === "desc") && !(u === "cat" && foraDaOrdem())),
      c =
        '<div class="form-grid-2">' +
        (s ? [...i, ...Fr] : i)
          .map(([u, f, Q]) => {
            let g = "",
              m = u === "n" || Q === 1;
            return e === "anot" && u === "desc"
              ? `<div class="form-span-2 an-field"><span>${f}</span>
        <div id="f_desc" class="an-editor" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Texto da anotação" data-ph="Escreva aqui. Para inserir uma imagem, posicione o cursor e use Adicionar.">${kt(t, !0)}</div>
        <button type="button" class="mini-btn an-add" id="anAdd" aria-label="Adicionar imagem" title="Adicionar imagem"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="M3 18l5-5 3 3 5-6 5 6"/></svg>Adicionar</button>
        <input type="file" id="anFile" accept="image/*" hidden></div>`
              : (Array.isArray(Q)
                  ? (g = `<div style="margin-top:4px">${he({
                      key: "_f." + u,
                      val: t[u],
                      options: Q,
                      variant: "csel-box",
                      onPick: (h) => {
                        t[u] = h;
                      },
                    })}</div>`)
                  : Q === "count"
                    ? (g = Hr(u, u === "usesMax" || t.usesMax ? t[u] : ""))
                    : Q === 1
                      ? (g = `<textarea id="f_${u}" rows="3">${x(t[u])}</textarea>`)
                      : (g = `<input id="f_${u}" value="${x(t[u])}">`),
                `<label class="${m ? "form-span-2" : ""}">${f}${g}</label>`);
          })
          .join("") +
        "</div>",
      l = {
        rit: "Ritual",
        arm: "Arma / Ataque",
        hab: "Habilidade / Poder",
        inv: "Equipamento",
        anot: "Anotação",
      };
    (G((a == null ? "Criar " : "Editar ") + (l[e] || "Item"), c, () => {
      let u = { ...t };
      if (
        (i.forEach(([f, , Q]) => {
          e === "anot" && f === "desc"
            ? ((u.desc = x1(v("#f_desc"))),
              (u.imgs = Object.fromEntries(
                [...u.desc.matchAll(Br)].map((g) => [g[1], Ys(t.imgs, g[1])]).filter((g) => g[1]),
              )))
            : Array.isArray(Q) || (u[f] = v("#f_" + f).value);
        }),
        s && Gr(u),
        e === "hab" && u.tipo === "Origem" && (u.manualCost = !0),
        (u.n = u.n.trim() || "Sem nome"),
        e === "arm" && (u.tipo = Object.keys(ja).find((f) => ja[f] === u.tipo) || ""),
        e === "rit" && ((u.c = +u.c || 1), (u.el = wa(u.el))),
        (e === "arm" || e === "inv") && ((u.esp = Ho(u)), !Fa(_a(d(), e, u, a))))
      )
        return !1;
      (e === "anot" && y1(u), a == null ? d()[e].push(u) : (jo(o) && br(u), (d()[e][a] = u)));
    }),
      (e === "arm" || e === "inv") && (v("#dlg").dataset.loadForm = "1"),
      e === "anot" && A1(t));
  }
  var ti = {
    " ": [600, ""],
    "&": [
      1385,
      "M1316 289Q1316 285 1316 272Q1315 259 1313 245Q1311 232 1307 218Q1304 205 1299 192Q1295 179 1289 166Q1284 153 1277 141Q1271 128 1263 117Q1256 105 1248 94Q1239 83 1230 73Q1220 64 1209 56Q1199 49 1187 43Q1175 37 1163 32Q1150 26 1138 22Q1125 17 1112 14Q1099 11 1085 10Q1071 8 1057 9Q1044 9 1030 11Q1016 12 1002 15Q989 19 976 23Q963 28 950 33Q938 39 925 46Q913 53 902 61Q890 68 879 76Q868 84 857 90Q845 96 834 99Q823 102 811 100Q799 99 787 94Q775 89 763 83Q751 77 739 70Q727 63 716 55Q704 48 693 41Q681 34 668 28Q656 22 643 18Q629 14 616 12Q602 9 589 7Q575 6 562 5Q548 4 536 4Q524 3 513 2Q503 1 493 0Q483 -1 472 -1Q461 -2 449 -2Q437 -1 423 -1Q410 0 396 1Q383 2 369 4Q355 6 342 10Q329 13 316 18Q303 23 290 28Q277 33 265 38Q252 44 240 51Q229 57 218 66Q208 75 198 85Q189 95 180 105Q171 116 162 126Q154 136 145 146Q137 156 130 167Q123 178 118 190Q113 202 109 215Q105 228 100 241Q96 254 91 267Q86 280 83 293Q79 306 76 320Q74 333 73 347Q72 361 72 374Q73 388 73 402Q74 415 74 428Q73 441 73 454Q72 467 72 481Q73 494 75 507Q77 521 81 534Q85 547 89 560Q94 573 100 586Q106 599 113 611Q119 623 127 634Q135 646 144 657Q153 668 162 678Q172 688 183 697Q193 706 204 714Q216 722 228 729Q240 736 252 742Q265 748 278 753Q291 758 304 763Q317 767 330 772Q343 777 356 783Q369 789 381 795Q393 802 403 810Q413 818 420 827Q427 837 429 848Q431 859 428 871Q425 883 419 895Q414 907 408 920Q401 932 395 945Q389 957 382 970Q376 982 368 994Q361 1006 353 1017Q346 1028 338 1040Q331 1052 325 1064Q320 1076 316 1090Q312 1103 309 1116Q307 1130 305 1144Q304 1158 303 1171Q303 1185 305 1199Q306 1213 310 1226Q313 1239 319 1252Q324 1264 332 1275Q339 1287 348 1298Q357 1309 366 1319Q375 1330 383 1340Q392 1351 402 1361Q411 1370 422 1378Q433 1386 445 1392Q457 1399 470 1403Q483 1408 497 1411Q510 1415 524 1418Q537 1421 551 1423Q565 1425 579 1427Q593 1429 607 1431Q620 1432 634 1434Q648 1435 662 1436Q676 1437 690 1436Q703 1436 716 1433Q729 1430 741 1424Q753 1419 764 1411Q775 1402 785 1393Q795 1383 804 1372Q813 1362 821 1351Q829 1339 837 1328Q844 1316 851 1304Q858 1292 864 1279Q869 1266 873 1253Q877 1240 880 1226Q882 1213 882 1199Q883 1185 881 1171Q880 1158 878 1144Q876 1130 873 1116Q870 1103 866 1089Q862 1076 857 1063Q852 1050 847 1037Q841 1025 835 1012Q829 1000 822 989Q816 977 808 966Q800 956 791 945Q783 935 774 924Q766 914 756 904Q747 894 737 886Q726 877 714 870Q703 862 691 855Q680 848 670 840Q659 833 652 823Q646 814 643 803Q641 792 643 780Q645 768 650 755Q654 743 660 731Q666 719 672 707Q679 695 686 684Q694 672 701 660Q708 649 713 636Q719 624 723 611Q727 597 731 584Q735 571 740 558Q745 546 751 534Q757 522 764 510Q771 498 779 487Q787 476 795 468Q802 459 810 456Q817 453 823 457Q828 461 832 471Q835 480 839 492Q842 504 845 515Q849 526 853 537Q856 548 859 560Q862 572 865 585Q868 598 871 611Q873 625 876 638Q879 652 882 665Q884 679 887 693Q890 706 894 720Q897 733 902 746Q906 759 912 771Q918 783 926 794Q935 805 944 815Q954 824 965 833Q976 841 988 849Q999 856 1011 863Q1023 870 1036 876Q1048 881 1062 885Q1075 888 1089 890Q1102 892 1116 892Q1130 893 1144 892Q1158 892 1171 890Q1185 888 1198 884Q1211 881 1223 874Q1235 868 1245 859Q1255 850 1263 840Q1271 829 1278 817Q1284 805 1288 792Q1293 780 1295 767Q1298 754 1298 741Q1297 728 1293 716Q1290 703 1283 692Q1276 681 1268 670Q1259 660 1250 651Q1240 642 1229 637Q1218 631 1206 629Q1193 627 1180 629Q1167 630 1154 634Q1141 638 1128 644Q1115 649 1103 655Q1090 660 1078 665Q1066 669 1054 669Q1042 669 1031 665Q1020 660 1010 651Q1000 643 992 632Q984 621 977 609Q969 597 963 585Q956 573 950 560Q945 547 940 534Q935 521 931 508Q927 495 925 482Q923 468 922 454Q921 441 919 427Q918 413 916 399Q915 385 913 372Q912 358 912 345Q912 331 915 318Q918 305 922 292Q927 280 933 268Q939 256 946 245Q953 234 962 224Q971 215 982 208Q993 201 1006 196Q1018 192 1032 189Q1045 187 1058 187Q1072 188 1084 191Q1097 195 1108 201Q1118 208 1126 218Q1134 228 1139 240Q1144 252 1148 266Q1151 279 1155 292Q1159 305 1165 317Q1171 329 1180 339Q1188 349 1199 356Q1210 363 1222 366Q1235 369 1247 368Q1260 367 1272 362Q1283 358 1292 349Q1301 340 1306 329Q1311 318 1313 305Q1316 292 1316 289ZM734 1199Q731 1208 725 1220Q719 1231 711 1242Q703 1253 693 1262Q683 1271 672 1278Q660 1284 647 1288Q635 1292 621 1292Q608 1292 595 1290Q581 1287 569 1282Q556 1277 544 1270Q532 1263 522 1254Q512 1246 503 1235Q495 1225 490 1213Q485 1200 483 1187Q481 1174 482 1161Q483 1147 486 1134Q489 1120 492 1107Q496 1094 500 1080Q503 1067 508 1054Q512 1041 516 1028Q521 1015 525 1001Q530 988 535 975Q540 963 546 951Q553 940 561 933Q570 925 580 923Q591 921 601 925Q612 929 621 938Q631 946 640 957Q648 967 656 978Q665 990 672 1001Q680 1012 687 1024Q694 1036 700 1048Q706 1061 711 1073Q716 1086 721 1099Q726 1112 730 1126Q734 1139 736 1152Q738 1165 737 1178Q736 1191 734 1199ZM635 211Q641 214 653 219Q665 224 678 230Q690 236 701 243Q713 250 722 259Q730 268 735 279Q739 289 738 301Q737 312 732 323Q726 335 719 346Q711 357 704 369Q697 381 690 393Q683 405 677 418Q671 430 665 443Q659 455 653 468Q648 481 642 494Q637 506 631 519Q625 532 618 544Q612 556 605 568Q598 581 591 593Q584 605 578 617Q572 630 566 643Q560 655 554 668Q549 680 541 690Q534 701 524 708Q515 715 503 717Q491 720 478 718Q465 716 452 712Q439 708 426 702Q414 696 401 690Q389 684 376 679Q363 673 350 667Q338 662 326 655Q314 649 303 640Q293 632 285 622Q277 611 271 599Q266 587 261 574Q257 561 252 548Q247 536 240 524Q233 513 225 503Q217 493 208 484Q199 475 192 466Q186 457 185 448Q183 439 188 430Q193 422 200 413Q207 404 213 394Q219 384 224 372Q229 360 234 347Q239 334 244 321Q249 309 255 297Q261 285 269 275Q277 264 286 254Q295 244 305 235Q316 225 327 217Q338 209 350 203Q361 196 374 192Q387 188 401 186Q414 184 428 183Q442 183 456 183Q470 182 484 182Q498 182 512 183Q525 183 539 184Q553 185 566 188Q579 191 592 195Q605 199 618 204Q630 209 635 211Z",
    ],
    A: [
      1126,
      "M1110 75Q1112 68 1110 58Q1108 48 1100 39Q1093 31 1082 24Q1071 18 1059 13Q1048 9 1036 4Q1024 -1 1013 -5Q1001 -10 989 -13Q977 -17 964 -19Q950 -20 937 -22Q923 -24 910 -26Q896 -27 882 -28Q868 -28 855 -27Q841 -26 827 -24Q813 -21 800 -18Q786 -15 773 -10Q760 -6 747 0Q735 5 724 12Q713 19 705 29Q697 38 694 48Q691 59 694 70Q697 81 705 92Q712 102 722 112Q731 122 741 132Q751 142 760 152Q769 163 776 174Q784 186 789 198Q794 211 796 224Q798 237 797 250Q796 263 792 276Q788 289 782 301Q775 313 767 324Q759 335 749 344Q739 354 728 361Q717 368 705 372Q692 376 679 377Q666 378 652 378Q639 377 625 376Q611 376 598 376Q584 377 572 378Q559 380 547 381Q535 382 523 380Q511 378 499 374Q486 370 474 365Q461 360 449 354Q436 348 426 341Q415 333 408 323Q400 313 395 301Q389 289 385 277Q381 264 377 251Q373 238 369 226Q365 213 364 201Q363 189 366 177Q369 166 377 157Q385 147 395 140Q406 132 417 124Q428 117 438 107Q447 98 455 87Q462 76 467 65Q471 53 471 43Q472 33 467 26Q461 19 451 15Q441 12 428 10Q415 9 401 8Q387 7 373 5Q359 4 345 3Q332 1 318 0Q304 -2 290 -3Q276 -4 262 -6Q248 -7 234 -8Q220 -9 206 -10Q192 -11 178 -11Q164 -11 150 -11Q136 -11 122 -10Q108 -9 95 -8Q81 -6 68 -3Q54 0 43 6Q31 11 23 19Q15 27 12 38Q9 49 12 60Q15 71 23 80Q31 90 42 97Q53 105 65 111Q78 116 91 121Q104 126 117 131Q130 136 141 143Q153 149 163 158Q173 166 181 177Q188 188 193 201Q198 213 202 227Q206 240 208 254Q211 267 214 281Q216 295 218 309Q221 322 223 336Q226 350 229 362Q233 375 237 388Q242 400 246 413Q251 425 255 437Q259 450 263 462Q267 475 271 487Q274 499 276 511Q277 523 278 536Q279 548 281 561Q282 573 285 586Q288 598 290 610Q293 622 295 633Q298 644 300 652Q302 661 302 666Q303 672 300 678Q298 683 296 691Q294 699 296 710Q297 721 301 733Q304 746 307 759Q310 772 311 785Q312 799 311 813Q311 826 310 840Q310 854 311 867Q313 880 317 893Q321 906 326 918Q331 931 336 944Q340 957 343 970Q346 984 347 998Q349 1011 350 1025Q351 1039 353 1053Q355 1067 358 1080Q362 1093 366 1106Q371 1119 376 1132Q382 1145 386 1158Q391 1171 395 1185Q399 1198 402 1212Q406 1225 410 1239Q413 1252 417 1266Q421 1279 424 1293Q427 1306 429 1320Q432 1333 435 1347Q438 1360 443 1372Q448 1384 456 1394Q465 1403 476 1410Q487 1417 499 1422Q512 1427 526 1430Q539 1433 553 1435Q567 1436 580 1437Q594 1437 607 1436Q620 1435 632 1431Q644 1426 653 1419Q663 1412 672 1402Q680 1392 688 1381Q697 1370 704 1358Q711 1347 717 1334Q723 1322 727 1309Q731 1296 735 1283Q738 1269 742 1256Q745 1243 748 1230Q751 1216 751 1203Q752 1189 751 1176Q750 1162 750 1148Q749 1134 750 1121Q750 1107 753 1093Q755 1080 759 1066Q762 1052 766 1039Q770 1026 774 1012Q778 999 782 985Q786 972 790 959Q794 945 798 932Q802 918 805 905Q808 891 811 877Q813 864 815 850Q816 836 818 822Q819 808 821 794Q823 781 826 767Q829 753 832 740Q835 726 839 713Q842 699 845 685Q849 672 851 658Q854 644 856 631Q859 617 860 603Q862 589 864 575Q865 561 867 547Q869 534 872 520Q874 506 877 492Q880 479 883 465Q886 451 889 438Q892 424 895 410Q898 397 901 383Q904 369 906 355Q908 342 910 328Q911 314 911 300Q912 286 911 273Q911 260 911 247Q911 235 915 223Q918 211 924 201Q931 190 940 180Q949 170 959 160Q969 151 980 143Q991 135 1004 129Q1016 123 1029 119Q1042 115 1055 111Q1068 107 1080 102Q1091 96 1100 89Q1108 81 1110 75ZM695 607Q697 613 695 625Q694 637 690 650Q686 662 682 675Q677 688 673 701Q669 715 667 728Q664 742 661 756Q659 769 657 783Q655 797 652 811Q649 824 647 838Q645 852 643 866Q641 879 639 893Q637 907 634 920Q630 934 626 946Q621 959 613 969Q606 980 596 987Q586 993 575 995Q564 997 554 993Q543 990 535 983Q526 975 519 965Q513 954 508 942Q503 930 499 917Q494 904 491 890Q488 877 486 863Q484 849 483 836Q482 822 482 808Q482 794 481 780Q481 766 479 752Q477 738 474 725Q472 711 469 698Q465 684 463 670Q461 657 460 643Q460 629 461 616Q462 602 466 590Q469 577 476 567Q483 556 493 550Q504 543 516 540Q528 537 542 536Q555 536 569 538Q583 540 596 543Q610 545 623 550Q636 554 649 560Q661 565 671 573Q681 581 687 590Q694 600 695 607Z",
    ],
    B: [
      1237,
      "M1137 424Q1137 412 1137 399Q1136 386 1133 374Q1130 362 1124 352Q1118 342 1108 335Q1099 328 1090 323Q1081 318 1077 313Q1073 308 1075 301Q1077 294 1081 285Q1085 276 1086 265Q1087 254 1083 242Q1080 230 1073 219Q1067 207 1060 195Q1053 184 1045 172Q1037 161 1028 151Q1019 141 1009 133Q998 124 987 117Q976 109 965 103Q954 96 943 90Q932 84 921 78Q911 71 900 65Q889 58 877 52Q865 46 853 41Q840 35 827 31Q814 26 800 22Q787 18 773 14Q760 11 746 8Q732 5 719 2Q705 0 691 -2Q677 -4 663 -5Q649 -6 635 -6Q621 -6 607 -6Q593 -6 579 -6Q565 -6 551 -5Q537 -5 523 -4Q509 -4 496 -3Q482 -3 468 -2Q454 -2 440 -1Q426 -1 412 -1Q398 0 384 0Q370 0 356 0Q342 0 328 0Q314 0 300 0Q286 -1 272 -1Q258 -2 245 -3Q231 -5 218 -5Q205 -6 192 -4Q179 -2 167 2Q154 6 144 14Q135 21 129 31Q124 41 124 53Q124 64 129 76Q134 87 143 97Q151 107 162 116Q172 125 184 132Q195 140 206 149Q217 157 227 166Q237 176 245 187Q253 198 259 210Q265 222 269 235Q273 249 275 262Q278 276 279 290Q280 304 281 318Q281 331 281 345Q280 359 280 373Q279 387 278 401Q277 415 275 429Q274 443 273 457Q272 471 271 485Q270 499 270 513Q270 527 270 541Q270 555 270 569Q270 583 270 597Q270 611 271 625Q271 639 271 653Q272 667 272 681Q273 695 273 709Q274 723 274 737Q274 751 275 765Q275 779 276 793Q276 807 276 821Q277 835 277 849Q277 863 277 877Q278 891 278 905Q278 919 278 933Q278 947 278 961Q278 975 278 989Q279 1003 279 1017Q279 1031 279 1045Q279 1059 278 1073Q278 1087 278 1101Q277 1115 276 1129Q274 1142 272 1156Q270 1170 265 1183Q261 1196 255 1208Q249 1220 241 1230Q232 1240 221 1247Q210 1255 198 1260Q186 1265 173 1270Q160 1274 147 1280Q134 1285 122 1292Q111 1299 101 1308Q91 1317 83 1327Q76 1338 74 1349Q71 1361 74 1372Q76 1383 84 1392Q92 1401 103 1408Q114 1414 127 1417Q140 1421 154 1422Q167 1423 181 1422Q195 1422 209 1420Q223 1419 236 1418Q250 1416 264 1415Q278 1414 292 1414Q306 1414 320 1415Q334 1415 348 1416Q362 1417 376 1419Q390 1420 404 1421Q418 1423 432 1425Q446 1426 459 1428Q473 1430 487 1431Q501 1433 515 1434Q529 1435 543 1436Q557 1438 571 1438Q585 1439 599 1439Q613 1439 627 1439Q641 1439 655 1438Q669 1438 683 1437Q697 1436 710 1434Q724 1433 737 1430Q751 1428 764 1424Q777 1420 791 1417Q804 1413 817 1410Q831 1407 845 1404Q858 1401 872 1397Q885 1394 898 1389Q911 1384 922 1377Q934 1370 944 1361Q953 1352 962 1342Q970 1331 979 1321Q988 1310 997 1301Q1007 1292 1018 1283Q1028 1274 1037 1264Q1047 1255 1055 1244Q1063 1233 1070 1220Q1076 1208 1082 1196Q1088 1183 1092 1170Q1097 1157 1101 1143Q1105 1130 1108 1116Q1111 1103 1113 1089Q1114 1075 1115 1061Q1115 1048 1113 1034Q1112 1020 1109 1006Q1106 993 1103 979Q1099 966 1095 952Q1091 939 1086 926Q1081 913 1074 901Q1068 888 1061 876Q1054 864 1047 852Q1040 840 1033 828Q1027 816 1022 803Q1017 790 1015 777Q1012 764 1013 750Q1013 737 1016 724Q1019 710 1024 697Q1029 684 1035 672Q1041 660 1048 648Q1056 636 1064 625Q1072 613 1080 602Q1088 591 1096 579Q1103 568 1110 555Q1116 543 1120 530Q1125 517 1128 503Q1131 490 1133 476Q1135 462 1136 449Q1137 435 1137 424ZM942 1022Q943 1027 943 1040Q943 1053 940 1067Q938 1080 935 1094Q932 1107 928 1120Q924 1133 918 1145Q912 1158 904 1168Q896 1179 886 1189Q877 1198 866 1207Q855 1215 843 1223Q832 1231 820 1238Q808 1245 795 1251Q783 1256 769 1260Q756 1265 743 1267Q729 1270 715 1272Q701 1273 687 1274Q673 1275 659 1275Q645 1275 632 1274Q618 1274 604 1272Q591 1270 578 1267Q565 1264 552 1260Q539 1256 526 1253Q513 1250 500 1246Q487 1243 475 1237Q463 1231 454 1223Q444 1214 438 1203Q431 1191 428 1178Q424 1166 422 1152Q420 1138 419 1124Q419 1110 418 1096Q418 1082 417 1068Q417 1054 416 1040Q415 1026 414 1013Q413 999 411 985Q409 971 407 957Q404 944 402 931Q399 917 397 906Q396 894 399 885Q401 876 409 870Q417 864 429 861Q441 857 454 854Q468 852 481 850Q495 848 509 846Q523 844 537 843Q551 842 565 841Q579 840 593 840Q607 840 621 840Q635 840 649 841Q663 841 677 842Q691 843 704 845Q718 846 732 848Q746 850 760 853Q773 856 787 860Q800 864 813 870Q826 875 838 881Q850 888 861 895Q872 903 882 913Q891 922 899 933Q907 945 914 956Q921 968 927 980Q933 992 937 1004Q941 1017 942 1022ZM977 351Q978 359 977 372Q977 385 976 399Q974 412 972 426Q969 440 967 453Q964 467 960 481Q957 494 952 507Q947 519 940 531Q933 542 925 553Q917 563 908 573Q899 582 889 590Q880 598 870 606Q860 613 850 621Q839 628 828 635Q817 642 804 646Q791 651 778 655Q765 658 751 660Q738 663 724 663Q711 664 698 664Q685 664 672 664Q659 664 645 665Q632 666 619 667Q605 668 591 668Q577 668 563 666Q550 665 536 663Q522 660 509 657Q495 654 482 650Q470 646 459 639Q448 633 441 623Q433 614 427 602Q422 590 418 577Q414 564 411 550Q407 537 405 523Q402 509 400 495Q399 482 398 468Q398 454 399 440Q400 427 401 413Q403 400 404 386Q404 372 404 358Q403 345 401 331Q400 317 398 303Q396 289 395 275Q394 262 394 248Q394 234 396 220Q397 207 402 194Q406 182 413 171Q420 161 430 154Q440 146 452 142Q464 137 477 136Q490 134 504 134Q517 134 530 134Q543 135 555 135Q568 136 581 137Q593 138 607 139Q620 140 634 141Q647 143 661 143Q675 144 689 144Q703 145 716 147Q730 148 744 151Q757 154 771 158Q784 162 797 167Q810 172 823 177Q836 183 848 189Q861 196 872 203Q884 211 894 220Q905 229 914 239Q924 249 933 260Q941 270 949 282Q956 294 962 306Q968 318 972 331Q976 344 977 351Z",
    ],
    C: [
      1186,
      "M1082 535Q1082 533 1083 519Q1083 506 1082 492Q1081 478 1078 465Q1075 451 1072 438Q1068 424 1064 412Q1060 399 1054 388Q1048 377 1040 368Q1032 359 1024 350Q1016 341 1009 330Q1002 319 998 307Q993 295 990 281Q986 268 983 254Q980 241 976 228Q971 216 964 205Q957 193 948 183Q939 173 930 164Q920 154 911 144Q902 133 893 123Q884 113 874 104Q865 95 853 87Q842 80 830 74Q817 68 805 62Q792 57 779 51Q766 46 753 40Q741 34 728 28Q715 22 703 16Q690 10 677 5Q664 -1 651 -6Q638 -11 625 -14Q612 -18 598 -20Q584 -22 571 -22Q557 -22 543 -20Q530 -19 516 -15Q503 -11 490 -6Q478 -1 466 6Q454 13 444 21Q434 30 425 39Q416 49 406 58Q397 68 386 76Q375 84 364 92Q353 100 342 108Q330 116 320 125Q309 134 299 144Q289 154 280 164Q271 174 262 185Q253 196 244 207Q236 218 228 229Q220 241 213 253Q207 265 201 278Q196 290 191 303Q186 315 179 327Q173 338 164 348Q156 358 148 367Q140 377 135 388Q129 399 126 412Q123 425 122 439Q120 452 119 466Q117 480 115 494Q113 508 111 521Q108 535 106 549Q104 563 102 577Q100 590 99 604Q97 618 97 632Q96 646 97 660Q97 674 99 688Q100 702 101 716Q103 730 105 744Q107 757 109 771Q112 785 114 799Q116 813 118 827Q120 840 121 854Q123 868 124 882Q125 896 126 910Q126 924 127 938Q127 952 128 966Q129 980 130 994Q131 1008 133 1022Q135 1035 138 1049Q141 1063 145 1076Q149 1089 154 1102Q160 1115 166 1127Q172 1140 179 1152Q186 1164 193 1176Q200 1189 207 1201Q213 1213 220 1225Q226 1238 232 1250Q238 1263 244 1276Q249 1288 256 1300Q262 1312 271 1322Q279 1333 290 1341Q300 1350 312 1357Q324 1364 337 1370Q349 1376 362 1381Q375 1386 388 1391Q402 1395 415 1399Q428 1403 442 1407Q455 1411 469 1414Q483 1417 496 1420Q510 1422 524 1424Q538 1427 552 1428Q565 1429 579 1430Q593 1430 607 1429Q621 1428 635 1426Q649 1425 662 1422Q676 1419 689 1415Q703 1411 716 1407Q729 1402 742 1397Q756 1392 769 1388Q782 1383 795 1380Q809 1376 822 1374Q835 1372 848 1373Q861 1375 873 1379Q885 1384 895 1391Q905 1398 914 1405Q923 1412 934 1416Q944 1420 956 1419Q968 1419 980 1415Q992 1411 1003 1404Q1014 1397 1024 1388Q1033 1378 1041 1367Q1048 1356 1053 1343Q1059 1331 1063 1317Q1066 1304 1069 1291Q1072 1277 1074 1263Q1076 1250 1076 1236Q1076 1222 1075 1208Q1074 1194 1072 1181Q1070 1167 1069 1153Q1068 1139 1067 1125Q1066 1111 1066 1097Q1066 1083 1067 1069Q1067 1055 1067 1041Q1067 1027 1067 1013Q1067 999 1067 985Q1066 972 1065 958Q1064 944 1062 930Q1060 916 1057 903Q1055 889 1050 877Q1046 865 1039 855Q1032 846 1022 842Q1013 837 1002 838Q992 839 981 843Q971 848 961 854Q950 860 942 866Q933 871 928 877Q924 882 925 886Q926 890 928 894Q931 899 930 906Q929 913 924 923Q919 933 912 944Q906 956 898 967Q891 979 883 991Q876 1002 868 1014Q860 1025 852 1037Q845 1049 838 1061Q831 1073 825 1086Q818 1098 811 1109Q804 1121 795 1132Q786 1142 776 1151Q765 1160 754 1168Q743 1176 731 1183Q719 1190 706 1197Q694 1203 681 1209Q668 1214 655 1219Q642 1223 629 1226Q615 1229 601 1231Q588 1233 574 1233Q560 1233 546 1232Q532 1231 519 1228Q505 1225 492 1221Q479 1217 466 1211Q453 1206 441 1200Q428 1193 416 1187Q404 1180 392 1172Q381 1165 371 1156Q361 1146 354 1135Q347 1124 342 1112Q337 1099 333 1087Q329 1074 324 1061Q319 1049 313 1037Q307 1026 302 1014Q296 1001 293 988Q289 976 287 962Q286 948 285 934Q284 920 283 906Q282 892 282 879Q281 865 279 851Q277 837 275 823Q273 809 271 796Q268 782 267 768Q265 754 265 740Q264 726 264 712Q264 698 265 684Q265 670 266 656Q266 642 267 628Q267 614 268 600Q268 586 269 572Q269 558 270 544Q271 530 272 517Q273 503 275 489Q277 475 279 461Q282 447 285 434Q288 420 293 407Q297 394 302 381Q307 368 312 355Q318 342 323 329Q328 316 333 303Q339 290 344 278Q350 265 357 253Q364 241 373 231Q381 220 392 212Q402 203 414 197Q426 192 439 189Q452 186 465 186Q479 185 493 185Q507 186 520 185Q534 185 548 185Q562 186 576 187Q590 188 603 191Q616 194 629 199Q642 204 654 211Q666 217 678 224Q690 230 702 236Q715 242 728 247Q741 252 753 257Q765 263 776 270Q787 278 796 288Q804 298 811 310Q817 322 823 335Q828 347 834 360Q839 373 845 386Q850 399 857 411Q863 423 868 435Q874 448 878 460Q882 473 884 487Q885 500 886 514Q887 528 887 542Q888 556 888 570Q889 584 891 597Q893 610 898 621Q903 632 911 640Q919 647 929 650Q940 652 952 653Q964 653 976 652Q989 651 1000 648Q1012 644 1022 637Q1032 629 1041 619Q1050 609 1057 598Q1064 586 1070 574Q1075 562 1078 550Q1082 537 1082 535Z",
    ],
    D: [
      1275,
      "M1181 645Q1181 641 1182 628Q1182 615 1181 601Q1180 587 1178 573Q1176 560 1173 546Q1171 532 1168 518Q1165 505 1162 491Q1159 477 1155 464Q1152 450 1148 437Q1145 423 1141 410Q1137 396 1133 383Q1129 370 1124 356Q1120 343 1115 330Q1111 317 1106 303Q1101 290 1096 277Q1091 264 1086 251Q1081 238 1075 226Q1069 213 1062 201Q1056 188 1048 177Q1040 166 1031 155Q1022 145 1012 135Q1003 126 993 116Q983 107 972 100Q962 92 950 87Q939 81 926 76Q914 71 901 66Q889 60 878 53Q867 46 857 38Q847 30 836 23Q825 17 813 12Q801 7 788 3Q775 0 761 -3Q748 -6 734 -9Q721 -11 707 -12Q693 -13 679 -12Q666 -11 652 -10Q638 -8 625 -8Q611 -8 597 -10Q584 -11 570 -14Q557 -17 543 -20Q529 -23 516 -25Q502 -28 488 -29Q474 -30 460 -30Q446 -30 432 -30Q419 -29 405 -27Q391 -26 377 -24Q363 -22 349 -21Q335 -19 321 -19Q308 -18 294 -18Q280 -18 266 -19Q252 -19 238 -19Q224 -19 211 -17Q198 -15 187 -11Q175 -6 167 2Q158 10 151 21Q145 32 140 44Q135 57 132 70Q130 83 131 95Q131 108 137 118Q142 129 152 137Q161 145 173 150Q185 155 198 158Q212 162 224 167Q237 171 249 177Q260 184 269 193Q278 202 284 214Q290 226 293 239Q295 252 296 265Q296 279 295 293Q294 307 292 321Q290 335 288 348Q285 362 284 376Q282 390 280 404Q279 418 279 432Q278 445 279 459Q279 473 279 487Q280 501 280 515Q280 529 279 543Q278 557 277 571Q276 585 276 599Q275 613 274 627Q274 641 275 655Q275 669 276 683Q277 697 277 711Q278 724 279 738Q280 752 279 766Q279 780 279 794Q278 808 277 822Q275 836 274 850Q272 864 271 878Q270 892 269 906Q269 920 269 934Q269 948 269 962Q269 976 269 989Q268 1003 267 1017Q266 1031 264 1045Q262 1059 259 1073Q257 1086 255 1100Q252 1114 250 1127Q247 1141 242 1153Q238 1166 231 1177Q224 1188 214 1196Q204 1205 192 1211Q180 1218 168 1224Q156 1230 144 1236Q131 1242 120 1249Q109 1255 100 1264Q91 1273 87 1284Q83 1294 83 1307Q83 1319 88 1332Q92 1344 99 1355Q106 1366 116 1377Q125 1387 136 1396Q146 1404 158 1413Q169 1421 181 1427Q193 1434 206 1439Q218 1444 232 1447Q245 1450 259 1451Q273 1453 287 1453Q301 1454 315 1454Q329 1455 342 1455Q356 1456 370 1456Q384 1457 398 1457Q412 1458 426 1457Q440 1457 454 1455Q468 1454 481 1452Q495 1450 508 1449Q521 1447 534 1447Q546 1447 557 1447Q568 1447 578 1447Q588 1447 599 1445Q610 1444 622 1442Q634 1440 647 1439Q660 1438 674 1438Q687 1438 701 1438Q715 1438 729 1437Q742 1436 756 1434Q769 1431 782 1426Q795 1421 807 1415Q819 1408 831 1400Q842 1393 853 1384Q864 1376 875 1367Q886 1358 897 1350Q909 1342 920 1334Q932 1326 943 1319Q955 1311 966 1303Q976 1294 986 1284Q995 1274 1003 1263Q1011 1252 1019 1240Q1026 1229 1034 1217Q1042 1205 1050 1194Q1058 1182 1065 1171Q1073 1159 1080 1147Q1087 1135 1093 1123Q1100 1110 1105 1097Q1111 1084 1115 1071Q1120 1058 1123 1045Q1127 1031 1130 1018Q1134 1004 1136 990Q1139 976 1141 963Q1144 949 1146 935Q1149 921 1151 908Q1154 894 1156 880Q1159 866 1161 853Q1164 839 1166 825Q1169 811 1170 797Q1171 784 1171 770Q1171 756 1171 742Q1171 729 1171 715Q1172 702 1174 689Q1176 675 1178 662Q1180 649 1181 645ZM1013 706Q1014 711 1014 725Q1013 738 1012 752Q1010 765 1006 778Q1003 792 999 805Q994 818 991 830Q988 843 986 855Q985 868 986 881Q986 894 987 907Q987 921 986 934Q985 947 981 960Q977 973 972 984Q966 996 959 1008Q952 1019 947 1032Q941 1044 936 1057Q931 1069 926 1082Q922 1095 917 1107Q913 1119 906 1130Q900 1140 891 1148Q882 1156 870 1161Q859 1167 846 1172Q833 1177 821 1182Q808 1188 795 1194Q783 1200 770 1206Q758 1211 745 1215Q732 1219 718 1221Q705 1222 691 1222Q677 1222 663 1220Q649 1219 635 1217Q622 1215 608 1214Q594 1212 580 1211Q566 1209 552 1207Q538 1206 525 1203Q512 1200 500 1194Q488 1189 479 1180Q470 1172 465 1161Q460 1149 458 1136Q456 1123 456 1109Q456 1096 457 1082Q458 1068 459 1054Q460 1040 460 1026Q461 1012 461 998Q461 984 461 970Q461 956 461 942Q460 928 460 914Q459 900 458 886Q458 872 457 858Q456 844 455 830Q454 816 453 802Q452 788 452 774Q451 760 451 746Q450 732 450 718Q450 704 450 690Q450 676 450 662Q451 648 451 634Q452 620 453 606Q454 592 455 579Q455 565 456 551Q456 537 456 523Q456 509 455 495Q454 481 453 467Q451 453 450 439Q448 425 447 411Q446 397 445 383Q444 369 443 355Q443 341 443 327Q443 313 444 300Q444 286 447 272Q449 259 453 246Q458 233 465 223Q472 212 483 204Q493 195 505 189Q517 183 530 178Q543 173 556 170Q569 166 583 164Q597 162 610 162Q624 162 637 164Q651 167 664 170Q677 174 691 178Q704 182 717 186Q731 190 744 195Q757 199 770 205Q782 210 794 217Q806 224 817 233Q828 241 839 249Q849 258 860 265Q871 273 881 282Q890 290 899 300Q907 310 914 321Q922 332 929 344Q936 355 943 367Q949 380 953 393Q958 406 961 419Q965 432 968 446Q971 460 974 473Q978 487 982 500Q986 514 990 527Q994 540 997 554Q1001 567 1003 581Q1006 594 1007 608Q1008 622 1009 635Q1009 648 1010 661Q1010 674 1012 687Q1013 700 1013 706Z",
    ],
    E: [
      1308,
      "M1195 1006Q1195 997 1192 985Q1189 972 1184 961Q1178 949 1171 940Q1164 930 1155 925Q1146 920 1135 919Q1125 919 1114 923Q1103 926 1093 934Q1083 941 1075 952Q1068 962 1062 974Q1057 987 1054 1000Q1051 1013 1049 1027Q1048 1041 1047 1055Q1046 1068 1045 1082Q1044 1096 1043 1110Q1042 1124 1040 1138Q1039 1152 1039 1165Q1039 1179 1040 1192Q1041 1206 1042 1217Q1043 1229 1040 1238Q1038 1247 1031 1253Q1023 1259 1012 1262Q1001 1264 988 1264Q974 1264 961 1263Q947 1261 933 1259Q919 1257 906 1256Q892 1254 878 1253Q864 1252 850 1252Q836 1252 822 1251Q808 1251 794 1250Q780 1250 766 1248Q753 1247 739 1246Q726 1244 715 1244Q704 1243 694 1244Q685 1244 677 1244Q669 1244 659 1242Q649 1240 637 1238Q625 1236 612 1234Q598 1233 585 1233Q571 1232 557 1233Q543 1234 530 1237Q516 1239 504 1242Q491 1245 480 1248Q469 1250 459 1249Q450 1248 441 1242Q432 1237 422 1230Q412 1223 403 1215Q393 1207 386 1197Q379 1187 376 1175Q372 1163 371 1149Q370 1136 370 1122Q370 1108 369 1094Q369 1080 369 1066Q369 1052 368 1038Q368 1024 368 1010Q368 996 367 982Q367 968 367 954Q368 940 368 926Q369 912 370 898Q371 884 373 871Q375 857 378 844Q382 831 388 821Q394 810 404 803Q413 796 426 793Q438 790 451 790Q465 790 478 791Q492 792 506 794Q520 796 534 797Q548 799 561 799Q575 799 589 800Q602 800 614 802Q627 805 636 811Q646 817 653 827Q660 837 665 850Q669 862 671 876Q673 890 674 904Q675 917 676 931Q676 945 676 959Q676 973 677 986Q678 999 681 1009Q684 1019 691 1025Q698 1030 708 1031Q719 1032 731 1030Q744 1028 755 1024Q766 1020 774 1012Q782 1005 787 995Q792 984 794 972Q795 960 794 948Q793 935 791 924Q789 912 788 901Q787 889 788 876Q788 864 789 851Q790 837 791 824Q792 811 793 798Q793 784 792 771Q791 758 789 745Q788 732 787 718Q786 704 786 691Q787 677 789 663Q790 649 793 635Q795 622 797 608Q799 594 801 580Q803 566 804 552Q806 538 806 525Q806 511 805 497Q803 483 800 470Q797 457 791 446Q785 434 777 426Q768 419 758 416Q748 414 737 418Q727 422 719 431Q710 440 704 451Q698 463 694 476Q690 489 688 503Q685 516 683 530Q680 543 676 556Q671 568 664 578Q656 588 646 595Q635 602 622 606Q609 610 596 612Q582 613 568 614Q554 614 541 614Q527 613 513 612Q499 610 485 608Q472 605 458 601Q445 598 433 592Q421 586 411 578Q401 570 395 560Q389 549 386 536Q384 524 383 510Q383 497 383 483Q383 469 383 455Q383 441 384 427Q385 413 385 399Q386 385 386 371Q386 357 385 343Q385 330 383 316Q382 302 380 288Q378 274 378 261Q377 247 379 234Q381 221 386 209Q391 197 399 187Q408 177 419 170Q430 163 443 158Q455 154 469 151Q482 148 496 146Q510 145 524 145Q538 144 552 144Q566 145 580 145Q594 146 608 147Q622 148 636 150Q649 151 663 152Q677 153 691 153Q705 154 719 154Q733 154 747 154Q761 153 775 152Q789 152 803 151Q817 150 831 150Q845 150 859 150Q873 151 887 152Q901 153 914 155Q928 158 941 162Q954 166 966 173Q977 179 987 188Q997 197 1005 208Q1012 218 1019 229Q1025 240 1029 252Q1032 263 1033 275Q1034 288 1032 301Q1031 314 1030 327Q1028 341 1028 355Q1028 369 1029 383Q1030 396 1032 410Q1035 424 1037 437Q1040 451 1043 464Q1045 477 1050 489Q1054 501 1061 510Q1069 519 1080 524Q1090 530 1103 531Q1115 532 1127 529Q1139 526 1149 518Q1158 511 1166 500Q1173 489 1178 477Q1183 464 1186 451Q1190 437 1191 424Q1193 410 1194 396Q1194 382 1194 368Q1194 354 1193 340Q1192 326 1190 312Q1188 298 1186 285Q1184 271 1181 257Q1179 243 1176 230Q1173 216 1170 202Q1167 189 1163 175Q1160 162 1156 148Q1152 135 1147 122Q1142 109 1136 96Q1130 84 1122 73Q1114 62 1104 53Q1094 44 1083 37Q1072 31 1059 26Q1046 22 1033 20Q1019 17 1005 17Q992 16 978 16Q964 16 950 15Q936 15 922 13Q908 12 895 10Q881 8 868 7Q854 6 841 5Q828 5 815 4Q802 4 789 3Q775 2 762 2Q748 1 734 1Q720 1 706 0Q692 0 678 0Q664 0 650 -1Q636 -1 622 -2Q608 -3 594 -3Q580 -4 566 -5Q552 -6 538 -6Q524 -7 510 -8Q496 -8 482 -9Q468 -9 454 -10Q440 -11 426 -12Q412 -13 398 -14Q385 -16 371 -18Q357 -20 343 -22Q329 -24 315 -25Q301 -27 288 -28Q274 -30 260 -30Q246 -30 232 -29Q218 -28 204 -26Q191 -24 178 -19Q165 -15 154 -8Q143 -2 134 8Q126 17 121 28Q117 40 118 52Q118 64 124 76Q129 87 137 98Q145 108 156 118Q166 127 177 135Q188 144 198 152Q209 160 218 170Q227 179 233 190Q239 201 243 213Q246 226 248 239Q250 252 253 265Q256 279 258 292Q261 305 261 318Q262 331 260 345Q258 358 255 371Q252 385 250 398Q248 412 247 426Q246 440 246 454Q246 468 247 482Q248 495 249 509Q251 523 252 536Q253 550 253 563Q252 577 252 590Q251 604 251 617Q251 631 252 645Q253 659 254 673Q256 687 257 701Q258 715 259 729Q260 742 261 756Q262 770 262 784Q262 798 260 811Q259 825 258 839Q256 852 256 866Q256 880 257 893Q259 907 262 920Q265 934 267 947Q269 961 269 974Q270 988 269 1001Q269 1015 268 1028Q268 1042 268 1055Q269 1069 268 1082Q268 1096 265 1109Q262 1122 257 1135Q253 1148 247 1161Q241 1173 234 1185Q227 1197 218 1206Q210 1216 199 1223Q188 1230 175 1235Q163 1239 150 1244Q138 1249 127 1256Q116 1263 107 1272Q99 1282 94 1293Q90 1305 90 1316Q91 1328 97 1338Q102 1348 112 1355Q123 1363 135 1368Q147 1373 161 1377Q174 1380 188 1383Q201 1385 215 1387Q229 1389 243 1390Q257 1391 271 1393Q285 1394 299 1395Q313 1396 327 1397Q341 1398 355 1399Q369 1400 383 1401Q397 1402 411 1402Q424 1402 438 1402Q452 1402 466 1402Q480 1401 494 1401Q508 1400 522 1400Q536 1399 550 1399Q564 1399 578 1399Q592 1399 606 1400Q620 1401 634 1403Q648 1404 662 1406Q676 1408 690 1409Q704 1411 717 1412Q731 1412 745 1412Q759 1412 773 1411Q787 1410 801 1408Q815 1406 829 1404Q842 1402 856 1401Q870 1400 884 1399Q898 1399 912 1400Q926 1401 940 1403Q953 1405 967 1406Q981 1408 995 1409Q1008 1410 1022 1409Q1035 1408 1047 1404Q1059 1400 1071 1392Q1082 1385 1092 1376Q1102 1367 1111 1357Q1121 1347 1129 1336Q1137 1324 1143 1312Q1149 1300 1153 1287Q1158 1274 1160 1260Q1163 1247 1164 1233Q1165 1219 1166 1205Q1168 1191 1169 1178Q1171 1165 1173 1152Q1175 1140 1176 1128Q1178 1116 1179 1104Q1181 1092 1183 1080Q1186 1068 1189 1055Q1191 1042 1193 1029Q1195 1016 1195 1006ZM349 743Q347 743 344 739Q342 735 346 729Q351 722 360 714Q369 706 379 698Q390 690 400 684Q410 678 418 676Q426 675 430 679Q434 684 432 692Q430 701 423 710Q415 719 404 726Q394 733 382 737Q370 742 361 743Q351 744 349 743Z",
    ],
    G: [
      1260,
      "M1189 688Q1192 676 1191 664Q1190 652 1184 641Q1179 630 1170 621Q1162 613 1151 605Q1141 598 1131 591Q1121 584 1112 576Q1102 569 1096 561Q1090 552 1088 542Q1085 531 1085 518Q1085 505 1085 491Q1085 478 1084 464Q1083 450 1082 436Q1081 422 1079 408Q1077 394 1075 380Q1073 367 1071 353Q1069 339 1067 325Q1066 311 1064 297Q1063 283 1062 269Q1061 255 1062 241Q1062 227 1062 214Q1063 200 1064 186Q1065 172 1066 158Q1068 144 1068 130Q1069 116 1068 102Q1068 88 1066 75Q1063 62 1058 49Q1054 37 1046 27Q1038 18 1027 12Q1017 7 1005 6Q993 6 982 10Q971 15 961 23Q952 32 943 43Q935 53 927 63Q919 74 910 81Q902 88 891 89Q881 90 869 86Q858 83 846 76Q834 70 822 64Q810 57 798 51Q785 45 773 39Q761 33 749 27Q736 22 723 18Q710 14 697 13Q683 11 669 11Q655 11 641 11Q627 11 613 12Q599 12 585 11Q572 11 558 11Q544 11 530 12Q516 14 503 16Q489 19 476 24Q463 29 451 34Q438 39 425 45Q412 50 399 56Q387 61 374 67Q362 74 350 81Q338 88 327 96Q316 104 305 113Q295 122 286 132Q276 142 268 152Q260 162 252 173Q245 184 237 195Q230 206 224 218Q218 230 213 243Q207 256 202 268Q196 281 191 293Q185 306 180 318Q175 330 171 343Q167 355 163 368Q160 381 156 394Q151 407 146 420Q141 433 136 446Q131 459 128 473Q124 486 122 500Q121 513 120 527Q120 541 119 555Q119 569 118 582Q117 596 114 610Q112 624 109 637Q106 651 103 664Q101 678 99 692Q98 706 98 720Q97 733 98 747Q99 761 101 775Q102 789 104 803Q105 817 106 831Q108 845 109 859Q110 873 111 887Q112 900 114 914Q115 928 117 942Q118 956 120 970Q122 984 124 998Q127 1011 129 1025Q132 1039 135 1053Q137 1066 140 1080Q143 1094 145 1108Q148 1121 151 1134Q154 1148 159 1160Q163 1172 171 1183Q178 1194 187 1204Q196 1215 205 1225Q214 1236 222 1247Q230 1258 237 1270Q244 1282 252 1293Q259 1305 268 1316Q276 1327 286 1337Q296 1347 306 1356Q317 1364 328 1372Q340 1379 351 1385Q363 1391 373 1397Q383 1403 393 1409Q402 1415 413 1420Q423 1425 436 1428Q448 1432 461 1434Q475 1437 488 1440Q502 1442 516 1444Q530 1447 543 1448Q557 1450 571 1451Q585 1452 599 1453Q613 1453 627 1452Q641 1452 655 1451Q669 1449 682 1447Q696 1444 709 1440Q721 1436 733 1430Q745 1424 755 1417Q766 1411 777 1405Q788 1400 800 1397Q812 1393 826 1391Q839 1390 853 1390Q866 1390 880 1392Q893 1394 907 1397Q920 1401 932 1404Q945 1408 956 1410Q968 1411 978 1407Q988 1404 996 1395Q1004 1387 1010 1375Q1016 1363 1020 1350Q1024 1337 1027 1323Q1030 1310 1032 1296Q1033 1282 1034 1268Q1035 1254 1035 1240Q1034 1227 1033 1213Q1032 1199 1031 1186Q1030 1172 1031 1159Q1032 1146 1036 1134Q1040 1121 1044 1109Q1049 1096 1052 1083Q1055 1071 1056 1057Q1056 1044 1055 1030Q1055 1016 1053 1003Q1052 989 1050 975Q1048 961 1045 948Q1042 934 1038 922Q1033 910 1025 900Q1018 890 1008 885Q998 880 987 881Q976 881 967 886Q958 892 952 900Q946 908 941 917Q936 926 929 935Q923 944 915 954Q907 964 899 975Q892 986 886 999Q881 1011 877 1024Q873 1037 870 1051Q867 1064 864 1077Q861 1090 856 1102Q852 1114 845 1126Q838 1137 830 1148Q822 1159 813 1170Q805 1180 795 1191Q786 1201 775 1210Q765 1220 754 1228Q744 1236 733 1243Q722 1250 710 1254Q698 1258 686 1261Q674 1264 662 1266Q649 1269 636 1272Q624 1274 610 1275Q597 1276 583 1276Q570 1275 556 1275Q542 1275 528 1276Q515 1277 502 1278Q489 1280 477 1280Q466 1280 458 1276Q450 1271 445 1263Q440 1255 434 1244Q429 1233 422 1223Q414 1212 405 1203Q395 1193 385 1184Q375 1174 366 1164Q356 1154 348 1143Q340 1132 334 1120Q327 1108 320 1096Q314 1084 308 1072Q302 1060 297 1049Q292 1037 289 1025Q287 1012 286 999Q285 986 285 972Q285 958 285 945Q285 931 286 917Q287 903 288 889Q289 875 290 861Q291 847 291 833Q291 819 290 805Q290 791 288 777Q286 764 284 750Q281 736 279 722Q276 709 274 695Q271 681 269 667Q267 654 266 640Q266 626 266 612Q267 598 269 584Q271 571 274 557Q278 544 281 530Q285 517 288 503Q291 490 293 476Q295 462 296 449Q297 435 298 421Q299 407 301 394Q303 380 308 367Q312 355 319 343Q325 330 333 319Q341 308 350 297Q359 286 368 276Q377 265 386 254Q395 244 403 233Q412 222 419 212Q427 201 436 193Q445 185 455 181Q466 176 479 173Q491 170 505 167Q518 165 532 162Q545 158 559 156Q573 153 586 152Q600 151 614 151Q628 151 641 154Q655 156 668 160Q681 164 694 169Q707 175 719 182Q731 188 742 196Q754 204 765 213Q775 222 785 232Q795 242 803 252Q812 263 820 275Q827 286 833 299Q840 311 845 324Q850 337 854 350Q859 363 865 375Q870 388 876 399Q882 410 888 420Q893 430 897 441Q901 451 904 462Q907 474 909 486Q911 498 910 509Q908 521 902 532Q896 542 886 551Q876 559 865 566Q853 573 841 580Q829 586 817 594Q805 601 796 610Q786 619 780 630Q773 641 771 653Q768 665 770 677Q773 689 780 700Q786 710 797 718Q807 726 819 732Q831 738 844 742Q857 746 871 750Q884 754 898 758Q911 762 924 766Q938 770 951 773Q964 775 978 776Q991 777 1005 775Q1018 774 1032 771Q1046 769 1059 766Q1073 763 1087 760Q1100 756 1113 752Q1126 748 1139 742Q1151 736 1161 728Q1172 720 1179 710Q1186 700 1189 688Z",
    ],
    H: [
      1337,
      "M1258 63Q1259 56 1255 47Q1251 38 1241 31Q1232 24 1220 19Q1208 14 1194 11Q1181 8 1167 6Q1153 4 1139 3Q1125 2 1111 1Q1097 0 1083 0Q1069 -1 1055 -2Q1041 -2 1028 -4Q1014 -5 1000 -8Q987 -11 973 -14Q960 -18 946 -22Q933 -26 920 -28Q907 -31 893 -31Q880 -31 867 -29Q854 -26 841 -22Q829 -17 817 -11Q805 -5 795 3Q786 12 779 23Q773 34 770 46Q768 58 771 70Q773 81 780 91Q787 101 798 108Q809 115 821 119Q834 123 847 125Q860 126 872 127Q884 128 894 130Q904 133 913 140Q921 147 928 157Q935 167 940 179Q945 191 948 204Q950 218 951 231Q951 245 951 259Q950 273 950 287Q950 301 950 315Q951 329 951 343Q952 356 953 370Q953 384 953 398Q953 412 953 426Q952 440 953 454Q953 468 954 481Q955 495 956 509Q957 522 955 536Q954 549 950 562Q946 575 940 587Q933 599 924 609Q915 619 905 627Q894 635 882 640Q869 645 856 648Q842 651 829 653Q815 654 801 654Q787 655 773 654Q760 654 746 653Q732 653 719 652Q706 652 692 650Q679 649 665 646Q652 643 638 640Q625 637 611 634Q598 632 584 631Q570 629 556 628Q542 627 528 625Q515 623 501 620Q488 617 476 612Q464 606 454 598Q445 591 439 580Q433 569 430 557Q428 544 427 530Q426 517 426 503Q425 489 423 475Q422 462 420 448Q417 434 416 421Q414 407 413 394Q413 380 413 367Q414 353 414 340Q414 327 415 313Q415 300 418 286Q420 273 424 260Q428 247 432 234Q437 221 442 208Q447 195 454 184Q460 172 469 163Q479 154 490 147Q501 139 514 134Q526 128 539 123Q551 118 562 111Q572 104 580 95Q587 86 592 74Q596 63 597 50Q598 38 596 26Q593 14 586 5Q579 -4 568 -10Q558 -16 545 -19Q532 -22 518 -23Q505 -23 491 -22Q477 -22 464 -21Q450 -20 436 -20Q423 -21 409 -22Q395 -23 381 -24Q367 -25 353 -26Q339 -27 325 -28Q311 -29 297 -29Q283 -30 269 -30Q255 -30 241 -30Q227 -30 214 -29Q200 -28 186 -26Q172 -24 159 -20Q146 -17 134 -11Q122 -6 112 3Q103 11 98 22Q92 33 91 45Q91 57 94 70Q97 82 104 93Q111 105 121 113Q130 122 142 129Q154 135 166 140Q179 145 192 150Q205 155 217 161Q229 168 239 176Q250 185 258 195Q266 206 271 218Q276 231 279 244Q282 257 283 271Q284 285 284 299Q284 313 284 327Q284 341 283 355Q283 369 283 383Q283 397 283 411Q283 425 283 439Q283 453 283 467Q282 480 281 494Q280 508 280 522Q279 536 278 550Q277 564 277 578Q276 592 277 606Q277 620 277 634Q278 648 278 662Q278 676 278 690Q277 704 275 717Q274 731 273 745Q272 759 272 772Q273 786 274 800Q276 813 278 827Q280 841 281 855Q283 869 283 882Q284 896 283 910Q283 924 282 938Q281 952 280 966Q279 980 279 994Q279 1007 278 1021Q278 1034 277 1047Q277 1059 277 1072Q277 1084 278 1097Q278 1110 277 1123Q276 1136 272 1148Q268 1161 262 1173Q256 1185 247 1195Q239 1206 228 1214Q218 1222 206 1228Q194 1234 181 1239Q168 1243 155 1248Q142 1253 131 1259Q119 1266 110 1275Q102 1284 97 1295Q92 1307 92 1319Q92 1331 97 1343Q101 1355 110 1364Q118 1374 129 1382Q140 1389 153 1394Q165 1400 178 1403Q192 1406 206 1408Q219 1409 233 1409Q247 1410 261 1409Q275 1407 289 1405Q302 1403 316 1400Q329 1398 343 1395Q356 1393 369 1392Q383 1392 396 1393Q410 1394 423 1395Q437 1397 451 1397Q465 1398 478 1396Q492 1395 504 1391Q517 1387 527 1379Q538 1372 545 1362Q552 1352 554 1341Q556 1330 552 1321Q549 1311 540 1304Q531 1297 520 1291Q508 1286 496 1279Q484 1273 473 1266Q461 1258 451 1249Q441 1239 432 1229Q424 1218 418 1206Q411 1194 407 1181Q403 1168 402 1155Q401 1141 402 1128Q404 1114 406 1101Q408 1087 411 1073Q413 1059 415 1046Q417 1032 417 1018Q418 1004 418 990Q418 976 417 962Q416 948 415 934Q415 920 415 907Q416 893 419 880Q422 867 428 855Q433 843 442 834Q451 824 462 816Q473 809 486 804Q498 798 512 795Q525 792 539 790Q553 788 567 787Q581 786 594 786Q608 786 622 787Q636 787 650 788Q664 788 678 788Q692 789 706 788Q720 787 734 786Q748 785 762 783Q776 781 789 780Q803 779 817 779Q830 780 843 783Q856 786 869 792Q881 797 893 804Q904 811 914 820Q924 829 931 840Q938 851 943 863Q947 876 950 889Q952 903 953 917Q954 930 953 944Q952 958 949 971Q947 985 943 998Q939 1012 936 1025Q932 1038 930 1052Q927 1065 927 1079Q926 1093 926 1107Q927 1121 927 1135Q927 1148 926 1162Q924 1175 920 1188Q916 1200 909 1211Q901 1222 891 1231Q881 1239 869 1245Q857 1251 844 1255Q831 1259 817 1262Q804 1266 791 1270Q778 1274 767 1280Q755 1287 747 1296Q738 1305 734 1316Q730 1327 731 1339Q732 1351 738 1361Q744 1371 754 1378Q764 1385 777 1389Q789 1394 803 1395Q816 1397 830 1397Q844 1397 858 1396Q872 1396 886 1395Q900 1394 914 1393Q928 1393 942 1393Q956 1393 970 1394Q983 1395 997 1396Q1011 1397 1025 1398Q1039 1400 1053 1401Q1067 1401 1081 1401Q1095 1401 1109 1400Q1123 1399 1136 1397Q1150 1395 1163 1391Q1176 1387 1188 1381Q1200 1375 1209 1367Q1218 1358 1224 1347Q1229 1336 1229 1325Q1229 1313 1224 1302Q1218 1292 1209 1283Q1200 1274 1188 1268Q1176 1261 1164 1255Q1151 1250 1138 1244Q1126 1238 1115 1231Q1104 1223 1095 1214Q1087 1204 1082 1192Q1076 1180 1074 1167Q1072 1154 1071 1140Q1071 1126 1071 1112Q1072 1099 1072 1085Q1073 1071 1073 1057Q1073 1043 1073 1029Q1073 1015 1073 1001Q1073 987 1073 973Q1072 959 1072 945Q1071 931 1070 917Q1070 903 1069 889Q1068 875 1067 861Q1067 847 1066 833Q1065 819 1065 805Q1064 791 1064 777Q1063 763 1063 749Q1063 735 1062 721Q1062 707 1062 693Q1062 679 1062 665Q1063 651 1063 637Q1063 623 1064 609Q1065 595 1066 581Q1068 567 1070 553Q1072 540 1074 526Q1077 512 1079 499Q1081 485 1081 471Q1081 458 1080 444Q1078 431 1077 418Q1075 404 1075 391Q1075 378 1076 364Q1077 351 1078 337Q1079 324 1079 310Q1079 296 1078 282Q1078 268 1079 255Q1079 241 1082 227Q1084 214 1088 201Q1092 188 1099 177Q1105 165 1114 156Q1123 147 1135 140Q1146 134 1159 129Q1172 124 1185 119Q1198 115 1210 109Q1223 103 1233 96Q1243 88 1250 79Q1256 70 1258 63Z",
    ],
    I: [
      1014,
      "M947 1330Q947 1325 944 1314Q940 1303 932 1293Q924 1283 914 1275Q903 1267 891 1262Q879 1256 866 1253Q853 1250 840 1249Q826 1248 813 1247Q799 1247 786 1246Q772 1245 759 1245Q746 1245 735 1246Q723 1248 714 1249Q704 1251 697 1249Q690 1247 683 1241Q676 1235 668 1226Q660 1217 652 1208Q643 1198 636 1188Q628 1177 623 1165Q618 1153 616 1140Q614 1126 613 1113Q613 1099 613 1085Q613 1071 613 1057Q614 1043 613 1029Q613 1015 612 1001Q611 987 609 973Q608 959 607 945Q605 932 604 918Q603 904 601 890Q600 876 598 862Q596 849 596 835Q595 822 597 809Q598 797 600 785Q601 773 602 761Q602 749 601 736Q600 723 599 710Q598 696 598 682Q598 669 599 655Q600 642 602 628Q603 615 604 601Q605 588 604 574Q604 560 604 546Q604 533 604 519Q605 505 606 491Q607 477 608 463Q610 449 611 435Q612 421 613 407Q613 393 614 379Q614 365 613 351Q612 337 611 323Q609 310 608 296Q607 282 606 268Q605 254 606 241Q607 227 611 215Q615 202 622 192Q630 182 640 174Q651 167 663 162Q676 157 689 155Q703 153 716 152Q730 152 744 152Q758 153 772 154Q786 155 800 157Q814 158 828 159Q841 160 855 160Q869 159 882 157Q895 154 906 148Q917 142 926 132Q934 123 939 111Q944 99 945 86Q947 73 945 60Q943 47 939 34Q934 21 927 10Q920 -1 911 -11Q901 -20 890 -27Q878 -34 865 -38Q853 -42 839 -43Q826 -44 812 -44Q798 -43 784 -42Q770 -40 757 -38Q743 -36 729 -35Q715 -33 701 -32Q687 -31 673 -30Q659 -29 645 -29Q631 -29 617 -29Q603 -29 589 -29Q575 -29 561 -29Q547 -30 533 -30Q519 -30 505 -30Q491 -31 477 -31Q463 -31 449 -31Q435 -30 421 -30Q407 -30 393 -30Q379 -30 365 -29Q351 -29 337 -28Q323 -27 310 -26Q296 -25 282 -24Q268 -24 255 -25Q241 -25 227 -27Q214 -30 200 -32Q186 -34 173 -36Q159 -37 145 -36Q132 -35 119 -31Q107 -28 96 -21Q85 -14 78 -4Q71 6 68 18Q65 30 66 43Q66 56 71 69Q75 82 81 93Q88 105 97 115Q106 124 116 131Q127 137 139 139Q151 140 163 138Q176 136 189 134Q202 131 216 129Q230 128 243 128Q257 128 271 130Q285 132 298 134Q312 137 325 141Q338 146 351 151Q363 157 375 164Q387 172 397 181Q407 190 415 201Q423 212 428 224Q434 236 437 249Q440 263 440 276Q441 290 440 304Q440 318 439 332Q437 346 436 360Q435 374 434 388Q433 402 432 415Q432 429 431 443Q431 457 431 471Q431 485 430 499Q430 513 431 527Q431 541 432 555Q433 569 434 583Q436 597 438 611Q440 624 442 638Q444 652 444 666Q445 680 444 693Q443 707 441 721Q440 735 439 748Q437 762 437 776Q437 790 436 804Q436 818 435 831Q434 845 433 859Q432 873 433 887Q433 901 434 915Q435 929 437 943Q438 956 440 970Q441 984 442 998Q442 1012 442 1026Q441 1040 439 1053Q437 1067 434 1081Q431 1094 428 1108Q425 1122 422 1135Q420 1149 417 1162Q415 1176 412 1189Q409 1202 404 1213Q398 1224 389 1233Q381 1242 370 1249Q360 1256 350 1260Q340 1263 331 1262Q322 1261 313 1256Q304 1251 293 1247Q282 1242 269 1240Q257 1237 243 1236Q229 1235 215 1235Q201 1234 188 1235Q174 1235 160 1236Q146 1238 133 1241Q119 1244 107 1249Q95 1255 85 1263Q76 1271 70 1281Q65 1292 64 1304Q64 1316 67 1329Q71 1341 77 1353Q83 1365 92 1376Q100 1387 110 1396Q120 1405 131 1412Q142 1419 155 1423Q168 1427 182 1430Q195 1432 209 1433Q223 1434 237 1434Q251 1434 265 1435Q279 1435 293 1435Q307 1434 321 1434Q335 1434 349 1435Q363 1435 377 1435Q391 1436 405 1437Q419 1437 433 1438Q447 1439 461 1440Q475 1442 488 1443Q502 1444 515 1444Q529 1444 541 1443Q554 1441 566 1438Q578 1434 589 1432Q600 1431 610 1432Q620 1434 629 1436Q637 1439 646 1438Q654 1436 661 1432Q668 1427 674 1423Q680 1419 687 1420Q694 1421 703 1424Q711 1428 722 1428Q732 1429 743 1425Q755 1422 765 1416Q775 1411 783 1408Q791 1404 795 1406Q799 1407 802 1412Q804 1417 809 1423Q814 1429 824 1433Q833 1437 844 1437Q856 1438 868 1435Q879 1432 890 1426Q901 1421 909 1412Q918 1404 924 1394Q931 1383 936 1371Q941 1359 944 1347Q947 1335 947 1330Z",
    ],
    L: [
      1234,
      "M1184 279Q1185 270 1185 259Q1186 248 1186 235Q1186 223 1186 209Q1186 196 1185 182Q1185 169 1183 155Q1181 142 1177 129Q1173 116 1168 104Q1163 93 1156 83Q1149 74 1141 65Q1133 56 1124 48Q1116 39 1106 32Q1096 24 1084 19Q1072 13 1059 10Q1045 6 1032 5Q1018 3 1004 2Q990 1 976 1Q962 1 948 0Q934 0 920 -1Q906 -1 893 -3Q879 -5 865 -8Q852 -11 839 -14Q825 -17 812 -19Q798 -21 785 -21Q771 -21 758 -19Q744 -17 730 -15Q717 -12 703 -9Q689 -7 676 -5Q662 -3 648 -1Q634 1 620 2Q606 4 592 5Q578 6 564 7Q551 8 537 7Q523 7 509 5Q495 3 481 1Q468 -1 454 -4Q440 -6 426 -8Q412 -9 399 -10Q385 -10 371 -10Q357 -9 343 -8Q329 -8 315 -7Q301 -7 287 -8Q273 -9 260 -10Q246 -11 232 -12Q218 -13 204 -13Q190 -13 177 -10Q164 -8 152 -3Q140 2 130 11Q120 19 114 30Q108 41 105 53Q103 66 105 79Q106 91 112 104Q117 116 125 127Q132 138 142 148Q152 157 163 165Q174 173 186 179Q198 186 211 191Q224 196 237 201Q249 206 260 213Q271 220 280 230Q288 239 294 251Q299 263 302 276Q304 290 306 303Q307 317 307 331Q307 345 306 359Q305 373 304 387Q303 401 301 415Q300 429 298 443Q296 456 295 470Q293 484 292 498Q291 512 291 526Q290 540 291 554Q291 568 292 582Q293 596 295 610Q296 624 297 638Q299 651 299 665Q300 679 300 693Q300 707 299 721Q298 735 298 749Q297 763 296 777Q295 791 294 805Q293 819 293 833Q292 847 291 861Q290 875 289 889Q287 903 285 916Q283 930 281 944Q279 958 278 972Q277 986 277 999Q277 1013 278 1027Q278 1041 279 1055Q280 1069 280 1083Q280 1097 280 1111Q279 1125 278 1139Q277 1153 275 1166Q274 1180 271 1194Q268 1207 264 1219Q259 1232 251 1241Q243 1251 233 1257Q222 1264 209 1266Q197 1268 183 1268Q170 1268 156 1267Q143 1267 130 1269Q118 1271 107 1276Q96 1282 88 1290Q79 1299 74 1309Q68 1319 67 1330Q65 1341 68 1353Q70 1365 75 1377Q80 1389 86 1401Q93 1413 101 1423Q110 1434 120 1441Q130 1449 142 1453Q154 1457 167 1457Q180 1457 193 1455Q207 1454 220 1453Q234 1453 247 1454Q261 1455 274 1457Q288 1459 301 1460Q315 1462 328 1461Q341 1460 355 1459Q368 1458 382 1457Q395 1456 409 1456Q423 1455 436 1456Q450 1456 464 1458Q478 1459 491 1461Q505 1463 519 1464Q533 1466 547 1465Q560 1464 574 1462Q587 1460 601 1456Q614 1452 627 1447Q640 1442 652 1436Q665 1430 676 1424Q688 1418 696 1410Q705 1402 709 1392Q713 1381 712 1369Q712 1356 709 1344Q706 1331 701 1319Q695 1308 687 1299Q678 1290 667 1285Q656 1280 643 1278Q630 1276 616 1275Q602 1275 588 1273Q574 1272 560 1270Q547 1269 533 1266Q520 1262 509 1257Q497 1252 489 1244Q481 1235 477 1224Q473 1213 471 1201Q470 1189 469 1178Q467 1167 463 1159Q459 1152 452 1146Q445 1141 440 1135Q435 1129 436 1121Q436 1114 441 1105Q445 1096 450 1087Q455 1077 457 1065Q458 1053 458 1040Q457 1027 455 1013Q454 999 452 985Q450 972 449 958Q448 944 447 931Q446 918 443 906Q441 894 436 885Q430 876 425 868Q420 860 418 852Q417 844 420 836Q424 827 429 818Q433 809 436 798Q440 787 441 774Q443 762 446 748Q448 735 451 721Q453 708 455 694Q457 680 457 667Q457 653 456 639Q455 625 453 611Q452 598 452 584Q453 570 455 557Q457 543 460 530Q463 516 466 503Q469 489 471 476Q472 462 472 448Q471 435 470 421Q469 407 468 393Q467 380 468 366Q468 352 470 338Q471 324 473 311Q476 297 479 283Q482 270 486 257Q491 244 498 232Q504 221 513 211Q522 202 534 196Q545 190 558 188Q571 186 584 186Q598 187 612 189Q625 191 639 193Q653 195 667 196Q680 197 694 196Q708 195 722 192Q735 190 749 187Q762 184 776 181Q790 178 803 176Q817 174 831 173Q845 173 858 174Q872 175 886 177Q900 179 913 182Q927 185 941 189Q954 192 967 197Q979 202 990 209Q1001 216 1010 226Q1018 236 1023 248Q1028 260 1030 273Q1032 287 1032 300Q1032 314 1030 328Q1029 342 1027 356Q1025 369 1023 383Q1020 397 1019 411Q1017 425 1017 439Q1017 452 1018 466Q1019 480 1022 493Q1025 506 1031 518Q1037 529 1046 538Q1054 547 1066 551Q1077 556 1090 557Q1102 557 1114 554Q1126 550 1137 543Q1147 535 1154 525Q1161 514 1164 502Q1168 489 1170 477Q1171 464 1172 451Q1172 439 1174 427Q1176 415 1177 402Q1179 390 1180 377Q1180 364 1180 351Q1180 338 1180 325Q1181 312 1182 300Q1183 288 1184 279Z",
    ],
    M: [
      1429,
      "M1329 75Q1328 71 1322 60Q1316 50 1307 42Q1298 34 1286 27Q1274 21 1261 18Q1248 14 1235 12Q1221 10 1207 9Q1193 9 1179 9Q1165 10 1151 11Q1137 12 1123 14Q1110 15 1096 17Q1082 19 1068 20Q1054 22 1040 24Q1027 26 1014 30Q1001 33 990 39Q979 45 972 54Q966 63 964 74Q963 85 968 95Q972 105 982 113Q991 120 1003 125Q1015 131 1027 135Q1040 140 1050 147Q1061 153 1068 163Q1076 173 1079 185Q1083 197 1083 210Q1083 224 1082 238Q1080 251 1078 265Q1075 279 1073 292Q1072 306 1071 320Q1071 334 1072 347Q1073 361 1075 374Q1076 388 1077 402Q1078 415 1076 429Q1075 443 1073 457Q1071 470 1068 484Q1065 497 1062 511Q1060 524 1059 538Q1059 552 1059 565Q1060 579 1061 592Q1061 606 1061 620Q1060 633 1058 647Q1057 661 1056 675Q1055 688 1056 702Q1056 716 1057 730Q1059 744 1060 758Q1061 772 1061 785Q1061 799 1060 813Q1059 827 1057 841Q1055 855 1052 868Q1049 882 1045 895Q1041 908 1036 919Q1032 931 1026 938Q1020 945 1012 946Q1004 946 996 940Q988 933 982 923Q975 912 969 900Q964 887 960 874Q957 861 953 847Q950 834 947 820Q943 806 939 793Q936 780 931 766Q927 753 924 739Q920 726 916 712Q913 699 911 685Q908 671 906 657Q904 644 903 630Q902 616 901 602Q900 588 899 574Q898 560 897 546Q897 532 896 518Q895 504 893 490Q892 476 891 462Q889 448 887 435Q885 421 882 407Q880 393 876 380Q873 366 869 353Q865 340 860 326Q856 313 853 300Q849 286 847 273Q845 259 844 245Q843 231 843 217Q842 203 841 190Q840 176 837 163Q834 150 828 137Q823 124 816 112Q810 100 803 89Q795 78 787 67Q778 57 768 50Q758 42 746 37Q733 32 721 30Q709 27 698 29Q687 31 677 37Q668 44 659 53Q651 63 644 75Q636 86 630 98Q624 111 619 123Q614 136 609 150Q605 163 601 176Q597 189 593 202Q588 216 583 229Q578 242 575 255Q571 268 569 282Q567 295 566 309Q565 323 563 337Q562 350 559 364Q557 378 553 391Q550 405 546 418Q543 432 539 445Q536 459 532 473Q529 486 526 500Q524 514 521 527Q519 541 517 555Q515 569 514 583Q512 597 511 611Q510 625 509 639Q508 652 506 666Q505 680 503 694Q501 708 498 722Q495 735 491 749Q487 762 482 775Q477 788 472 801Q466 814 461 826Q455 839 451 852Q446 865 441 877Q437 888 433 896Q428 905 423 906Q417 907 411 901Q404 895 397 885Q391 875 385 863Q380 851 377 838Q375 826 375 812Q376 799 378 786Q380 772 381 759Q382 745 382 731Q383 718 383 704Q383 690 384 676Q385 663 387 649Q388 635 390 621Q392 608 392 594Q393 580 392 566Q391 552 389 539Q387 525 386 511Q385 497 386 483Q386 470 387 456Q388 442 389 428Q390 414 390 400Q390 386 388 373Q387 359 384 345Q382 331 379 318Q377 304 375 290Q373 276 372 263Q372 249 374 236Q376 223 381 211Q387 199 395 189Q404 180 415 172Q426 165 438 158Q450 152 461 145Q472 138 481 130Q489 122 492 111Q495 101 493 89Q491 78 485 67Q479 56 470 47Q461 37 450 31Q439 24 426 18Q414 12 402 6Q390 0 378 -4Q365 -9 352 -11Q339 -13 326 -13Q312 -13 298 -13Q284 -12 271 -13Q257 -14 243 -15Q229 -15 216 -15Q202 -15 189 -12Q176 -9 164 -3Q151 2 141 11Q130 19 122 29Q114 40 110 52Q105 64 104 77Q103 90 105 102Q108 115 115 126Q122 137 131 146Q141 154 153 161Q164 168 177 174Q189 180 200 187Q212 193 221 202Q229 210 235 221Q240 232 242 245Q244 258 244 272Q245 286 244 300Q244 314 244 328Q243 342 243 356Q243 370 243 384Q243 398 244 411Q245 425 245 439Q245 453 244 467Q243 480 240 494Q238 508 235 521Q233 535 231 549Q229 563 228 576Q227 590 227 604Q227 618 229 632Q230 646 233 659Q235 673 238 687Q242 700 245 714Q248 727 249 741Q251 755 251 769Q252 782 251 796Q250 810 250 824Q249 838 248 852Q248 866 248 880Q248 894 249 908Q250 922 250 936Q250 949 249 963Q249 977 247 990Q245 1004 244 1018Q244 1031 244 1044Q245 1058 245 1071Q245 1084 244 1097Q243 1110 241 1123Q240 1137 239 1150Q238 1164 237 1178Q236 1191 233 1204Q229 1217 223 1228Q216 1239 207 1248Q197 1257 186 1264Q174 1271 162 1276Q151 1282 141 1289Q132 1296 128 1305Q124 1314 126 1323Q129 1333 137 1342Q145 1352 156 1359Q167 1367 179 1374Q191 1381 203 1388Q216 1394 228 1400Q241 1406 253 1411Q266 1417 278 1421Q291 1425 303 1427Q316 1428 329 1427Q341 1426 354 1422Q366 1419 379 1413Q391 1408 403 1402Q415 1396 427 1390Q440 1383 451 1377Q463 1370 472 1361Q482 1352 489 1341Q495 1330 499 1317Q502 1305 503 1291Q505 1278 507 1264Q509 1251 512 1237Q515 1224 519 1210Q523 1197 527 1184Q531 1171 536 1158Q541 1145 546 1132Q550 1119 554 1106Q558 1093 561 1079Q564 1066 566 1052Q568 1038 569 1024Q571 1010 573 997Q576 983 578 969Q580 955 582 942Q584 928 585 914Q585 900 584 887Q584 873 584 859Q584 845 585 832Q586 818 589 804Q592 791 596 777Q600 764 604 751Q608 737 612 724Q616 710 619 697Q622 683 624 670Q627 656 628 642Q630 628 631 614Q633 600 635 586Q636 572 638 559Q640 545 643 531Q645 517 648 504Q651 490 655 476Q658 463 663 450Q668 437 674 426Q680 414 689 406Q697 398 706 395Q715 393 723 397Q731 402 737 411Q743 421 748 432Q754 444 760 456Q766 468 771 480Q777 493 782 506Q786 518 790 532Q793 545 795 559Q797 573 799 587Q800 601 801 615Q802 629 803 643Q803 657 803 671Q804 685 804 699Q804 713 804 727Q804 741 805 755Q805 769 805 782Q806 796 806 810Q807 824 808 838Q809 852 810 866Q811 880 812 894Q814 908 816 922Q818 936 820 950Q823 963 826 977Q829 990 834 1004Q838 1017 843 1029Q848 1042 852 1055Q856 1067 857 1079Q859 1091 860 1103Q861 1115 863 1128Q864 1140 867 1152Q870 1165 873 1178Q875 1192 877 1205Q878 1219 879 1233Q880 1247 881 1261Q882 1275 884 1288Q885 1301 889 1313Q893 1324 900 1333Q907 1341 917 1346Q928 1351 940 1356Q952 1360 965 1364Q978 1368 991 1372Q1004 1376 1018 1379Q1031 1382 1045 1384Q1058 1386 1072 1388Q1085 1390 1098 1391Q1110 1391 1123 1391Q1136 1390 1148 1389Q1161 1387 1174 1387Q1187 1386 1200 1384Q1213 1382 1226 1378Q1238 1374 1250 1369Q1262 1363 1274 1357Q1285 1351 1295 1344Q1304 1336 1310 1327Q1315 1317 1314 1306Q1313 1295 1306 1286Q1300 1276 1290 1269Q1280 1262 1267 1256Q1255 1251 1243 1246Q1230 1241 1220 1234Q1209 1227 1201 1217Q1194 1207 1188 1195Q1183 1183 1180 1170Q1176 1157 1174 1143Q1172 1130 1172 1116Q1172 1103 1174 1089Q1176 1075 1180 1062Q1183 1049 1187 1035Q1190 1022 1193 1008Q1196 994 1197 981Q1199 967 1200 953Q1201 939 1202 925Q1202 911 1202 897Q1202 883 1201 869Q1201 855 1200 841Q1199 827 1197 813Q1196 799 1194 785Q1193 771 1191 758Q1190 744 1188 730Q1187 716 1185 702Q1184 688 1182 674Q1181 660 1179 647Q1177 633 1175 619Q1173 606 1171 593Q1169 579 1168 565Q1168 552 1169 538Q1169 524 1171 510Q1173 496 1175 483Q1177 469 1179 455Q1181 441 1183 427Q1185 413 1186 399Q1188 386 1188 372Q1189 358 1189 344Q1188 330 1187 316Q1186 302 1183 288Q1181 275 1179 261Q1176 247 1175 233Q1173 220 1173 206Q1174 193 1177 180Q1180 168 1187 158Q1193 148 1204 142Q1214 136 1227 134Q1240 131 1253 130Q1266 129 1280 127Q1293 125 1303 121Q1314 116 1321 108Q1328 100 1329 90Q1330 80 1329 75ZM400 1066Q403 1068 403 1076Q402 1084 399 1091Q396 1098 393 1099Q389 1100 388 1094Q387 1088 388 1080Q390 1072 394 1067Q397 1063 400 1066ZM736 256Q735 257 730 258Q724 260 719 256Q713 253 713 248Q712 243 717 241Q722 239 727 242Q733 245 735 250Q736 255 736 256Z",
    ],
    N: [
      1286,
      "M1207 1323Q1207 1318 1204 1310Q1201 1303 1195 1299Q1188 1295 1182 1292Q1176 1290 1169 1285Q1163 1280 1154 1274Q1146 1268 1135 1263Q1125 1258 1113 1253Q1102 1248 1092 1241Q1083 1234 1077 1223Q1071 1213 1068 1200Q1065 1188 1063 1174Q1062 1160 1062 1146Q1061 1132 1061 1119Q1061 1105 1061 1091Q1062 1077 1062 1063Q1063 1049 1064 1035Q1065 1021 1066 1007Q1067 993 1067 979Q1068 965 1068 951Q1068 937 1067 923Q1067 909 1066 895Q1065 881 1065 867Q1065 853 1066 840Q1067 826 1069 812Q1070 799 1070 786Q1070 773 1069 760Q1067 747 1065 734Q1063 721 1063 708Q1063 695 1065 681Q1066 668 1067 654Q1068 640 1068 626Q1069 612 1068 599Q1067 585 1065 571Q1064 557 1062 543Q1060 529 1059 515Q1057 501 1055 487Q1053 473 1052 460Q1050 446 1049 432Q1048 418 1048 404Q1048 390 1048 376Q1049 362 1050 348Q1052 334 1054 321Q1057 307 1059 294Q1061 281 1062 267Q1063 254 1064 242Q1065 229 1068 216Q1070 203 1073 190Q1076 177 1078 163Q1080 149 1081 136Q1081 122 1080 109Q1078 95 1074 82Q1070 70 1063 59Q1056 47 1046 38Q1037 28 1025 21Q1014 14 1001 9Q989 4 976 2Q963 0 950 2Q937 4 925 10Q914 15 903 24Q893 33 885 43Q876 54 869 66Q862 77 855 90Q849 102 843 115Q837 127 831 140Q825 153 819 166Q813 178 808 191Q802 204 797 217Q791 230 785 242Q779 254 772 266Q765 278 757 290Q749 301 742 313Q735 325 730 338Q724 350 720 363Q716 377 713 390Q709 404 706 417Q702 431 698 444Q695 458 690 471Q686 484 681 497Q676 511 671 524Q667 537 661 550Q656 563 651 576Q646 589 640 601Q634 614 628 627Q622 639 617 652Q611 665 606 678Q602 691 597 704Q593 718 589 731Q584 744 579 757Q573 769 567 782Q560 794 554 806Q547 819 540 831Q533 843 527 856Q521 868 516 881Q511 894 507 907Q502 920 498 933Q493 946 487 958Q481 970 473 979Q466 988 457 992Q448 996 439 993Q431 989 425 980Q419 971 416 958Q413 946 411 932Q410 919 410 905Q410 891 410 877Q410 863 410 849Q409 836 408 822Q408 809 408 795Q408 782 409 769Q409 755 410 742Q411 728 411 715Q412 701 412 687Q413 673 413 659Q413 645 413 631Q412 617 410 604Q407 591 403 578Q398 566 393 556Q387 546 383 537Q379 529 380 521Q381 514 385 505Q389 496 395 486Q400 475 405 463Q410 451 414 439Q418 426 419 413Q421 400 422 386Q423 373 424 359Q425 345 426 331Q427 318 427 304Q427 291 426 278Q425 264 423 252Q421 239 421 226Q420 213 422 201Q424 189 429 179Q435 169 443 160Q451 151 461 143Q471 135 482 129Q492 124 504 122Q516 120 529 119Q541 119 553 116Q564 113 573 107Q582 100 587 89Q592 78 593 66Q593 54 589 42Q585 31 578 21Q570 11 561 3Q552 -4 542 -9Q532 -13 521 -14Q510 -16 498 -16Q485 -15 472 -16Q458 -16 445 -17Q431 -19 417 -21Q403 -23 390 -24Q376 -26 362 -26Q348 -26 334 -26Q320 -25 306 -25Q292 -24 279 -24Q265 -24 251 -24Q237 -24 223 -24Q210 -23 196 -21Q182 -18 169 -14Q156 -10 144 -4Q132 2 122 10Q111 18 105 28Q98 38 97 49Q96 60 99 72Q103 83 112 93Q120 102 131 109Q142 116 154 120Q167 124 181 127Q194 129 208 131Q221 133 234 137Q246 141 255 147Q265 154 271 164Q276 174 279 187Q282 199 283 212Q285 226 287 240Q289 253 291 267Q293 281 295 295Q296 309 296 323Q296 336 295 350Q294 364 293 378Q291 392 290 406Q288 420 287 434Q286 448 286 462Q285 476 285 490Q285 504 285 518Q285 532 285 546Q285 560 285 574Q285 588 285 602Q284 616 283 630Q282 643 281 657Q279 671 278 685Q276 699 275 713Q273 727 272 741Q271 755 270 769Q269 783 269 797Q268 811 268 825Q268 839 267 853Q267 867 267 881Q266 895 266 909Q265 923 264 937Q262 951 261 964Q259 978 258 992Q256 1006 255 1020Q254 1034 253 1048Q252 1062 252 1076Q251 1090 250 1103Q249 1117 247 1130Q244 1143 238 1155Q233 1166 224 1175Q215 1183 204 1189Q192 1195 180 1200Q167 1205 156 1212Q144 1219 135 1228Q125 1237 117 1248Q110 1259 105 1272Q100 1284 98 1297Q96 1311 96 1324Q97 1338 100 1351Q103 1363 110 1375Q116 1386 125 1395Q135 1404 146 1410Q158 1416 171 1419Q184 1423 198 1424Q212 1426 226 1427Q239 1427 253 1427Q267 1427 281 1427Q295 1426 309 1425Q323 1424 337 1422Q351 1420 364 1417Q378 1414 391 1410Q404 1406 417 1400Q430 1394 441 1387Q452 1379 462 1370Q472 1361 480 1350Q489 1339 495 1327Q502 1315 508 1302Q513 1289 518 1276Q523 1263 528 1250Q533 1237 538 1224Q543 1211 548 1198Q553 1185 558 1172Q563 1159 568 1146Q573 1133 579 1121Q585 1108 592 1096Q599 1085 605 1073Q611 1061 616 1048Q621 1035 624 1022Q628 1008 630 994Q633 981 635 967Q638 953 641 940Q645 926 649 913Q654 900 660 888Q665 875 670 862Q675 849 679 836Q683 823 686 809Q689 796 691 782Q694 769 698 755Q702 742 708 730Q714 718 722 706Q729 694 737 683Q745 671 752 660Q760 648 766 635Q772 623 778 610Q783 598 788 585Q794 573 799 560Q804 548 808 537Q812 525 813 513Q815 501 816 488Q818 475 820 462Q823 449 828 436Q833 423 839 411Q846 399 853 388Q861 377 869 366Q877 356 884 345Q891 334 897 322Q902 310 907 299Q912 287 918 279Q924 271 931 270Q938 268 944 274Q950 280 954 291Q958 302 961 315Q963 328 963 341Q963 354 962 368Q961 381 961 394Q960 408 960 421Q960 434 961 447Q961 459 961 471Q962 483 963 495Q963 507 963 519Q963 532 961 545Q959 559 955 572Q952 586 949 599Q946 613 943 627Q940 640 939 654Q937 668 938 681Q938 695 940 708Q942 722 943 735Q945 748 945 761Q946 775 946 788Q946 801 947 815Q947 828 947 841Q947 854 945 867Q943 881 939 894Q936 907 932 920Q929 933 927 947Q924 961 924 974Q923 988 922 1002Q922 1016 921 1030Q921 1044 920 1058Q919 1072 918 1086Q916 1100 914 1114Q912 1127 909 1141Q907 1155 904 1168Q901 1182 897 1194Q893 1207 885 1217Q878 1227 868 1234Q858 1241 845 1245Q833 1249 819 1251Q806 1253 792 1255Q778 1257 766 1261Q753 1264 742 1271Q732 1277 724 1287Q717 1297 713 1309Q709 1322 709 1335Q709 1348 712 1360Q715 1372 722 1382Q729 1392 740 1400Q750 1407 763 1413Q775 1418 788 1421Q802 1425 815 1427Q829 1429 843 1430Q857 1431 871 1431Q885 1431 899 1431Q913 1430 927 1429Q941 1427 955 1426Q968 1424 982 1422Q996 1420 1010 1417Q1023 1415 1037 1411Q1050 1407 1062 1403Q1075 1398 1086 1394Q1098 1389 1108 1387Q1119 1385 1130 1384Q1141 1384 1153 1382Q1164 1381 1174 1375Q1185 1370 1192 1360Q1200 1351 1204 1340Q1207 1329 1207 1323Z",
    ],
    O: [
      1263,
      "M1173 685Q1172 671 1171 658Q1170 645 1168 631Q1166 618 1163 604Q1160 590 1158 577Q1155 563 1153 549Q1152 535 1151 522Q1150 508 1148 494Q1147 480 1145 467Q1143 453 1139 440Q1136 426 1132 413Q1128 400 1125 386Q1122 373 1119 359Q1117 346 1114 332Q1112 318 1108 305Q1105 292 1101 279Q1097 266 1091 255Q1085 243 1077 234Q1069 224 1060 215Q1051 206 1042 197Q1034 188 1024 181Q1015 173 1005 170Q994 166 985 164Q975 162 969 159Q963 156 963 150Q964 144 970 138Q976 132 983 127Q991 122 994 116Q997 110 994 102Q991 94 983 85Q975 76 965 68Q955 59 944 50Q933 42 922 34Q910 26 898 19Q887 12 874 6Q862 1 849 -5Q836 -11 824 -17Q812 -24 800 -31Q788 -37 776 -43Q763 -48 750 -52Q737 -56 723 -57Q710 -59 696 -59Q682 -60 668 -60Q654 -60 640 -59Q626 -58 612 -57Q598 -56 584 -55Q570 -53 556 -51Q543 -49 529 -46Q516 -42 503 -38Q490 -33 477 -27Q464 -22 452 -16Q439 -10 426 -4Q414 2 402 8Q390 15 379 23Q369 31 360 41Q351 50 343 60Q335 70 325 78Q315 86 305 93Q295 100 286 108Q276 117 268 127Q260 137 251 147Q243 158 234 168Q226 179 218 190Q210 201 204 214Q198 226 194 239Q190 252 186 265Q183 279 178 292Q174 305 170 319Q165 332 161 345Q156 358 152 372Q148 385 145 398Q142 412 141 426Q139 439 139 453Q139 466 138 480Q137 493 135 506Q132 519 128 532Q125 545 121 558Q117 571 114 585Q111 598 110 612Q108 626 107 640Q106 654 105 668Q105 682 104 696Q104 710 103 723Q102 737 101 751Q99 764 98 778Q96 791 96 805Q95 818 96 831Q97 845 97 857Q98 870 99 882Q99 893 101 905Q102 917 105 930Q108 943 111 956Q114 969 117 983Q121 997 124 1010Q127 1024 131 1037Q135 1051 139 1064Q143 1078 147 1091Q151 1104 155 1118Q159 1131 164 1144Q168 1157 173 1171Q178 1184 184 1196Q190 1209 197 1220Q205 1232 213 1243Q222 1254 231 1264Q241 1274 250 1284Q260 1294 270 1304Q279 1314 288 1324Q297 1333 307 1341Q317 1349 328 1356Q340 1362 352 1367Q364 1373 376 1378Q389 1382 402 1386Q414 1389 428 1390Q441 1392 453 1393Q466 1394 477 1396Q489 1398 500 1400Q511 1401 523 1403Q535 1405 547 1408Q560 1410 573 1414Q586 1417 600 1420Q613 1424 627 1427Q641 1430 654 1432Q668 1434 682 1434Q696 1435 710 1435Q724 1434 738 1433Q751 1431 765 1429Q779 1426 792 1423Q806 1420 819 1415Q832 1411 845 1405Q858 1400 869 1393Q881 1385 892 1377Q903 1368 912 1358Q922 1349 931 1338Q941 1328 950 1318Q960 1308 970 1299Q980 1289 989 1279Q999 1269 1007 1258Q1016 1247 1023 1235Q1031 1224 1039 1212Q1047 1201 1055 1190Q1063 1178 1071 1167Q1079 1156 1085 1144Q1092 1131 1096 1118Q1101 1106 1104 1092Q1106 1079 1107 1065Q1108 1051 1109 1037Q1109 1024 1111 1010Q1113 997 1116 984Q1120 970 1124 957Q1128 944 1132 931Q1136 917 1139 904Q1142 890 1145 876Q1148 863 1151 849Q1154 835 1157 822Q1159 808 1162 794Q1165 780 1167 767Q1169 753 1170 739Q1171 725 1172 712Q1173 698 1173 685ZM1010 672Q1010 680 1010 694Q1009 708 1008 722Q1008 736 1006 750Q1005 764 1003 778Q1001 791 999 805Q997 819 994 833Q992 847 989 860Q987 874 984 888Q981 901 977 915Q973 928 969 941Q964 955 960 968Q955 981 950 994Q946 1008 942 1021Q937 1034 933 1047Q929 1061 925 1074Q920 1087 915 1100Q910 1113 903 1124Q896 1136 887 1146Q878 1156 867 1164Q856 1172 844 1178Q832 1185 819 1190Q806 1195 793 1199Q779 1203 766 1206Q752 1209 738 1212Q725 1214 711 1216Q697 1219 684 1220Q670 1222 658 1223Q646 1224 636 1224Q625 1225 615 1225Q605 1226 593 1226Q582 1227 568 1227Q555 1227 541 1227Q528 1226 514 1224Q501 1222 488 1218Q475 1213 463 1207Q452 1200 440 1192Q429 1184 418 1175Q408 1166 398 1156Q388 1147 379 1136Q370 1125 362 1114Q354 1103 345 1092Q337 1081 330 1070Q323 1058 318 1046Q312 1033 309 1020Q305 1007 302 993Q299 980 297 966Q295 952 294 938Q292 924 291 910Q290 897 288 883Q286 869 283 855Q280 842 277 828Q274 815 271 801Q269 788 268 775Q267 762 266 749Q266 736 265 724Q264 711 263 698Q262 685 262 671Q261 658 262 644Q262 630 263 616Q265 602 267 589Q269 575 272 562Q274 548 276 535Q278 521 279 508Q280 494 281 481Q282 468 286 456Q290 443 295 431Q301 419 308 407Q314 396 322 385Q329 375 338 367Q347 359 356 351Q366 343 373 334Q381 324 388 313Q395 302 402 291Q410 280 419 270Q428 260 438 251Q449 242 460 234Q471 226 482 218Q493 210 505 203Q517 196 528 188Q540 181 552 174Q564 166 576 160Q588 153 601 149Q614 144 627 141Q641 138 654 136Q668 135 682 135Q696 135 709 137Q722 140 735 144Q748 148 761 154Q773 159 786 164Q799 169 811 173Q823 177 834 182Q846 187 856 194Q866 202 875 211Q885 221 894 231Q903 241 912 252Q921 262 929 274Q937 285 944 297Q951 309 956 322Q961 334 965 348Q969 361 973 374Q976 388 979 401Q983 415 986 428Q990 442 992 456Q995 469 996 483Q998 497 999 511Q1000 525 1001 539Q1002 553 1003 567Q1004 581 1005 594Q1006 608 1007 622Q1008 636 1009 650Q1010 664 1010 672Z",
    ],
    P: [
      1133,
      "M1078 1035Q1078 1029 1078 1016Q1077 1002 1076 989Q1075 975 1074 961Q1072 947 1069 934Q1067 920 1063 907Q1059 894 1054 881Q1048 868 1042 856Q1035 844 1028 832Q1020 820 1013 808Q1006 796 998 785Q991 773 982 762Q974 752 964 742Q954 733 943 724Q932 716 920 709Q908 701 896 694Q884 687 872 680Q860 673 848 666Q835 660 823 654Q810 648 797 643Q784 638 771 634Q757 630 744 627Q730 623 717 621Q703 619 689 618Q675 616 662 617Q648 617 634 619Q621 621 607 623Q593 624 580 625Q566 626 552 625Q538 625 524 623Q511 621 497 618Q484 615 470 611Q457 607 445 602Q432 597 422 591Q412 586 407 580Q402 575 403 569Q404 563 408 556Q411 549 414 538Q417 528 418 515Q418 502 417 488Q416 475 414 461Q413 447 412 433Q411 419 411 405Q410 391 410 377Q410 363 409 349Q409 335 409 321Q409 307 410 293Q410 279 412 265Q413 252 416 238Q419 225 424 213Q430 202 439 192Q447 182 458 176Q470 169 482 164Q494 158 507 154Q519 149 529 142Q539 136 547 128Q555 120 563 110Q570 100 575 90Q581 79 582 68Q584 57 580 46Q576 35 568 26Q560 17 549 11Q539 5 526 1Q513 -2 499 -3Q486 -4 472 -5Q458 -5 444 -5Q430 -6 416 -6Q402 -6 388 -5Q374 -5 360 -5Q346 -5 332 -6Q318 -6 304 -7Q290 -7 276 -8Q262 -9 248 -11Q234 -13 221 -15Q207 -17 193 -18Q179 -19 166 -19Q153 -18 141 -14Q130 -10 121 -2Q113 7 108 18Q104 29 103 42Q103 55 106 67Q110 80 117 91Q124 102 133 111Q143 120 155 128Q166 135 179 141Q191 147 204 153Q216 159 227 165Q239 172 247 181Q255 190 259 201Q263 212 265 225Q266 237 268 251Q269 264 270 278Q272 292 272 305Q273 319 272 332Q272 346 270 359Q268 373 266 386Q264 400 263 414Q262 427 262 441Q262 455 263 469Q263 483 264 497Q266 511 267 525Q268 539 268 553Q269 567 269 581Q268 595 268 609Q267 622 266 636Q265 650 265 663Q264 677 264 690Q263 703 264 717Q264 730 264 744Q265 758 264 771Q263 785 261 799Q259 813 257 826Q255 840 252 854Q250 868 249 881Q248 895 248 909Q249 923 251 936Q253 950 255 964Q258 977 260 991Q261 1005 262 1019Q262 1032 261 1046Q260 1060 258 1074Q257 1088 257 1101Q256 1115 258 1128Q259 1141 264 1153Q269 1164 276 1174Q283 1184 287 1193Q292 1201 291 1207Q290 1213 283 1216Q276 1219 265 1221Q255 1223 245 1227Q234 1231 224 1238Q215 1246 204 1253Q194 1260 183 1265Q171 1270 160 1274Q148 1277 138 1282Q129 1287 122 1295Q115 1303 111 1313Q107 1322 105 1331Q104 1340 107 1347Q110 1354 118 1360Q126 1366 138 1370Q150 1375 163 1378Q177 1382 190 1384Q204 1387 218 1389Q232 1391 245 1393Q259 1395 273 1396Q287 1397 301 1398Q315 1398 328 1398Q342 1398 356 1398Q370 1399 383 1400Q396 1401 410 1402Q423 1403 436 1402Q449 1401 463 1400Q476 1399 490 1399Q504 1399 518 1399Q532 1400 546 1401Q560 1402 574 1402Q588 1402 601 1402Q615 1401 629 1400Q643 1398 657 1395Q670 1393 684 1389Q697 1385 711 1381Q724 1377 737 1372Q750 1368 764 1363Q777 1359 790 1354Q803 1350 817 1345Q830 1341 843 1337Q857 1333 869 1328Q882 1323 894 1316Q906 1310 917 1302Q928 1293 939 1284Q949 1275 959 1265Q968 1255 977 1244Q985 1233 994 1222Q1002 1210 1010 1199Q1018 1188 1027 1178Q1036 1167 1044 1156Q1052 1145 1058 1133Q1064 1121 1068 1108Q1072 1095 1074 1081Q1076 1068 1077 1054Q1078 1041 1078 1035ZM912 968Q912 970 912 984Q911 998 910 1012Q908 1026 905 1039Q903 1053 899 1066Q895 1079 889 1092Q884 1105 878 1117Q871 1130 863 1141Q856 1153 847 1163Q838 1174 827 1183Q817 1192 806 1201Q795 1209 783 1216Q771 1223 758 1228Q746 1234 733 1238Q719 1243 706 1246Q692 1249 679 1251Q665 1253 651 1254Q637 1255 623 1255Q609 1255 595 1255Q581 1255 567 1255Q553 1254 539 1253Q525 1252 511 1251Q497 1250 484 1248Q470 1246 457 1242Q443 1239 431 1233Q419 1228 409 1220Q400 1211 393 1201Q386 1190 383 1178Q381 1166 382 1154Q384 1141 388 1129Q392 1116 395 1104Q398 1092 398 1081Q398 1069 398 1058Q397 1046 397 1034Q398 1022 398 1009Q399 997 398 984Q396 972 392 960Q389 948 386 937Q383 925 384 914Q385 902 390 890Q395 878 402 866Q409 855 417 843Q424 832 433 822Q441 811 451 803Q460 795 472 791Q484 786 497 784Q510 783 523 783Q537 783 551 783Q565 783 579 784Q593 785 607 786Q621 787 635 788Q649 789 663 790Q677 791 691 793Q704 795 717 798Q731 802 743 807Q755 812 768 817Q780 823 792 827Q805 832 818 836Q830 840 843 846Q855 851 865 859Q876 867 884 878Q892 888 897 901Q903 913 906 926Q909 939 910 953Q912 967 912 968Z",
    ],
    R: [
      1304,
      "M1273 171Q1273 158 1271 145Q1269 132 1266 120Q1262 107 1257 95Q1253 83 1248 73Q1243 62 1237 54Q1231 45 1224 38Q1217 30 1209 23Q1201 16 1191 10Q1181 4 1169 0Q1157 -5 1143 -7Q1130 -10 1116 -11Q1103 -12 1089 -11Q1075 -10 1062 -7Q1048 -5 1035 -1Q1021 3 1008 7Q995 12 982 17Q969 22 957 29Q945 36 935 44Q924 52 915 63Q907 73 900 85Q894 97 889 110Q884 123 880 136Q876 150 873 163Q870 177 868 191Q866 205 863 218Q861 232 859 246Q856 260 854 273Q851 287 850 300Q849 314 849 327Q849 340 850 353Q851 366 850 379Q850 393 849 406Q848 420 847 433Q846 447 845 461Q844 475 842 489Q841 502 838 516Q835 529 830 542Q825 555 818 567Q812 580 804 591Q797 603 788 613Q780 624 770 632Q761 640 749 645Q738 650 725 652Q712 654 698 655Q685 656 671 656Q657 656 643 656Q629 656 615 655Q601 654 587 654Q573 653 560 653Q546 653 532 654Q518 654 505 653Q491 653 478 649Q466 646 454 639Q443 632 434 623Q425 613 420 602Q414 590 411 577Q408 564 406 550Q405 536 405 522Q404 508 403 494Q402 480 401 467Q400 453 399 439Q397 425 396 411Q394 397 392 383Q390 369 389 355Q388 342 388 328Q388 314 390 301Q392 287 397 275Q402 262 409 251Q417 240 426 230Q436 221 447 213Q459 206 471 199Q483 193 496 187Q509 182 521 176Q534 170 546 163Q558 157 568 148Q578 140 584 129Q591 119 593 107Q594 95 591 83Q588 71 581 60Q574 49 565 40Q555 31 543 24Q532 18 519 13Q506 8 492 5Q479 2 465 0Q451 -2 437 -4Q424 -5 410 -5Q396 -5 382 -4Q368 -3 354 -1Q340 0 326 2Q313 3 299 3Q285 4 271 3Q257 2 243 0Q229 -2 216 -4Q202 -7 188 -9Q174 -11 160 -12Q147 -14 133 -13Q119 -13 106 -11Q92 -9 81 -4Q69 2 60 10Q51 18 46 28Q42 39 43 50Q44 61 51 71Q58 81 68 88Q79 95 91 101Q103 106 116 110Q129 114 142 119Q154 124 167 129Q179 134 191 139Q203 144 214 150Q225 157 233 166Q242 176 248 188Q253 199 257 213Q260 226 262 240Q264 253 265 267Q267 281 268 295Q270 309 271 323Q272 336 272 350Q272 364 271 378Q270 392 268 406Q266 420 264 433Q262 447 261 461Q260 475 260 489Q260 503 260 517Q261 531 262 545Q263 559 264 573Q266 587 267 601Q268 614 268 628Q269 642 269 656Q269 670 269 684Q270 698 270 712Q270 726 271 740Q271 754 272 768Q273 782 274 796Q275 810 277 824Q278 838 279 852Q281 866 282 880Q283 894 284 908Q285 922 285 936Q286 950 286 964Q286 978 286 992Q286 1006 285 1020Q284 1034 283 1047Q282 1061 281 1075Q279 1089 278 1103Q276 1117 274 1131Q272 1145 269 1158Q266 1172 263 1185Q259 1199 253 1211Q248 1224 241 1235Q233 1246 224 1255Q214 1264 203 1270Q191 1277 179 1281Q167 1286 157 1292Q147 1298 139 1307Q132 1316 130 1328Q127 1339 129 1352Q130 1364 136 1375Q142 1386 152 1394Q161 1402 173 1407Q186 1413 199 1415Q212 1418 226 1420Q240 1421 254 1422Q268 1423 282 1424Q295 1425 309 1427Q323 1429 337 1431Q351 1433 365 1435Q378 1436 392 1436Q406 1436 420 1435Q434 1434 448 1432Q461 1430 475 1428Q489 1426 503 1424Q517 1422 531 1422Q545 1421 558 1421Q572 1422 586 1423Q600 1425 614 1427Q627 1430 641 1433Q655 1435 668 1438Q682 1440 696 1441Q710 1442 723 1441Q737 1440 751 1438Q765 1436 779 1434Q792 1431 806 1429Q820 1427 834 1425Q848 1422 861 1420Q875 1418 889 1414Q902 1411 915 1406Q928 1402 940 1396Q953 1389 964 1382Q975 1374 984 1364Q994 1354 1001 1343Q1009 1332 1015 1319Q1022 1307 1028 1295Q1035 1283 1042 1272Q1049 1260 1057 1249Q1064 1238 1070 1227Q1076 1216 1080 1205Q1084 1194 1088 1183Q1092 1172 1097 1160Q1102 1149 1105 1137Q1108 1125 1109 1114Q1110 1102 1110 1091Q1110 1080 1112 1069Q1113 1059 1115 1047Q1117 1036 1118 1023Q1119 1010 1119 996Q1119 983 1118 969Q1117 955 1115 941Q1113 927 1110 914Q1107 901 1101 889Q1096 876 1088 866Q1080 855 1070 846Q1060 837 1050 828Q1040 820 1030 810Q1021 800 1013 789Q1005 778 997 767Q989 756 981 744Q973 733 966 721Q959 709 955 697Q951 685 950 671Q949 658 951 645Q954 632 958 619Q963 606 968 593Q973 580 978 567Q983 554 987 541Q991 528 994 514Q997 500 999 486Q1001 473 1003 459Q1004 445 1005 431Q1007 417 1008 403Q1009 389 1011 375Q1012 361 1015 348Q1017 334 1020 320Q1024 307 1028 293Q1032 280 1037 267Q1042 254 1048 242Q1054 230 1061 220Q1069 210 1078 204Q1087 199 1096 200Q1105 201 1114 208Q1122 215 1130 226Q1137 236 1145 246Q1153 257 1163 263Q1172 270 1184 272Q1195 274 1207 271Q1219 269 1230 262Q1241 255 1249 245Q1257 235 1262 223Q1268 211 1270 198Q1273 185 1273 171ZM971 1076Q972 1079 970 1092Q969 1105 965 1118Q962 1131 956 1144Q950 1156 943 1168Q936 1179 928 1189Q919 1199 909 1207Q899 1215 888 1222Q877 1229 866 1237Q855 1244 843 1250Q831 1256 818 1261Q805 1266 792 1269Q778 1273 765 1274Q751 1276 738 1276Q724 1275 710 1274Q697 1273 683 1273Q669 1273 656 1273Q642 1274 628 1275Q614 1276 600 1276Q586 1276 573 1275Q559 1274 545 1272Q531 1269 518 1266Q504 1263 491 1259Q478 1255 466 1249Q453 1243 443 1235Q433 1227 426 1216Q418 1205 414 1193Q411 1180 409 1167Q408 1153 409 1140Q410 1126 411 1112Q413 1098 414 1084Q415 1070 414 1057Q414 1043 412 1029Q409 1016 406 1002Q403 989 400 975Q397 962 396 948Q395 935 396 921Q397 908 401 895Q405 883 412 872Q420 862 430 855Q440 847 452 844Q465 841 478 841Q491 841 504 842Q518 843 531 844Q545 844 558 841Q571 839 584 835Q596 831 609 828Q622 825 636 825Q649 825 662 828Q675 831 688 835Q701 839 715 844Q728 849 741 853Q754 857 768 860Q782 863 795 866Q808 869 821 873Q834 877 846 883Q858 889 868 898Q879 906 888 916Q898 926 906 937Q914 949 922 960Q930 972 937 984Q944 996 950 1008Q957 1021 961 1033Q966 1046 969 1059Q971 1072 971 1076Z",
    ],
    S: [
      1206,
      "M1116 508Q1117 497 1117 484Q1117 470 1117 457Q1116 443 1115 429Q1114 415 1112 401Q1111 387 1109 374Q1108 361 1105 349Q1103 337 1099 328Q1094 320 1087 315Q1080 311 1072 307Q1065 303 1061 297Q1057 291 1059 285Q1061 278 1065 270Q1069 263 1071 255Q1072 246 1068 236Q1064 226 1056 216Q1049 205 1040 194Q1031 184 1022 173Q1013 163 1003 154Q994 144 984 137Q973 130 963 126Q952 121 942 117Q933 112 925 105Q917 97 909 89Q901 81 890 74Q880 67 868 61Q856 56 843 51Q830 47 816 42Q803 38 790 34Q776 29 763 25Q750 20 737 16Q724 11 710 6Q697 2 684 -3Q671 -7 657 -10Q644 -14 630 -16Q616 -19 602 -21Q589 -22 575 -22Q561 -23 547 -22Q533 -21 519 -19Q506 -16 492 -13Q479 -10 465 -6Q452 -2 438 2Q425 6 412 10Q398 14 385 18Q371 21 357 23Q344 25 330 26Q316 27 303 25Q289 24 277 20Q264 16 252 12Q240 8 229 5Q218 3 207 6Q195 8 185 15Q174 22 165 31Q156 41 148 52Q140 64 135 76Q129 89 125 102Q120 115 118 129Q115 142 115 156Q114 170 114 184Q114 198 115 211Q115 225 115 239Q115 253 114 267Q113 281 112 295Q111 309 111 322Q110 336 111 350Q112 364 113 377Q113 391 113 405Q113 418 113 431Q113 445 114 458Q114 471 115 485Q117 498 118 512Q119 525 121 538Q123 550 128 560Q133 569 141 573Q149 576 158 573Q168 570 177 562Q186 553 194 543Q202 532 208 519Q215 507 221 495Q226 482 230 469Q235 456 237 443Q240 430 241 418Q242 405 242 393Q242 381 243 368Q243 355 244 342Q245 328 247 316Q249 303 254 291Q259 279 267 270Q276 260 286 253Q297 245 307 238Q318 231 329 222Q339 214 349 205Q359 195 369 186Q379 177 390 168Q401 160 413 154Q425 147 438 143Q451 138 464 135Q478 132 491 130Q505 128 519 127Q533 125 547 124Q561 123 575 123Q589 123 603 123Q617 124 630 126Q644 128 657 132Q671 135 684 140Q697 145 709 151Q721 158 733 165Q745 172 757 180Q768 188 780 196Q791 204 802 212Q814 220 826 228Q837 236 849 243Q861 251 872 259Q883 267 894 276Q904 285 914 295Q924 305 932 316Q941 327 948 338Q955 350 959 362Q963 374 965 387Q966 401 966 414Q966 428 965 442Q964 456 963 470Q961 484 959 497Q957 511 953 523Q948 536 941 547Q934 558 925 568Q915 577 904 585Q893 594 881 602Q870 609 858 617Q847 625 835 631Q823 638 810 643Q798 648 784 650Q771 653 757 655Q743 657 729 659Q716 661 702 664Q689 666 676 669Q663 672 650 673Q637 674 623 675Q610 676 597 677Q583 679 570 682Q556 684 543 688Q529 691 516 695Q502 698 489 701Q475 704 461 707Q448 710 435 714Q422 718 409 724Q396 730 384 736Q372 743 359 749Q347 755 335 762Q322 768 310 774Q299 781 288 789Q278 797 269 806Q260 816 252 826Q243 837 234 847Q225 857 216 867Q208 877 201 889Q194 900 188 913Q183 926 178 939Q174 952 169 965Q165 979 162 992Q159 1006 156 1019Q154 1033 154 1046Q154 1060 156 1073Q158 1086 162 1099Q166 1111 170 1123Q174 1134 177 1145Q180 1157 183 1168Q186 1180 191 1191Q196 1203 204 1214Q211 1226 220 1236Q229 1247 239 1256Q249 1266 260 1275Q270 1284 281 1293Q291 1302 302 1311Q313 1320 323 1328Q334 1336 346 1342Q357 1348 370 1352Q382 1356 395 1360Q407 1363 419 1368Q432 1372 444 1376Q457 1379 470 1381Q484 1383 497 1384Q511 1384 525 1384Q539 1384 553 1385Q567 1385 581 1385Q595 1385 609 1385Q623 1386 637 1386Q651 1386 665 1386Q679 1386 693 1385Q707 1385 721 1384Q735 1383 749 1381Q763 1380 776 1378Q790 1376 804 1375Q817 1374 830 1376Q842 1378 854 1383Q866 1387 877 1393Q888 1398 900 1400Q912 1403 924 1401Q937 1400 948 1395Q959 1390 967 1382Q975 1374 980 1363Q985 1352 989 1340Q992 1327 996 1314Q1000 1301 1003 1288Q1007 1274 1010 1261Q1013 1247 1015 1234Q1016 1220 1017 1206Q1018 1193 1019 1180Q1020 1166 1021 1153Q1022 1141 1021 1128Q1021 1115 1020 1101Q1020 1088 1020 1074Q1020 1061 1021 1047Q1021 1033 1021 1019Q1022 1005 1021 991Q1020 977 1017 964Q1015 951 1009 941Q1004 930 995 924Q987 918 977 919Q967 919 957 925Q946 932 938 941Q929 951 923 963Q916 975 911 988Q906 1001 902 1014Q897 1027 892 1040Q887 1053 881 1065Q874 1077 867 1089Q860 1101 853 1113Q845 1125 838 1137Q830 1148 822 1159Q813 1169 803 1178Q793 1186 781 1191Q769 1197 756 1200Q743 1204 729 1207Q716 1210 702 1214Q689 1218 675 1221Q662 1225 648 1228Q635 1231 621 1233Q608 1235 594 1235Q580 1235 566 1233Q553 1232 539 1228Q526 1225 512 1220Q499 1216 486 1211Q473 1205 461 1200Q448 1194 435 1188Q423 1182 411 1176Q398 1169 388 1162Q377 1154 368 1145Q360 1135 354 1123Q349 1111 345 1098Q342 1085 340 1071Q339 1058 339 1044Q339 1030 340 1016Q341 1003 345 989Q348 976 353 963Q359 951 366 939Q373 928 383 918Q392 908 402 899Q413 890 424 881Q435 873 447 866Q459 859 471 852Q484 846 497 842Q510 837 523 834Q537 831 551 830Q564 829 578 828Q592 828 606 828Q620 827 634 826Q648 825 661 823Q675 820 688 817Q702 813 715 810Q729 806 742 803Q756 801 770 800Q783 798 797 798Q811 797 824 796Q838 794 851 790Q864 787 876 781Q889 775 901 769Q913 763 925 756Q937 750 949 743Q961 736 972 728Q983 719 993 710Q1003 700 1012 690Q1021 679 1030 668Q1038 657 1047 647Q1056 636 1064 625Q1072 614 1079 603Q1086 591 1092 579Q1098 567 1103 555Q1107 543 1111 531Q1114 519 1116 508Z",
    ],
    T: [
      1217,
      "M1154 1057Q1154 1043 1153 1030Q1153 1016 1151 1003Q1149 989 1144 977Q1140 964 1133 954Q1126 943 1116 936Q1107 929 1097 927Q1087 925 1079 930Q1070 935 1064 944Q1057 953 1050 962Q1043 971 1036 980Q1028 988 1022 998Q1016 1007 1011 1018Q1007 1030 1003 1043Q999 1056 995 1069Q991 1082 986 1095Q981 1108 977 1121Q973 1135 972 1148Q970 1161 971 1174Q972 1187 976 1200Q980 1213 984 1225Q988 1238 990 1250Q991 1263 988 1275Q985 1286 977 1296Q970 1306 959 1313Q948 1321 936 1326Q923 1331 910 1333Q896 1336 883 1337Q869 1338 855 1336Q841 1335 828 1333Q814 1330 801 1326Q787 1323 774 1318Q761 1314 748 1309Q735 1304 723 1299Q711 1293 702 1286Q693 1279 688 1269Q684 1260 682 1248Q681 1236 680 1222Q680 1209 680 1195Q679 1181 678 1167Q678 1153 677 1139Q677 1125 676 1111Q676 1097 676 1083Q676 1069 677 1055Q678 1041 679 1027Q680 1013 681 999Q683 985 684 971Q686 958 687 944Q689 930 691 916Q692 902 694 888Q695 874 696 860Q697 846 698 832Q698 818 698 804Q698 790 697 777Q695 763 694 749Q692 735 691 722Q690 708 691 695Q692 682 695 669Q698 656 702 643Q706 630 708 616Q710 603 710 590Q710 576 710 562Q710 549 710 536Q709 523 707 512Q705 500 702 490Q699 479 697 469Q695 458 695 445Q694 433 694 420Q695 407 695 394Q696 381 699 368Q702 355 706 343Q711 330 716 317Q720 305 725 292Q729 279 735 267Q741 254 749 244Q757 233 767 225Q778 217 790 212Q802 207 816 205Q829 202 843 201Q857 200 870 198Q884 197 897 194Q911 191 922 186Q934 180 943 172Q951 163 955 152Q959 141 959 129Q959 117 956 105Q953 93 947 84Q941 74 932 67Q923 60 912 56Q901 52 888 51Q875 49 862 49Q848 49 834 49Q821 49 807 48Q793 48 779 47Q765 46 751 44Q737 42 723 41Q709 39 695 37Q682 34 668 32Q654 30 640 28Q626 25 612 23Q599 21 585 19Q571 17 557 15Q543 13 529 11Q516 9 502 8Q488 6 474 5Q460 5 446 4Q432 4 418 4Q404 5 390 6Q376 7 363 10Q349 13 337 18Q325 22 315 30Q305 38 300 49Q294 59 293 71Q292 83 295 94Q299 106 306 115Q313 124 320 132Q328 140 335 147Q342 154 350 160Q358 167 369 172Q379 177 392 180Q405 183 418 185Q432 188 446 190Q459 193 472 197Q485 201 496 208Q506 214 515 224Q524 234 530 246Q536 258 540 271Q544 284 546 297Q547 311 547 325Q547 338 546 352Q545 366 544 380Q542 394 541 408Q540 422 540 436Q539 450 539 464Q539 478 541 491Q542 505 544 518Q546 531 546 544Q547 557 545 570Q544 582 542 595Q540 608 540 622Q539 635 540 648Q541 662 543 676Q544 690 545 704Q546 718 546 731Q546 745 545 759Q544 773 543 787Q541 801 539 815Q537 829 535 842Q533 856 531 870Q529 884 529 898Q528 912 527 926Q527 940 527 954Q527 968 528 982Q528 996 529 1010Q530 1024 531 1038Q532 1052 533 1066Q535 1079 536 1093Q538 1107 539 1121Q541 1135 542 1149Q543 1163 543 1177Q544 1191 544 1205Q544 1219 543 1232Q541 1245 537 1257Q532 1269 525 1279Q517 1289 506 1295Q495 1302 482 1306Q469 1311 455 1314Q442 1317 428 1319Q414 1321 400 1322Q386 1323 373 1324Q359 1324 345 1323Q331 1323 317 1320Q303 1318 290 1315Q277 1311 264 1306Q252 1300 240 1293Q229 1285 219 1276Q210 1266 203 1255Q196 1244 192 1231Q188 1218 186 1205Q185 1191 184 1178Q184 1164 183 1150Q182 1136 181 1123Q180 1109 180 1096Q180 1082 181 1069Q181 1056 181 1042Q182 1029 180 1016Q177 1003 173 990Q169 977 163 965Q158 952 150 942Q143 931 135 924Q126 918 117 918Q107 917 100 923Q93 929 89 939Q86 950 84 962Q82 975 80 988Q77 1001 74 1014Q71 1027 70 1040Q68 1054 67 1067Q67 1081 67 1095Q67 1108 67 1122Q66 1136 64 1150Q62 1163 60 1177Q58 1191 56 1205Q55 1219 55 1232Q55 1246 56 1260Q57 1274 60 1288Q62 1301 66 1315Q69 1328 74 1341Q79 1354 85 1367Q92 1379 100 1390Q108 1401 117 1410Q127 1418 139 1425Q151 1431 164 1433Q177 1436 190 1437Q204 1437 218 1436Q231 1435 245 1434Q259 1433 273 1432Q287 1432 301 1433Q315 1433 329 1435Q343 1436 357 1436Q371 1437 384 1437Q398 1437 412 1435Q426 1434 439 1433Q453 1432 467 1432Q480 1432 494 1432Q507 1432 521 1432Q534 1432 548 1431Q561 1431 575 1430Q589 1430 603 1430Q616 1429 630 1429Q644 1428 658 1429Q672 1429 686 1430Q700 1431 713 1433Q727 1434 741 1436Q755 1437 769 1439Q783 1440 797 1441Q811 1442 825 1443Q839 1444 853 1445Q867 1445 881 1445Q895 1445 909 1444Q923 1444 937 1442Q951 1441 964 1439Q978 1438 992 1435Q1006 1433 1020 1430Q1033 1428 1046 1424Q1060 1420 1072 1415Q1084 1409 1094 1401Q1105 1393 1112 1383Q1120 1372 1125 1360Q1131 1348 1134 1334Q1137 1321 1138 1307Q1140 1293 1141 1279Q1141 1266 1142 1252Q1142 1238 1143 1224Q1143 1210 1144 1196Q1145 1182 1146 1168Q1147 1154 1148 1140Q1150 1126 1151 1112Q1152 1098 1153 1084Q1154 1071 1154 1057Z",
    ],
    U: [
      1273,
      "M1237 1358Q1237 1352 1233 1342Q1229 1333 1220 1325Q1211 1317 1200 1310Q1189 1303 1177 1296Q1165 1289 1153 1282Q1141 1276 1128 1270Q1116 1265 1104 1260Q1092 1255 1081 1248Q1070 1242 1062 1232Q1053 1223 1047 1211Q1042 1199 1037 1187Q1032 1175 1026 1163Q1020 1151 1015 1141Q1009 1131 1007 1121Q1004 1111 1006 1101Q1008 1090 1013 1078Q1018 1067 1021 1054Q1025 1042 1026 1029Q1027 1016 1027 1002Q1026 988 1025 975Q1025 961 1025 947Q1025 933 1027 919Q1028 906 1030 892Q1032 878 1033 865Q1034 851 1034 837Q1033 824 1033 810Q1032 796 1032 782Q1032 769 1033 755Q1035 741 1036 727Q1038 713 1040 699Q1041 685 1043 671Q1044 658 1044 644Q1044 630 1044 616Q1043 602 1041 588Q1039 574 1036 561Q1034 548 1031 535Q1029 522 1028 509Q1028 496 1031 483Q1033 470 1036 457Q1039 444 1041 430Q1043 417 1043 403Q1044 389 1042 375Q1041 362 1038 348Q1036 334 1031 321Q1027 308 1021 296Q1015 284 1008 273Q1000 263 992 254Q984 245 978 236Q973 227 971 217Q968 207 967 195Q965 184 961 172Q956 161 949 150Q941 139 932 129Q923 119 913 109Q904 99 894 89Q884 80 874 71Q863 63 852 56Q840 50 827 44Q815 39 802 33Q789 28 777 22Q764 16 751 11Q738 6 725 1Q712 -3 698 -5Q685 -8 671 -8Q658 -8 644 -6Q630 -5 617 -2Q603 1 589 4Q576 7 562 9Q548 11 535 12Q521 14 507 15Q494 16 481 19Q467 21 455 26Q442 30 429 36Q417 41 404 46Q391 51 379 57Q366 63 355 71Q344 78 334 88Q324 97 315 108Q307 119 300 131Q292 143 286 155Q280 168 275 181Q270 194 266 207Q262 220 259 234Q256 248 254 261Q251 275 250 289Q248 303 246 317Q245 331 244 345Q242 359 241 372Q239 386 238 400Q236 414 233 428Q231 442 228 455Q226 469 223 483Q220 496 219 510Q217 524 218 537Q218 551 219 565Q221 579 223 593Q225 607 226 620Q228 634 230 648Q231 662 232 676Q234 690 234 704Q235 718 235 732Q235 746 235 760Q235 774 234 788Q234 802 233 816Q232 830 231 844Q230 858 229 872Q228 886 228 900Q227 914 226 928Q226 942 226 956Q226 970 227 983Q227 997 229 1011Q230 1025 232 1039Q234 1052 235 1066Q236 1080 234 1093Q233 1107 231 1120Q228 1134 226 1148Q223 1161 221 1175Q219 1189 217 1202Q214 1216 211 1229Q207 1242 201 1254Q195 1265 186 1275Q177 1284 166 1291Q154 1298 142 1304Q129 1310 117 1315Q104 1321 94 1328Q83 1335 75 1344Q68 1352 67 1362Q66 1372 71 1382Q76 1391 86 1399Q96 1406 108 1412Q121 1417 134 1421Q147 1424 161 1426Q174 1428 188 1429Q202 1430 216 1429Q230 1429 244 1428Q257 1428 271 1428Q285 1429 299 1430Q313 1432 327 1434Q341 1435 354 1436Q368 1437 382 1437Q396 1436 410 1434Q423 1432 437 1429Q450 1426 463 1421Q476 1416 488 1410Q500 1404 510 1396Q519 1388 524 1377Q529 1367 528 1355Q528 1343 523 1332Q518 1320 510 1309Q501 1299 492 1289Q482 1279 472 1269Q461 1260 451 1251Q441 1241 431 1232Q421 1222 412 1211Q403 1201 395 1189Q387 1178 381 1166Q375 1154 371 1141Q367 1127 365 1114Q363 1100 362 1086Q362 1073 362 1059Q362 1045 362 1031Q362 1017 361 1003Q361 989 359 975Q358 961 356 947Q355 933 353 919Q352 905 351 891Q350 878 350 864Q351 850 352 836Q354 822 356 808Q358 795 360 781Q362 767 363 754Q363 740 362 726Q362 712 360 699Q359 685 357 672Q355 659 352 647Q349 635 348 626Q348 617 350 610Q353 602 358 594Q363 586 368 575Q372 565 375 552Q378 539 380 525Q383 512 384 498Q386 484 387 470Q387 456 387 443Q387 429 386 415Q385 401 385 387Q385 373 386 360Q388 346 392 334Q396 321 402 309Q408 298 416 286Q423 275 431 264Q438 252 447 242Q455 231 465 222Q476 213 487 205Q498 198 510 191Q522 184 534 176Q545 168 557 160Q568 152 579 144Q590 135 600 127Q610 118 619 110Q628 103 634 97Q641 91 645 89Q649 87 654 88Q658 89 664 92Q670 94 676 94Q682 94 687 89Q692 85 697 80Q702 75 709 75Q715 75 722 80Q729 86 731 94Q734 103 731 110Q728 118 723 124Q717 130 714 136Q710 141 714 148Q717 155 726 162Q735 169 746 175Q758 181 770 188Q782 194 794 201Q805 209 815 218Q825 227 835 238Q844 248 852 259Q860 270 867 281Q874 293 878 305Q883 317 885 331Q887 344 887 357Q887 371 888 385Q888 399 889 413Q890 427 891 441Q893 454 894 468Q895 482 895 496Q896 510 895 524Q894 537 893 551Q892 565 893 579Q893 593 894 607Q895 620 896 634Q896 648 896 662Q896 676 895 690Q894 704 893 718Q892 732 891 746Q891 759 891 773Q891 787 893 801Q894 815 895 829Q897 843 898 857Q899 871 900 885Q901 899 900 913Q900 927 899 941Q899 955 897 968Q896 982 894 996Q892 1010 891 1024Q889 1038 888 1052Q887 1066 887 1079Q887 1093 888 1106Q889 1120 891 1132Q892 1143 891 1153Q891 1163 886 1173Q881 1182 874 1191Q866 1201 857 1210Q849 1220 839 1229Q830 1237 820 1243Q809 1250 797 1255Q785 1259 773 1264Q760 1268 748 1274Q736 1279 726 1286Q716 1292 708 1302Q701 1311 697 1323Q692 1335 690 1348Q688 1361 690 1374Q691 1386 697 1397Q702 1408 712 1416Q721 1424 733 1429Q745 1433 759 1436Q772 1438 786 1439Q800 1439 814 1439Q828 1439 842 1438Q856 1438 869 1438Q883 1438 897 1439Q911 1440 924 1442Q938 1444 951 1446Q965 1447 978 1446Q991 1446 1005 1442Q1018 1439 1031 1435Q1044 1431 1058 1427Q1071 1424 1085 1421Q1098 1419 1112 1418Q1126 1416 1140 1415Q1153 1413 1167 1410Q1180 1407 1193 1402Q1205 1397 1215 1390Q1225 1382 1230 1373Q1236 1364 1237 1358Z",
    ],
    Ç: [
      1186,
      "M701 -155Q700 -167 697 -179Q694 -192 688 -204Q682 -216 674 -226Q666 -237 656 -245Q645 -254 634 -261Q622 -268 610 -273Q597 -279 585 -283Q572 -287 558 -289Q545 -290 532 -290Q518 -289 505 -285Q492 -282 479 -277Q466 -272 453 -266Q441 -260 429 -253Q416 -247 404 -241Q391 -235 378 -229Q365 -224 353 -219Q340 -213 328 -207Q316 -201 306 -193Q296 -185 289 -174Q282 -164 280 -151Q278 -139 281 -127Q283 -115 290 -105Q297 -95 307 -89Q317 -83 329 -81Q341 -80 354 -83Q367 -85 380 -90Q392 -95 405 -101Q418 -106 430 -111Q443 -116 456 -121Q469 -125 483 -128Q496 -131 509 -133Q522 -134 534 -133Q547 -131 557 -126Q568 -121 574 -112Q580 -104 580 -94Q580 -83 574 -73Q569 -62 560 -53Q551 -43 541 -35Q530 -28 518 -21Q506 -15 494 -9Q482 -3 470 3Q458 10 448 18Q437 26 428 36Q419 46 409 55Q400 65 390 73Q379 82 368 89Q357 97 345 105Q334 113 324 122Q313 131 303 140Q293 150 283 160Q274 171 265 181Q256 192 247 203Q239 214 231 225Q223 237 216 249Q209 261 203 273Q198 286 193 298Q187 311 181 323Q175 334 167 344Q159 355 151 364Q143 374 137 384Q131 395 127 408Q124 420 122 434Q121 448 119 461Q118 475 116 489Q114 503 111 517Q109 530 107 544Q104 558 102 572Q100 586 99 600Q98 613 97 627Q97 641 97 655Q97 669 98 683Q99 697 101 711Q102 725 104 739Q106 753 109 766Q111 780 113 794Q115 808 117 822Q119 836 121 849Q122 863 123 877Q125 891 125 905Q126 919 127 933Q127 947 128 961Q129 975 130 989Q131 1003 133 1017Q134 1031 137 1044Q140 1058 144 1071Q148 1085 153 1098Q158 1111 164 1123Q170 1136 177 1148Q183 1160 190 1172Q197 1184 204 1197Q211 1209 218 1221Q224 1233 230 1246Q236 1259 242 1271Q247 1284 254 1296Q260 1308 268 1319Q276 1329 286 1338Q297 1347 308 1354Q320 1362 332 1368Q345 1374 358 1379Q371 1385 384 1389Q397 1394 410 1398Q424 1402 437 1406Q451 1409 464 1413Q478 1416 492 1419Q505 1421 519 1424Q533 1426 547 1427Q561 1429 575 1429Q589 1430 602 1429Q616 1429 630 1427Q644 1425 658 1423Q671 1420 685 1416Q698 1412 711 1408Q725 1404 738 1399Q751 1394 764 1389Q777 1385 791 1381Q804 1377 817 1375Q831 1373 844 1373Q857 1374 869 1378Q881 1382 891 1389Q901 1396 911 1403Q920 1410 930 1415Q940 1419 952 1419Q963 1420 976 1416Q988 1413 999 1406Q1011 1400 1021 1391Q1030 1382 1038 1371Q1046 1360 1051 1347Q1057 1335 1061 1322Q1065 1309 1068 1295Q1071 1282 1073 1268Q1075 1254 1076 1241Q1077 1227 1076 1213Q1075 1199 1073 1185Q1071 1172 1070 1158Q1068 1144 1067 1130Q1066 1116 1066 1102Q1066 1088 1066 1074Q1067 1060 1067 1046Q1067 1032 1067 1018Q1067 1004 1067 990Q1066 976 1065 962Q1064 948 1063 935Q1061 921 1058 907Q1056 894 1052 881Q1048 869 1041 859Q1035 849 1026 843Q1016 838 1006 838Q995 838 985 842Q975 846 964 852Q954 858 945 864Q935 869 930 875Q925 880 925 884Q925 889 928 893Q930 897 930 903Q930 910 925 919Q921 929 915 940Q908 951 901 963Q894 975 886 987Q878 998 870 1010Q863 1022 855 1033Q847 1045 841 1057Q834 1069 827 1081Q821 1094 813 1105Q806 1117 798 1128Q789 1139 779 1148Q769 1157 758 1165Q747 1174 735 1181Q723 1188 711 1195Q698 1201 686 1207Q673 1213 660 1217Q647 1222 633 1225Q620 1229 606 1231Q592 1232 578 1233Q565 1233 551 1232Q537 1231 523 1229Q510 1226 497 1222Q483 1218 470 1213Q457 1208 445 1202Q432 1196 420 1189Q408 1182 396 1175Q385 1167 375 1159Q364 1150 357 1139Q349 1128 344 1116Q339 1104 335 1091Q331 1078 326 1066Q321 1053 315 1041Q309 1030 304 1018Q298 1006 294 993Q290 980 288 967Q286 953 285 939Q284 925 283 911Q283 897 282 883Q281 869 279 856Q278 842 276 828Q274 814 271 800Q269 787 267 773Q266 759 265 745Q264 731 264 717Q264 703 265 689Q265 675 265 661Q266 647 267 633Q267 619 268 605Q268 591 268 577Q269 563 270 549Q270 535 271 521Q273 507 274 494Q276 480 278 466Q281 452 284 439Q287 425 291 412Q295 398 300 385Q305 372 310 359Q316 346 321 333Q326 321 332 308Q337 295 342 282Q348 269 355 257Q361 245 370 234Q378 224 388 215Q398 206 410 199Q421 193 434 190Q447 187 461 186Q474 185 488 185Q502 186 516 185Q530 185 543 185Q557 185 571 186Q585 187 598 190Q612 193 625 197Q637 202 650 208Q662 215 674 221Q686 228 698 234Q711 240 723 245Q736 250 749 255Q761 261 772 268Q784 275 793 285Q802 294 809 306Q815 318 821 330Q827 343 832 356Q837 369 843 382Q848 394 854 407Q861 419 866 431Q872 443 876 456Q881 469 883 482Q885 496 886 509Q887 523 887 537Q887 551 888 565Q889 579 891 592Q892 606 897 617Q901 629 908 637Q915 645 926 648Q936 652 948 653Q960 653 972 653Q985 652 996 649Q1008 646 1019 639Q1029 632 1038 623Q1047 613 1054 602Q1062 590 1068 579Q1074 567 1077 554Q1081 541 1082 528Q1083 514 1082 501Q1082 487 1079 473Q1077 460 1074 446Q1071 433 1067 420Q1062 407 1057 395Q1052 383 1045 374Q1038 364 1029 355Q1021 346 1013 337Q1006 327 1001 315Q995 303 992 289Q988 276 985 263Q982 249 978 236Q974 223 968 212Q962 200 954 190Q945 179 936 170Q926 160 917 150Q907 140 898 130Q889 119 880 110Q871 100 860 92Q849 84 837 78Q825 71 813 66Q800 60 787 55Q774 49 761 43Q749 38 736 32Q724 26 713 19Q702 13 695 6Q688 -1 687 -10Q685 -18 688 -28Q691 -39 694 -51Q697 -63 699 -77Q700 -90 701 -103Q701 -117 701 -131Q702 -144 701 -155Z",
    ],
    Í: [
      1014,
      "M947 1330Q947 1325 944 1314Q940 1303 932 1293Q924 1283 914 1275Q903 1267 891 1262Q879 1256 866 1253Q853 1250 840 1249Q826 1248 813 1247Q799 1247 786 1246Q772 1245 759 1245Q746 1245 735 1246Q723 1248 714 1249Q704 1251 697 1249Q690 1247 683 1241Q676 1235 668 1226Q660 1217 652 1208Q643 1198 636 1188Q628 1177 623 1165Q618 1153 616 1140Q614 1126 613 1113Q613 1099 613 1085Q613 1071 613 1057Q614 1043 613 1029Q613 1015 612 1001Q611 987 609 973Q608 959 607 945Q605 932 604 918Q603 904 601 890Q600 876 598 862Q596 849 596 835Q595 822 597 809Q598 797 600 785Q601 773 602 761Q602 749 601 736Q600 723 599 710Q598 696 598 682Q598 669 599 655Q600 642 602 628Q603 615 604 601Q605 588 604 574Q604 560 604 546Q604 533 604 519Q605 505 606 491Q607 477 608 463Q610 449 611 435Q612 421 613 407Q613 393 614 379Q614 365 613 351Q612 337 611 323Q609 310 608 296Q607 282 606 268Q605 254 606 241Q607 227 611 215Q615 202 622 192Q630 182 640 174Q651 167 663 162Q676 157 689 155Q703 153 716 152Q730 152 744 152Q758 153 772 154Q786 155 800 157Q814 158 828 159Q841 160 855 160Q869 159 882 157Q895 154 906 148Q917 142 926 132Q934 123 939 111Q944 99 945 86Q947 73 945 60Q943 47 939 34Q934 21 927 10Q920 -1 911 -11Q901 -20 890 -27Q878 -34 865 -38Q853 -42 839 -43Q826 -44 812 -44Q798 -43 784 -42Q770 -40 757 -38Q743 -36 729 -35Q715 -33 701 -32Q687 -31 673 -30Q659 -29 645 -29Q631 -29 617 -29Q603 -29 589 -29Q575 -29 561 -29Q547 -30 533 -30Q519 -30 505 -30Q491 -31 477 -31Q463 -31 449 -31Q435 -30 421 -30Q407 -30 393 -30Q379 -30 365 -29Q351 -29 337 -28Q323 -27 310 -26Q296 -25 282 -24Q268 -24 255 -25Q241 -25 227 -27Q214 -30 200 -32Q186 -34 173 -36Q159 -37 145 -36Q132 -35 119 -31Q107 -28 96 -21Q85 -14 78 -4Q71 6 68 18Q65 30 66 43Q66 56 71 69Q75 82 81 93Q88 105 97 115Q106 124 116 131Q127 137 139 139Q151 140 163 138Q176 136 189 134Q202 131 216 129Q230 128 243 128Q257 128 271 130Q285 132 298 134Q312 137 325 141Q338 146 351 151Q363 157 375 164Q387 172 397 181Q407 190 415 201Q423 212 428 224Q434 236 437 249Q440 263 440 276Q441 290 440 304Q440 318 439 332Q437 346 436 360Q435 374 434 388Q433 402 432 415Q432 429 431 443Q431 457 431 471Q431 485 430 499Q430 513 431 527Q431 541 432 555Q433 569 434 583Q436 597 438 611Q440 624 442 638Q444 652 444 666Q445 680 444 693Q443 707 441 721Q440 735 439 748Q437 762 437 776Q437 790 436 804Q436 818 435 831Q434 845 433 859Q432 873 433 887Q433 901 434 915Q435 929 437 943Q438 956 440 970Q441 984 442 998Q442 1012 442 1026Q441 1040 439 1053Q437 1067 434 1081Q431 1094 428 1108Q425 1122 422 1135Q420 1149 417 1162Q415 1176 412 1189Q409 1202 404 1213Q398 1224 389 1233Q381 1242 370 1249Q360 1256 350 1260Q340 1263 331 1262Q322 1261 313 1256Q304 1251 293 1247Q282 1242 269 1240Q257 1237 243 1236Q229 1235 215 1235Q201 1234 188 1235Q174 1235 160 1236Q146 1238 133 1241Q119 1244 107 1249Q95 1255 85 1263Q76 1271 70 1281Q65 1292 64 1304Q64 1316 67 1329Q71 1341 77 1353Q83 1365 92 1376Q100 1387 110 1396Q120 1405 131 1412Q142 1419 155 1423Q168 1427 182 1430Q195 1432 209 1433Q223 1434 237 1434Q251 1434 265 1435Q279 1435 293 1435Q307 1434 321 1434Q335 1434 349 1435Q363 1435 377 1435Q391 1436 405 1437Q419 1437 433 1438Q447 1439 461 1440Q475 1442 488 1443Q502 1444 515 1444Q529 1444 541 1443Q554 1441 566 1438Q578 1434 589 1432Q600 1431 610 1432Q620 1434 629 1436Q637 1439 646 1438Q654 1436 661 1432Q668 1427 674 1423Q680 1419 687 1420Q694 1421 703 1424Q711 1428 722 1428Q732 1429 743 1425Q755 1422 765 1416Q775 1411 783 1408Q791 1404 795 1406Q799 1407 802 1412Q804 1417 809 1423Q814 1429 824 1433Q833 1437 844 1437Q856 1438 868 1435Q879 1432 890 1426Q901 1421 909 1412Q918 1404 924 1394Q931 1383 936 1371Q941 1359 944 1347Q947 1335 947 1330ZM504 1547Q504 1550 507 1561Q510 1572 518 1583Q525 1593 535 1603Q545 1612 555 1621Q566 1630 578 1638Q589 1645 601 1653Q613 1660 625 1667Q637 1674 649 1681Q661 1688 673 1696Q685 1703 696 1712Q707 1720 718 1729Q728 1738 739 1747Q749 1757 759 1766Q769 1776 778 1786Q787 1797 797 1806Q806 1816 817 1823Q827 1831 840 1835Q852 1839 865 1840Q877 1841 889 1837Q901 1833 910 1825Q918 1817 924 1806Q929 1795 931 1782Q932 1769 931 1756Q929 1742 924 1730Q920 1717 912 1707Q905 1696 895 1688Q885 1680 872 1675Q860 1669 847 1666Q834 1662 821 1658Q807 1655 794 1650Q781 1645 769 1639Q756 1634 744 1627Q731 1620 719 1613Q707 1606 695 1599Q684 1592 672 1584Q661 1576 650 1568Q639 1560 628 1552Q617 1544 605 1536Q594 1528 583 1521Q572 1514 561 1511Q549 1507 539 1509Q528 1510 520 1517Q512 1524 508 1534Q504 1544 504 1547Z",
    ],
    Õ: [
      1263,
      "M1173 685Q1172 671 1171 658Q1170 645 1168 631Q1166 618 1163 604Q1160 590 1158 577Q1155 563 1153 549Q1152 535 1151 522Q1150 508 1148 494Q1147 480 1145 467Q1143 453 1139 440Q1136 426 1132 413Q1128 400 1125 386Q1122 373 1119 359Q1117 346 1114 332Q1112 318 1108 305Q1105 292 1101 279Q1097 266 1091 255Q1085 243 1077 234Q1069 224 1060 215Q1051 206 1042 197Q1034 188 1024 181Q1015 173 1005 170Q994 166 985 164Q975 162 969 159Q963 156 963 150Q964 144 970 138Q976 132 983 127Q991 122 994 116Q997 110 994 102Q991 94 983 85Q975 76 965 68Q955 59 944 50Q933 42 922 34Q910 26 898 19Q887 12 874 6Q862 1 849 -5Q836 -11 824 -17Q812 -24 800 -31Q788 -37 776 -43Q763 -48 750 -52Q737 -56 723 -57Q710 -59 696 -59Q682 -60 668 -60Q654 -60 640 -59Q626 -58 612 -57Q598 -56 584 -55Q570 -53 556 -51Q543 -49 529 -46Q516 -42 503 -38Q490 -33 477 -27Q464 -22 452 -16Q439 -10 426 -4Q414 2 402 8Q390 15 379 23Q369 31 360 41Q351 50 343 60Q335 70 325 78Q315 86 305 93Q295 100 286 108Q276 117 268 127Q260 137 251 147Q243 158 234 168Q226 179 218 190Q210 201 204 214Q198 226 194 239Q190 252 186 265Q183 279 178 292Q174 305 170 319Q165 332 161 345Q156 358 152 372Q148 385 145 398Q142 412 141 426Q139 439 139 453Q139 466 138 480Q137 493 135 506Q132 519 128 532Q125 545 121 558Q117 571 114 585Q111 598 110 612Q108 626 107 640Q106 654 105 668Q105 682 104 696Q104 710 103 723Q102 737 101 751Q99 764 98 778Q96 791 96 805Q95 818 96 831Q97 845 97 857Q98 870 99 882Q99 893 101 905Q102 917 105 930Q108 943 111 956Q114 969 117 983Q121 997 124 1010Q127 1024 131 1037Q135 1051 139 1064Q143 1078 147 1091Q151 1104 155 1118Q159 1131 164 1144Q168 1157 173 1171Q178 1184 184 1196Q190 1209 197 1220Q205 1232 213 1243Q222 1254 231 1264Q241 1274 250 1284Q260 1294 270 1304Q279 1314 288 1324Q297 1333 307 1341Q317 1349 328 1356Q340 1362 352 1367Q364 1373 376 1378Q389 1382 402 1386Q414 1389 428 1390Q441 1392 453 1393Q466 1394 477 1396Q489 1398 500 1400Q511 1401 523 1403Q535 1405 547 1408Q560 1410 573 1414Q586 1417 600 1420Q613 1424 627 1427Q641 1430 654 1432Q668 1434 682 1434Q696 1435 710 1435Q724 1434 738 1433Q751 1431 765 1429Q779 1426 792 1423Q806 1420 819 1415Q832 1411 845 1405Q858 1400 869 1393Q881 1385 892 1377Q903 1368 912 1358Q922 1349 931 1338Q941 1328 950 1318Q960 1308 970 1299Q980 1289 989 1279Q999 1269 1007 1258Q1016 1247 1023 1235Q1031 1224 1039 1212Q1047 1201 1055 1190Q1063 1178 1071 1167Q1079 1156 1085 1144Q1092 1131 1096 1118Q1101 1106 1104 1092Q1106 1079 1107 1065Q1108 1051 1109 1037Q1109 1024 1111 1010Q1113 997 1116 984Q1120 970 1124 957Q1128 944 1132 931Q1136 917 1139 904Q1142 890 1145 876Q1148 863 1151 849Q1154 835 1157 822Q1159 808 1162 794Q1165 780 1167 767Q1169 753 1170 739Q1171 725 1172 712Q1173 698 1173 685ZM1010 672Q1010 680 1010 694Q1009 708 1008 722Q1008 736 1006 750Q1005 764 1003 778Q1001 791 999 805Q997 819 994 833Q992 847 989 860Q987 874 984 888Q981 901 977 915Q973 928 969 941Q964 955 960 968Q955 981 950 994Q946 1008 942 1021Q937 1034 933 1047Q929 1061 925 1074Q920 1087 915 1100Q910 1113 903 1124Q896 1136 887 1146Q878 1156 867 1164Q856 1172 844 1178Q832 1185 819 1190Q806 1195 793 1199Q779 1203 766 1206Q752 1209 738 1212Q725 1214 711 1216Q697 1219 684 1220Q670 1222 658 1223Q646 1224 636 1224Q625 1225 615 1225Q605 1226 593 1226Q582 1227 568 1227Q555 1227 541 1227Q528 1226 514 1224Q501 1222 488 1218Q475 1213 463 1207Q452 1200 440 1192Q429 1184 418 1175Q408 1166 398 1156Q388 1147 379 1136Q370 1125 362 1114Q354 1103 345 1092Q337 1081 330 1070Q323 1058 318 1046Q312 1033 309 1020Q305 1007 302 993Q299 980 297 966Q295 952 294 938Q292 924 291 910Q290 897 288 883Q286 869 283 855Q280 842 277 828Q274 815 271 801Q269 788 268 775Q267 762 266 749Q266 736 265 724Q264 711 263 698Q262 685 262 671Q261 658 262 644Q262 630 263 616Q265 602 267 589Q269 575 272 562Q274 548 276 535Q278 521 279 508Q280 494 281 481Q282 468 286 456Q290 443 295 431Q301 419 308 407Q314 396 322 385Q329 375 338 367Q347 359 356 351Q366 343 373 334Q381 324 388 313Q395 302 402 291Q410 280 419 270Q428 260 438 251Q449 242 460 234Q471 226 482 218Q493 210 505 203Q517 196 528 188Q540 181 552 174Q564 166 576 160Q588 153 601 149Q614 144 627 141Q641 138 654 136Q668 135 682 135Q696 135 709 137Q722 140 735 144Q748 148 761 154Q773 159 786 164Q799 169 811 173Q823 177 834 182Q846 187 856 194Q866 202 875 211Q885 221 894 231Q903 241 912 252Q921 262 929 274Q937 285 944 297Q951 309 956 322Q961 334 965 348Q969 361 973 374Q976 388 979 401Q983 415 986 428Q990 442 992 456Q995 469 996 483Q998 497 999 511Q1000 525 1001 539Q1002 553 1003 567Q1004 581 1005 594Q1006 608 1007 622Q1008 636 1009 650Q1010 664 1010 672ZM915 1632Q916 1625 915 1612Q914 1599 910 1586Q906 1574 900 1562Q893 1550 885 1540Q876 1529 866 1520Q856 1510 846 1503Q835 1495 822 1490Q810 1486 797 1483Q784 1481 770 1481Q756 1480 742 1481Q729 1482 715 1484Q701 1486 688 1490Q675 1494 663 1500Q651 1505 639 1513Q627 1520 615 1527Q603 1535 591 1542Q579 1549 567 1554Q555 1559 542 1561Q529 1563 516 1561Q504 1559 492 1554Q480 1549 470 1541Q460 1533 451 1523Q442 1513 432 1505Q423 1497 413 1492Q402 1488 392 1489Q381 1491 372 1498Q363 1505 358 1515Q352 1526 350 1538Q349 1550 351 1563Q353 1576 359 1588Q364 1600 372 1611Q379 1622 388 1633Q397 1643 407 1652Q417 1661 428 1668Q440 1675 453 1680Q465 1686 479 1690Q492 1693 505 1696Q519 1698 532 1697Q546 1697 559 1695Q572 1692 585 1688Q597 1683 609 1676Q620 1670 631 1662Q642 1655 654 1648Q665 1640 677 1633Q689 1626 701 1621Q713 1616 725 1614Q737 1612 748 1615Q759 1618 768 1626Q777 1634 784 1645Q792 1655 800 1666Q808 1677 818 1685Q827 1693 838 1697Q849 1701 860 1699Q872 1698 882 1691Q892 1684 899 1674Q906 1664 910 1651Q914 1639 915 1632Z",
    ],
  };
  var $1 = "http://www.w3.org/2000/svg";
  function I1() {
    if (!/Android/i.test(navigator.userAgent)) return;
    let e = document.querySelectorAll("#pnav > button > span, .main-tabs > button, .sub-tabs-sk > button");
    for (let a of e) {
      if (a.querySelector(".arte-aba")) continue;
      let o = a.parentElement.getAttribute("aria-label") || a.textContent,
        t = Array.from(o.trim().toUpperCase());
      if (!t.length || t.some((i) => !ti[i])) continue;
      let r = a.closest(".main-tabs") ? -31 : 0,
        s = M1(t, r, a.matches(".ra"));
      if (a.matches(".ra")) {
        let i = M1(Array.from("AÇÕES"), 0, !1);
        (i.classList.add("abreviada"), a.append(i));
      }
      (a.append(s), a.classList.add("rotulo-aba"));
    }
  }
  function M1(e, a, o) {
    let t = document.createElementNS($1, "svg");
    (t.classList.add("arte-aba"),
      t.setAttribute("aria-hidden", "true"),
      t.setAttribute("focusable", "false"),
      t.setAttribute("preserveAspectRatio", "none"));
    let r = 0;
    for (let s of e) {
      let [i, n] = ti[s];
      if (n) {
        let c = document.createElementNS($1, "path");
        (c.setAttribute("d", n),
          c.setAttribute("transform", `translate(${r} 1440) scale(1 -1)`),
          t.append(c));
      }
      r += s === " " && o ? 410 : i + a;
    }
    return (t.setAttribute("viewBox", `0 0 ${r} 2048`), (t.style.width = r / 2048 + "em"), t);
  }
  function ri(e, a) {
    let o;
    function t() {
      (o?.frame && cancelAnimationFrame(o.frame),
        o?.moved && (o.target.classList.remove("swiping"), o.target.style.removeProperty("translate")),
        (o = null));
    }
    (window.addEventListener("blur", t),
      document.addEventListener("visibilitychange", t),
      e.addEventListener(
        "touchstart",
        (r) => {
          if ((t(), r.touches.length !== 1 || window.visualViewport?.scale > 1.01)) return;
          let { clientX: s, clientY: i } = r.touches[0];
          if (s < 24 || s > innerWidth - 24) return;
          let n = a(r.target);
          n?.target && (o = { ...n, x: s, y: i, start: r.timeStamp });
        },
        { passive: !0 },
      ),
      e.addEventListener(
        "touchmove",
        (r) => {
          if (!o) return;
          if (
            r.touches.length !== 1 ||
            !o.target.isConnected ||
            document.querySelector(".org-dragging,.blk-drag")
          )
            return t();
          let s = r.touches[0].clientX - o.x,
            i = r.touches[0].clientY - o.y;
          if (!(Math.abs(s) + Math.abs(i) < 9 && !o.moved)) {
            if (Math.abs(s) < Math.abs(i) * 1.6 || (o.leftOnly && s > 0)) return t();
            ((o.moved = !0),
              !(
                matchMedia("(prefers-reduced-motion: reduce)").matches ||
                document.querySelector("#portal.still")
              ) &&
                ((o.offset = Math.sign(s) * Math.min(26, Math.abs(s) * 0.25)),
                o.frame ||
                  (o.frame = requestAnimationFrame(() => {
                    ((o.frame = null),
                      o.target.classList.add("swiping"),
                      (o.target.style.translate = o.offset + "px"));
                  }))));
          }
        },
        { passive: !0 },
      ),
      e.addEventListener("touchcancel", t, { passive: !0 }),
      e.addEventListener("touchend", (r) => {
        let s = o;
        if (
          (t(),
          !s?.moved ||
            !s.target.isConnected ||
            r.touches.length ||
            document.querySelector(".org-dragging,.blk-drag"))
        )
          return;
        let i = r.changedTouches[0].clientX - s.x,
          n = r.changedTouches[0].clientY - s.y;
        Math.abs(i) < Math.max(50, Math.abs(n) * 1.6) ||
          r.timeStamp - s.start > 850 ||
          (s.leftOnly && i > 0) ||
          (r.cancelable && r.preventDefault(), s.commit(i < 0 ? 1 : -1));
      }));
  }
  function Kr(e = !1, a = null) {
    let o = a ? "archiveRing" + a.index : e ? "portalRing" : "runeRing",
      t = 144,
      r = 137,
      s = Object.values(Ze).map(([, u, f]) => [u, f]),
      n = [0, 2, 4, 1, 3, 0].map((u, f) => `${f === 0 ? "M" : "L"}${s[u][0]},${s[u][1]}`).join(" "),
      c = s.map(([u, f], Q) => `${Q === 0 ? "M" : "L"}${u},${f}`).join(" ") + " Z",
      l = ([u, f]) => {
        let Q = [
            [0, -39],
            [33.8, -19.5],
            [33.8, 19.5],
            [0, 39],
            [-33.8, 19.5],
            [-33.8, -19.5],
          ]
            .map(([m, h]) => `${u + m},${f + h}`)
            .join(" "),
          g = [
            [0, -33],
            [28.5, -16.5],
            [28.5, 16.5],
            [0, 33],
            [-28.5, 16.5],
            [-28.5, -16.5],
          ]
            .map(([m, h]) => `${u + m},${f + h}`)
            .join(" ");
        return `<polygon points="${Q}" style="fill:var(--hex-fill,#121212);stroke:var(--hex-line,#ffffff)" stroke-width="2.6"/>
            <polygon points="${g}" fill="none" style="stroke:var(--hex-line,#ffffff);stroke-opacity:.65" stroke-width="1.1"/>`;
      };
    return `
  <svg class="pentagram-svg" viewBox="0 0 288 274">
    <defs>
      <path id="${o}" d="M 144,137 m -96,0 a 96,96 0 1,1 192,0 a 96,96 0 1,1 -192,0"/>
    </defs>
    <circle cx="${t}" cy="${r}" r="102" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
    <circle cx="${t}" cy="${r}" r="90" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1.3"/>
    <text font-size="7.4" fill="rgba(255,255,255,0.62)" letter-spacing="2.8" font-family="'Special Elite','Courier New',monospace">
      <textPath href="#${o}">✦ ORDO ❖ REALITAS ✦ TENEBRAE ❖ SANGUIS ✦ SCIENTIA ❖ VIS ✦</textPath>
    </text>
    <path d="${c}" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.4"/>
    <path d="${n}" fill="none" stroke="rgba(255,255,255,0.52)" stroke-width="1.8"/>
    <circle cx="${t}" cy="${r}" r="41" fill="#ffffff"/>
    <circle cx="${t}" cy="${r}" r="36" fill="none" stroke="#121212" stroke-width="1.2" stroke-dasharray="3 2"/>
    ${e ? "" : `<text x="${t}" y="${r + 4}" text-anchor="middle" fill="#101010" font-family="'Special Elite','Courier New',monospace" font-weight="800" font-size="11" letter-spacing="0.5">ATRIBUTOS</text>`}
    ${s.map(l).join("")}
    ${
      a
        ? Object.entries(Ze)
            .map(
              ([u, [, f, Q]]) => `
      <g text-anchor="middle" fill="var(--hex-line,#fff)" font-family="var(--f-title)">
        <text x="${f}" y="${Q + 2}" font-size="29">${Number(a.attr[u]) || 0}</text>
        <text x="${f}" y="${Q + 21}" font-size="16">${u}</text>
      </g>`,
            )
            .join("")
        : ""
    }
  </svg>`;
  }
  function rt(e) {
    let a = e.hab.map((i, n) => ({ h: i, i: n })),
      o = Ct(e);
    if (o && e.nex >= o.min) {
      let i = Fo(e),
        n = i ? [i.trilha, i.nome].filter(Boolean).join(" · ") + " — " + i.desc : o.desc;
      a.unshift({ h: { n: o.n, tipo: "Classe", desc: n }, versatilidade: !0, escolha: i });
    }
    if (e.origem !== "Profetizado") return a;
    let t = ve.Profetizado,
      r = ({ h: i }) => _e(i) === "Origem" && aa(i) === t.pow,
      s = a.find(r);
    return s
      ? ((s.premonicao = !0), a.filter((i) => i === s || !r(i)))
      : [{ h: { n: t.pow, tipo: "Origem", desc: t.desc }, premonicao: !0 }, ...a];
  }
  function Xr(e, a) {
    let o = ie(a.hq);
    return rt(e).filter(({ h: t, premonicao: r, escolha: s }) => {
      let i = r || s?.custos.length || Lo(t);
      return (a.hf === "ativa" && !i) ||
        (a.hf === "passiva" && i) ||
        (a.hf === "origem" && _e(t) !== "Origem")
        ? !1
        : !o || ie([t.n, t.desc, _e(t)].join(" ")).includes(o);
    });
  }
  function ha(e) {
    return e.origem === "Profetizado" ? Math.min(2, Math.max(0, Number(e.scenePE) || 0)) : 0;
  }
  function Me(e) {
    let a = e.cur.pe;
    return (a === "" || a == null ? Y(e).pe : +a) + ha(e);
  }
  function Za(e, a) {
    let o = ha(a),
      t = Me(a) - o;
    (o && (a.scenePE = Math.max(0, o - e)), (a.cur.pe = Math.max(t, +a.cur.pe || 0) - Math.max(0, e - o)));
  }
  var da = (e, a, o = "") => `<input data-k="${e}" value="${x(a)}" ${o}>`,
    Lt = (e) => (String(e).startsWith("data:image/") ? `style="background-image:url('${x(e)}')"` : "");
  var Da = { pv: '<i class="ico-pv"></i>', pe: '<i class="ico-pe"></i>', san: '<i class="ico-san"></i>' };
  function _t(e) {
    let a = [...(Array.isArray(e.inv) ? e.inv : []), ...(Array.isArray(e.arm) ? e.arm : [])],
      o = 0,
      t = 0;
    for (let r of a) {
      let s = Qe(r && r.n),
        i = s.startsWith("protecao leve") ? 5 : s.startsWith("protecao pesada") ? 10 : 0,
        n =
          (r.mods?.includes("Reforçada") ? 2 : 0) +
          (r.maldicoes || []).filter((c) => c === "Cinética" || c === "Letárgica").length * 2;
      (i && (o = Math.max(o, i + n)), s.startsWith("escudo") && (t = Math.max(t, 2 + n)));
    }
    return Math.max(Number(e.def) || 0, o + t);
  }
  function st(e, a) {
    let o = Ue(e).overloaded ? 5 : 0;
    return 10 + (Number(e.attr.AGI) || 0) + _t(e) + (e.origem === "Policial" ? 2 : 0) - a - o;
  }
  function N1({ ficha: e, navegacao: a }) {
    let o = Gs(e),
      t = e.auto ? { pv: o.pv, pe: o.pe, san: o.san } : e.max,
      r = Ue(e),
      s = e.auto && o.notes.length ? ` title="${x(o.notes.join(" | "))}"` : "",
      i = e.classe,
      n = i === "Sobrevivente" ? "Progressão" : "NEX",
      c = tr(i).map((g, m) => ({ val: g, label: i === "Sobrevivente" ? `Estágio ${m + 1}` : g + "%" })),
      l = [...(Ne[e.classe] || ["Sem Trilha"])];
    e.backupTrail?.classe === e.classe && !l.includes(e.backupTrail.n) && l.push(e.backupTrail.n);
    let u = l.includes(e.trilha) ? e.trilha : l[0],
      f = e.classe === "Mundano" || Number(e.nex) < 10,
      Q = e.noSan
        ? [
            ["pv", "VIDA", "res-pv", Da.pv],
            ["pe", "ESFORÇO", "res-pe", Da.pe],
            ["san", "DETERMINAÇÃO", "res-san", Da.san],
          ]
        : [
            ["pv", "VIDA", "res-pv", Da.pv],
            ["san", "SANIDADE", "res-san", Da.san],
            ["pe", "ESFORÇO", "res-pe", Da.pe],
          ];
    return `
  <section class="col-left ${a.pSec === "left" ? "p-active" : ""}">
    <div class="id-wrap">
      <button class="avatar" data-a="avatar" ${Lt(e.avatar)} aria-label="Enviar ou ajustar retrato" title="Enviar ou ajustar retrato">${e.avatar ? "" : '<span class="arq-sym" aria-hidden="true"></span>'}</button>
      <div class="id-fields">
        ${window.nexPlayerName ? da("jogador", window.nexPlayerName, 'readonly aria-label="Jogador"') : da("jogador", e.jogador, 'placeholder="Jogador" aria-label="Jogador"')}
        ${da("personagem", e.personagem, 'placeholder="Personagem" aria-label="Personagem"')}
        ${he({ key: "origem", val: e.origem, options: Di, variant: "csel-id", label: "Origem", placeholder: "Origem" })}
        <div class="id-row-split"${f ? ' style="grid-template-columns:minmax(0,1fr)"' : ""}>
          ${he({ key: "classe", val: e.classe, options: Object.keys(uo).filter((c) => c !== "Sem classe"), variant: "csel-id", label: "Classe", placeholder: "Classe" })}
          ${f ? "" : he({ key: "trilha", val: u, options: l, variant: "csel-id", label: "Trilha", placeholder: "Trilha" })}
        </div>
      </div>
    </div>

    <div class="attribute-space"><div class="pentagram-box">
      ${Kr()}
      ${Object.entries(Ze)
        .map(
          ([g, [m, h, A]]) => `
        <div class="attr-node" style="left:${(h / 288) * 100}%;top:${(A / 274) * 100}%">
          ${da("attr." + g, e.attr[g], `type="number" data-digits="${String(e.attr[g]).length}" min="${wt}" max="${yt}" aria-label="${m}"`)}
          <span>${m}${Vr(g)}</span>
          <button data-a="attr" data-i="${g}" aria-label="${g} — Rolar ${m}" title="Rolar ${m}">${g}</button>
        </div>
      `,
        )
        .join("")}
    </div></div>

    <div class="status-cond-wrap">
      <div class="status-strip">
        <div data-a="defwin" role="button" tabindex="0" style="cursor:pointer" title="Toque para ver Defesa, Esquiva e Bloqueio${r.overloaded ? " • Sobrecarga: −5" : ""}"><small>Defesa</small><b class="${ga("def") || r.overloaded ? "cond-hit" : ""}">${st(e, ga("def"))}</b></div>
        <div class="status-progress"><small>${n}</small>${he({ key: "nex", val: e.nex, options: c, variant: "csel-strip", label: n })}</div>
        <div><small>PE/Turno</small><b>${Tt(e)}</b></div>
        <div><small title="Deslocamento${r.overloaded ? " • Sobrecarga: −3m" : ""}">Desloc.</small>${da("desl", e.desl, 'aria-label="Deslocamento"')}${n1(e)}</div>
      </div>
    </div>

    <div class="res-list"${s}>
      ${Q.map(([g, m, h, A]) => {
        let P = Number(e.cur[g] ?? t[g]),
          E = g === "pv" ? "morrendoPts" : "insanoPts",
          p = g === "pv" ? "morrendo" : "insano",
          b = g === "pv" || g === "san" ? Math.max(0, Math.min(3, Number(e[E]) || 0)) : 0,
          q = (g === "pv" || g === "san") && (P <= 0 || b > 0),
          C = P <= 0 || q,
          V = Number(t[g]) || 0,
          S = C ? 100 : V > 0 ? Math.max(0, Math.min(100, (P / V) * 100)) : 100,
          $ = C ? 0 : Math.max(0, Math.min(1, S / 100)),
          N = b >= 3,
          L = q
            ? g === "pv"
              ? N
                ? "MORTO (3/3)"
                : `MORRENDO (${b}/3)`
              : N
                ? e.noSan
                  ? "COLAPSO (3/3)"
                  : "INSANO (3/3)"
                : e.noSan
                  ? `SEM DETERMINAÇÃO (${b}/3)`
                  : `ENLOUQUECENDO (${b}/3)`
            : m,
          w = q
            ? `<span class="res-dots" title="${g === "pv" ? "Pontos de Morrendo (3 = Morto)" : "Pontos de Insanidade (3 = Insano)"}">${[1, 2, 3].map((y) => `<button type="button" class="res-dot ${b >= y ? "on" : ""} ${N ? "dead" : ""}" data-a="conddot" data-i="${p}" data-l="${y}" aria-label="Ponto ${y} de ${p}"></button>`).join("")}</span>`
            : da("cur." + g, e.cur[g] ?? t[g], `type="number" inputmode="numeric" aria-label="${m} atual"`);
        return `
        <div class="res-row res-row-${g} ${C ? "is-zero" : ""}"${b > 0 ? ` data-cond="${b}"` : ""}>
          <div class="res-ico">${A}</div>
          <div class="res-bar ${h} ${C ? "res-zero" : ""} " data-k="${g}" style="--fill:${S.toFixed(1)}%;--sat:${$.toFixed(2)}">
            <button class="res-step" data-a="dec" data-i="${g}" aria-label="Diminuir ${m}">&lsaquo;</button>
            <div class="res-mid">
              <div class="res-title">${L}${g === "pe" && ha(e) ? " +" + ha(e) + " TEMP." : ""}</div>
              <div class="res-vals">
                ${w}
                <span>/</span>
                ${da("max." + g, t[g], `type="number" inputmode="numeric" aria-label="Limite de ${m}" ` + (e.auto ? "readonly" : ""))}
              </div>
            </div>
            <button class="res-step" data-a="inc" data-i="${g}" aria-label="Aumentar ${m}">&rsaquo;</button>
          </div>
        </div>`;
      }).join("")}
    </div>
  </section>`;
  }
  var si =
    typeof ResizeObserver > "u"
      ? null
      : new ResizeObserver(([e]) => {
          let a = e.target;
          if (!a.isConnected) return;
          let o = Math.max(0, a.offsetWidth - a.clientWidth);
          a.parentElement.style.setProperty("--skill-gutter", o + "px");
        });
  function V1({ ficha: e, filtros: a, navegacao: o }) {
    let t = Do.filter(([r]) => !a.only || te(r, e).t > 0);
    return `
  <section class="col-mid ${o.pSec === "mid" ? "p-active" : ""}">
    <div class="sub-tabs sub-tabs-sk" style="--i:${a.only ? 1 : 0}"><i class="mt-ind" aria-hidden="true"></i>
      <button data-a="all" aria-pressed="${!a.only}" class="${a.only ? "" : "on"}">TODAS AS PERÍCIAS</button>
      <button data-a="only" aria-pressed="${a.only}" class="${a.only ? "on" : ""}">APENAS TREINADAS</button>
    </div>
    <div class="sk-head">
      <span>PERÍCIA</span>
      <span>TREINO</span>
      <span>ATRIBUTO</span>
      <span>EXTRA</span>
      <span>TOTAL</span>
    </div>
    <div class="sk-scroll" id="sc">
      ${t
        .map(([r]) => {
          let s = te(r, e),
            i = Tr(r, e),
            n = Dr(i),
            l = `<i class="sk-die-ico${i > 0 ? "" : " zero"}" aria-hidden="true"></i>`.repeat(
              Math.min(n, 10),
            ),
            u = ws[s.t];
          return `
        <div class="sk-row">
          <div class="sk-name">
            <strong>${r}${Vr(s.a, r)}${mn(r, e)}</strong>
            <button type="button" class="sk-dots" data-a="skill" data-i="${r}"
              aria-label="Rolar teste de ${r}" title="Rolar teste de ${r} · ${n}d20${n > 1 ? (i > 0 ? ", maior resultado" : ", menor resultado") : ""}">${l}</button>
          </div>
          <button class="star-btn" data-a="train" data-i="${r}" title="${u.name}" aria-label="${r}: ${u.name}">
            ${u.svg}
          </button>
          <div class="sk-attr-wrap">
            ${he({ key: `sk.${r}.a`, val: s.a, options: Object.keys(Ze), variant: "csel-attr", label: "Atributo de " + r })}
          </div>
          <div class="sk-extra">${da(`sk.${r}.x`, s.x, 'type="number" aria-label="Bônus extra de ' + r + '"')}</div>
          <div class="sk-tot">${Te(r, e)}</div>
        </div>`;
        })
        .join("")}
    </div>
  </section>`;
  }
  var D1 = "assets/element-energia.png";
  var T1 = "assets/element-morte.png";
  var z1 = "assets/element-sangue.png";
  var O1 = "assets/element-conhecimento.png";
  var R1 = "assets/element-medo.png";
  var Ya = { Energia: D1, Morte: T1, Sangue: z1, Conhecimento: O1, Medo: R1 };
  function ca({
    a: e,
    i: a = "",
    l: o = "",
    label: t = "Usar",
    sub: r = "",
    low: s = !1,
    disabled: i = !1,
    title: n = "",
    extra: c = "",
    cls: l = "",
  }) {
    let u = `${a !== "" ? ` data-i="${a}"` : ""}${o !== "" ? ` data-l="${o}"` : ""}${c}`;
    return `<button type="button" class="use-btn${l ? " " + l : ""}${s ? " low" : ""}" data-a="${e}"${u}${s ? ' aria-disabled="true"' : ""}${i ? " disabled" : ""}${n ? ` title="${x(n)}"` : ""}><b>${x(t)}</b>${r ? `<em>${x(r)}</em>` : ""}</button>`;
  }
  var qo = (e) =>
    e.length
      ? `<div class="cast-grid use-grid" style="--n:${Math.min(e.length, 3)}" role="group" aria-label="Usar">${e.join("")}</div>`
      : "";
  function Ft({ title: e, tags: a = [], desc: o = "", mid: t = "", btns: r = [] }) {
    return `<article class="hab2 ${r.length ? "ativa" : "passiva"}">
      <div class="hab2-top">
        <div class="hab2-tit">
          <h4>${x(e)}</h4>
          <div class="hab2-tags">${a.map(([s, i]) => `<span class="hab2-tag ${i || ""}">${x(s)}</span>`).join("")}</div>
        </div>
      </div>
      <div class="hab2-desc">${x(o)}</div>
      ${t}
      ${qo(r)}
    </article>`;
  }
  function k1(e, a, o) {
    let t = document.scrollingElement || document.documentElement,
      r = window.visualViewport ? visualViewport.height : innerHeight;
    for (let s = e.parentElement; s; s = s.parentElement) {
      let i = s === t || s === document.body,
        n = i ? t : s;
      if (!i && !/auto|scroll/.test(getComputedStyle(s).overflowY)) continue;
      let c = i ? { top: 0, bottom: r } : s.getBoundingClientRect(),
        l = Math.max(0, c.top),
        u = Math.min(r, c.bottom),
        f = Math.min(90, (u - l) * 0.18),
        Q = a < l + f ? -(l + f - a) / f : a > u - f ? (a - u + f) / f : 0;
      if (Q < 0 ? n.scrollTop > 0 : Q > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) {
        let m = Math.min(1, Math.abs(Q));
        n._acc = (n._acc || 0) + ((60 + 390 * m * m) * o) / 1e3;
        let h = Math.floor(n._acc);
        h && ((n._acc -= h), n.scrollBy({ top: Math.sign(Q) * h, behavior: "instant" }));
        return;
      }
      if (i) return;
    }
  }
  (() => {
    let e = null,
      a = 0,
      o = 0,
      t = 0;
    (document.addEventListener("pointerdown", (r) => {
      if (
        ((e =
          r.pointerType !== "mouse" && r.target.closest
            ? r.target.closest(".cb-blk .search-box, .cb-blk .dt-box")
            : null),
        !e || r.target.closest("button"))
      ) {
        e = null;
        return;
      }
      let s = e.querySelector("input");
      ((a = Date.now()),
        (o = r.clientX),
        (t = r.clientY),
        s && document.activeElement !== s && (s.readOnly = !0));
    }),
      document.addEventListener("pointerup", (r) => {
        if (!e) return;
        let s = e.matches(".search-box") || r.target.tagName === "INPUT" ? e.querySelector("input") : null;
        ((e = null),
          s &&
            Date.now() - a < 250 &&
            Math.hypot(r.clientX - o, r.clientY - t) < 14 &&
            ((s.readOnly = !1), s.focus()));
      }),
      document.addEventListener("contextmenu", (r) => {
        r.target.closest && r.target.closest(".cb-blk .search-box, .cb-blk .dt-box") && r.preventDefault();
      }));
  })();
  var j1 = (e) => e.closest(".combat-group [data-mg] .inv-card-title h4");
  function Yc(e) {
    let a = e.closest(".combat-group");
    return !a || !e.closest(".combat-grip > span, .combat-grip > i")
      ? null
      : a.querySelector(":scope > .mg-grp:has([data-org])") || a.querySelector(":scope > .mg-grp");
  }
  (() => {
    let o = (p) => {
        let b = p && p.parentElement;
        return !b || !b.dataset || !b.dataset.ord
          ? !1
          : b.dataset.mov
            ? b.dataset.mov.split(",").includes(p.dataset.blk)
            : !0;
      },
      t = null,
      r = null,
      s = 0,
      i = (p) => {
        for (let b = p.parentElement; b; b = b.parentElement) {
          let q = getComputedStyle(b).overflowY;
          if ((q === "auto" || q === "scroll") && b.scrollHeight > b.clientHeight) return b;
        }
        return null;
      },
      n = () => {
        t && (clearTimeout(t.t), (t = null));
      },
      c = { habOrder: { field: "habMix", keys: hr }, cbOrder: { field: "cbMix", keys: ["arm", "itens"] } },
      l = (p) => [p.dataset.blk, ...Array.from(p.querySelectorAll(":scope>.mg-grp"), (b) => b.dataset.mg)],
      u = (p, b) => {
        let q = p.keys.filter((C) => b.includes(C));
        ((d()[p.field] = q.length > 1 ? q : []), D());
      },
      f = (p, b, q) => {
        let C = p.getBoundingClientRect();
        return q >= C.top && q <= C.bottom && b >= C.left && b <= C.right;
      },
      Q = (p, b, q) => {
        let C = c[p.parentElement?.dataset.ord];
        if (!C || !b || !C.keys.includes(p.dataset.blk) || !C.keys.includes(b.dataset.blk)) return null;
        let V = b.getBoundingClientRect(),
          S = Math.min(14, V.height * 0.2);
        return q > V.top + S && q < V.bottom - S ? b : null;
      },
      g = (p, b, q) => {
        let C = p.getBoundingClientRect();
        return (
          b < Math.max(12, C.left - 24) ||
          b > Math.min(innerWidth - 12, C.right + 24) ||
          q < C.top - 24 ||
          q > C.bottom + 24
        );
      },
      m = (p, b, q) => {
        let C = [...p.children].filter((S) => S !== b && S.classList.contains("cb-blk")),
          V = new Map(C.map((S) => [S, S.getBoundingClientRect()]));
        (q(),
          C.forEach((S) => {
            let $ = V.get(S),
              N = S.getBoundingClientRect(),
              L = $.left - N.left,
              w = $.top - N.top;
            (!L && !w) ||
              ((S.style.transition = "none"),
              (S.style.transform = `translate(${L}px,${w}px)`),
              S.getBoundingClientRect(),
              (S.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1)"),
              (S.style.transform = ""),
              clearTimeout(S._fl),
              (S._fl = setTimeout(() => {
                S.style.transition = "";
              }, 260)));
          }));
      },
      h = () => {
        let { blk: p } = r;
        p.style.transform = "";
        let b = p.getBoundingClientRect(),
          q = r.x - r.gx - b.left,
          C = r.y - r.gy - b.top;
        p.style.transform = `translate(${q}px,${C}px) scale(1.03)`;
      },
      A = () => {
        if (!r) return;
        let { blk: p } = r,
          b = p.parentElement,
          q = r.y,
          C = r.x,
          V = performance.now(),
          S = Math.min(48, V - (r.t || V - 16));
        if (((r.t = V), k1(p, q, S), p.classList.contains("mg-grp"))) {
          let R = g(b, C, q);
          (R !== !!r.un && ((r.un = R), p.classList.toggle("blk-unmerge", R)),
            h(),
            (r.raf = requestAnimationFrame(A)));
          return;
        }
        let $ = [...b.children].filter((R) => R !== p && R.classList.contains("cb-blk")),
          N = b.getBoundingClientRect().width,
          L = $.find((R) => f(R, C, q)),
          w = null,
          y = !1,
          M = Q(p, L, q);
        r.mg !== M &&
          (r.mg && r.mg.classList.remove("blk-merge"), M && M.classList.add("blk-merge"), (r.mg = M));
        let z = r.lock;
        if (z && Math.hypot(C - z.x, q - z.y) > 24) {
          let R = z.el.getBoundingClientRect();
          (z.el !== L || C < R.left || C > R.right) && (r.lock = null);
        }
        let X = V < (r.busy || 0);
        if (L && !M && !X && !(r.lock && r.lock.el === L)) {
          let R = L.getBoundingClientRect();
          ((w = (
            !(R.width > N * 0.9) || b.dataset.ord === "ritOrder"
              ? !(p.compareDocumentPosition(L) & Node.DOCUMENT_POSITION_FOLLOWING)
              : q < R.top + R.height / 2
          )
            ? L
            : L.nextElementSibling),
            (y = w !== p && p.nextElementSibling !== w));
        } else if (!L && !M && !X && $.length) {
          let R = p.style.transform;
          p.style.transform = "";
          let W = p.getBoundingClientRect();
          p.style.transform = R;
          let de = $.map((F) => F.getBoundingClientRect()).concat(W);
          q > Math.max(...de.map((F) => F.bottom))
            ? (y = b.lastElementChild !== p)
            : q < Math.min(...de.map((F) => F.top)) && ((w = $[0]), (y = b.firstElementChild !== p));
        }
        (y && ((r.lock = L ? { el: L, x: C, y: q } : null), (r.busy = V + 240)),
          y &&
            m(b, p, () => {
              w ? b.insertBefore(p, w) : b.appendChild(p);
            }),
          h(),
          (r.raf = requestAnimationFrame(A)));
      };
    (document.addEventListener("pointerdown", (p) => {
      if (p.pointerType === "mouse" && p.button !== 0) return;
      let q = Yc(p.target) || p.target.closest(".mg-grp"),
        C = q || (p.target.closest && p.target.closest(".cb-blk"));
      if (
        !C ||
        (!q && !o(C)) ||
        p.target.closest(
          'button,input:not([type="search"]):not([data-k="dt"]),select,textarea,.csel,.csel-menu,.org-x,[contenteditable]',
        )
      )
        return;
      let V = p.target.closest("[data-org]");
      (V && !j1(p.target) && d()[V.dataset.org]?.length > 1) ||
        (n(),
        (t = {
          blk: C,
          id: p.pointerId,
          x: p.clientX,
          y: p.clientY,
          t: setTimeout(() => {
            if (!t) return;
            let S = C.getBoundingClientRect();
            ((r = { blk: C, id: t.id, sp: i(C), x: t.x, y: t.y, gx: t.x - S.left, gy: t.y - S.top, raf: 0 }),
              (t = null),
              (C.style.transition = "none"),
              (C.style.transformOrigin = `${r.gx}px ${r.gy}px`),
              (C.style.willChange = "transform"),
              document.addEventListener("touchmove", P, { passive: !1 }),
              C.classList.add("blk-drag"),
              C.contains(document.activeElement) && document.activeElement.blur());
            try {
              C.setPointerCapture(r.id);
            } catch {}
            if (navigator.vibrate)
              try {
                navigator.vibrate(18);
              } catch {}
            (h(), (r.raf = requestAnimationFrame(A)));
          }, 260),
        }));
    }),
      document.addEventListener(
        "pointermove",
        (p) => {
          (t && p.pointerId === t.id && Math.hypot(p.clientX - t.x, p.clientY - t.y) > 14 && n(),
            !(!r || p.pointerId !== r.id) && (p.preventDefault(), (r.x = p.clientX), (r.y = p.clientY)));
        },
        { passive: !1 },
      ));
    function P(p) {
      r && p.cancelable && p.preventDefault();
    }
    (document.addEventListener("contextmenu", (p) => {
      let b = p.target.closest?.(".cb-blk");
      (p.target.closest?.(".mg-grp") || (b && o(b) && !p.target.closest("input,textarea"))) &&
        p.preventDefault();
    }),
      document.addEventListener(
        "click",
        (p) => {
          Date.now() < s && (p.stopPropagation(), p.preventDefault());
        },
        !0,
      ));
    let E = (p) => {
      if ((t && p.pointerId === t.id && n(), !r || p.pointerId !== r.id)) return;
      let { blk: b, mg: q } = r;
      if (
        (cancelAnimationFrame(r.raf),
        document.removeEventListener("touchmove", P),
        (r = null),
        p.type === "pointercancel")
      ) {
        Fe();
        return;
      }
      s = Date.now() + 600;
      let C = b.parentElement,
        V = b.classList.contains("mg-grp"),
        S = (V ? C.parentElement : C)?.dataset.ord,
        $ = c[S];
      if ((q?.classList.remove("blk-merge"), V)) {
        if ((b.classList.remove("blk-unmerge"), $ && g(C, p.clientX, p.clientY))) {
          let N = b.dataset.mg,
            L = C.dataset.blk;
          if (N !== L && Array.isArray(d()[S])) {
            d()[S] = d()[S].filter((y) => y !== N);
            let w = d()[S].indexOf(L);
            w >= 0 && d()[S].splice(w, 0, N);
          }
          u(
            $,
            l(C).filter((w) => w !== N),
          );
        }
      } else {
        let L = [...C.children]
          .filter((w) => w !== b && w.classList.contains("cb-blk"))
          .find((w) => f(w, p.clientX, p.clientY));
        if ($ && Q(b, L, p.clientY)) u($, [...new Set([...l(b), ...l(L)])]);
        else {
          let w = [...C.children].map((y) => y.dataset.blk).filter(Boolean);
          S && w.length === +C.dataset.cnt && ((d()[S] = w), S === "cbOrder" && (d().cbLoadFirst = 1), D());
        }
      }
      (b.classList.remove("blk-drag"),
        (b.style.transition = "transform .2s cubic-bezier(.2,.8,.2,1)"),
        (b.style.transform = ""),
        setTimeout(() => Fe(), 210));
    };
    (document.addEventListener("pointerup", E),
      document.addEventListener("pointercancel", E),
      window.addEventListener("blur", () => {
        (t && n(), r && E({ type: "pointercancel", pointerId: r.id }));
      }));
  })();
  function Wc(e, a, o) {
    let t = d()[e],
      r = a + o;
    !t[a] || !t[r] || (([t[a], t[r]] = [t[r], t[a]]), D(), Fe());
  }
  (() => {
    let a = "#app [data-org]",
      o = "button,.xp-chev,input,select,textarea,[contenteditable],.csel,.org-x",
      t = null,
      r = 0,
      s = () => {
        (clearTimeout(t.timer),
          document.removeEventListener("touchmove", f),
          cancelAnimationFrame(t.raf),
          t.card.classList.remove("org-ph"),
          t.ghost && t.ghost.remove(),
          document.body.classList.remove("org-dragging"));
        try {
          t.card.releasePointerCapture(t.id);
        } catch {}
      },
      i = (Q) => {
        if (!t) return;
        let { list: g, from: m, to: h, drag: A, card: P, grid: E, home: p } = t;
        if (
          (A &&
            P.isConnected &&
            (!Q || h === m) &&
            n(E, () => E.insertBefore(P, p && p.parentNode === E ? p : null)),
          s(),
          (t = null),
          !A || ((r = Date.now() + 400), !Q || h == null || h === m || !d()[g]))
        )
          return;
        let [b] = d()[g].splice(m, 1);
        (d()[g].splice(h, 0, b), navigator.vibrate && navigator.vibrate(15), D(), Fe());
        let q = document.querySelector('#app [data-org="' + g + '"][data-oi="' + h + '"]');
        q && (q.classList.add("org-dropped"), setTimeout(() => q.classList.remove("org-dropped"), 700));
      },
      n = (Q, g) => {
        if (je.matches) return g();
        let m = [...Q.children].filter((A) => A.hasAttribute("data-org")),
          h = new Map(m.map((A) => [A, A.getBoundingClientRect()]));
        (m.forEach((A) =>
          A.getAnimations().forEach((P) => {
            P.id === "org-flip" && P.cancel();
          }),
        ),
          g(),
          m.forEach((A) => {
            let P = h.get(A),
              E = A.getBoundingClientRect(),
              p = P.left - E.left,
              b = P.top - E.top;
            (p || b) &&
              A.animate([{ transform: `translate(${p}px,${b}px)` }, { transform: "none" }], {
                duration: nr(),
                easing: "cubic-bezier(.2,.8,.2,1)",
                id: "org-flip",
              });
          }));
      },
      c = () => {
        let { card: Q, grid: g, list: m, from: h } = t;
        if (!Q.isConnected) {
          i(!1);
          return;
        }
        t.ghost.style.setProperty(
          "transform",
          `translate3d(${t.x - t.offX - t.ox}px,${t.y - t.offY - t.oy}px,0) scale(1.025)`,
        );
        let A = [...g.children].find((N) => {
            if (
              N === Q ||
              N.dataset.org !== m ||
              N.getAnimations().some((w) => w.id === "org-flip" && w.playState === "running")
            )
              return !1;
            let L = N.getBoundingClientRect();
            return t.x >= L.left && t.x <= L.right && t.y >= L.top && t.y <= L.bottom;
          }),
          P = t.lock;
        if (
          (P && Math.hypot(t.x - P.x, t.y - P.y) > 24 && P.el !== A && (t.lock = null),
          !A || (t.lock && t.lock.el === A))
        )
          return;
        let E = A.getBoundingClientRect(),
          q = (
            E.width < g.getBoundingClientRect().width * 0.75
              ? t.x > E.left + E.width / 2
              : t.y > E.top + E.height / 2
          )
            ? A.nextElementSibling
            : A;
        if (q === Q || q === Q.nextElementSibling) return;
        ((t.lock = { el: A, x: t.x, y: t.y }), n(g, () => g.insertBefore(Q, q)));
        let C = [...g.children].filter((N) => N.dataset.org === m),
          V = C.indexOf(Q),
          S = C[V + 1],
          $ = C[V - 1];
        Q.nextElementSibling === t.home
          ? (t.to = h)
          : S
            ? (t.to = +S.dataset.oi > h ? +S.dataset.oi - 1 : +S.dataset.oi)
            : $ && (t.to = +$.dataset.oi < h ? +$.dataset.oi + 1 : +$.dataset.oi);
      },
      l = () => {
        if (!t || !t.drag) return;
        let Q = performance.now(),
          g = Math.min(48, Q - (t.t || Q - 16));
        ((t.t = Q), k1(t.card, t.y, g), c(), t && (t.raf = requestAnimationFrame(l)));
      },
      u = () => {
        if (!t || t.drag) return;
        clearTimeout(t.timer);
        let Q = t.card;
        if (!Q.isConnected) {
          t = null;
          return;
        }
        let g = Q.getBoundingClientRect(),
          m = Q.cloneNode(!0);
        ["data-org", "data-oi", "tabindex"].forEach((p) => m.removeAttribute(p));
        let h = Q.parentElement,
          A = Q.nextElementSibling;
        ((m.style.cssText = "position:fixed;margin:0;left:0;top:0;transform:none;width:" + g.width + "px"),
          h.append(m));
        let P = m.getBoundingClientRect();
        (m.style.removeProperty("transform"), m.classList.add("org-ghost"));
        let E = window.getSelection && window.getSelection();
        (E && E.removeAllRanges(),
          Object.assign(t, {
            drag: !0,
            ghost: m,
            home: A,
            ox: P.left,
            oy: P.top,
            offX: t.x - g.left,
            offY: t.y - g.top,
            grid: h,
            to: t.from,
          }),
          document.addEventListener("touchmove", f, { passive: !1 }),
          Q.classList.add("org-ph"),
          document.body.classList.add("org-dragging"));
        try {
          Q.setPointerCapture(t.id);
        } catch {}
        (navigator.vibrate && navigator.vibrate(30), l());
      };
    (document.addEventListener("pointerdown", (Q) => {
      if (t || !Q.isPrimary || (Q.pointerType === "mouse" && Q.button !== 0)) return;
      let g = Q.target.closest && Q.target.closest(a);
      if (!g || Q.target.closest(o) || j1(Q.target)) return;
      let m = g.dataset.org;
      !d()[m] ||
        d()[m].length < 2 ||
        ((t = {
          card: g,
          list: m,
          from: +g.dataset.oi,
          id: Q.pointerId,
          sx: Q.clientX,
          sy: Q.clientY,
          x: Q.clientX,
          y: Q.clientY,
          mouse: Q.pointerType === "mouse",
          drag: !1,
        }),
        (t.timer = setTimeout(u, t.mouse ? 180 : 280)));
    }),
      document.addEventListener("pointermove", (Q) => {
        if (!(!t || Q.pointerId !== t.id)) {
          if (((t.x = Q.clientX), (t.y = Q.clientY), t.drag)) {
            Q.preventDefault();
            return;
          }
          Math.hypot(t.x - t.sx, t.y - t.sy) > 14 && (t.mouse ? u() : i(!1));
        }
      }),
      document.addEventListener("pointerup", (Q) => {
        t && Q.pointerId === t.id && i(!0);
      }),
      document.addEventListener("pointercancel", (Q) => {
        t && Q.pointerId === t.id && i(!1);
      }),
      window.addEventListener("blur", () => i(!1)));
    function f(Q) {
      t?.drag && Q.cancelable && Q.preventDefault();
    }
    (document.addEventListener("contextmenu", (Q) => {
      t && Q.preventDefault();
    }),
      document.addEventListener(
        "click",
        (Q) => {
          Date.now() < r && (Q.stopPropagation(), Q.preventDefault());
        },
        !0,
      ),
      document.addEventListener("keydown", (Q) => {
        let g = Q.target.matches && Q.target.matches(a) ? Q.target : null;
        if (!g || !Q.altKey || (Q.key !== "ArrowUp" && Q.key !== "ArrowDown")) return;
        Q.preventDefault();
        let m = g.dataset.org,
          h = +g.dataset.oi,
          A = Q.key === "ArrowUp" ? -1 : 1;
        if (!d()[m] || !d()[m][h + A]) return;
        Wc(m, h, A);
        let P = document.querySelector('#app [data-org="' + m + '"][data-oi="' + (h + A) + '"]');
        P && P.focus();
      }));
  })();
  function Ta(e, a, o) {
    return `<button type="button" class="org-x" data-i="${a}" data-l="${e}" aria-label="Segure para remover ${x(o || "")}" title="Segure para remover"><svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" style="pointer-events:none"><path d="M5 5L15 15M15 5L5 15"/></svg></button>`;
  }
  ee({
    dtstep: (e) => {
      ((d().dt = (Number(d().dt) || 0) + (+e || 0)), D(), Fe());
    },
    monsel: (e) => {
      d().monstEl ||
        (ge().monstPend === e ? ((d().monstEl = e), Ve({ monstPend: "" }), D()) : Ve({ monstPend: e }), Fe());
    },
  });
  function L1(e, a) {
    let o = ie(a.q).split(/\s+/).filter(Boolean);
    return e.rit
      .map((t, r) => ({ r: t, i: r, elNorm: wa(t.el) }))
      .filter(({ r: t, elNorm: r }) => {
        if ((a.fe && r !== a.fe) || (a.fc && t.c !== a.fc)) return !1;
        if (!o.length) return !0;
        let s = ie([t.n, r, t.c + "o circulo", Sa[t.c - 1], t.exec, t.alc, t.alvo, t.dur, t.desc].join(" "));
        return o.every((i) => s.includes(i));
      });
  }
  function Zr(e, a) {
    return a.q.trim() ? L1(e, a).length + "/" + e.rit.length : "";
  }
  function ii(e) {
    let a = (Ti[e.c - 1] || 1) + ga("pe");
    return [
      ["Normal", a, "nor"],
      e.dis || e.cd ? ["Discente", a + Bs(e.pd, 2), "dis"] : null,
      e.ver || e.cv ? ["Verdadeiro", a + Bs(e.pv, 5), "ver"] : null,
    ].filter(Boolean);
  }
  function Yr(e, a) {
    let o = L1(e, a);
    return o.length
      ? o
          .map(({ r: t, i: r, elNorm: s }) => {
            let i = [
                ["nor", "NORMAL"],
                ["dis", "DISCENTE"],
                ["ver", "VERDADEIRO"],
              ].filter(([l]) => t[l]),
              n = Me(e),
              c = ii(t);
            return `
    <div class="rit-card el-${x(s)}" data-org="rit" data-oi="${r}">
      <div class="rit-main">
        <div class="rit-sigil" title="Elemento: ${x(s)}">
          <img src="${Ya[s]}" alt="${x(s)}">
        </div>
        <div class="rit-body">
          <div class="rit-title">
            <span class="rom">${Sa[t.c - 1] || "I"}</span>
            <h3>${x(t.n)}</h3>
          </div>
          <div class="rit-rolls">
            ${!i.length && ko(t) ? `<div class="roll-col bonus" title="Bônus do ritual"><strong>${x(ko(t))}</strong><span>BÔNUS</span></div>` : ""}
            ${i
              .map(
                ([l, u]) => `
              <button class="roll-col" data-a="rroll" data-i="${r}" data-l="${l}" title="Rolar ${u}">
                <strong>${x(t[l].toUpperCase())}</strong>
                <span>${u}</span>
              </button>
            `,
              )
              .join("")}
          </div>
        </div>
        <button class="rit-chev" type="button" aria-label="Expandir detalhes">&#8964;</button>
      </div>
      ${Ta("rit", r, t.n)}
      <div class="rit-drawer">
        <div class="rit-meta">
          <span><b>Elemento:</b> ${x(s)}</span>
          ${t.exec ? `<span><b>Execução:</b> ${x(t.exec)}</span>` : ""}
          ${t.alc ? `<span><b>Alcance:</b> ${x(t.alc)}</span>` : ""}
          ${t.alvo ? `<span><b>Alvo:</b> ${x(t.alvo)}</span>` : ""}
          ${t.dur ? `<span><b>Duração:</b> ${x(t.dur)}</span>` : ""}
          ${t.res ? `<span><b>Resistência:</b> ${x(t.res)}</span>` : ""}
        </div>
        ${t.desc ? `<div class="rit-desc">${x(t.desc)}</div>` : ""}
        <div class="rit-cast">
          <div class="rit-cast-title">Conjurar</div>
          <div class="cast-grid use-grid" style="--n:${c.length}" role="group" aria-label="Conjurar">${c.map(([l, u, f]) => ca({ a: "conj", i: r, l: f, label: l, sub: u + " PE", low: n < u, cls: "el-" + x(s), extra: ` data-pe="${u}"` })).join("")}</div>
        </div>
      </div>
    </div>`;
          })
          .join("")
      : e.rit.length && a.q.trim()
        ? `<div class="cb-empty">Nenhum ritual encontrado para “${x(a.q.trim())}”.</div>`
        : "";
  }
  var it = (e) => Array.isArray(e.cbMix) && e.cbMix.includes("arm") && e.cbMix.includes("itens");
  function Wa(e, a, o, t = "") {
    return `<button type="button" class="sec-add" data-a="${e}"${t ? ` data-l="${t}"` : ""}
    aria-haspopup="dialog" aria-label="${x(o)}" title="${x(o)}"><b class="sec-add-label">${x(a)}</b></button>`;
  }
  var ze = (e, a, o = "") => `<div class="sec-hd"><span>${e}</span>${a > 0 ? `<i>${a}</i>` : ""}${o}</div>`,
    nt = (e, a, o) => {
      let t = Object.keys(o),
        r = (Array.isArray(e[a]) ? e[a] : [])
          .flatMap((s) => (s === "rtop" ? ["rsearch", "rdt"] : [s]))
          .filter((s, i, n) => t.includes(s) && n.indexOf(s) === i);
      return (
        t.forEach((s) => {
          r.includes(s) || r.push(s);
        }),
        r.map((s) => o[s]).join("")
      );
    };
  function _1({ ficha: e, filtros: a }) {
    let o = e.classe === "Ocultista" && e.trilha === "Graduado" && e.nex >= 65 ? 5 : 0,
      t = 10 + Tt(e) + (Number(e.attr.PRE) || 0) + (Number(e.dt) || 0) + o,
      r = {};
    return (
      (r.rsearch = `<div class="cb-blk" data-blk="rsearch">
      <div class="rit-top">
        <div class="rit-controls">
          <div class="search-box rit-search${a.q ? " has-q" : ""}" role="search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
            <input id="q" type="search" placeholder="Buscar ritual…" value="${x(a.q)}" aria-label="Buscar ritual" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
            <span class="rs-count" id="qCount" aria-live="polite">${Zr(e, a)}</span>
            <button type="button" class="rs-clear" id="qClear" aria-label="Limpar busca" title="Limpar busca"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button>
          </div>
        </div>
      </div></div>`),
      (r.rdt = `<div class="cb-blk" data-blk="rdt">
      <div class="rit-top">
        <div class="dt-ctl">
          <div class="dt-box" title="10 + Limite de PE/Turno (${Tt(e)}) + Presença (${e.attr.PRE}) + Bônus (${(Number(e.dt) || 0) >= 0 ? "+" : ""}${Number(e.dt) || 0})${o ? " + Graduado (+5)" : ""}">
            <div class="dt-row">
              <button type="button" class="dt-step" data-a="dtstep" data-i="-1" aria-label="Diminuir DT de rituais">&minus;</button>
              <strong>${t}</strong>
              <button type="button" class="dt-step" data-a="dtstep" data-i="1" aria-label="Aumentar DT de rituais">+</button>
            </div>
            <span>DT de Rituais</span>
          </div>
        </div>
      </div></div>`),
      (r.rfil = `<div class="cb-blk" data-blk="rfil">
      <div class="rit-fil">
        <div class="rf-row">
          <span class="rf-lbl">Elemento</span>
          <div class="rf-grid rf-el" role="group" aria-label="Elemento">
            ${To.map(
              (s) => `
              <button class="rf-chip${a.fe === s ? " on" : ""}" data-a="fe" data-i="${s}" title="Filtrar: ${s}" aria-label="${s}" aria-pressed="${a.fe === s}">
                <img src="${Ya[s]}" alt="">
              </button>
            `,
            ).join("")}
          </div>
        </div>
        <div class="rf-row">
          <span class="rf-lbl">Círculo</span>
          <div class="rf-grid rf-ci" role="group" aria-label="Círculo">
            ${Sa.map(
              (s, i) => `
              <button class="rf-chip${a.fc === i + 1 ? " on" : ""}" data-a="fc" data-i="${i + 1}" title="${i + 1}º Círculo" aria-label="${s} — ${i + 1}º círculo" aria-pressed="${a.fc === i + 1}">
                <b>${s}</b>
              </button>
            `,
            ).join("")}
          </div>
        </div>
        ${a.fe || a.fc ? '<button class="rf-clear" data-a="fclr">Limpar filtros</button>' : ""}
      </div></div>`),
      (r.rlist = `<div class="cb-blk" data-blk="rlist">
      ${ze("Rituais", e.rit.length, Wa("lib", "Grimório", "Grimório de rituais"))}
      <div class="rl-list" id="rl">${Yr(e, a)}</div></div>`),
      `<div class="panel-scroll cb-col cb-row" data-ord="ritOrder" data-cnt="4">${nt(e, "ritOrder", r)}</div>`
    );
  }
  function ni(e, a) {
    let o = Xr(e, a);
    return !o.length && rt(e).length && a.hq.trim()
      ? `<div class="cb-empty">Nenhuma habilidade encontrada para “${x(a.hq.trim())}”.</div>`
      : H1(e, o);
  }
  function el(e, a) {
    return H1(
      e,
      Xr(e, a).filter(({ h: o }) => _e(o) === "Poder"),
    );
  }
  function F1(e, a) {
    let o = v("#hl");
    o && (_o(o), (o.innerHTML = ni(e, a)), Co(o));
    let t = v("#hcp");
    t && ((t.innerHTML = el(e, a)), Co(t));
  }
  function al(e) {
    return `<div class="hab2-foot">
          ${he({ key: "premonitionSkill", val: e.premonitionSkill || "", options: Do.map(([a]) => a).filter((a) => a !== "Vontade"), placeholder: "Perícia da premonição" })}
          ${qo([ca({ a: "premonition", label: e.scenePE == null ? "Sinal da premonição" : "Encerrar cena", sub: e.scenePE == null ? "+2 PE temporários" : "Remover PE temporários" })])}
        </div>`;
  }
  function H1(e, a) {
    let o = Me(e);
    return a
      .map(({ h: t, i: r, premonicao: s, versatilidade: i, escolha: n }) => {
        let c = Lo(t),
          l = _e(t);
        if (i) {
          let Q = (n?.custos || []).map(([g, m, , h = 0]) =>
            ca({
              a: "cast",
              i: g,
              l: h,
              label: m || "Usar",
              sub: g + " PE" + (h ? " · " + h + " SAN" : ""),
              disabled: o < g || e.cur.san < h,
            }),
          );
          return Ft({
            title: t.n,
            tags: [["Classe", "t-classe"], ["NEX 50%"]],
            desc: t.desc,
            mid: qo([ca({ a: "versatilidade", label: n ? "Trocar escolha" : "Escolher poder ou trilha" })]),
            btns: Q,
          });
        }
        let u = c > 0 && o < c,
          f = r == null ? "" : `data-org="hab" data-oi="${r}"`;
        return `<article class="hab2${c || s ? " ativa" : " passiva"}" ${f}>
      <div class="hab2-top">
        <div class="hab2-tit">
          <h4>${x(aa(t)) || "Sem nome"}</h4>
          <div class="hab2-tags">
            ${l ? `<span class="hab2-tag t-${x(l.toLowerCase())}">${x(l)}</span>` : ""}
            ${s ? `<span class="hab2-tag pe">${ha(e)} PE temporários</span>` : ""}
            ${c || !s ? `<span class="hab2-tag ${c ? "pe" : "pas"}">${c ? c + " PE" : "Passiva"}</span>` : ""}
          </div>
        </div>
      </div>
      ${t.desc ? `<div class="hab2-desc">${x(t.desc)}</div>` : ""}
      ${c ? `<div class="hab2-foot">${qo([ca({ a: "hcast", i: r, sub: c + " PE", low: u, title: u ? "PE insuficiente" : "Gastar " + c + " PE" })])}</div>` : ""}
      ${s ? al(e) : ""}
      ${r == null ? "" : Ta("hab", r, aa(t))}
    </article>`;
      })
      .join("");
  }
  function Wr(e, a) {
    return a.hq.trim() || a.hf !== "all" ? `${Xr(e, a).length}/${rt(e).length}` : "";
  }
  var ol = ["Sangue", "Morte", "Conhecimento", "Energia"];
  function G1() {
    let e = d().monstEl || "";
    if (e)
      return `<div class="tec-row" style="margin-bottom:8px"><button class="tec-chip on" disabled aria-pressed="true">${e}</button></div>`;
    let a = ol
        .map(
          (t) =>
            `<button class="tec-chip${ge().monstPend === t ? " on" : ""}" data-a="monsel" data-i="${t}" aria-pressed="${ge().monstPend === t}">${ge().monstPend === t ? "Confirmar " + t : t}</button>`,
        )
        .join(""),
      o = ge().monstPend
        ? `<div class="rit-desc" style="margin-bottom:6px">Toque de novo em “${ge().monstPend}” para confirmar. Depois de confirmado, o elemento não pode mais ser alterado.</div>`
        : "";
    return `<div class="tec-row" style="margin-bottom:8px">${a}</div>${o}`;
  }
  var tl = {
    Sangue: "beber sangue humano",
    Morte: "inalar cinzas de mortos",
    Conhecimento: "tatuar palavras que causam medo",
    Energia: "receber choques de cabos elétricos",
  };
  function B1(e, a) {
    if (a === 0) {
      if (!d().monstEl) return "Escolha um elemento.";
      let i = String(e)
        .split(
          `
`,
        )
        .find((n) => n.startsWith("• " + d().monstEl.toUpperCase() + ":"));
      return i ? i.slice(2) : "";
    }
    let o = (d().monstEl || "").toUpperCase();
    e = String(e)
      .replace(
        / Escolha um elemento: Sangue, Morte, Conhecimento ou Energia\./,
        d().monstEl ? ` Seu elemento: ${d().monstEl}.` : " Escolha um elemento.",
      )
      .replace(/ \(Sangue: beber[^)]*\)/, d().monstEl ? ` (por exemplo, ${tl[d().monstEl]})` : "")
      .replace(
        / Se adquirir afinidade com um elemento, deverá escolher aquele selecionado para esta habilidade\./,
        d().monstEl
          ? ""
          : " Se adquirir afinidade com um elemento, deverá escolher aquele para esta habilidade.",
      );
    let t = e.split(`
`),
      r = [],
      s = !1;
    for (let i of t) {
      if (i.startsWith("• ")) {
        o && i.startsWith("• " + o + ":") && (r.push(i), (s = !0));
        continue;
      }
      r.push(i);
    }
    if (!o && t.some((i) => i.startsWith("• "))) {
      let i = r.findIndex((c) => /^(Especial|Transformação)/.test(c)),
        n = "Escolha um elemento acima para ver os efeitos.";
      i < 0 ? r.push(n) : r.splice(i, 0, n);
    } else if (o && s) {
      let i = r.findIndex((l) => l.startsWith("• ")),
        n = r.splice(i, 1)[0],
        c = r.findIndex((l) => /^(Especial|Transformação)/.test(l));
      c < 0 ? r.push(n) : r.splice(c, 0, n);
    }
    return r.join(`
`);
  }
  function rl(e, a) {
    let o = Number(e.nex) >= 65 ? ["amp", "des", "let", "per"] : ["amp", "des"],
      t = o.reduce((n, c) => n + (a[c] || 0), 0),
      r = qr() * t,
      s = Me(e),
      i = (n) =>
        ({
          amp: "Amplo" + (a.amp ? " ×" + a.amp : ""),
          des: "Destruidor",
          let: "Letal" + (a.let ? (a.let > 1 ? " +5" : " +2") : ""),
          per: "Perfurante",
        })[n];
    return `<div class="tec-row">${o.map((n) => `<button class="tec-chip${a[n] ? " on" : ""}" data-a="tecfx" data-i="${n}" aria-pressed="${!!a[n]}">${i(n)}</button>`).join("")}</div>
    ${qo([ca({ a: "tecuse", label: t ? (s < r ? "Falta PE" : "Usar") : "Escolha um efeito", sub: r ? r + " PE" : "", disabled: !t || s < r })])}`;
  }
  function U1(e, a) {
    if (!e.trilha || /Sem Trilha|Nenhuma/.test(e.trilha) || e.classe === "Mundano") return "";
    let t = e.trackAbilities || {},
      r = fn(e)
        .map((n, c) => ({ nex: n, i: c }))
        .filter((n) => Number(e.nex) >= n.nex);
    if (!r.length) return "";
    let s = Me(e),
      i = e.cur.san ?? Y(e).san;
    return r
      .map(({ nex: n, i: c }) => {
        let l = e.backupTrail,
          u =
            l && l.classe === e.classe && l.n === e.trilha && !Qo(e.trilha)
              ? l.hab[c]
              : (Ye[e.trilha] || [])[c],
          f = t[rr(e, n)] || {},
          Q = f.name || f.desc ? f : u ? { name: `${u[0]} — NEX ${n}%`, desc: u[1] } : {},
          g =
            (Qo(e.trilha) && u?.[2]) ||
            (po[e.trilha] || [])[c] ||
            [...new Set((Q.desc || "").match(/\d+(?= ?PE\b)/g) || [])].map((P) => [+P]);
        (e.trilha === "Pirotécnico" && c === 0 && (g = Number(e.nex) >= 40 ? [g[1] || [1]] : g.slice(0, 1)),
          e.trilha === "Aniquilador" && c === 1 && (g = []));
        let m = g.filter((P) => Number(e.nex) >= (P[2] || 0)),
          h = m.map(([P, E, , p = 0]) =>
            ca({
              a: "cast",
              i: P,
              l: p,
              label: E && m.length > 1 ? E.charAt(0).toUpperCase() + E.slice(1) : "Usar",
              sub: `${P} PE${p ? ` · ${p} SAN` : ""}`,
              low: !1,
              disabled: s < P || i < p,
              title: `Gastar ${P} PE${p ? ` e ${p} SAN` : ""}`,
            }),
          ),
          A = m.length ? Math.min(...m.map((P) => P[0])) : 0;
        return Ft({
          title: Q.name || `Habilidade de ${e.trilha} — NEX ${n}%`,
          tags: [
            ["Trilha", "t-trilha"],
            ["NEX " + n + "%"],
            m.length ? [(m.length > 1 ? "a partir de " : "") + A + " PE", "pe"] : ["Passiva", "pas"],
          ],
          desc:
            e.trilha === "Monstruoso"
              ? B1(Q.desc || "", c)
              : Q.desc || "O texto desta habilidade ainda não está na ficha. Consulte o livro.",
          mid:
            (e.trilha === "Monstruoso" ? G1() : "") +
            (e.trilha === "Aniquilador" && n === 40 ? rl(e, a) : ""),
          btns: h,
        });
      })
      .join("");
  }
  var sl = [5, 25, 55, 85],
    il = (e) => sl.filter((a) => e >= a).length - 1,
    nl = (e, a) => {
      let o = e.filter(([t]) => a >= t).pop();
      return o ? `<b>NEX ${o[0]}%: ${o[1]}</b>` : "";
    };
  function J1(e) {
    let a = Ca[e.classe],
      o = Number(e.nex);
    if (!a || o < 5) return "";
    let t = Me(e),
      r = (i, n, c) =>
        ca({
          a: "cast",
          i,
          l: 0,
          label: c ? n.charAt(0).toUpperCase() + n.slice(1) : "Usar",
          sub: c ? `${i} PE` : `${i} PE · ${n}`,
          disabled: t < i,
          title: `Gastar ${i} PE`,
        });
    return a
      .filter((i) => i.n !== "Versatilidade" && (!i.min || o >= i.min))
      .map((i) => {
        let n = "",
          c = [];
        if ((i.tiers && (n += `<div class="cls-tiers">${nl(i.tiers, o)}</div>`), i.pe))
          if (i.eclet) {
            let [l, u] = a.find((f) => f.n === "Engenhosidade")?.adicionais || [2, 4];
            (c.push(r(i.pe[0], "treinado", !0)),
              o >= 40 && c.push(r(i.pe[0] + l, "veterano", !0)),
              o >= 75 && c.push(r(i.pe[0] + u, "expert", !0)));
          } else {
            let l = Math.min(il(o), i.pe.length - 1);
            for (let u = 0; u <= l; u++) c.push(r(i.pe[u], i.lbl[u], l > 0));
          }
        return Ft({
          title: i.n,
          tags: [
            ["Classe", "t-classe"],
            c.length ? [(c.length > 1 ? "a partir de " : "") + i.pe[0] + " PE", "pe"] : ["Passiva", "pas"],
          ],
          desc: i.desc,
          mid: n,
          btns: c,
        });
      })
      .join("");
  }
  function K1({ ficha: e, filtros: a, tecnologia: o }) {
    let t = rt(e).length,
      r = J1(e),
      s = e.classe === "Mundano" || Number(e.nex) < 10 ? "" : U1(e, o),
      i = Wa("pwrlib", "Catálogo", "Catálogo de poderes"),
      n = { hcls: !!r, htr: !!s, hpow: !0 },
      c = Array.isArray(e.habMix)
        ? e.habMix
        : Array.isArray(e.habMerge) && e.habMerge.length
          ? [...e.habMerge, "hpow"]
          : [];
    ((c = hr.filter((g) => c.includes(g) && n[g])), c.length < 2 && (c = []));
    let l = c.length ? c[c.length - 1] : "",
      u = (g) => `${
        t
          ? `
        <div class="hab2-bar">
          <div class="search-box rit-search${a.hq ? " has-q" : ""}" role="search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
            <input id="hq" type="search" placeholder="Buscar habilidade…" value="${x(a.hq)}" aria-label="Buscar habilidade" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
            <span class="rs-count" id="hCount" aria-live="polite">${Wr(e, a)}</span>
            <button type="button" class="rs-clear" id="hClear" aria-label="Limpar busca" title="Limpar busca"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button>
          </div>
        </div>
        <div class="hab2-chips" role="group" aria-label="Filtrar habilidades">
          ${[
            ["all", "Todas"],
            ["ativa", "Ativas"],
            ["passiva", "Passivas"],
            ["origem", "Origem"],
          ]
            .map(
              ([m, h]) =>
                `<button class="hab2-chip${a.hf === m ? " on" : ""}" data-a="hfil" data-i="${m}" aria-pressed="${a.hf === m}">${h}</button>`,
            )
            .join("")}
        </div>`
          : ""
      }
        ${g}
        <div id="hl">${ni(e, a)}</div>`,
      f = { hcls: r, htr: s },
      Q = {};
    return (
      ["hpow", "hcls", "htr"].forEach((g) => {
        if (n[g])
          if (c.length && g === l) {
            let m = c
                .filter((P) => P !== g)
                .map((P) => `<div class="mg-grp" data-mg="${P}">${f[P]}</div>`)
                .join(""),
              h = c.includes("hpow"),
              A = h ? ze("Habilidades e poderes", t || null, i) : ze("Classe e trilha");
            Q[g] = `<div class="cb-blk" data-blk="${g}">${A}${h ? u(m) : `${m}${f[g]}`}</div>`;
          } else
            c.includes(g) ||
              (g === "hcls"
                ? (Q.hcls = `<div class="cb-blk" data-blk="hcls">${ze("Habilidades de classe")}${r}</div>`)
                : g === "htr"
                  ? (Q.htr = `<div class="cb-blk" data-blk="htr">${ze("Progressão da trilha")}${s}</div>`)
                  : (Q.hpow = `<div class="cb-blk" data-blk="hpow">${ze("Habilidades e poderes", t || null, i)}${u("")}</div>`));
      }),
      `<div class="panel-scroll cb-col" data-ord="habOrder" data-cnt="${Object.keys(Q).length}">${nt(e, "habOrder", Q)}</div>`
    );
  }
  var dl = (e) =>
    String(e || "")
      .split(
        `
`,
      )
      .reduce((a, o) => a + Math.max(1, Math.ceil(o.length / 42)), 0) > 5;
  function X1({ ficha: e, notaAberta: a }) {
    let o = ({ a: c, i: l }) => {
        let u = Ws(c) || dl(c.desc),
          f = a(c);
        return `
          <div class="item-card hab-card anot-card${c.pin ? " pinned" : ""}" data-org="anot" data-oi="${l}">
            <div class="item-top">
              <h4>${c.pin ? '<i class="pin-ico" aria-label="Fixada"></i>' : ""}${x(c.n)}</h4>
            </div>
            ${c.desc ? `<div class="rit-desc anot-desc${Ws(c) ? " has-img" : ""}${u && !f ? " clamp" : ""}">${kt(c)}</div>${u ? `<button class="anot-more" data-a="anotmore" data-i="${l}" aria-expanded="${f}">${f ? "Ler menos" : "Ler mais"}</button>` : ""}` : ""}
            <div class="rit-actions">
              <span style="flex:1"></span>
              <button class="mini-btn${c.pin ? " on" : ""}" data-a="pinanot" data-i="${l}">${c.pin ? "Desafixar" : "Fixar"}</button>
              <button class="mini-btn" data-a="edit" data-l="anot" data-i="${l}">Editar</button>
            </div>
            ${Ta("anot", l, c.n)}
          </div>
        `;
      },
      t = e.anot.map((c, l) => ({ a: c, i: l })),
      r = t.filter((c) => c.a.pin),
      s = t.filter((c) => !c.a.pin),
      i = {};
    r.length &&
      s.length &&
      (i.apin = `<div class="cb-blk" data-blk="apin">${ze("Fixadas", r.length)}${r.map(o).join("")}</div>`);
    let n = r.length && s.length ? s : [...r, ...s];
    return (
      (i.alist = `<div class="cb-blk" data-blk="alist">${ze("Anotações", e.anot.length, Wa("new", "Adicionar", "Adicionar anotação", "anot"))}${n.map(o).join("")}</div>`),
      `<div class="panel-scroll cb-col" data-ord="anotOrder" data-cnt="${Object.keys(i).length}">${nt(e, "anotOrder", i)}</div>`
    );
  }
  function Z1(e, a) {
    return e === "ace" &&
      !/^(utensilio|vestimenta)/.test(Qe(a.n)) &&
      !/^(utensílio|vestimenta)/i.test(a.desc || "")
      ? []
      : fr[e] || [];
  }
  function Y1(e, a) {
    if (a === "arm" || e.n === "Soqueira") return "arm";
    if (/^Balas (curtas|longas)$/i.test(e.n)) return "mun";
    if (/^(protecao (leve|pesada)|escudo)/.test(Qe(e.n))) return "pro";
    if (e.grupo === "ace" || se.ace.some(([o]) => o === e.n) || /^(vestimenta|utensilio)/.test(Qe(e.n)))
      return "ace";
  }
  function di(e, a, o, renderInfo = (mods) => mods) {
    let t = Y1(e, a);
    if (!t) return renderInfo("");
    let r = Z1(t, e).length ? "Melhorias e maldições" : "Melhorias";
    let mods = [...Js(e), ...(e.maldicoes || [])]
      .map((i) => `<span class="inv-chip mod-chip">${x(i)}</span>`)
      .join("");
    return (
      renderInfo(mods) +
      `<button type="button" class="mod-action" data-a="melhorias" data-l="${a}" data-i="${o}"
      aria-haspopup="dialog" title="${r}" aria-label="${r} · ${x(e.n)}">
      <svg aria-hidden="true" viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
        <path d="M2 6h3m4 0h9M2 14h9m4 0h3"/><circle cx="7" cy="6" r="2"/><circle cx="13" cy="14" r="2"/>
      </svg><span>Melhorias</span></button>`
    );
  } // Referências ao mesmo acervo vetorial usado por gearIcon.
  const modPrints = {
    "Calibre Grosso": "Balas longas",
    Discreta: "Coldre saque rápido",
    Explosiva: "Munição Jurada",
    Tática: "Faca tática",
    "Visão de Calor": "Óculos de visão térmica",
    Antielemento: "Catalisador ritualístico de Conhecimento",
    Ritualística: "Componentes ritualísticos de (elemento)",
    Senciente: "Vislumbre do Fim",
    Consumidora: "Ampulheta do tempo sofrido",
    Erosiva: "Dose d'A Praga",
    Lancinante: "Primeira Adaga, A",
    Predadora: "Mandíbula agonizante",
    Blindada: "Proteção pesada",
    Reforçada: "Proteção leve",
    Aprimorado: "Kit de perícia",
    Discreto: "Óculos escuros",
    "Função adicional": "Chaves",
    "Aprimorado (função adicional)": "Manual operacional",
    Instrumental: "Utensílio",
    Profética: "Lente de revelação (modificação)",
    Sombria: "Casaco de Lodo",
    Cinética: "Braçadeira reforçada",
    Lépida: "Pé de morto",
    Voltaica: "Ligação direta infernal",
    Letárgica: "Relógio de Arnaldo",
    Repulsiva: "Amarras Mortais",
    Regenerativa: "Peitoral da Segunda Chance",
    Sádica: "Coroa de Espinhos",
    Carisma: "Máscara das Pessoas nas Sombras",
    Conjuração: "Pergaminho da Pertinácia",
    "Escudo Mental": "Arreio neural",
    Reflexão: "Espelho refletor",
    Sagacidade: "Tábula do saber custoso",
    Defesa: "Escudo",
    Destreza: "Shuriken",
    Potência: "Catalisador potencializador de (elemento)",
    "Esforço Adicional": "Alimento energético",
    Disposição: "Coração Pulsante",
    Pujança: "Punhos Enraivecidos",
    Vitalidade: "Frasco de Vitalidade",
  };
  function workshopIcon(name) {
    if (modPrints[name]) return nexGlyph(modPrints[name]);
    const metal = "url(#nexMetal)",
      black = "#090a0c",
      silver = "#a9acb1",
      path = (d, fill = metal, w = 3) =>
        `<path d="${d}" fill="${fill}" stroke="${w ? black : "none"}" stroke-width="${w}"/>`,
      cut = (d) => path(d, black, 0),
      shade = (d) => path(d, silver, 0),
      line = (d, w = 3) => path(d, "none", w),
      box = (x, y, w, h, r = 2, f = metal) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${black}" stroke-width="3"/>`,
      dot = (x, y, r, f = black, w = 0) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${black}" stroke-width="${w}"/>`,
      group = (tr, content) => `<g transform="${tr}">${content}</g>`,
      tilt = (a, svg) => group("rotate(" + a + " 50 50)", svg),
      place = (x, y, k, svg) =>
        group("translate(" + x + " " + y + ") scale(" + k + ") translate(-50 -50)", svg),
      orig = (n) => printArt[printIndex.get(sketchKey(n))],
      spark = (x, y, k) =>
        group(
          "translate(" + x + " " + y + ") scale(" + k + ")",
          path("M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z", "#fff", 2),
        ),
      drop =
        path("M50 3C42 22 16 47 16 65A34 34 0 0 0 84 65C84 46 58 23 50 3Z") +
        cut("M47 27Q4 78 52 87Q26 72 47 27Z") +
        shade("M58 35Q95 76 57 88Q80 71 58 35Z"),
      gun = path("M-6 41H31V58H-6Z") + box(-9, 37, 13, 25) + line("M10 47H24"),
      shield = (d) =>
        tilt(
          -13,
          path("M50 2L92 13V56Q87 84 50 100Q13 84 8 56V13Z") +
            cut("M50 11L84 20V55Q80 77 50 91Q20 77 16 55V20Z") +
            dot(15, 18, 2) +
            dot(85, 18, 2) +
            dot(50, 95, 2) +
            d,
        );
    let art,
      scale = 0.53;
    switch (name) {
      case "Alongada":
        scale = 0.5;
        art = tilt(
          -41,
          box(-9, 33, 34, 33) +
            line("M-2 34V65M6 34V65M14 34V65") +
            box(24, 39, 81, 22) +
            box(93, 34, 16, 32) +
            cut("M30 44H88L79 49H30Z") +
            shade("M26 56H91V60H26Z") +
            path("M74 39L81 28H88V39Z"),
        );
        break;
      case "Certeira":
        art = tilt(
          -15,
          box(38, 0, 24, 100, 4) +
            box(0, 38, 100, 24, 4) +
            dot(50, 50, 43, metal, 3) +
            dot(50, 50, 34) +
            dot(50, 50, 25, metal, 3) +
            line("M50 19V38M50 62V81M19 50H38M62 50H81", 4) +
            dot(50, 50, 7) +
            dot(48, 48, 2, "white"),
        );
        scale = 0.49;
        break;
      case "Compensador":
        scale = 0.5;
        art = tilt(
          -35,
          gun +
            box(16, 28, 90, 44, 5) +
            box(14, 27, 12, 46) +
            line("M96 29V71M32 64H90") +
            cut("M35 34H47L42 56H30ZM55 34H67L62 56H50ZM75 34H87L82 56H70Z"),
        );
        break;
      case "Cruel":
        scale = 0.48;
        art = place(43, 47, 0.93, orig("Machete")) + place(80, 77, 0.46, drop);
        break;
      case "Dum Dum":
        art = tilt(
          32,
          path("M26 39V11L33 1L44 14L50 4L58 14L69 1L74 11V39Z") +
            cut("M33 8L44 19V30ZM68 9L56 18V29Z") +
            box(24, 34, 52, 57) +
            box(21, 86, 58, 10) +
            line("M25 43H74M25 78H74M34 49V69") +
            shade("M60 46H73V76H60Z"),
        );
        break;
      case "Ferrolho Automático":
        scale = 0.5;
        art = tilt(
          -34,
          box(-4, 44, 108, 26) +
            box(8, 37, 64, 39) +
            box(-7, 40, 15, 34) +
            line("M79 45V69M87 45V69M95 45V69") +
            cut("M17 47H62V56H17Z") +
            box(26, 21, 11, 32) +
            dot(31, 19, 13, metal, 3) +
            dot(28, 16, 5) +
            line("M16 65H42M50 65H63"),
        );
        break;
      case "Mira Laser":
        scale = 0.5;
        art = tilt(
          -32,
          box(8, 28, 46, 13) +
            box(-4, 36, 72, 37, 5) +
            box(-7, 39, 15, 31) +
            box(60, 40, 14, 29) +
            cut("M14 43H50L44 53H14Z") +
            line("M16 62H38") +
            dot(49, 62, 4) +
            box(74, 51, 27, 6) +
            dot(103, 54, 7, metal, 3),
        );
        break;
      case "Mira Telescópica":
        scale = 0.48;
        art = tilt(
          -37,
          box(21, 58, 42, 15) +
            path("M-8 32H13L24 40H66L83 27H107V73H83L66 60H24L13 68H-8Z") +
            box(32, 32, 23, 36) +
            box(35, 21, 17, 11) +
            box(30, 18, 27, 9) +
            dot(43, 50, 7) +
            line("M0 33V67M8 33V67M87 28V72M98 28V72M59 46H70") +
            shade("M69 57L81 49V68Z"),
        );
        break;
      case "Perigosa":
        art = place(49, 53, 0.96, orig("Punhal")) + spark(76, 15, 0.98) + spark(88, 35, 0.53);
        break;
      case "Silenciador":
        scale = 0.5;
        art = tilt(
          -38,
          gun +
            box(12, 31, 96, 38, 7) +
            box(12, 32, 13, 36) +
            line("M93 33V67M100 33V67M33 41H84M33 49H70") +
            shade("M28 58H91V66H28Z") +
            dot(83, 50, 3),
        );
        break;
      case "Empuxo":
        scale = 0.455;
        art =
          place(56, 51, 0.9, orig("Machadinha")) +
          path("M2 58Q-3 11 36 11L35 1L56 16L33 32L35 21Q9 22 2 58Z");
        break;
      case "Energética":
        art =
          place(46, 53, 1, orig("Espada")) +
          path("M21 4L3 33H15L9 54L36 21H23L32 4ZM87 48L68 72H79L72 95L97 63H84L94 48Z");
        break;
      case "Vibrante":
        art =
          place(50, 49, 0.92, orig("Baioneta")) +
          path("M3 54Q-1 15 38 6Q11 21 11 54ZM97 46Q101 85 62 94Q89 79 89 46Z") +
          path("M17 54Q16 33 35 24L24 49ZM83 46Q84 67 65 76L76 51Z");
        break;
      case "Repulsora":
        art = shield(path("M50 20L24 47H37V62L50 75L63 62V47H76Z") + cut("M50 30L55 41V61L50 66Z"));
        break;
      case "Sanguinária":
        scale = 0.5;
        art = place(45, 47, 0.95, orig("Faca")) + place(80, 68, 0.54, drop) + place(53, 87, 0.25, drop);
        break;
      case "Antibombas":
        art = shield(
          dot(47, 54, 21, metal, 3) +
            line("M34 49Q38 41 44 41") +
            path("M48 34L56 25L67 34L60 40Z") +
            spark(69, 23, 0.8),
        );
        break;
      case "Abascanta":
        art = shield(path("M50 21L22 65H78Z") + cut("M50 35L34 59H66Z") + dot(50, 52, 6, metal));
        break;
      default:
        const element = name.split(" · ")[1];
        art = shield(place(50, 47, 0.61, orig("Catalisador ritualístico de " + element) || drop));
    }
    return nexFrame("oficina", "translate(32 32) scale(" + scale + ") translate(-50 -50)", art);
  }
  function workshopRow(kind, name, description, chosen, element = "") {
    const id = "effect-" + ir();
    return `<article class="preview-card${chosen ? " on" : ""}">
   <div class="preview-row">
    <label class="preview-item">
     <input type="checkbox" data-pick="${kind}" value="${x(name)}" aria-label="${x(name)}" aria-describedby="${id}" ${chosen ? "checked" : ""}>
     <span class="preview-name"><span class="gear-icon">${workshopIcon(name)}</span><span class="gear-name">${x(name)}</span></span>
     <svg class="chosen-mark" aria-hidden="true" viewBox="0 0 20 20"><path d="M3 10l4 4 10-10"/></svg>
    </label>
    <button type="button" class="preview-toggle" aria-expanded="false" aria-label="Detalhes de ${x(name)}" aria-controls="${id}">${jt}</button>
   </div>
   <div class="xp-body" id="${id}" inert><div class="xp-in"><div class="xp-pad"><p class="preview-text">${x(description)}</p></div></div></div>
   ${element ? `<img class="preview-element" hidden alt="${x(element)}">` : ""}
  </article>`;
  }
  function workshopCurses(rows, chosen) {
    const groups = new Map();
    for (const [name, element, desc] of rows) {
      if (!groups.has(element)) groups.set(element, []);
      groups.get(element).push(workshopRow("curse", name, desc, chosen.includes(name), element));
    }
    return [...groups]
      .map(
        ([element, cards]) =>
          `<div class="work-group"><h4>${x(element)} · ${x($s[element])}</h4><div class="cat-list">${cards.join("")}</div></div>`,
      )
      .join("");
  }
  function setupWorkshop(root) {
    const query = root.querySelector(".work-search"),
      pills = root.querySelector(".work-picks"),
      empty = root.querySelector(".work-empty"),
      tabs = [...root.querySelectorAll("[data-show]")],
      panels = [...root.querySelectorAll("[data-panel]")],
      choices = [...root.querySelectorAll("[data-pick]")];
    const options = choices.map((input) => {
      const card = input.closest(".preview-card");
      return {
        input,
        card,
        search: sketchKey(input.value + " " + card.querySelector(".preview-text").textContent),
      };
    });
    function filter() {
      const term = sketchKey(query.value);
      options.forEach(({ card, search }) => (card.hidden = !search.includes(term)));
      for (const group of root.querySelectorAll(".work-group"))
        group.hidden = !group.querySelector(".preview-card:not([hidden])");
      empty.hidden = !!root.querySelector("[data-panel]:not([hidden]) .preview-card:not([hidden])");
    }
    function show(kind) {
      panels.forEach((panel) => (panel.hidden = panel.dataset.panel !== kind));
      tabs.forEach((tab) => tab.setAttribute("aria-pressed", String(tab.dataset.show === kind)));
      query.placeholder = kind === "mod" ? "Buscar melhoria…" : "Buscar maldição…";
      query.setAttribute("aria-label", query.placeholder);
      query.value = "";
      filter();
    }
    function update() {
      const picked = choices.filter((input) => input.checked);
      root.querySelector(".work-total").textContent =
        picked.length === 1 ? "1 escolha" : picked.length + " escolhas";
      options.forEach(({ input, card }) => card.classList.toggle("on", input.checked));
      tabs.forEach((tab) => {
        const n = picked.filter((el) => el.dataset.pick === tab.dataset.show).length;
        tab.textContent =
          (tab.dataset.show === "mod" ? "Melhorias" : "Maldições") + (n ? " (" + n + ")" : "");
      });
      pills.replaceChildren();
      picked.forEach((input) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = input.value + " ×";
        b.setAttribute("aria-label", "Remover " + input.value);
        b.onclick = () => input.click();
        pills.append(b);
      });
    }
    tabs.forEach((tab) => (tab.onclick = () => show(tab.dataset.show)));
    query.oninput = filter;
    root.addEventListener("change", update);
    show("mod");
    update();
  }
  function W1(e, a) {
    let o = d();
    if (!["arm", "inv"].includes(e)) return;
    let t = o[e][a];
    if (!t) return;
    let r = Y1(t, e);
    if (!r) return;
    let s = Js(t),
      i = t.maldicoes || [],
      n = (m, h) => {
        if (t.n === "Soqueira") return ["Certeira", "Cruel", "Discreta", "Perigosa", "Tática"].includes(m);
        if (r === "arm") return at(u1[m], { ...t, mods: h });
        if (r === "pro") {
          if (["Blindada", "Antibombas"].includes(m)) return Qe(t.n).startsWith("protecao pesada");
          if (m === "Discreta") return Qe(t.n).startsWith("protecao leve") && !h.includes("Reforçada");
          if (m === "Reforçada") return !h.includes("Discreta");
        }
        return m !== "Aprimorado (função adicional)" || h.includes("Função adicional");
      },
      c = (r === "arm" ? vr : fo[r]).filter(
        ([m]) =>
          s.includes(m) ||
          ((!["Dum Dum", "Explosiva"].includes(m) || r === "mun") &&
            n(m, ["Ferrolho Automático", "Função adicional"])),
      ),
      l = Z1(r, t).filter(([m]) => m !== "Empuxo" || t.sk === "Luta"),
      f = `<div class="kit-view" id="oficina">
    <div class="work-item">
     <span class="gear-icon">${nexGlyph(t.n)}</span>
     <div><b>${x(t.n)}</b><small id="prevCat"></small></div>
     <span class="work-total" aria-live="polite"></span>
    </div>
    <div class="work-picks"></div>
    ${t.n === "Coronhada" && ["1d4", "1d6", "1d4/1d6"].includes(t.dano) ? '<label class="kit-option"><input id="coronha" type="checkbox" ' + (t.dano === "1d6" ? "checked" : "") + "><span>Coronhada com 1d6 em vez de 1d4</span></label>" : ""}
    ${l.length ? '<div class="work-tabs"><button type="button" data-show="mod">Melhorias</button><button type="button" data-show="curse">Maldições</button></div>' : ""}
    <input type="search" class="work-search" placeholder="Buscar melhoria…" aria-label="Buscar melhoria">
    <section data-panel="mod">
     ${foraDaOrdem() ? "" : "<small>Cada melhoria aumenta a categoria em um nível.</small>"}
     <div class="cat-list">${c.map(([m, h]) => workshopRow("mod", m, h, s.includes(m))).join("")}</div>
    </section>
    ${
      l.length
        ? `<section data-panel="curse" hidden>
      <small>${foraDaOrdem() ? "" : "A primeira soma duas categorias. Cada outra soma uma. A partir de Agente Especial. "}Falhar no atributo indicado custa 2 SAN por maldição. Bônus iguais não se acumulam.</small>
      ${workshopCurses(l, i)}
    </section>`
        : ""
    }
    <small class="work-empty" role="status" hidden>Nenhum resultado. Tente outro termo.</small>
    <small>Use o campo abaixo para indicar perícia, ritual ou elemento. Aplique manualmente os efeitos de uso, bônus de atributo, dano condicional e custos de SAN.${r === "mun" ? " Os bônus acompanham a próxima recarga com esta caixa." : ""}</small>
    <label>Notas das melhorias<textarea id="modNota" rows="2">${x(t.notaMod || "")}</textarea></label>
    <p id="avisoMod" role="status"></p></div>`,
      Q = (m) =>
        Array.from(document.querySelectorAll('#oficina [data-pick="' + m + '"]:checked'), (h) => h.value);
    function g() {
      let m = Q("mod"),
        h = Q("curse"),
        A = {
          ...t,
          mods: [...s.filter((q) => !c.some(([C]) => q === C)), ...m],
          maldicoes: [...i.filter((q) => !l.some(([C]) => q === C)), ...h],
          notaMod: v("#modNota").value.trim(),
        };
      v("#coronha") && (A.dano = v("#coronha").checked ? "1d6" : "1d4");
      let P = e === "arm" ? ot(A) : Eo(A);
      v("#prevCat").textContent = (foraDaOrdem() ? "" : "Cat. " + P + " · ") + vo(A, o) + " esp.";
      let E = Wi(l.filter(([q]) => h.includes(q)).map(([, q]) => q)),
        p = m.find((q) => !n(q, m)),
        b = p
          ? "Verifique os requisitos de " + p + "."
          : E
            ? "Esses elementos são opressores entre si. Remova uma das maldições."
            : "";
      return (
        (v("#avisoMod").textContent =
          b ||
          (foraDaOrdem() || ["0", "I", "II", "III", "IV"].includes(P)
            ? ""
            : "A categoria ultrapassa IV. Confira os limites com o mestre.")),
        (v("#dlg .primary").disabled = !!b),
        b ? null : A
      );
    }
    (G("Melhorias", f, () => {
      let m = g();
      if (!m || o !== d() || o[e][a] !== t || !Fa(_a(o, e, m, a))) return !1;
      Object.assign(t, m);
    }),
      (v("#oficina").onchange = g),
      setupWorkshop(v("#oficina")),
      g());
  }
  const nexFit = [
    "translate(32 32) scale(0.525714) translate(-45.5 -56.5)",
    "translate(32 32) scale(0.546535) translate(-50 -56.75)",
    "translate(32 32) scale(0.484211) translate(-53.0 -44)",
    "translate(32 32) scale(0.543842) translate(-52.5 -52.25)",
    "translate(32 32) scale(0.596757) translate(-51.0 -48.25)",
    "translate(32 32) scale(0.480000) translate(-46 -47.0)",
    "translate(32 32) scale(0.543842) translate(-49.0 -50.75)",
    "translate(32 32) scale(0.584127) translate(-49.5 -47.25)",
    "translate(32 32) scale(0.609945) translate(-52.5 -50.25)",
    "translate(32 32) scale(0.584127) translate(-54 -50.75)",
    "translate(32 32) scale(0.528230) translate(-42.25 -48.25)",
    "translate(32 32) scale(0.471795) translate(-44.25 -49.5)",
    "translate(32 32) scale(0.458091) translate(-46.75 -53.25)",
    "translate(32 32) scale(0.541176) translate(-60.5 -43.25)",
    "translate(32 32) scale(0.492857) translate(-43.0 -55.25)",
    "translate(32 32) scale(0.552000) translate(-49.75 -50)",
    "translate(32 32) scale(0.525714) translate(-48.25 -51.5)",
    "translate(32 32) scale(0.546535) translate(-46.5 -49.5)",
    "translate(32 32) scale(0.525714) translate(-61.5 -43.5)",
    "translate(32 32) scale(0.490667) translate(-54.5 -48.25)",
    "translate(32 32) scale(0.446964) translate(-59.75 -46.25)",
    "translate(32 32) scale(0.484211) translate(-47.5 -59.25)",
    "translate(32 32) scale(0.528230) translate(-44.5 -42.25)",
    "translate(32 32) scale(0.488496) translate(-60.5 -41.0)",
    "translate(32 32) scale(0.554774) translate(-52 -51.75)",
    "translate(32 32) scale(0.508360) translate(-37.5 -55.25)",
    "translate(32 32) scale(0.518310) translate(-62.5 -44.25)",
    "translate(32 32) scale(0.549254) translate(-42.75 -48)",
    "translate(32 32) scale(0.504110) translate(-48.25 -44.75)",
    "translate(32 32) scale(0.506422) translate(-44 -52)",
    "translate(32 32) scale(0.492857) translate(-46 -46.5)",
    "translate(32 32) scale(0.511111) translate(-46 -50.5)",
    "translate(32 32) scale(0.504110) translate(-45.75 -51.5)",
    "translate(32 32) scale(0.518310) translate(-46.75 -54.5)",
    "translate(32 32) scale(0.513488) translate(-51.25 -55.5)",
    "translate(32 32) scale(0.530769) translate(-42.5 -60)",
    "translate(32 32) scale(0.506422) translate(-63.25 -45.5)",
    "translate(32 32) scale(0.593548) translate(-43.0 -56.5)",
    "translate(32 32) scale(0.538537) translate(-47.75 -50.75)",
    "translate(32 32) scale(0.587234) translate(-49.5 -53.75)",
    "translate(32 32) scale(0.467797) translate(-64.25 -51.5)",
    "translate(32 32) scale(0.609945) translate(-46.25 -52.25)",
    "translate(32 32) scale(0.563265) translate(-53.0 -47.25)",
    "translate(32 32) scale(0.528230) translate(-50.25 -50)",
    "translate(32 32) scale(0.541176) translate(-41.75 -51.0)",
    "translate(32 32) scale(0.528230) translate(-45.75 -55.75)",
    "translate(32 32) scale(0.569811) translate(-50 -49.75)",
    "translate(32 32) scale(0.535103) translate(-50 -51.0)",
    "translate(32 32) scale(0.532956) translate(-53.0 -50.75)",
    "translate(32 32) scale(0.589703) translate(-43.25 -50.5)",
    "translate(32 32) scale(0.471795) translate(-45.0 -50)",
    "translate(32 32) scale(0.495067) translate(-49.0 -47.75)",
    "translate(32 32) scale(0.494660) translate(-47.75 -48.25)",
    "translate(32 32) scale(0.461925) translate(-51.25 -49.75)",
    "translate(32 32) scale(0.525714) translate(-44.25 -53.0)",
    "translate(32 32) scale(0.490958) translate(-51.75 -52)",
    "translate(32 32) scale(0.623729) translate(-48.75 -50.75)",
    "translate(32 32) scale(0.545919) translate(-50 -51.25)",
    "translate(32 32) scale(0.495067) translate(-43.5 -44.75)",
    "translate(32 32) scale(0.506422) translate(-50 -50)",
    "translate(32 32) scale(0.546535) translate(-52.25 -52)",
    "translate(32 32) scale(0.578010) translate(-49.5 -47.25)",
    "translate(32 32) scale(0.495590) translate(-51.0 -50.25)",
    "translate(32 32) scale(0.451207) translate(-50.25 -50.5)",
    "translate(32 32) scale(0.499548) translate(-54.75 -51.75)",
    "translate(32 32) scale(0.486344) translate(-47.75 -47.75)",
    "translate(32 32) scale(0.515888) translate(-50.75 -45.0)",
    "translate(32 32) scale(0.488496) translate(-48.5 -49.0)",
    "translate(32 32) scale(0.518672) translate(-49.25 -44)",
    "translate(32 32) scale(0.532652) translate(-50.25 -44)",
    "translate(32 32) scale(0.452459) translate(-59.5 -51.5)",
    "translate(32 32) scale(0.539615) translate(-49.25 -49.0)",
    "translate(32 32) scale(0.520752) translate(-51.5 -50.75)",
    "translate(32 32) scale(0.497297) translate(-47.25 -46.5)",
    "translate(32 32) scale(0.514643) translate(-50.25 -45.0)",
    "translate(32 32) scale(0.533333) translate(-41.25 -57.5)",
    "translate(32 32) scale(0.530769) translate(-59.75 -43.5)",
    "translate(32 32) scale(0.515888) translate(-48 -49.0)",
    "translate(32 32) scale(0.526602) translate(-54.25 -49.75)",
    "translate(32 32) scale(0.535922) translate(-53.75 -48)",
    "translate(32 32) scale(0.538537) translate(-47.25 -49.75)",
    "translate(32 32) scale(0.454321) translate(-53.0 -59.75)",
    "translate(32 32) scale(0.515888) translate(-48 -52)",
    "translate(32 32) scale(0.520755) translate(-54.75 -48)",
    "translate(32 32) scale(0.487486) translate(-50 -51.0)",
    "translate(32 32) scale(0.507630) translate(-48.25 -50)",
    "translate(32 32) scale(0.497297) translate(-50 -49.5)",
    "translate(32 32) scale(0.506422) translate(-44.5 -48)",
    "translate(32 32) scale(0.538537) translate(-46.75 -53.0)",
    "translate(32 32) scale(0.477922) translate(-47.0 -46.25)",
    "translate(32 32) scale(0.515888) translate(-45.5 -48.25)",
    "translate(32 32) scale(0.495067) translate(-64.25 -50)",
    "translate(32 32) scale(0.528230) translate(-52.75 -46.75)",
    "translate(32 32) scale(0.517614) translate(-50 -48)",
    "translate(32 32) scale(0.495365) translate(-43.75 -46.5)",
    "translate(32 32) scale(0.450612) translate(-50 -50.25)",
    "translate(32 32) scale(0.566154) translate(-46 -47.25)",
    "translate(32 32) scale(0.506422) translate(-54.75 -48)",
    "translate(32 32) scale(0.508756) translate(-54.5 -52.25)",
    "translate(32 32) scale(0.541280) translate(-43.75 -50)",
    "translate(32 32) scale(0.522039) translate(-52 -50.25)",
    "translate(32 32) scale(0.514044) translate(-61.25 -53.25)",
    "translate(32 32) scale(0.454321) translate(-51.25 -50.75)",
    "translate(32 32) scale(0.454558) translate(-35.75 -52)",
    "translate(32 32) scale(0.528230) translate(-59.0 -49.75)",
    "translate(32 32) scale(0.568720) translate(-55.5 -48.5)",
    "translate(32 32) scale(0.490168) translate(-53.75 -50)",
    "translate(32 32) scale(0.518310) translate(-48.75 -55.25)",
    "translate(32 32) scale(0.504110) translate(-60 -43.25)",
    "translate(32 32) scale(0.475862) translate(-47.25 -50.5)",
    "translate(32 32) scale(0.541176) translate(-58.5 -52.75)",
    "translate(32 32) scale(0.520527) translate(-51.25 -51.0)",
    "translate(32 32) scale(0.533122) translate(-50 -48)",
    "translate(32 32) scale(0.511111) translate(-47.5 -43.0)",
    "translate(32 32) scale(0.511111) translate(-49.0 -51.5)",
    "translate(32 32) scale(0.515888) translate(-49.5 -51.5)",
    "translate(32 32) scale(0.563265) translate(-48.5 -51.0)",
    "translate(32 32) scale(0.510101) translate(-50 -45.5)",
    "translate(32 32) scale(0.500860) translate(-51.5 -49.75)",
    "translate(32 32) scale(0.499068) translate(-46.25 -52)",
    "translate(32 32) scale(0.620355) translate(-50 -50)",
    "translate(32 32) scale(0.535922) translate(-49.5 -51.5)",
    "translate(32 32) scale(0.497297) translate(-50 -49.5)",
    "translate(32 32) scale(0.512740) translate(-52.25 -44.75)",
    "translate(32 32) scale(0.530275) translate(-53.75 -50.75)",
    "translate(32 32) scale(0.510398) translate(-50 -50)",
    "translate(32 32) scale(0.506422) translate(-52 -42.25)",
    "translate(32 32) scale(0.463034) translate(-54 -54.25)",
    "translate(32 32) scale(0.566365) translate(-47.75 -50.5)",
    "translate(32 32) scale(0.538537) translate(-50 -46.75)",
    "translate(32 32) scale(0.484211) translate(-50 -50)",
    "translate(32 32) scale(0.480000) translate(-47.0 -43.25)",
    "translate(32 32) scale(0.557576) translate(-46.5 -48)",
    "translate(32 32) scale(0.503680) translate(-56.75 -49.0)",
    "translate(32 32) scale(0.522118) translate(-48.5 -49.75)",
    "translate(32 32) scale(0.510743) translate(-50 -50)",
    "translate(32 32) scale(0.572021) translate(-47.0 -50.25)",
    "translate(32 32) scale(0.582745) translate(-49.75 -50.5)",
    "translate(32 32) scale(0.497297) translate(-50 -50)",
    "translate(32 32) scale(0.531204) translate(-51.5 -47.5)",
    "translate(32 32) scale(0.530769) translate(-51.75 -50.5)",
    "translate(32 32) scale(0.451715) translate(-50 -50)",
    "translate(32 32) scale(0.555820) translate(-50 -51.0)",
    "translate(32 32) scale(0.508142) translate(-50.75 -49.0)",
    "translate(32 32) scale(0.530467) translate(-53.0 -48.5)",
    "translate(32 32) scale(0.543842) translate(-51.75 -52.25)",
    "translate(32 32) scale(0.525714) translate(-55.25 -49.5)",
    "translate(32 32) scale(0.529206) translate(-50 -52.25)",
    "translate(32 32) scale(0.504048) translate(-50 -50)",
    "translate(32 32) scale(0.488496) translate(-49.25 -47.0)",
    "translate(32 32) scale(0.530769) translate(-52.75 -49.5)",
    "translate(32 32) scale(0.503895) translate(-50 -50)",
    "translate(32 32) scale(0.477922) translate(-54.5 -45.75)",
    "translate(32 32) scale(0.533333) translate(-53.0 -53.25)",
    "translate(32 32) scale(0.563265) translate(-48.5 -53.0)",
    "translate(32 32) scale(0.554774) translate(-57.5 -54.25)",
    "translate(32 32) scale(0.500927) translate(-51.5 -45.5)",
    "translate(32 32) scale(0.523591) translate(-49.75 -51.0)",
    "translate(32 32) scale(0.529620) translate(-52 -49.0)",
    "translate(32 32) scale(0.494320) translate(-50 -51.75)",
    "translate(32 32) scale(0.564094) translate(-50 -51.25)",
    "translate(32 32) scale(0.488496) translate(-50 -50)",
    "translate(32 32) scale(0.530769) translate(-45.0 -49.0)",
    "translate(32 32) scale(0.557576) translate(-50 -51.0)",
    "translate(32 32) scale(0.488820) translate(-52.75 -52.25)",
    "translate(32 32) scale(0.563265) translate(-48 -48.5)",
    "translate(32 32) scale(0.548648) translate(-50 -50)",
    "translate(32 32) scale(0.530380) translate(-49.75 -50.75)",
    "translate(32 32) scale(0.499548) translate(-55.75 -57.75)",
    "translate(32 32) scale(0.504110) translate(-52 -48.75)",
    "translate(32 32) scale(0.520755) translate(-51.5 -50)",
    "translate(32 32) scale(0.541176) translate(-50 -50)",
    "translate(32 32) scale(0.565833) translate(-49.25 -46.5)",
    "translate(32 32) scale(0.483421) translate(-50 -49.0)",
    "translate(32 32) scale(0.557576) translate(-55.5 -50.5)",
    "translate(32 32) scale(0.506422) translate(-53.0 -50)",
    "translate(32 32) scale(0.465570) translate(-47.25 -47.5)",
    "translate(32 32) scale(0.446964) translate(-51.75 -45.75)",
    "translate(32 32) scale(0.506422) translate(-51.25 -51.0)",
    "translate(32 32) scale(0.557576) translate(-50 -51.0)",
    "translate(32 32) scale(0.526048) translate(-46 -50.25)",
    "translate(32 32) scale(0.495971) translate(-56 -57.0)",
    "translate(32 32) scale(0.479490) translate(-52.5 -51.25)",
    "translate(32 32) scale(0.514743) translate(-48.5 -48.5)",
    "translate(32 32) scale(0.506422) translate(-53.0 -54.5)",
    "translate(32 32) scale(0.522779) translate(-52 -54)",
    "translate(32 32) scale(0.554774) translate(-45.75 -51.25)",
    "translate(32 32) scale(0.548809) translate(-50 -50)",
    "translate(32 32) scale(0.552666) translate(-50 -50)",
    "translate(32 32) scale(0.552145) translate(-50 -50)",
    "translate(32 32) scale(0.551598) translate(-50 -50)",
    "translate(32 32) scale(0.88675) translate(-32 -31.625)",
  ];
  const sketchKey = (n) =>
    String(n)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const printNames = [
    "Coronhada",
    "Faca",
    "Martelo",
    "Punhal",
    "Bastão",
    "Machete",
    "Lança",
    "Cajado",
    "Arco",
    "Besta",
    "Pistola",
    "Revólver",
    "Fuzil de caça",
    "Machadinha",
    "Nunchaku",
    "Corrente",
    "Espada",
    "Florete",
    "Machado",
    "Maça",
    "Acha",
    "Gadanho",
    "Katana",
    "Marreta",
    "Montante",
    "Motosserra",
    "Arco composto",
    "Balestra",
    "Submetralhadora",
    "Espingarda",
    "Fuzil de assalto",
    "Fuzil de precisão",
    "Bazuca",
    "Lança-chamas",
    "Metralhadora",
    "Pregador pneumático",
    "Estilingue",
    "Revólver compacto",
    "Baioneta",
    "Faca tática",
    "Gancho de carne",
    "Bastão policial",
    "Picareta",
    "Shuriken",
    "Pistola pesada",
    "Espingarda de cano duplo",
    "Proteção leve",
    "Proteção pesada",
    "Escudo",
    "Balas curtas",
    "Balas longas",
    "Cartuchos",
    "Combustível",
    "Flechas",
    "Foguete",
    "Kit de perícia",
    "Utensílio",
    "Vestimenta",
    "Amuleto sagrado",
    "Celular",
    "Chave de fenda universal",
    "Chaves",
    "Documentos falsos",
    "Manual operacional",
    "Notebook",
    "Granada de atordoamento",
    "Granada de fragmentação",
    "Granada de fumaça",
    "Granada incendiária",
    "Mina antipessoal",
    "Dinamite",
    "Explosivo plástico",
    "Galão vermelho",
    "Granada de gás sonífero",
    "Granada de PEM",
    "Algemas",
    "Arpéu",
    "Bandoleira",
    "Binóculos",
    "Bloqueador de sinal",
    "Cicatrizante",
    "Corda",
    "Equipamento de sobrevivência",
    "Lanterna tática",
    "Máscara de gás",
    "Mochila militar",
    "Óculos de visão térmica",
    "Pé de cabra",
    "Pistola de dardos",
    "Pistola sinalizadora",
    "Soqueira",
    "Spray de pimenta",
    "Taser",
    "Traje hazmat",
    "Alarme de movimento",
    "Alimento energético",
    "Aplicador de medicamentos",
    "Braçadeira reforçada",
    "Cão adestrado",
    "Coldre saque rápido",
    "Equipamento de escuta",
    "Estrepes (saco)",
    "Faixa de pregos",
    "Isqueiro",
    "Antibiótico",
    "Antídoto",
    "Antiemético",
    "Anti-histamínico",
    "Anti-inflamatório",
    "Antitérmico",
    "Broncodilatador",
    "Coagulante",
    "Óculos de visão noturna",
    "Óculos escuros",
    "Pá",
    "Paraquedas",
    "Traje de mergulho",
    "Traje espacial",
    "Caixa de dardos",
    "Caixa de sinalizadores",
    "Amarras de (elemento)",
    "Câmara de aura paranormal",
    "Componentes ritualísticos de (elemento)",
    "Emissor de pulsos paranormais",
    "Escuta de ruídos paranormais",
    "Medidor de estabilidade da Membrana",
    "Scanner de manifestação paranormal de (elemento)",
    "Catalisador ampliador de (elemento)",
    "Catalisador perturbador de (elemento)",
    "Catalisador potencializador de (elemento)",
    "Catalisador prolongador de (elemento)",
    "Ligação direta infernal",
    "Medidor de condição vertebral",
    "Pé de morto",
    "Pendrive selado",
    "Valete da salvação",
    "Catalisador ritualístico de Sangue",
    "Catalisador ritualístico de Morte",
    "Catalisador ritualístico de Conhecimento",
    "Catalisador ritualístico de Energia",
    "Lente de revelação (modificação)",
    "Ampulheta do tempo sofrido",
    "Arreio neural",
    "Câmera obscura",
    "Centrifugador existencial",
    "Conector de membros",
    "Dose d'A Praga",
    "Enxame fantasmagórico",
    "Espelho refletor",
    "Fuzil alheio",
    "Injeção de Lodo",
    "Instantâneo mortal",
    "Mandíbula agonizante",
    "Primeira Adaga, A",
    "Projétil de Lodo, curto",
    "Projétil de Lodo, longo",
    "Rádio chiador",
    "Repositório do fracasso",
    "Retalho tenebroso",
    "Tábula do saber custoso",
    "Coração Pulsante",
    "Coroa de Espinhos",
    "Frasco de Vitalidade",
    "Pérola de Sangue",
    "Punhos Enraivecidos",
    "Seringa de Transfiguração",
    "Amarras Mortais",
    "Casaco de Lodo",
    "Coletora",
    "Crânio Espiral",
    "Frasco de Lodo",
    "Vislumbre do Fim",
    "Anéis do Elo Mental",
    "Lanterna Reveladora",
    "Máscara das Pessoas nas Sombras",
    "Munição Jurada",
    "Pergaminho da Pertinácia",
    "Arcabuz dos Moretti",
    "Bateria Reversa",
    "Peitoral da Segunda Chance",
    "Relógio de Arnaldo",
    "Talismã da Sorte",
    "Teclado de Conexão Neural",
    "Tela do Pesadelo",
    "Veículo Energizado",
    "Jaqueta de Veríssimo",
    "Dedo Decepado",
    "Selo Paranormal (1º círculo)",
    "Selo Paranormal (2º círculo)",
    "Selo Paranormal (3º círculo)",
    "Selo Paranormal (4º círculo)",
  ];
  const printArt = [
    '<g transform="rotate(-34 50 50)"><path d="M4 26H38L47 35H89V57H67L52 48Q36 50 32 73L6 83Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="1" y="24" width="9" height="61" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M15 34H35L43 42 27 46 16 65Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="63" y="30" width="35" height="32" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M70 39H98M70 47H92M48 45H57" fill="none" stroke="#090a0c" stroke-width="4"/><circle cx="21" cy="52" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(44 50 50)"><rect x="40" y="58" width="20" height="48" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M41 66l18 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M41 66l18 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M41 66l18 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M41 66l18 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M41 66l18 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 35) rotate(0) scale(1)"><path d="M41 66l18 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M38 63V16L61 -9V59L54 65Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M55 8V49L47 57 49 18Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="31" y="57" width="38" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="39" y="99" width="22" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(35 50 50)"><rect x="42" y="24" width="16" height="71" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="38" y="55" width="24" height="46" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M39 63l22 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M39 63l22 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M39 63l22 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M39 63l22 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M39 63l22 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 35) rotate(0) scale(1)"><path d="M39 63l22 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M5 8H26V14H56Q83 14 95 40L62 32H26V38H5Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="13" y="11" width="6" height="23" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="23" r="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M66 23L87 32" fill="none" stroke="#090a0c" stroke-width="2.5"/></g>',
    '<g transform="rotate(-40 50 50)"><path d="M50 -10L67 35 58 65H42L33 35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 4L60 35 50 57Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="42" y="61" width="16" height="38" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M43 69l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M43 69l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M43 69l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M43 69l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M43 69l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M21 53L49 61 79 53 72 67H28Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="64" r="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="103" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="103" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(42 50 50)"><path d="M45 90 44 63 36 12Q34 -4 49 -5 65 -4 64 9L55 63 55 90Q66 95 55 101H44Q34 97 45 90Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M54 2Q62 5 59 17L52 61H49Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M42 12 47 47M41 26H59 M43 33H57" fill="none" stroke="#090a0c" stroke-width="2"/><rect x="42" y="62" width="16" height="29" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M43 68L57 65 M43 74L57 71 M43 80L57 77 M43 86L57 83" fill="none" stroke="#090a0c" stroke-width="2.7"/></g>',
    '<g transform="rotate(39 50 50)"><path d="M25 -4Q65 -6 66 28L60 69H40L37 28Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M37 4Q63 10 59 44L53 58 52 23Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M37 62H63L59 91 66 103 43 110Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="74" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="53" cy="96" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M39 82L60 78" fill="none" stroke="#090a0c" stroke-width="2.5"/></g>',
    '<g transform="rotate(40 50 50)"><rect x="45" y="28" width="10" height="82" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 -12C43 -1 28 9 32 26L43 33H57L68 26C71 10 58 1 50 -12Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 -6V26L62 22Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="41" y="28" width="18" height="14" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M42 34L58 31 M42 40L58 37" fill="none" stroke="#090a0c" stroke-width="2.7"/><rect x="43" y="69" width="14" height="23" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M44 75L56 72 M44 82L56 79 M44 89L56 86" fill="none" stroke="#090a0c" stroke-width="2.7"/></g>',
    '<g transform="rotate(34 50 50)"><path d="M39 101 44 59 42 36 30 21 35 3 50 -4 63 5 67 17 55 35 54 60 49 102Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M46 91 48 50 51 62Z M37 7 42 10 40 20 52 30 41 26 34 17Z" fill="#090a0c" stroke="none" stroke-width="0"/><circle cx="52" cy="12" r="8" fill="#a9acb1" stroke="#090a0c" stroke-width="3"/><circle cx="55" cy="9" r="2.7" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><rect x="40" y="32" width="18" height="19" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M41 38L57 35 M41 45L57 42 M41 51L57 48" fill="none" stroke="#090a0c" stroke-width="2.7"/><path d="M57 34Q74 45 62 64" fill="none" stroke="#090a0c" stroke-width="5"/><path d="M57 34Q74 45 62 64" fill="none" stroke="#ffffff" stroke-width="2.4"/><path d="M62 55 68 62 61 73 59 62Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(39 50 50)"><path d="M2 49 50 85 98 49" fill="none" stroke="#090a0c" stroke-width="5.2"/><path d="M2 49 50 85 98 49" fill="none" stroke="#ffffff" stroke-width="2.9"/><path d="M50 26C32 26 26 12 16 24 10 31 13 45 0 44L3 52Q14 55 20 37 22 28 36 37L50 40Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M12 42Q17 25 26 26L43 33 40 36Q23 26 18 34Z" fill="#a9acb1" stroke="none" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><path d="M50 26C32 26 26 12 16 24 10 31 13 45 0 44L3 52Q14 55 20 37 22 28 36 37L50 40Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M12 42Q17 25 26 26L43 33 40 36Q23 26 18 34Z" fill="#a9acb1" stroke="none" stroke-width="0"/></g><rect x="36" y="26" width="28" height="14" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M41 28 39 36M60 28 58 37" fill="none" stroke="#090a0c" stroke-width="2.5"/><path d="M47 82V18H39L50 -3 61 18H53V82L59 90V99L50 94 41 99V90Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.6"/><path d="M50 5V16L56 15Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M50 79V93" fill="none" stroke="#090a0c" stroke-width="2.4"/></g>',
    '<g transform="rotate(38 50 50)"><path d="M49 15C31 9 8 22 -2 42L7 45Q17 28 48 29Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M3 40 50 68" fill="none" stroke="#090a0c" stroke-width="6"/><path d="M3 40 50 68" fill="none" stroke="#ffffff" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><path d="M49 15C31 9 8 22 -2 42L7 45Q17 28 48 29Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M3 40 50 68" fill="none" stroke="#090a0c" stroke-width="6"/><path d="M3 40 50 68" fill="none" stroke="#ffffff" stroke-width="3"/></g><path d="M40 20H60L57 68 62 75 64 97H36L42 68Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M44 26H56L53 65H47Z M48 77H55V90H45Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="34" y="45" width="32" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M47 53V12H40L50 -5 60 12H53V53Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.4"/></g>',
    '<g transform="rotate(-25 50 50)"><path d="M35 43V61Q35 69 56 65L64 43" fill="none" stroke="#090a0c" stroke-width="6"/><path d="M48 45Q43 54 51 58" fill="none" stroke="#090a0c" stroke-width="4"/><path d="M6 34H92V48H41L30 83H5L16 46H2Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="6" y="17" width="91" height="23" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="12" y="11" width="10" height="7" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="82" y="12" width="10" height="6" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M13 34L17 22" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(6 0) rotate(0) scale(1)"><path d="M13 34L17 22" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(12 0) rotate(0) scale(1)"><path d="M13 34L17 22" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(18 0) rotate(0) scale(1)"><path d="M13 34L17 22" fill="none" stroke="#090a0c" stroke-width="3"/></g><rect x="49" y="21" width="22" height="8" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M20 51H33L26 75H13Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M19 62L28 57M17 69L26 64" fill="none" stroke="#ffffff" stroke-width="2.5"/></g>',
    '<g transform="rotate(-28 50 50)"><path d="M35 43V61Q35 69 56 65L64 43" fill="none" stroke="#090a0c" stroke-width="6"/><path d="M48 45Q43 54 51 58" fill="none" stroke="#090a0c" stroke-width="4"/><path d="M2 21L20 30H47V48Q31 54 34 83L10 89Q2 65 17 48L8 41Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="45" y="22" width="58" height="20" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="52" y="41" width="37" height="9" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M91 22L100 13V22Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="23" y="18" width="35" height="35" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><rect x="29" y="24" width="22" height="5" rx="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 9) rotate(0) scale(1)"><rect x="29" y="24" width="22" height="5" rx="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 18) rotate(0) scale(1)"><rect x="29" y="24" width="22" height="5" rx="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M24 55Q19 66 26 78L15 80Q9 64 24 55Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M67 30H97" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<g transform="rotate(-42 50 50)"><path d="M-13 45H35L46 41H76V54L30 55 22 63 14 58 -13 73Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-14" y="43" width="7" height="32" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="49" y="38" width="66" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="102" y="31" width="9" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="29" y="34" width="24" height="19" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M27 28H66" fill="none" stroke="#090a0c" stroke-width="14"/><path d="M27 28H66" fill="none" stroke="#ffffff" stroke-width="8"/><rect x="55" y="19" width="14" height="18" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="26" y="20" width="11" height="16" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M30 55Q33 75 50 54" fill="none" stroke="#090a0c" stroke-width="9"/><path d="M30 55Q33 75 50 54" fill="none" stroke="#ffffff" stroke-width="3"/><path d="M0 51H16" fill="none" stroke="#090a0c" stroke-width="4"/><circle cx="38" cy="43" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(35 50 50)"><path d="M42 1H56L55 54Q54 79 47 93L32 90Q45 66 42 1Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M26 9H62Q76 8 86 1Q100 23 86 45Q73 31 61 30H26Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M34 10V30M73 9Q86 22 78 36" fill="none" stroke="#090a0c" stroke-width="2.5"/><rect x="40" y="6" width="18" height="27" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="49" cy="19" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M40 61 54 66 M38 69 51 73M36 77 49 81" fill="none" stroke="#090a0c" stroke-width="2.5"/></g>',
    '<g transform="rotate(9 50 50)"><path d="M17 34Q50 -14 83 34" fill="none" stroke="#090a0c" stroke-width="11"/><path d="M17 34Q50 -14 83 34" fill="none" stroke="#ffffff" stroke-width="5"/><g transform="translate(0 0) rotate(0) scale(1)"><circle cx="30" cy="13" r="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="30" cy="13" r="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(13 0) rotate(0) scale(1)"><circle cx="30" cy="13" r="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="30" cy="13" r="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(26 0) rotate(0) scale(1)"><circle cx="30" cy="13" r="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="30" cy="13" r="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(39 0) rotate(0) scale(1)"><circle cx="30" cy="13" r="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="30" cy="13" r="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="rotate(15 25 28)"><rect x="16" y="28" width="18" height="73" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 35) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 42) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 49) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 56) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 63) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><rect x="14" y="24" width="22" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="14" y="90" width="22" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(100 0) scale(-1 1)"><g transform="rotate(15 25 28)"><rect x="16" y="28" width="18" height="73" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 35) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 42) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 49) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 56) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 63) rotate(0) scale(1)"><path d="M17 36l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><rect x="14" y="24" width="22" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="14" y="90" width="22" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g></g>',
    '<g transform="translate(0 0) rotate(0) scale(1)"><g transform="translate(22 78) rotate(44) scale(1)"><rect x="-13" y="-21" width="26" height="42" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-6" y="-14" width="12" height="28" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g><g transform="translate(28 -28) rotate(0) scale(1)"><g transform="translate(22 78) rotate(44) scale(1)"><rect x="-13" y="-21" width="26" height="42" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-6" y="-14" width="12" height="28" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g><g transform="translate(56 -56) rotate(0) scale(1)"><g transform="translate(22 78) rotate(44) scale(1)"><rect x="-13" y="-21" width="26" height="42" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-6" y="-14" width="12" height="28" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g><g transform="translate(0 0) rotate(0) scale(1)"><g transform="translate(36 64) rotate(44) scale(1)"><rect x="-5" y="-16" width="10" height="32" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g><g transform="translate(28 -28) rotate(0) scale(1)"><g transform="translate(36 64) rotate(44) scale(1)"><rect x="-5" y="-16" width="10" height="32" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g><path d="M6 29H22M14 21V37M70 79H90M80 69V89" fill="none" stroke="#ffffff" stroke-width="4"/>',
    '<g transform="rotate(40 50 50)"><path d="M50 -13L64 8 59 66H41L36 8Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 -2L57 11 50 57Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="42" y="64" width="16" height="36" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M43 72l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M43 72l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M43 72l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M43 72l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M19 72L24 57H76L81 72 63 67H37Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 51L62 62 50 73 38 62Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="62" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="104" r="9" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(40 50 50)"><path d="M45 62 49 -12 53 -12 55 62Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M51 18 51 60 54 60Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="43" y="71" width="14" height="27" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M44 78L56 75 M44 85L56 82 M44 92L56 89" fill="none" stroke="#090a0c" stroke-width="2.7"/><circle cx="50" cy="100" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M25 63C14 81 25 99 47 98" fill="none" stroke="#090a0c" stroke-width="10"/><path d="M25 63C14 81 25 99 47 98" fill="none" stroke="#ffffff" stroke-width="5"/><path d="M21 59Q50 51 79 59C78 89 23 88 21 59Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M26 65Q48 70 72 63 59 85 34 73Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M27 62Q52 67 75 61" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(32 50 50)"><path d="M40 1 56 0 55 58 58 95 40 99 42 42Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M9 9 41 10 61 9Q71 9 87 2 103 31 81 58L55 36H33L18 23Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M14 12 33 32 41 32 38 13Z M82 7Q92 30 76 51L81 55Q100 30 85 7Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M76 9Q85 28 71 47M44 47H55M44 54H55" fill="none" stroke="#090a0c" stroke-width="2.5"/><rect x="36" y="7" width="22" height="30" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="47" cy="21" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M42 72L56 69 M42 79L56 76 M42 86L56 83 M42 93L56 90" fill="none" stroke="#090a0c" stroke-width="2.7"/></g>',
    '<g transform="rotate(38 50 50)"><rect x="43" y="28" width="14" height="77" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="39" y="70" width="22" height="36" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M40 78l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M40 78l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M40 78l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M40 78l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M50 -9L61 9 81 4 74 25 88 36 68 40 65 56H35L32 40 12 36 26 25 19 4 39 9Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="28" r="22" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 10L62 31 50 46 38 31Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="32" y="52" width="36" height="9" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(33 50 50)"><rect x="43" y="0" width="14" height="110" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="40" y="74" width="20" height="35" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M41 82l18 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M41 82l18 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M41 82l18 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M41 82l18 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M44 17Q25 17 12 0Q-7 33 12 64L42 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M17 8Q4 31 17 58" fill="none" stroke="#090a0c" stroke-width="4"/><g transform="translate(100 0) scale(-1 1)"><path d="M44 17Q25 17 12 0Q-7 33 12 64L42 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M17 8Q4 31 17 58" fill="none" stroke="#090a0c" stroke-width="4"/></g><rect x="38" y="11" width="24" height="36" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="28" r="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-28 50 50)"><rect x="19" y="9" width="12" height="94" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M19 79L31 76 M19 85L31 82 M19 91L31 88 M19 97L31 94" fill="none" stroke="#090a0c" stroke-width="2.7"/><path d="M7 19 24 8 Q84 -1 105 59 Q75 25 34 32 L23 43 17 31Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M35 16Q73 14 91 40Q69 22 36 23Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="16" y="14" width="18" height="17" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="25" cy="22" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M28 52 49 44 52 51 29 62Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(53 50 50)"><path d="M45 64Q46 24 25 -12L34 -9Q55 15 57 62Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M33 -7Q49 17 50 59H55Q52 19 33 -7" fill="#a9acb1" stroke="none" stroke-width="0"/><rect x="34" y="57" width="35" height="8" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="43.5" y="65" width="13" height="37" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M44.5 72L55.5 69 M44.5 79L55.5 76 M44.5 86L55.5 83 M44.5 93L55.5 90" fill="none" stroke="#090a0c" stroke-width="2.7"/><rect x="41.5" y="99" width="17" height="6" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M44 67 56 74 44 81 56 88 44 95" fill="none" stroke="#090a0c" stroke-width="2.8"/></g>',
    '<g transform="rotate(42 50 50)"><path d="M44 1H56V97H44Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="41.5" y="68" width="17" height="31" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M42.5 75L57.5 72 M42.5 82L57.5 79 M42.5 89L57.5 86 M42.5 96L57.5 93" fill="none" stroke="#090a0c" stroke-width="2.7"/><rect x="39.5" y="96" width="21" height="6" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="4" y="9" width="91" height="30" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="4" y="5" width="16" height="38" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="80" y="5" width="16" height="38" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="36" y="4" width="28" height="40" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M10 12V35 M87 12V35 M45 50H54" fill="none" stroke="#090a0c" stroke-width="2.5"/><circle cx="50" cy="23" r="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-43 50 50)"><path d="M50 -12 61 10 58 44 66 40 59 54 58 67H42L41 54 34 40 42 44 39 10Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 0 54 13 50 55 47 13Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="43" y="66" width="14" height="38" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M44 77L56 74 M44 84L56 81 M44 91L56 88 M44 98L56 95" fill="none" stroke="#090a0c" stroke-width="2.7"/><path d="M19 74 25 59 49 65 75 59 81 74 69 69 50 77 31 69Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="69" r="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="69" r="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M50 115 39 105 50 99 61 105Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(42 50 50)"><rect x="33" y="0" width="34" height="76" rx="17" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="41" y="7" width="18" height="62" rx="9" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M29 16H36M64 16H71" fill="none" stroke="#090a0c" stroke-width="5"/></g><g transform="translate(0 9) rotate(0) scale(1)"><path d="M29 16H36M64 16H71" fill="none" stroke="#090a0c" stroke-width="5"/></g><g transform="translate(0 18) rotate(0) scale(1)"><path d="M29 16H36M64 16H71" fill="none" stroke="#090a0c" stroke-width="5"/></g><g transform="translate(0 27) rotate(0) scale(1)"><path d="M29 16H36M64 16H71" fill="none" stroke="#090a0c" stroke-width="5"/></g><g transform="translate(0 36) rotate(0) scale(1)"><path d="M29 16H36M64 16H71" fill="none" stroke="#090a0c" stroke-width="5"/></g><circle cx="50" cy="17" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M32 73H15V99H66V86" fill="none" stroke="#090a0c" stroke-width="13"/><path d="M32 73H15V99H66V86" fill="none" stroke="#ffffff" stroke-width="7"/><rect x="23" y="52" width="57" height="39" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="14" y="46" width="13" height="30" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M38 63V81" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="translate(8 0) rotate(0) scale(1)"><path d="M38 63V81" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="translate(16 0) rotate(0) scale(1)"><path d="M38 63V81" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="translate(24 0) rotate(0) scale(1)"><path d="M38 63V81" fill="none" stroke="#090a0c" stroke-width="4"/></g><rect x="70" y="51" width="18" height="17" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(33 50 50)"><path d="M10 22 24 13 34 24 48 26 50 40 34 36 24 28 13 34Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M11 28 18 59 73 26" fill="none" stroke="#090a0c" stroke-width="5"/><path d="M11 28 18 59 73 26" fill="none" stroke="#ffffff" stroke-width="2.5"/><path d="M11 29 50 78" fill="none" stroke="#090a0c" stroke-width="5"/><path d="M11 29 50 78" fill="none" stroke="#ffffff" stroke-width="2.5"/><circle cx="11" cy="23" r="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="11" cy="23" r="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="11" cy="23" r="3" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><path d="M10 22 24 13 34 24 48 26 50 40 34 36 24 28 13 34Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M11 28 18 59 73 26" fill="none" stroke="#090a0c" stroke-width="5"/><path d="M11 28 18 59 73 26" fill="none" stroke="#ffffff" stroke-width="2.5"/><path d="M11 29 50 78" fill="none" stroke="#090a0c" stroke-width="5"/><path d="M11 29 50 78" fill="none" stroke="#ffffff" stroke-width="2.5"/><circle cx="11" cy="23" r="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="11" cy="23" r="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="11" cy="23" r="3" fill="#ffffff" stroke="#090a0c" stroke-width="0"/></g><rect x="39" y="25" width="22" height="16" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M47 82V18H39L50 -3 61 18H53V82L59 90V99L50 94 41 99V90Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.6"/><path d="M50 5V16L56 15Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M50 79V93" fill="none" stroke="#090a0c" stroke-width="2.4"/><rect x="57" y="16" width="14" height="19" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="64" cy="24" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-34 50 50)"><path d="M49 22 30 11 5 24 0 38 10 44 19 29 34 27 47 35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M8 36 50 63" fill="none" stroke="#090a0c" stroke-width="6"/><path d="M8 36 50 63" fill="none" stroke="#ffffff" stroke-width="3"/><circle cx="9" cy="34" r="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="9" cy="34" r="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="9" cy="34" r="3" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><path d="M49 22 30 11 5 24 0 38 10 44 19 29 34 27 47 35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M8 36 50 63" fill="none" stroke="#090a0c" stroke-width="6"/><path d="M8 36 50 63" fill="none" stroke="#ffffff" stroke-width="3"/><circle cx="9" cy="34" r="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="9" cy="34" r="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="9" cy="34" r="3" fill="#ffffff" stroke="#090a0c" stroke-width="0"/></g><path d="M40 14H60V62L76 83 68 96H37L40 68Z M48 73V87H63Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M45 26H55V63H45Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="31" y="40" width="38" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M47 39V11H41L50 -5 59 11H53V39Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="38" y="52" width="24" height="13" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="45" cy="59" r="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="55" cy="59" r="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-32 50 50)"><path d="M35 43V61Q35 69 56 65L64 43" fill="none" stroke="#090a0c" stroke-width="6"/><path d="M48 45Q43 54 51 58" fill="none" stroke="#090a0c" stroke-width="4"/><rect x="0" y="27" width="34" height="26" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="6" y="34" width="28" height="12" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="22" y="21" width="64" height="31" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="84" y="28" width="19" height="15" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="31" y="52" width="16" height="29" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="rotate(-13 65 50)"><rect x="61" y="50" width="17" height="42" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M62 58l15 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M62 58l15 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M62 58l15 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M62 58l15 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M62 58l15 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g></g><g transform="translate(0 0) rotate(0) scale(1)"><rect x="53" y="27" width="4" height="14" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(7 0) rotate(0) scale(1)"><rect x="53" y="27" width="4" height="14" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(14 0) rotate(0) scale(1)"><rect x="53" y="27" width="4" height="14" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(21 0) rotate(0) scale(1)"><rect x="53" y="27" width="4" height="14" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="29" y="13" width="16" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="34" cy="34" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-39 50 50)"><path d="M-7 40H8L14 34H106V42H80V51H43L25 56H15L-6 75Z M26 54Q22 73 11 60" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-7 40H10L18 53 -6 75Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-3 65 8 52 0 48Z" fill="#a9acb1" stroke="none" stroke-width="0"/><rect x="15" y="34" width="32" height="19" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="48" y="42" width="34" height="13" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="96" y="31" width="9" height="13" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M21 41H38 M54 45V51 M60 45V51 M66 45V51 M72 45V51 M81 50H96 M1 48V61" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-39 50 50)"><path d="M-8 34H30V53H13L-8 67Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-3" y="40" width="22" height="8" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="23" y="27" width="45" height="29" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="rotate(20 32 54)"><rect x="32" y="54" width="15" height="28" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M33 62l13 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M33 62l13 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M33 62l13 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g></g><path d="M53 56H72Q72 70 88 78L72 89Q57 80 53 56Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M62 58Q66 72 79 81" fill="none" stroke="#090a0c" stroke-width="4"/><rect x="62" y="31" width="53" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="64" y="27" width="25" height="21" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M65 35l23 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M65 35l23 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M93 30L102 19V33Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="28" y="15" width="29" height="13" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="32" y="19" width="16" height="6" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M30 38H56" fill="none" stroke="#090a0c" stroke-width="5"/></g>',
    '<g transform="rotate(-38 50 50)"><path d="M-11 38 4 34 20 40 27 33H59V40H109V48H68L57 55H37L27 69H16L20 54 8 55 -11 63Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="20" y="35" width="31" height="19" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="93" y="38" width="17" height="13" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="34" y="52" width="15" height="16" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-5 45 6 42 14 46 -3 52Z M29 42H44 M70 49 82 70 M70 49 63 70" fill="none" stroke="#090a0c" stroke-width="3"/><path d="M70 49 82 70 M70 49 63 70" fill="none" stroke="#ffffff" stroke-width="2"/><path d="M9 22 21 21 24 24H43L48 17H61V31H47L43 28H23L20 31H9Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="30" y="19" width="8" height="16" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-39 50 50)"><path d="M-6 30 13 37H75V57H13L-6 64Z M12 57V72H21V57H37V68H44V57Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="11" y="33" width="13" height="28" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="46" y="33" width="11" height="28" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="25" y="24" width="17" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M62 35 88 30 113 47 88 63 62 58Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M91 37 109 47 91 47Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M68 37V56M85 33V61M28 43H41 M30 50H41" fill="none" stroke="#090a0c" stroke-width="2.5"/></g>',
    '<g transform="rotate(-27 50 50)"><path d="M30 76Q57 106 63 45" fill="none" stroke="#090a0c" stroke-width="12"/><path d="M30 76Q57 106 63 45" fill="none" stroke="#ffffff" stroke-width="6"/><rect x="0" y="25" width="26" height="64" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="6" y="16" width="14" height="9" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="1" y="38" width="24" height="8" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="1" y="68" width="24" height="8" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M41 72V39H59V50L56 72Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="29" y="28" width="48" height="23" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="76" y="32" width="25" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="93" y="27" width="12" height="21" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="44" cy="39" r="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M59 35H70M59 43H70" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<g transform="rotate(-23 50 50)"><path d="M45 48L24 93M45 48L77 93M45 48L49 81" fill="none" stroke="#090a0c" stroke-width="13"/><path d="M45 48L24 93M45 48L77 93M45 48L49 81" fill="none" stroke="#ffffff" stroke-width="7"/><rect x="6" y="24" width="58" height="30" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="61" y="30" width="45" height="15" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="96" y="26" width="12" height="23" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="24" cy="43" r="23" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="24" cy="43" r="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="24" cy="43" r="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(0 0) rotate(0) scale(1)"><rect x="50" y="33" width="4" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(7 0) rotate(0) scale(1)"><rect x="50" y="33" width="4" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(14 0) rotate(0) scale(1)"><rect x="50" y="33" width="4" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(21 0) rotate(0) scale(1)"><rect x="50" y="33" width="4" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(28 0) rotate(0) scale(1)"><rect x="50" y="33" width="4" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(35 0) rotate(0) scale(1)"><rect x="50" y="33" width="4" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(42 0) rotate(0) scale(1)"><rect x="50" y="33" width="4" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="21" y="11" width="37" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M45 17H68" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<g transform="rotate(-24 50 50)"><path d="M8 14H46L59 28H78V37H98V47H75V85H60L53 50H44L30 90H10L24 43H8Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="3" y="11" width="43" height="30" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="57" y="35" width="25" height="13" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M14 20V32 M22 20V32 M30 20V32 M42 46Q49 62 57 53 M64 53V73 M25 77 32 53 M60 77H74" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(23 50 50)"><path d="M12 5H27L33 27 50 39 66 27 72 5H88L85 32 61 56 58 94 43 94 39 56 15 32Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="7" y="8" width="23" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="70" y="8" width="23" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="39.0" y="58" width="22" height="34" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M40.0 65L60.0 62 M40.0 72L60.0 69 M40.0 79L60.0 76 M40.0 86L60.0 83" fill="none" stroke="#090a0c" stroke-width="2.7"/><rect x="37.0" y="89" width="26" height="6" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M19 13 50 68" fill="none" stroke="#090a0c" stroke-width="6"/><path d="M19 13 50 68" fill="none" stroke="#ffffff" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><path d="M19 13 50 68" fill="none" stroke="#090a0c" stroke-width="6"/><path d="M19 13 50 68" fill="none" stroke="#ffffff" stroke-width="3"/></g><rect x="40" y="63" width="20" height="12" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-21 50 50)"><path d="M13 42 5 29 10 25 21 30H47V23H83V45H61L50 54H31Q23 67 28 83L9 88Q0 65 13 42Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="51" y="26" width="40" height="17" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="22" y="22" width="32" height="30" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M33 51Q36 79 56 54L51 51Q42 67 40 51Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M30 30H45 M30 38H45 M30 46H45 M60 34H84" fill="none" stroke="#090a0c" stroke-width="3"/><path d="M16 50 24 54Q17 65 21 79L12 81Q8 65 16 50Z" fill="#090a0c" stroke="none" stroke-width="0"/><circle cx="16" cy="72" r="2.4" fill="#ffffff" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(36 50 50)"><rect x="41.5" y="63" width="17" height="36" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M42.5 70L57.5 67 M42.5 77L57.5 74 M42.5 84L57.5 81 M42.5 91L57.5 88" fill="none" stroke="#090a0c" stroke-width="2.7"/><rect x="39.5" y="96" width="21" height="6" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M40 59V18L50 -9 60 11 60 59Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M48 48V15L54 5V48Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M57 16 59 53H56Z" fill="#a9acb1" stroke="none" stroke-width="0"/><rect x="31" y="57" width="36" height="7" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="32" cy="59" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="32" cy="59" r="4.3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(47 50 50)"><rect x="41.0" y="64" width="18" height="35" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M42.0 71L58.0 68 M42.0 78L58.0 75 M42.0 85L58.0 82 M42.0 92L58.0 89" fill="none" stroke="#090a0c" stroke-width="2.7"/><rect x="39.0" y="96" width="22" height="6" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M40 61V35L45 34 40 29 45 28 40 23 45 22V4L55 -6Q65 11 62 56L58 62Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M55 4Q58 26 53 52L60 54Q63 23 55 4" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M50 42V15" fill="none" stroke="#090a0c" stroke-width="3"/><rect x="33" y="58" width="35" height="8" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="90" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(44 50 50)"><path d="M51 25V68C51 101 96 102 87 69" fill="none" stroke="#090a0c" stroke-width="16"/><path d="M51 25V68C51 101 96 102 87 69" fill="none" stroke="#ffffff" stroke-width="10"/><path d="M94 76L72 53 80 80Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="13" y="8" width="75" height="24" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M14 16l73 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M14 16l73 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M14 16l73 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><rect x="39" y="31" width="24" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M23 12V27M78 12V27" fill="none" stroke="#090a0c" stroke-width="5"/></g>',
    '<g transform="rotate(42 50 50)"><path d="M42 3H58V103H42Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="39" y="67" width="22" height="29" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M40 74L60 71 M40 81L60 78 M40 88L60 85" fill="none" stroke="#090a0c" stroke-width="2.7"/><rect x="37" y="49" width="26" height="12" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="6" y="47" width="36" height="16" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="3" y="44" width="9" height="22" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M20 49V61M27 49V61M34 49V61 M48 10V41" fill="none" stroke="#090a0c" stroke-width="2.5"/></g>',
    '<g transform="rotate(38 50 50)"><path d="M43 5H57L58 17 54 70 58 98 42 99 43 71Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M43 74L56 71 M43 80L56 77 M43 86L56 83 M43 92L56 89" fill="none" stroke="#090a0c" stroke-width="2.7"/><path d="M-6 42Q22 -8 80 15L99 31Q54 6 6 42L-6 49Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M8 36Q39 6 78 17 48 15 8 36Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="40" y="7" width="21" height="21" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="18" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(12 50 50)"><g transform="rotate(0.0 50 50)"><path d="M33 40L59 -2 61 28 70 45 48 56Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M44 34L56 11 53 29Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><g transform="rotate(90.0 50 50)"><path d="M33 40L59 -2 61 28 70 45 48 56Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M44 34L56 11 53 29Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><g transform="rotate(180.0 50 50)"><path d="M33 40L59 -2 61 28 70 45 48 56Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M44 34L56 11 53 29Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><g transform="rotate(270.0 50 50)"><path d="M33 40L59 -2 61 28 70 45 48 56Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M44 34L56 11 53 29Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><circle cx="50" cy="50" r="16" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="50" r="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-19 50 50)"><path d="M4 23H61L69 15H94V42H77L71 51H43L32 87H5L15 44H4Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="3" y="19" width="91" height="20" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M41 47Q34 71 62 62L68 49H58L56 56H47L48 47Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M22 49H37L28 79H12Z M56 24H84V29H56Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M21 60 29 56 M19 68 27 64 M17 76 25 72" fill="none" stroke="#ffffff" stroke-width="2"/><path d="M11 32 15 25 M19 32 23 25 M27 32 31 25 M36 32 40 25" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-31 50 50)"><path d="M10 28H98V50H36L27 60 15 54 -1 81 -12 71 2 48Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="3" y="30" width="26" height="24" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="50" y="30" width="49" height="22" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M31 40H97 M83 31V50 M91 31V50 M10 35H21M10 43H18 M-4 69 5 55" fill="none" stroke="#090a0c" stroke-width="3"/><path d="M16 52Q20 80 39 54L30 56Q27 68 22 52Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<path d="M50 95H14L17 45Q27 38 21 8L36 4Q39 24 50 24Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><path d="M50 95H14L17 45Q27 38 21 8L36 4Q39 24 50 24Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><rect x="24" y="29" width="52" height="30" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="32" y="36" width="36" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(0 0) rotate(0) scale(1)"><rect x="16" y="65" width="68" height="6" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 12) rotate(0) scale(1)"><rect x="16" y="65" width="68" height="6" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="9" y="62" width="18" height="24" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><rect x="9" y="62" width="18" height="24" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><path d="M33 51H66" fill="none" stroke="#090a0c" stroke-width="3"/>',
    '<path d="M32 3L50 10 68 3 95 18 87 49 79 47 86 83 50 99 14 83 21 47 13 49 5 18Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M10 20L26 13 21 36 14 40Z M21 58L44 75V85L20 73Z" fill="#090a0c" stroke="none" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><path d="M10 20L26 13 21 36 14 40Z M21 58L44 75V85L20 73Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><path d="M22 41L32 16 50 24 68 16 78 41 70 55 50 69 30 55Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M32 32L50 40 68 32 50 54Z" fill="#090a0c" stroke="none" stroke-width="0"/>',
    '<g transform="rotate(12 50 50)"><path d="M50 2L92 13V56Q87 84 50 100Q13 84 8 56V13Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 11L84 20V55Q80 77 50 91Q20 77 16 55V20Z" fill="none" stroke="#090a0c" stroke-width="4"/><rect x="23" y="27" width="54" height="17" rx="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M30 35H66" fill="none" stroke="#ffffff" stroke-width="4"/><circle cx="25" cy="54" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="36" cy="71" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><circle cx="25" cy="54" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="36" cy="71" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M46 53H54L50 81Z" fill="#090a0c" stroke="none" stroke-width="0"/></g>',
    '<g transform="translate(27 43) rotate(24) scale(1.01)"><path d="M-12 -5V-19Q-12 -38 0 -38T12 -19V-5Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M2 -33Q12 -25 9 -14H4Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M-14 -12H14V30H-14Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-16" y="25" width="32" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-13 18H13 M-6 0V12" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><g transform="translate(61 43) rotate(24) scale(1.01)"><path d="M-12 -5V-19Q-12 -38 0 -38T12 -19V-5Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M2 -33Q12 -25 9 -14H4Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M-14 -12H14V30H-14Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-16" y="25" width="32" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-13 18H13 M-6 0V12" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><circle cx="71" cy="78" r="16" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="71" cy="78" r="10" fill="#a9acb1" stroke="#090a0c" stroke-width="3"/><circle cx="71" cy="78" r="4" fill="#ffffff" stroke="#090a0c" stroke-width="0"/>',
    '<g transform="translate(18 54) rotate(16) scale(0.86)"><path d="M-9 -20V-34L0 -57 9 -34V-20Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M2 -38 6 -32V-26H2Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M-10 -26H10V-15L14 -7V43H-14V-7L-10 -15Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-16" y="40" width="32" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-13 33H13 M-6 0V27" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><g transform="translate(81 54) rotate(16) scale(0.86)"><path d="M-9 -20V-34L0 -57 9 -34V-20Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M2 -38 6 -32V-26H2Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M-10 -26H10V-15L14 -7V43H-14V-7L-10 -15Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-16" y="40" width="32" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-13 33H13 M-6 0V27" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><g transform="translate(49 51) rotate(16) scale(1.03)"><path d="M-9 -20V-34L0 -57 9 -34V-20Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M2 -38 6 -32V-26H2Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M-10 -26H10V-15L14 -7V43H-14V-7L-10 -15Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-16" y="40" width="32" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-13 33H13 M-6 0V27" fill="none" stroke="#090a0c" stroke-width="2.5"/></g>',
    '<g transform="translate(28 49) rotate(-12) scale(1.2)"><path d="M-14 15V-36H14V15Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M4 -33H12V10H4Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M-16 10H16V28H-16Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-16" y="25" width="32" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-13 18H13 M-6 0V12" fill="none" stroke="#090a0c" stroke-width="2.5"/><path d="M-7 -30V4 M0 -30V4 M-13 -25H13" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><g transform="translate(69 35) rotate(-12) scale(1.05)"><path d="M-14 15V-36H14V15Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M4 -33H12V10H4Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M-16 10H16V28H-16Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-16" y="25" width="32" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-13 18H13 M-6 0V12" fill="none" stroke="#090a0c" stroke-width="2.5"/><path d="M-7 -30V4 M0 -30V4 M-13 -25H13" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><circle cx="72" cy="77" r="23" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="72" cy="77" r="17" fill="#a9acb1" stroke="#090a0c" stroke-width="3"/><circle cx="72" cy="77" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="72" cy="77" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/>',
    '<g transform="rotate(14 50 50)"><rect x="4" y="28" width="56" height="66" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="12" y="16" width="27" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="25" y="2" width="10" height="17" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M8 44H57M7 80H58" fill="none" stroke="#090a0c" stroke-width="5"/><path d="M30 47Q51 74 30 75Q11 74 30 47Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="63" y="13" width="31" height="78" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="68" y="4" width="21" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><rect x="67" y="41" width="23" height="5" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 10) rotate(0) scale(1)"><rect x="67" y="41" width="23" height="5" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 20) rotate(0) scale(1)"><rect x="67" y="41" width="23" height="5" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g>',
    '<g transform="translate(24 47) rotate(25) scale(0.86)"><rect x="-4.25" y="-34" width="8.5" height="86" rx="1" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.6"/><path d="M-3 26 -13 37 -13 56 -3 49Z M3 26 13 37 13 56 3 49Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.3"/><path d="M-14 48 -6 42 M14 48 6 42" fill="none" stroke="#090a0c" stroke-width="2.4"/><path d="M0 -61 -15 -27 -4 -32 0 -26 4 -32 15 -27Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.8"/><path d="M0 -53 0 -33 9 -32Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M-4 -20H4 M-4 24H4" fill="none" stroke="#090a0c" stroke-width="2.4"/></g><g transform="translate(72 56) rotate(45) scale(0.86)"><rect x="-4.25" y="-34" width="8.5" height="86" rx="1" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.6"/><path d="M-3 26 -13 37 -13 56 -3 49Z M3 26 13 37 13 56 3 49Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.3"/><path d="M-14 48 -6 42 M14 48 6 42" fill="none" stroke="#090a0c" stroke-width="2.4"/><path d="M0 -61 -15 -27 -4 -32 0 -26 4 -32 15 -27Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.8"/><path d="M0 -53 0 -33 9 -32Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M-4 -20H4 M-4 24H4" fill="none" stroke="#090a0c" stroke-width="2.4"/></g><g transform="translate(49 48) rotate(35) scale(1)"><rect x="-4.25" y="-34" width="8.5" height="86" rx="1" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.6"/><path d="M-3 26 -13 37 -13 56 -3 49Z M3 26 13 37 13 56 3 49Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.3"/><path d="M-14 48 -6 42 M14 48 6 42" fill="none" stroke="#090a0c" stroke-width="2.4"/><path d="M0 -61 -15 -27 -4 -32 0 -26 4 -32 15 -27Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2.8"/><path d="M0 -53 0 -33 9 -32Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M-4 -20H4 M-4 24H4" fill="none" stroke="#090a0c" stroke-width="2.4"/></g>',
    '<g transform="rotate(36 50 50)"><path d="M39 70 26 88 26 99 49 92 74 99 74 88 61 70Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="39" y="52" width="22" height="40" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 -8Q74 14 67 37L59 60H41L33 37Q26 13 50 -8Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 -3Q69 17 63 37L57 54H51Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M35 17H65 M33 29H67M36 41H64 M40 67H60 M40 81H60M50 74V97" fill="none" stroke="#090a0c" stroke-width="3"/><rect x="36" y="52" width="28" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-16 50 50)"><rect x="29" y="9" width="42" height="20" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="36" y="16" width="28" height="14" rx="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="3" y="24" width="94" height="64" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M6 54H94V80Q94 85 88 85H11Q6 85 6 79Z" fill="#a9acb1" stroke="none" stroke-width="0"/><rect x="3" y="25" width="94" height="28" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="16" y="43" width="13" height="20" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="71" y="43" width="13" height="20" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="14" y="69" width="72" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M42 35H58 M21 47V55 M78 47V55" fill="none" stroke="#090a0c" stroke-width="3"/><path d="M24 71V76 M36 71V76 M48 71V76 M60 71V76 M72 71V76" fill="none" stroke="#ffffff" stroke-width="2.6"/></g>',
    '<g transform="rotate(-42 50 50)"><rect x="42" y="22" width="16" height="74" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="19" r="17" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="43" y="-1" width="14" height="25" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="86" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="86" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="rotate(44 50 50)"><path d="M43 46V15L39 4H61L57 15V46Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="36" y="41" width="28" height="55" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M37 49l26 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M37 49l26 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M37 49l26 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M37 49l26 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M37 49l26 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 35) rotate(0) scale(1)"><path d="M37 49l26 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 42) rotate(0) scale(1)"><path d="M37 49l26 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M32 42H68" fill="none" stroke="#090a0c" stroke-width="7"/></g>',
    '<path d="M30 7Q50 24 70 7L98 31 82 51 74 44 80 95H20L26 44 18 51 2 31Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M30 7L50 25 37 40 23 14Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="27" y="46" width="16" height="17" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="28" y="48" width="14" height="5" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M8 27L24 43M23 85H47" fill="none" stroke="#090a0c" stroke-width="4"/><g transform="translate(100 0) scale(-1 1)"><path d="M30 7L50 25 37 40 23 14Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="27" y="46" width="16" height="17" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="28" y="48" width="14" height="5" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M8 27L24 43M23 85H47" fill="none" stroke="#090a0c" stroke-width="4"/></g><path d="M50 26V94" fill="none" stroke="#090a0c" stroke-width="4"/>',
    '<g transform="rotate(-8 50 50)"><path d="M4 2L50 53 96 2" fill="none" stroke="#090a0c" stroke-width="12"/><path d="M4 2L50 53 96 2" fill="none" stroke="#ffffff" stroke-width="6"/><g transform="translate(0 0) rotate(0) scale(1)"><circle cx="11" cy="10" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(11 12) rotate(0) scale(1)"><circle cx="11" cy="10" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(22 24) rotate(0) scale(1)"><circle cx="11" cy="10" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(33 36) rotate(0) scale(1)"><circle cx="11" cy="10" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(100 0) scale(-1 1)"><g transform="translate(0 0) rotate(0) scale(1)"><circle cx="11" cy="10" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(11 12) rotate(0) scale(1)"><circle cx="11" cy="10" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(22 24) rotate(0) scale(1)"><circle cx="11" cy="10" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(33 36) rotate(0) scale(1)"><circle cx="11" cy="10" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g><circle cx="50" cy="44" r="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 36L82 54 77 83 50 99 23 83 18 54Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="68" r="23" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(50 68) rotate(0) scale(1)"><path d="M-5 -15H5V-5H15V5H5V15H-5V5H-15V-5H-5Z" fill="#090a0c" stroke="none" stroke-width="0"/></g></g>',
    '<g transform="rotate(23 50 50)"><rect x="20" y="3" width="60" height="94" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="26" y="11" width="48" height="75" rx="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M28 15H70L28 66Z" fill="#5e646b" stroke="none" stroke-width="0"/><path d="M33 43 52 21 M36 49 49 34" fill="none" stroke="#ffffff" stroke-width="3"/><rect x="40" y="9" width="20" height="5" rx="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="91" r="2.7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M60 27H65 M64 22H67 M32 75H66 M33 68H55" fill="none" stroke="#ffffff" stroke-width="3.4"/></g>',
    '<g transform="rotate(-43 50 50)"><path d="M45 60V16L39 11 42 -5H58L61 11 55 16V60Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="35" y="40" width="30" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="32" y="52" width="36" height="54" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="39" y="59" width="8" height="39" rx="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="53" y="59" width="8" height="39" rx="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M43 21H57" fill="none" stroke="#090a0c" stroke-width="5"/><g transform="translate(12 45) rotate(0) scale(0.6666666666666666)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="translate(100 0) scale(-1 1)"><g transform="translate(12 45) rotate(0) scale(0.6666666666666666)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g></g>',
    '<g transform="rotate(-24 50 30)"><circle cx="50" cy="36" r="19" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="35" r="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M43 51H57V92L50 99 40 89 44 83 37 78 43 73Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M51 57V86" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><g transform="rotate(24 50 30)"><circle cx="50" cy="36" r="19" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="35" r="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M43 51H57V92L50 99 40 89 44 83 37 78 43 73Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M51 57V86" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><circle cx="50" cy="19" r="17" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="19" r="10" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M36 28Q50 48 64 28" fill="none" stroke="#090a0c" stroke-width="10"/><path d="M36 28Q50 48 64 28" fill="none" stroke="#ffffff" stroke-width="4"/>',
    '<g transform="rotate(11 50 50)"><rect x="7" y="12" width="86" height="60" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="10" y="22" width="77" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="rotate(-9 50 50)"><rect x="2" y="25" width="96" height="64" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="10" y="38" width="32" height="38" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="26" cy="50" r="8" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M15 71Q25 49 37 71Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M51 43H90M51 54H76M51 78H89" fill="none" stroke="#090a0c" stroke-width="5"/><circle cx="81" cy="68" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M76 63L86 73M86 63L76 73" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-12 50 50)"><path d="M7 10Q34 3 50 16 75 3 93 10V83Q70 79 50 94 29 81 7 83Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M0 12H6V84L47 92 50 97 54 93 94 83V12H100V90L51 101 0 89Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 17V91 M14 21 38 24 M14 34 39 37M14 45 38 49M14 56 32 59M58 63 86 59 M58 73 87 70" fill="none" stroke="#090a0c" stroke-width="3.8"/><path d="M59 22 86 18V50L59 54Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M65 44 76 28 82 40 M72 36 66 29" fill="none" stroke="#ffffff" stroke-width="3"/></g>',
    '<g transform="rotate(-12 50 50)"><rect x="9" y="9" width="82" height="57" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="16" y="16" width="68" height="42" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M21 43L40 22M30 50L55 22" fill="none" stroke="#ffffff" stroke-width="4"/><path d="M9 65H91L101 86 96 93H4L-1 86Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M17 70L15 78" fill="none" stroke="#090a0c" stroke-width="5"/></g><g transform="translate(10 0) rotate(0) scale(1)"><path d="M17 70L15 78" fill="none" stroke="#090a0c" stroke-width="5"/></g><g transform="translate(20 0) rotate(0) scale(1)"><path d="M17 70L15 78" fill="none" stroke="#090a0c" stroke-width="5"/></g><g transform="translate(30 0) rotate(0) scale(1)"><path d="M17 70L15 78" fill="none" stroke="#090a0c" stroke-width="5"/></g><g transform="translate(40 0) rotate(0) scale(1)"><path d="M17 70L15 78" fill="none" stroke="#090a0c" stroke-width="5"/></g><g transform="translate(50 0) rotate(0) scale(1)"><path d="M17 70L15 78" fill="none" stroke="#090a0c" stroke-width="5"/></g><g transform="translate(60 0) rotate(0) scale(1)"><path d="M17 70L15 78" fill="none" stroke="#090a0c" stroke-width="5"/></g><g transform="translate(70 0) rotate(0) scale(1)"><path d="M17 70L15 78" fill="none" stroke="#090a0c" stroke-width="5"/></g><rect x="38" y="83" width="24" height="5" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(28 50 50)"><circle cx="24" cy="15" r="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="24" cy="15" r="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="29" y="11" width="35" height="16" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M34 7H68L85 24V63H77V30L62 17H34Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="25" y="25" width="46" height="70" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><rect x="33" y="34" width="12" height="10" rx="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="51" y="34" width="12" height="10" rx="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 16) rotate(0) scale(1)"><rect x="33" y="34" width="12" height="10" rx="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="51" y="34" width="12" height="10" rx="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 32) rotate(0) scale(1)"><rect x="33" y="34" width="12" height="10" rx="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="51" y="34" width="12" height="10" rx="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="22" y="83" width="52" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(9 56) rotate(0) scale(0.7333333333333333)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="translate(90 79) rotate(0) scale(0.5333333333333333)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="rotate(24 50 50)"><circle cx="24" cy="15" r="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="24" cy="15" r="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="29" y="11" width="35" height="16" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M34 7H68L85 24V63H77V30L62 17H34Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="17" y="24" width="61" height="72" rx="25" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M18 35H77" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="translate(0 16) rotate(0) scale(1)"><path d="M18 35H77" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="translate(0 32) rotate(0) scale(1)"><path d="M18 35H77" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="translate(0 48) rotate(0) scale(1)"><path d="M18 35H77" fill="none" stroke="#090a0c" stroke-width="4"/></g><path d="M38 26Q26 56 38 93" fill="none" stroke="#090a0c" stroke-width="4"/><g transform="translate(100 0) scale(-1 1)"><path d="M38 26Q26 56 38 93" fill="none" stroke="#090a0c" stroke-width="4"/></g><path d="M49 24V96" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<g transform="rotate(-19 50 50)"><rect x="22" y="42" width="51" height="56" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="29" y="32" width="36" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M44 34C7 30 21 -1 40 6C46 -10 75 -5 74 7C97 6 94 31 76 29Q61 42 53 32Q71 24 56 20Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="24" y="51" width="48" height="32" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M31 69Q41 57 50 67T66 63M31 78Q41 66 50 76T66 72" fill="none" stroke="#ffffff" stroke-width="4"/></g>',
    '<g transform="rotate(30 50 50)"><rect x="23" y="22" width="48" height="72" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="21" y="27" width="52" height="10" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="21" y="80" width="52" height="10" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M48 42Q54 50 54 57L60 51Q76 72 47 76C28 77 27 56 37 49L39 58Q45 53 48 42Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M47 74Q37 69 47 61L51 64 53 60Q60 73 47 74Z" fill="#ffffff" stroke="none" stroke-width="0"/><path d="M32 23V13H36V9H66L82 21 89 54 82 56 75 26 59 20H56V26Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="27" cy="13" r="10" fill="none" stroke="#ffffff" stroke-width="4"/><path d="M41 14H57" fill="none" stroke="#090a0c" stroke-width="2.8"/></g>',
    '<g transform="rotate(-12 50 50)"><rect x="4" y="36" width="92" height="51" rx="23" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="2" y="20" width="96" height="56" rx="28" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="15" y="26" width="70" height="43" rx="21" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="47" r="17" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="47" r="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="24" cy="47" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M22 73V85M32 76V86" fill="none" stroke="#090a0c" stroke-width="4"/><g transform="translate(100 0) scale(-1 1)"><circle cx="24" cy="47" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M22 73V85M32 76V86" fill="none" stroke="#090a0c" stroke-width="4"/></g><path d="M67 23L80 9H96" fill="none" stroke="#090a0c" stroke-width="11"/><path d="M67 23L80 9H96" fill="none" stroke="#ffffff" stroke-width="5"/></g>',
    '<g transform="rotate(34 50 50)"><path d="M47 22C73 -8 82 33 96 12" fill="none" stroke="#090a0c" stroke-width="11"/><path d="M47 22C73 -8 82 33 96 12" fill="none" stroke="#ffffff" stroke-width="5"/><g transform="translate(96 12) rotate(0) scale(0.7333333333333333)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="translate(0 0) rotate(0) scale(1)"><rect x="16" y="15" width="22" height="70" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="27" cy="83" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="27" cy="83" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(20 0) rotate(0) scale(1)"><rect x="16" y="15" width="22" height="70" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="27" cy="83" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="27" cy="83" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(40 0) rotate(0) scale(1)"><rect x="16" y="15" width="22" height="70" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="27" cy="83" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="27" cy="83" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="14" y="31" width="66" height="8" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="14" y="56" width="66" height="8" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="31" y="29" width="34" height="40" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="36" y="37" width="24" height="14" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M38 59H58" fill="none" stroke="#090a0c" stroke-width="5"/></g>',
    '<g transform="rotate(10 50 50)"><rect x="6" y="19" width="88" height="70" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="19" y="19" width="10" height="70" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><rect x="19" y="19" width="10" height="70" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="27" y="33" width="46" height="40" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="33" y="38" width="34" height="16" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M40 42V50M47 42V50M56 42V50" fill="none" stroke="#ffffff" stroke-width="3"/><path d="M35 61H65" fill="none" stroke="#090a0c" stroke-width="4"/><path d="M44 32C14 3 82 -10 80 39Q79 65 62 68" fill="none" stroke="#090a0c" stroke-width="10"/><path d="M44 32C14 3 82 -10 80 39Q79 65 62 68" fill="none" stroke="#ffffff" stroke-width="4"/></g>',
    '<g transform="rotate(-10 50 50)"><rect x="25" y="6" width="58" height="35" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="33" y="14" width="41" height="15" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="8" y="19" width="20" height="18" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M8 37L31 23H82L93 36V93H8Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="17" y="38" width="67" height="47" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M20 41L80 82M20 82L80 41" fill="none" stroke="#090a0c" stroke-width="6"/><rect x="38" y="52" width="24" height="19" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-22 50 50)"><rect x="21" y="28" width="55" height="66" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="22" y="38" width="53" height="9" rx="1" fill="#a9acb1" stroke="#090a0c" stroke-width="3"/><rect x="25" y="81" width="48" height="8" rx="2" fill="#a9acb1" stroke="#090a0c" stroke-width="3"/><path d="M32 31V19H59L81 33 76 38 55 27V31Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="27" cy="22" r="8" fill="none" stroke="#ffffff" stroke-width="4"/><path d="M29 54H48V59L36 71H48V76H28V71L40 59H29Z M52 48H68V53L59 61H68V66H52V61L61 53H52Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M58 17C47 8 61 1 70 5Q79 -2 86 6 101 5 96 17 95 23 78 20Q72 16 65 21L68 13Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(19 50 50)"><path d="M27 21H63L78 43V78L64 94H29L16 80V39Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="20" y="29" width="51" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="19" y="76" width="52" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M32 23V13H36V9H66L82 21 89 54 82 56 75 26 59 20H56V26Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="27" cy="13" r="10" fill="none" stroke="#ffffff" stroke-width="4"/><path d="M41 14H57" fill="none" stroke="#090a0c" stroke-width="2.8"/><circle cx="47" cy="57" r="23" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="47" cy="57" r="17" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M52 42 34 60H45L42 73 60 54H49Z" fill="#ffffff" stroke="none" stroke-width="0"/><path d="M5 40 11 51 4 56 10 69" fill="none" stroke="#ffffff" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><path d="M5 40 11 51 4 56 10 69" fill="none" stroke="#ffffff" stroke-width="3"/></g></g>',
    '<g transform="rotate(32 50 50)"><g transform="rotate(9 25 40)"><circle cx="25" cy="67" r="24" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="25" cy="67" r="15" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="14" y="32" width="22" height="19" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="25" cy="42" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(100 0) scale(-1 1)"><g transform="rotate(9 25 40)"><circle cx="25" cy="67" r="24" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="25" cy="67" r="15" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="14" y="32" width="22" height="19" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="25" cy="42" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g><g transform="translate(0 0) rotate(0) scale(1)"><rect x="29" y="14" width="16" height="13" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="33" y="18" width="8" height="5" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(14 0) rotate(0) scale(1)"><rect x="29" y="14" width="16" height="13" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="33" y="18" width="8" height="5" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(28 0) rotate(0) scale(1)"><rect x="29" y="14" width="16" height="13" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="33" y="18" width="8" height="5" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M25 36L34 19M75 36L66 19" fill="none" stroke="#090a0c" stroke-width="11"/><path d="M25 36L34 19M75 36L66 19" fill="none" stroke="#ffffff" stroke-width="5"/></g>',
    '<g transform="rotate(38 50 50)"><circle cx="50" cy="87" r="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="87" r="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="44" y="7" width="12" height="71" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M48 72Q13 71 8 35L0 41 12 9 31 39 20 35Q25 59 48 58Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><path d="M48 72Q13 71 8 35L0 41 12 9 31 39 20 35Q25 59 48 58Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><rect x="37" y="57" width="26" height="22" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M38 65l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M38 65l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M50 -4L64 23H36Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<path d="M-1 62Q48 54 66 -2L97 11Q78 80 12 100Z" fill="#a9acb1" stroke="#090a0c" stroke-width="3"/><g transform="translate(17 78) rotate(-19) scale(1)"><rect x="-7" y="-15" width="14" height="30" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/><path d="M-7 -5H7 M-7 9H7" fill="none" stroke="#090a0c" stroke-width="2.4"/></g><g transform="translate(33 71) rotate(-26) scale(1)"><rect x="-7" y="-15" width="14" height="30" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/><path d="M-7 -5H7 M-7 9H7" fill="none" stroke="#090a0c" stroke-width="2.4"/></g><g transform="translate(48 61) rotate(-36) scale(1)"><rect x="-7" y="-15" width="14" height="30" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/><path d="M-7 -5H7 M-7 9H7" fill="none" stroke="#090a0c" stroke-width="2.4"/></g><g transform="translate(60 49) rotate(-48) scale(1)"><rect x="-7" y="-15" width="14" height="30" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/><path d="M-7 -5H7 M-7 9H7" fill="none" stroke="#090a0c" stroke-width="2.4"/></g><g transform="translate(70 35) rotate(-56) scale(1)"><rect x="-7" y="-15" width="14" height="30" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/><path d="M-7 -5H7 M-7 9H7" fill="none" stroke="#090a0c" stroke-width="2.4"/></g><g transform="translate(78 19) rotate(-64) scale(1)"><rect x="-7" y="-15" width="14" height="30" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/><path d="M-7 -5H7 M-7 9H7" fill="none" stroke="#090a0c" stroke-width="2.4"/></g><rect x="6" y="57" width="10" height="13" rx="2" fill="#090a0c" stroke="#ffffff" stroke-width="2"/>',
    '<g transform="rotate(-14 50 50)"><rect x="23" y="29" width="54" height="34" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="39" r="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="39" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="16" y="8" width="23" height="30" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M19 22H38L47 69H3Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="10" y="29" width="30" height="14" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="24" cy="68" r="24" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="24" cy="68" r="18.240000000000002" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="24" cy="68" r="13.200000000000001" fill="#a9acb1" stroke="#090a0c" stroke-width="0"/><circle cx="17.759999999999998" cy="61.76" r="5.04" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="27" cy="72" r="4.5600000000000005" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><rect x="16" y="8" width="23" height="30" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M19 22H38L47 69H3Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="10" y="29" width="30" height="14" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="24" cy="68" r="24" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="24" cy="68" r="18.240000000000002" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="24" cy="68" r="13.200000000000001" fill="#a9acb1" stroke="#090a0c" stroke-width="0"/><circle cx="17.759999999999998" cy="61.76" r="5.04" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="27" cy="72" r="4.5600000000000005" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g>',
    '<g transform="rotate(11 50 50)"><rect x="14" y="30" width="62" height="64" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="19" y="7" width="9" height="27" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="37" y="0" width="9" height="34" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="55" y="13" width="9" height="21" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="22" y="39" width="46" height="20" rx="3" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><path d="M26 54 34 47 42 53 50 44 59 50" fill="none" stroke="#ffffff" stroke-width="2.5"/><path d="M23 68H44 M23 76H44 M23 84H40" fill="none" stroke="#090a0c" stroke-width="3.3"/><circle cx="59" cy="76" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M79 25Q89 36 79 48 M86 17Q102 36 86 56" fill="none" stroke="#ffffff" stroke-width="4"/></g>',
    '<g transform="rotate(23 50 50)"><path d="M32 10H65V22L76 32V87Q76 94 67 94H32Q24 94 24 86V33L32 22Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="29" y="5" width="39" height="16" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M37 8V17 M45 8V17 M53 8V17 M61 8V17 M26 37H74 M26 80H74" fill="none" stroke="#090a0c" stroke-width="3"/><path d="M44 43H55V53H66V64H55V74H44V64H33V53H44Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M36 87H61" fill="none" stroke="#090a0c" stroke-width="2.5"/></g>',
    '<g transform="rotate(-28 50 50)"><g transform="translate(0 0) rotate(0) scale(1)"><rect x="13" y="9" width="72" height="27" rx="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="23" y="16" width="52" height="10" rx="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 12) rotate(0) scale(1)"><rect x="13" y="9" width="72" height="27" rx="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="23" y="16" width="52" height="10" rx="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 24) rotate(0) scale(1)"><rect x="13" y="9" width="72" height="27" rx="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="23" y="16" width="52" height="10" rx="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 36) rotate(0) scale(1)"><rect x="13" y="9" width="72" height="27" rx="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="23" y="16" width="52" height="10" rx="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 48) rotate(0) scale(1)"><rect x="13" y="9" width="72" height="27" rx="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="23" y="16" width="52" height="10" rx="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="rotate(14 50 50)"><rect x="39" y="5" width="22" height="81" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M40 13l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M40 13l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M40 13l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M40 13l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M40 13l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 35) rotate(0) scale(1)"><path d="M40 13l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 42) rotate(0) scale(1)"><path d="M40 13l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 49) rotate(0) scale(1)"><path d="M40 13l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 56) rotate(0) scale(1)"><path d="M40 13l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 63) rotate(0) scale(1)"><path d="M40 13l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 70) rotate(0) scale(1)"><path d="M40 13l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g></g><path d="M83 53Q104 95 61 90H20L8 99" fill="none" stroke="#090a0c" stroke-width="12"/><path d="M83 53Q104 95 61 90H20L8 99" fill="none" stroke="#ffffff" stroke-width="6"/></g>',
    '<g transform="rotate(18 50 50)"><rect x="4" y="24" width="92" height="65" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="28" y="10" width="44" height="16" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="38" y="16" width="24" height="7" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="15" y="26" width="10" height="62" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="10" y="46" width="20" height="18" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="15" y="51" width="10" height="7" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><rect x="15" y="26" width="10" height="62" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="10" y="46" width="20" height="18" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="15" y="51" width="10" height="7" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><circle cx="50" cy="56" r="20" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(50 56) rotate(0) scale(1)"><path d="M-5 -15H5V-5H15V5H5V15H-5V5H-15V-5H-5Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><path d="M35 80H65" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<g transform="rotate(35 50 50)"><rect x="37" y="33" width="26" height="68" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M38 41l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M38 41l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M38 41l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M38 41l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M38 41l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 35) rotate(0) scale(1)"><path d="M38 41l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 42) rotate(0) scale(1)"><path d="M38 41l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 49) rotate(0) scale(1)"><path d="M38 41l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 56) rotate(0) scale(1)"><path d="M38 41l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M24 10H76L72 34 62 48H38L28 34Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="20" y="4" width="60" height="16" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="28" y="9" width="44" height="6" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M28 29H72" fill="none" stroke="#090a0c" stroke-width="5"/><rect x="39" y="52" width="22" height="14" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="59" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<rect x="12" y="4" width="76" height="83" rx="33" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M18 25L44 31V52Q17 64 18 25Z" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><path d="M23 46L33 33" fill="none" stroke="#ffffff" stroke-width="4"/><g transform="rotate(25 13 77)"><rect x="1" y="61" width="24" height="32" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><rect x="5" y="67" width="16" height="4" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 7) rotate(0) scale(1)"><rect x="5" y="67" width="16" height="4" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 14) rotate(0) scale(1)"><rect x="5" y="67" width="16" height="4" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g><g transform="translate(100 0) scale(-1 1)"><path d="M18 25L44 31V52Q17 64 18 25Z" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><path d="M23 46L33 33" fill="none" stroke="#ffffff" stroke-width="4"/><g transform="rotate(25 13 77)"><rect x="1" y="61" width="24" height="32" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><rect x="5" y="67" width="16" height="4" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 7) rotate(0) scale(1)"><rect x="5" y="67" width="16" height="4" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 14) rotate(0) scale(1)"><rect x="5" y="67" width="16" height="4" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g></g><circle cx="50" cy="76" r="22" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="76" r="15" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M40 70H60M38 77H62M42 84H58" fill="none" stroke="#ffffff" stroke-width="3"/>',
    '<g transform="rotate(9 50 50)"><rect x="31" y="2" width="38" height="22" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="2" y="36" width="96" height="51" rx="9" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="13" y="11" width="74" height="85" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="21" y="53" width="58" height="36" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="24" y="59" width="52" height="7" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M26 75H74M26 81H74" fill="none" stroke="#090a0c" stroke-width="3"/><rect x="13" y="14" width="74" height="26" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="24" y="12" width="9" height="40" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="20" y="30" width="17" height="15" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="25" y="35" width="7" height="5" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><rect x="24" y="12" width="9" height="40" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="20" y="30" width="17" height="15" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="25" y="35" width="7" height="5" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g>',
    '<g transform="rotate(-19 50 50)"><rect x="0" y="23" width="100" height="54" rx="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="10" y="16" width="80" height="66" rx="15" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="17" y="25" width="66" height="47" rx="10" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M24 54L33 33M33 60L42 39" fill="none" stroke="#ffffff" stroke-width="5"/><g transform="translate(100 0) scale(-1 1)"><path d="M24 54L33 33M33 60L42 39" fill="none" stroke="#ffffff" stroke-width="5"/></g><path d="M36 81L50 61 64 81Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M19 18H81" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<g transform="rotate(44 50 50)"><path d="M12 26Q17 -7 40 0Q58 2 58 27V77L66 105H42V26Q42 5 23 27Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M30 6Q53 1 52 29L48 42Q49 7 30 6Z M50 106L54 90 58 106Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="39" y="40" width="22" height="35" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M40 48l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M40 48l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M40 48l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M40 48l20 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g></g>',
    '<g transform="rotate(-25 50 50)"><path d="M4 26H56V30H71V39H55L46 50H30L18 82H2L13 43H4Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="9" y="15" width="43" height="12" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="16" y="26" width="22" height="16" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="69" y="28" width="10" height="13" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M30 47Q32 62 45 47 M12 72 20 52 M22 32H32" fill="none" stroke="#090a0c" stroke-width="3"/><path d="M78 34H103 M91 26 103 34 91 42 M80 28 85 34 80 41" fill="none" stroke="#ffffff" stroke-width="3.4"/></g>',
    '<g transform="rotate(-25 50 50)"><path d="M9 24H58L83 16V48L52 42 35 51 23 86H4L14 45H8Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="3" y="22" width="49" height="22" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="70" y="16" width="13" height="32" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M34 47Q41 70 57 45 M11 30H33 M11 37H22 M15 65 25 61M12 73 23 69" fill="none" stroke="#090a0c" stroke-width="3"/><circle cx="43" cy="42" r="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M90 31H101 M89 17 97 11 M89 46 97 52" fill="none" stroke="#ffffff" stroke-width="4"/></g>',
    '<g transform="rotate(-28 50 50)"><path d="M1 25L12 29 21 16 30 24 45 9 57 23 72 14 80 29 98 24 95 62 74 66 65 86H31L19 65 3 61Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><circle cx="15" cy="43" r="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="15" cy="43" r="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(23 0) rotate(0) scale(1)"><circle cx="15" cy="43" r="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="15" cy="43" r="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(46 0) rotate(0) scale(1)"><circle cx="15" cy="43" r="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="15" cy="43" r="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(69 0) rotate(0) scale(1)"><circle cx="15" cy="43" r="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="15" cy="43" r="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M25 59H76L60 75H40Z" fill="#090a0c" stroke="none" stroke-width="0"/></g>',
    '<g transform="rotate(20 50 50)"><rect x="24" y="24" width="42" height="75" rx="9" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="26" y="6" width="37" height="23" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="49" y="12" width="24" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="26" y="39" width="38" height="41" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M35 64L45 47 56 64 48 72Z" fill="none" stroke="#ffffff" stroke-width="4"/><path d="M78 17H102M78 10L99 0M78 24L96 36" fill="none" stroke="#ffffff" stroke-width="4"/><path d="M31 88H58" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<g transform="rotate(29 50 50)"><path d="M23 45 15 32V17H82V32L74 45 70 89 61 97H35L27 87Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="19" y="6" width="12" height="15" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="63" y="6" width="12" height="15" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="21" y="29" width="54" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="33" y="43" width="31" height="44" rx="5" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><path d="M35 6 41 15 52 4 57 11" fill="none" stroke="#ffffff" stroke-width="4"/><path d="M55 48 37 67H47L43 81 60 61H50Z" fill="#ffffff" stroke="none" stroke-width="0"/><path d="M28 50H34 M28 61H34 M28 72H34 M64 51H72 M64 62H72 M64 73H72" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<path d="M30 17L9 31 0 68 17 74 26 51 18 96H82L74 51 83 74 100 68 91 31 70 17Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 39V95M22 77H78M7 54L22 61M93 54L78 61" fill="none" stroke="#090a0c" stroke-width="5"/><rect x="24" y="0" width="52" height="47" rx="20" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="31" y="10" width="38" height="24" rx="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M39 26L48 15M50 26L59 15" fill="none" stroke="#ffffff" stroke-width="3"/><circle cx="64" cy="58" r="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(64 58) rotate(0) scale(0.45)"><path d="M-5 -15H5V-5H15V5H5V15H-5V5H-15V-5H-5Z" fill="#090a0c" stroke="none" stroke-width="0"/></g>',
    '<g transform="rotate(-10 50 50)"><rect x="19" y="18" width="62" height="79" rx="14" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="25" y="26" width="50" height="26" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="37" cy="39" r="6" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><path d="M50 39H68" fill="none" stroke="#ffffff" stroke-width="4"/><circle cx="50" cy="72" r="18" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M36 66H64M36 74H64M39 82H61" fill="none" stroke="#090a0c" stroke-width="3"/><path d="M10 49Q-1 25 20 7M2 14L12 3" fill="none" stroke="#ffffff" stroke-width="4"/><g transform="translate(100 0) scale(-1 1)"><path d="M10 49Q-1 25 20 7M2 14L12 3" fill="none" stroke="#ffffff" stroke-width="4"/></g></g>',
    '<g transform="rotate(36 50 50)"><path d="M17 2L30 8 40 2 50 8 62 2 73 8 83 2 76 25V78L83 99 69 93 59 99 48 93 39 99 27 93 17 99 24 78V25Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="23" y="25" width="54" height="51" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M54 28L32 54H46L40 74 69 43H54Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M24 16H76M24 84H76" fill="none" stroke="#090a0c" stroke-width="5"/></g>',
    '<g transform="rotate(-38 50 50)"><rect x="37" y="16" width="26" height="62" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="31" y="2" width="38" height="21" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="32" y="71" width="36" height="15" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="43" y="86" width="14" height="14" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(50 39) rotate(0) scale(0.75)"><path d="M-5 -15H5V-5H15V5H5V15H-5V5H-15V-5H-5Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><g transform="translate(0 0) rotate(0) scale(1)"><path d="M39 55H52" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 6) rotate(0) scale(1)"><path d="M39 55H52" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 12) rotate(0) scale(1)"><path d="M39 55H52" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M39 9H61" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<g transform="rotate(20 50 50)"><path d="M13 6Q50 18 87 6L74 93Q50 103 26 93Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="28" y="19" width="7" height="64" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="31" cy="89" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><rect x="28" y="19" width="7" height="64" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="31" cy="89" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 0) rotate(0) scale(1)"><rect x="16" y="15" width="68" height="13" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 23) rotate(0) scale(1)"><rect x="16" y="15" width="68" height="13" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 46) rotate(0) scale(1)"><rect x="16" y="15" width="68" height="13" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><path d="M50 24L67 36 61 70 50 82 39 70 33 36Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 33L58 42 50 71Z" fill="#090a0c" stroke="none" stroke-width="0"/></g>',
    '<path d="M17 77L26 43 17 2 43 21 66 17 83 1 79 37 86 49 104 58 97 75 71 78 59 99Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M24 14L43 30 33 45Z M56 37L78 41 66 50Z M91 55L103 58 98 67Z M32 51L58 69 47 69Z" fill="#090a0c" stroke="none" stroke-width="0"/><circle cx="69" cy="43" r="2" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><path d="M74 67L99 71" fill="none" stroke="#090a0c" stroke-width="4"/><path d="M14 64L68 89 61 101 7 76Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="29" cy="77" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="46" cy="94" r="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/>',
    '<g transform="rotate(-14 50 50)"><path d="M10 6H70L83 29H64L45 17 15 29Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="17" y="11" width="18" height="6" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M37 24H91L70 92 43 98 34 68 12 59 12 34Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M37 24L69 51 90 34 86 57 64 69 33 39Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="65" cy="54" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M44 63L51 89 65 85" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<g transform="rotate(-12 50 50)"><path d="M10 65V43C10 -3 90 -3 90 43V65" fill="none" stroke="#090a0c" stroke-width="16"/><path d="M10 65V43C10 -3 90 -3 90 43V65" fill="none" stroke="#ffffff" stroke-width="10"/><rect x="2" y="43" width="23" height="39" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="16" y="38" width="17" height="51" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M7 53V70" fill="none" stroke="#090a0c" stroke-width="4"/><g transform="translate(100 0) scale(-1 1)"><rect x="2" y="43" width="23" height="39" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="16" y="38" width="17" height="51" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M7 53V70" fill="none" stroke="#090a0c" stroke-width="4"/></g><path d="M87 74Q85 96 51 94" fill="none" stroke="#090a0c" stroke-width="10"/><path d="M87 74Q85 96 51 94" fill="none" stroke="#ffffff" stroke-width="4"/><rect x="39" y="86" width="24" height="13" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-9 50 50)"><path d="M22 4L61 10 53 27Q112 100 40 96Q-18 93 27 27Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="19" y="21" width="42" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M28 37Q5 90 49 88L26 77Z" fill="#090a0c" stroke="none" stroke-width="0"/><g transform="translate(31 31) rotate(0) scale(0.5)"><path d="M50 0L61 38 95 55 64 58 81 94 50 67 15 89 36 55 4 30 43 39Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="51" r="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(61 56) rotate(0) scale(0.5)"><path d="M50 0L61 38 95 55 64 58 81 94 50 67 15 89 36 55 4 30 43 39Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="51" r="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g>',
    '<g transform="rotate(-30 50 50)"><path d="M-5 54H105V70H-5Z M-4 70H104L97 79H1Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(5 54) rotate(0) scale(1)"><path d="M-8 0 -3 -23 0 -40 4 -22 8 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M0 -22 0 -4 4 -4Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><g transform="translate(26 54) rotate(-7) scale(1)"><path d="M-8 0 -3 -23 0 -40 4 -22 8 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M0 -22 0 -4 4 -4Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><g transform="translate(48 54) rotate(4) scale(1)"><path d="M-8 0 -3 -23 0 -40 4 -22 8 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M0 -22 0 -4 4 -4Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><g transform="translate(70 54) rotate(-5) scale(1)"><path d="M-8 0 -3 -23 0 -40 4 -22 8 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M0 -22 0 -4 4 -4Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><g transform="translate(92 54) rotate(6) scale(1)"><path d="M-8 0 -3 -23 0 -40 4 -22 8 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M0 -22 0 -4 4 -4Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><path d="M3 60H97M24 70 20 77M48 70 44 77M72 70 68 77" fill="none" stroke="#090a0c" stroke-width="2.5"/></g>',
    '<g transform="rotate(-15 50 50)"><rect x="20" y="45" width="63" height="55" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="rotate(-41 15 47)"><rect x="-1" y="11" width="31" height="38" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><rect x="31" y="28" width="26" height="17" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><circle cx="37" cy="35" r="2.6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(7 0) rotate(0) scale(1)"><circle cx="37" cy="35" r="2.6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(14 0) rotate(0) scale(1)"><circle cx="37" cy="35" r="2.6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M59 46Q42 27 68 0Q68 13 79 22Q89 40 73 46Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M61 43L69 24 74 44Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M27 54H76M27 92H76" fill="none" stroke="#090a0c" stroke-width="4"/><g transform="translate(51 73) rotate(0) scale(0.9333333333333333)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="rotate(-10 50 50)"><rect x="20" y="22" width="60" height="74" rx="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="23" y="4" width="54" height="20" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(8 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(16 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(24 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(32 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(40 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><rect x="20" y="38" width="60" height="43" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(47 60) rotate(39) scale(0.87)"><rect x="-10" y="-20" width="20" height="40" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-7" y="-2" width="14" height="18" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M-9 0H9" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(82 80) rotate(35) scale(1.1)"><rect x="-10" y="-20" width="20" height="40" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-7" y="-2" width="14" height="18" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M-9 0H9" fill="none" stroke="#090a0c" stroke-width="3"/></g></g>',
    '<g transform="rotate(-17 50 50)"><rect x="31" y="6" width="38" height="15" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M34 22H66V41Q89 50 85 76T18 81Q9 53 34 41Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M20 64Q29 59 44 64T81 64Q90 98 35 90 23 87 20 64Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M36 26V40M42 9V19 M53 9V19M63 9V19 M49 44V84" fill="none" stroke="#090a0c" stroke-width="3.5"/><path d="M57 46Q27 39 36 59 40 63 56 68 68 74 45 84L50 78Q62 75 45 71 19 61 35 44 42 34 57 37Z" fill="#090a0c" stroke="url(#nexMetal)" stroke-width="1.5"/><circle cx="52" cy="41" r="1.8" fill="#ffffff" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-28 50 50)"><rect x="18" y="5" width="64" height="90" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><circle cx="35" cy="22" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M29 28L41 16" fill="none" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><circle cx="35" cy="22" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M29 28L41 16" fill="none" stroke="#090a0c" stroke-width="3"/></g></g><g transform="translate(0 27) rotate(0) scale(1)"><circle cx="35" cy="22" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M29 28L41 16" fill="none" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><circle cx="35" cy="22" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M29 28L41 16" fill="none" stroke="#090a0c" stroke-width="3"/></g></g><g transform="translate(0 54) rotate(0) scale(1)"><circle cx="35" cy="22" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M29 28L41 16" fill="none" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><circle cx="35" cy="22" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M29 28L41 16" fill="none" stroke="#090a0c" stroke-width="3"/></g></g><g transform="translate(85 63) rotate(-25) scale(1)"><rect x="-10" y="-20" width="20" height="40" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-7" y="-2" width="14" height="18" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M-9 0H9" fill="none" stroke="#090a0c" stroke-width="3"/></g></g>',
    '<g transform="rotate(36 34 49)"><g transform="translate(34 49) rotate(0) scale(2.15)"><rect x="-10" y="-20" width="20" height="40" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-7" y="-2" width="14" height="18" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M-9 0H9" fill="none" stroke="#090a0c" stroke-width="3"/></g></g><circle cx="76" cy="62" r="20" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M63 75L89 49" fill="none" stroke="#090a0c" stroke-width="5"/><circle cx="53" cy="88" r="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M47 85L60 90" fill="none" stroke="#090a0c" stroke-width="3"/>',
    '<g transform="rotate(31 50 50)"><path d="M12 5H88L66 78H34Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="11" y="4" width="78" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="32" y="74" width="36" height="20" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M18 24H81 M38 65H65 M41 80V90M50 80V90M59 80V90" fill="none" stroke="#090a0c" stroke-width="3"/><path d="M43 30H57V39H67V51H57V60H43V51H33V39H43Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M76 27 64 72 59 72 68 47Z" fill="#a9acb1" stroke="none" stroke-width="0"/></g>',
    '<g transform="rotate(22 50 50)"><rect x="17" y="1" width="21" height="84" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="27" cy="82" r="16" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="27" cy="82" r="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="24" y="39" width="7" height="44" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M29 12H38" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 10) rotate(0) scale(1)"><path d="M29 12H38" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 20) rotate(0) scale(1)"><path d="M29 12H38" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 30) rotate(0) scale(1)"><path d="M29 12H38" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 40) rotate(0) scale(1)"><path d="M29 12H38" fill="none" stroke="#090a0c" stroke-width="3"/></g><rect x="47" y="40" width="43" height="56" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="50" y="23" width="37" height="17" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(69 67) rotate(0) scale(1)"><path d="M-5 -15H5V-5H15V5H5V15H-5V5H-15V-5H-5Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><path d="M51 86H86" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<g transform="rotate(-18 50 50)"><rect x="22" y="4" width="39" height="52" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="21" y="11" width="41" height="14" rx="1" fill="#a9acb1" stroke="#090a0c" stroke-width="3"/><path d="M15 29H67V65H93V92H15Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="76" y="61" width="20" height="34" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="21" y="35" width="39" height="24" rx="4" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><path d="M28 47H53 M40 40V53" fill="none" stroke="#ffffff" stroke-width="5"/><path d="M25 70H52M25 79H43M67 68V89" fill="none" stroke="#090a0c" stroke-width="3.6"/></g>',
    '<g transform="rotate(21 50 50)"><path d="M19 14H80L87 65Q88 79 60 79H42Q15 79 14 65Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="19" y="8" width="61" height="12" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="14" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="27" y="77" width="12" height="15" rx="1" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="55" y="77" width="14" height="21" rx="1" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="53" y="88" width="18" height="6" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M19 55C43 45 60 62 81 52Q90 77 61 76H37Q16 77 19 55Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M26 28H33 M26 38H37 M26 48H33 M26 58H37" fill="none" stroke="#090a0c" stroke-width="3"/><path d="M57 27Q34 54 48 62 65 74 72 54 72 48 57 27Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M51 55Q52 59 57 59" fill="none" stroke="#ffffff" stroke-width="3"/></g>',
    '<rect x="5" y="21" width="90" height="36" rx="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="27" y="9" width="46" height="25" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M34 16H66 M34 24H66" fill="none" stroke="#090a0c" stroke-width="2.5"/><path d="M3 43 15 26H36L49 52 44 75H9Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="25" cy="63" r="24" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="25" cy="63" r="18" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="25" cy="63" r="11" fill="#4c5159" stroke="#a9acb1" stroke-width="2"/><path d="M18 62Q18 56 25 56" fill="none" stroke="#ffffff" stroke-width="4"/><circle cx="32" cy="69" r="2" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><path d="M3 43 15 26H36L49 52 44 75H9Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="25" cy="63" r="24" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="25" cy="63" r="18" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="25" cy="63" r="11" fill="#4c5159" stroke="#a9acb1" stroke-width="2"/><path d="M18 62Q18 56 25 56" fill="none" stroke="#ffffff" stroke-width="4"/><circle cx="32" cy="69" r="2" fill="#ffffff" stroke="#090a0c" stroke-width="0"/></g><rect x="42" y="37" width="16" height="16" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/>',
    '<g transform="rotate(-12 50 50)"><path d="M3 40L22 15Q33 6 39 22L34 27 29 22 12 45Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><path d="M3 40L22 15Q33 6 39 22L34 27 29 22 12 45Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><rect x="37" y="37" width="26" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-1 32 Q19 26 46 35L49 44 42 65 Q35 78 13 70 Q3 67 2 45L-1 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M10 40Q22 36 40 42L35 60Q14 73 10 54Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M14 53 24 42 M19 58 31 44" fill="none" stroke="#ffffff" stroke-width="3"/><circle cx="6" cy="37" r="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><path d="M-1 32 Q19 26 46 35L49 44 42 65 Q35 78 13 70 Q3 67 2 45L-1 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M10 40Q22 36 40 42L35 60Q14 73 10 54Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M14 53 24 42 M19 58 31 44" fill="none" stroke="#ffffff" stroke-width="3"/><circle cx="6" cy="37" r="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g>',
    '<g transform="rotate(42 50 50)"><rect x="44" y="19" width="12" height="65" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M31 0H69V17L55 31H45L31 17Z " fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M41 8H59V14L50 22 41 14Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M44 39L56 36 M44 45L56 42 M44 51L56 48" fill="none" stroke="#090a0c" stroke-width="2.7"/><path d="M23 65H41V57H59V65H77L74 93Q70 107 50 114Q30 107 26 93Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M31 72H42M58 72H69 M50 64V95" fill="none" stroke="#090a0c" stroke-width="4"/><path d="M32 79 36 94 49 106 35 99Z" fill="#090a0c" stroke="none" stroke-width="0"/></g>',
    '<g transform="rotate(-9 50 50)"><path d="M2 47L47 89M25 43L47 89M50 44V89M75 43L53 89M98 47L53 89" fill="none" stroke="#090a0c" stroke-width="9.5"/><path d="M2 47L47 89M25 43L47 89M50 44V89M75 43L53 89M98 47L53 89" fill="none" stroke="#ffffff" stroke-width="3.5"/><path d="M0 51C3 -13 97 -13 100 51Q87 38 75 48Q61 38 50 47Q39 38 25 48Q13 38 0 51Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M24 45Q23 16 44 6Q33 17 30 43Z" fill="#090a0c" stroke="none" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><path d="M24 45Q23 16 44 6Q33 17 30 43Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><path d="M50 4V47" fill="none" stroke="#090a0c" stroke-width="4"/><rect x="38" y="80" width="24" height="19" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="44" y="85" width="12" height="6" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-13 50 50)"><path d="M32 8Q50 18 68 8L84 17 97 46 87 55 73 39 71 55 83 86 65 96 51 65 39 96 18 86 29 56 27 39 11 55 2 46 16 18Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M32 14 50 35 67 14 59 48H42Z M28 73 41 77 35 90 25 84Z M61 77 75 72 77 85 68 90Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M24 20 29 33M77 20 72 33 M34 54H67M36 58H65M10 35 17 41 M83 41 90 35" fill="none" stroke="#090a0c" stroke-width="3"/><rect x="42" y="49" width="16" height="13" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<rect x="8" y="22" width="84" height="53" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M30 17L9 31 0 68 17 74 26 51 18 96H82L74 51 83 74 100 68 91 31 70 17Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="21" y="-5" width="58" height="51" rx="23" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="28" y="4" width="44" height="31" rx="13" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M35 22L45 10M44 27L59 11" fill="none" stroke="#ffffff" stroke-width="4"/><rect x="31" y="43" width="38" height="29" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="37" y="48" width="26" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="40" cy="64" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M49 64H62M50 73V97M23 82H78" fill="none" stroke="#090a0c" stroke-width="4"/><path d="M5 51L22 58" fill="none" stroke="#090a0c" stroke-width="6"/><g transform="translate(100 0) scale(-1 1)"><path d="M5 51L22 58" fill="none" stroke="#090a0c" stroke-width="6"/></g>',
    '<g transform="rotate(-18 50 50)"><rect x="8" y="9" width="84" height="82" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="13" y="16" width="74" height="39" rx="2" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><g transform="translate(27 35) rotate(0) scale(0.94)"><path d="M-4 14V-2H-9L0 -18 9 -2H4V14Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="1.4"/></g><g transform="translate(50 35) rotate(0) scale(0.94)"><path d="M-4 14V-2H-9L0 -18 9 -2H4V14Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="1.4"/></g><g transform="translate(73 35) rotate(0) scale(0.94)"><path d="M-4 14V-2H-9L0 -18 9 -2H4V14Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="1.4"/></g><rect x="5" y="53" width="90" height="36" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="39" y="50" width="22" height="15" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M15 75H38M65 75H84" fill="none" stroke="#090a0c" stroke-width="3.6"/><circle cx="18" cy="62" r="2.1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="81" cy="62" r="2.1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(17 50 50)"><path d="M4 34H95V90H4Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(23 10) rotate(0) scale(1)"><rect x="-10" y="0" width="20" height="50" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-10" y="7" width="20" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="1"/><path d="M-6 22H6" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(49 3) rotate(0) scale(1)"><rect x="-10" y="0" width="20" height="50" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-10" y="7" width="20" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="1"/><path d="M-6 22H6" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(76 13) rotate(0) scale(1)"><rect x="-10" y="0" width="20" height="50" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-10" y="7" width="20" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="1"/><path d="M-6 22H6" fill="none" stroke="#090a0c" stroke-width="3"/></g><rect x="4" y="40" width="91" height="52" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M39 57 51 57 56 71 45 71Z M38 54 38 47 45 52Z M45 54 51 46 51 55Z M62 49 57 56 66 54Z M44 75H61V81H44Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M11 47V84 M88 47V84 M17 73H32 M65 72H82" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(45 50 50)"><g transform="rotate(0.0 50 50)"><g transform="translate(50 13) rotate(0) scale(0.8)"><rect x="-13" y="-21" width="26" height="42" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-6" y="-14" width="12" height="28" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="44" y="14" width="12" height="22" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="rotate(90.0 50 50)"><g transform="translate(50 13) rotate(0) scale(0.8)"><rect x="-13" y="-21" width="26" height="42" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-6" y="-14" width="12" height="28" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="44" y="14" width="12" height="22" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="rotate(180.0 50 50)"><g transform="translate(50 13) rotate(0) scale(0.8)"><rect x="-13" y="-21" width="26" height="42" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-6" y="-14" width="12" height="28" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="44" y="14" width="12" height="22" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="rotate(270.0 50 50)"><g transform="translate(50 13) rotate(0) scale(0.8)"><rect x="-13" y="-21" width="26" height="42" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-6" y="-14" width="12" height="28" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="44" y="14" width="12" height="22" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><path d="M50 13L87 50 50 87 13 50Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(50 50) rotate(0) scale(0.78)"><path d="M-37 0Q0 -34 37 0Q0 34 -37 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="0" cy="0" r="14" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="7" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g>',
    '<g transform="rotate(14 50 50)"><rect x="22" y="14" width="57" height="74" rx="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="30" y="6" width="41" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="13" y="18" width="74" height="11" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="13" y="75" width="74" height="11" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="26" y="85" width="48" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M22 30V72 M78 30V72 M32 8V18 M43 8V18 M55 8V18 M67 8V18" fill="none" stroke="#090a0c" stroke-width="2.5"/><circle cx="50" cy="52" r="21" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><path d="M30 51Q50 27 70 51 52 77 30 51Z" fill="url(#nexMetal)" stroke="url(#nexMetal)" stroke-width="1"/><circle cx="50" cy="52" r="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="54" cy="48" r="3" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><path d="M10 38Q0 52 10 66 M90 38Q100 52 90 66" fill="none" stroke="#ffffff" stroke-width="3.6"/></g>',
    '<circle cx="50" cy="47" r="41" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="47" r="35" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M50 -3L100 84H0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 14L85 76H15Z" fill="#090a0c" stroke="none" stroke-width="0"/><g transform="translate(50 53) rotate(0) scale(0.85)"><path d="M-37 0Q0 -34 37 0Q0 34 -37 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="0" cy="0" r="14" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="7" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(50 90) rotate(0) scale(0.7333333333333333)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><circle cx="13" cy="23" r="5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><circle cx="13" cy="23" r="5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/></g>',
    '<rect x="23" y="81" width="63" height="15" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M39 48H57L70 82H28Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M7 7Q-2 89 84 67Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M13 26Q20 64 62 62" fill="none" stroke="#090a0c" stroke-width="4"/><path d="M42 43L64 21" fill="none" stroke="#090a0c" stroke-width="11"/><path d="M42 43L64 21" fill="none" stroke="#ffffff" stroke-width="5"/><circle cx="65" cy="21" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M71 7Q83 9 83 24M72 -3Q95 0 95 27" fill="none" stroke="#ffffff" stroke-width="4"/>',
    '<g transform="rotate(-8 50 50)"><path d="M14 52C-5 3 67 -18 76 25Q81 45 56 63L50 83Q34 110 18 86Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M23 38C15 9 66 6 64 33Q62 43 44 51L39 66Q26 83 23 57" fill="none" stroke="#090a0c" stroke-width="6"/><circle cx="36" cy="45" r="9" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M36 45V92H74V76" fill="none" stroke="#090a0c" stroke-width="11"/><path d="M36 45V92H74V76" fill="none" stroke="#ffffff" stroke-width="5"/><rect x="64" y="50" width="31" height="30" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M68 65H73L77 56 82 73 86 65H91" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-14 50 50)"><rect x="12" y="4" width="76" height="92" rx="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="18" y="11" width="64" height="47" rx="8" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><path d="M25 40Q48 1 75 40M28 31 35 36 M49 18V25 M69 30 64 36" fill="none" stroke="#ffffff" stroke-width="3.4"/><path d="M49 47 63 24" fill="none" stroke="#ffffff" stroke-width="4"/><circle cx="49" cy="46" r="5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="34" cy="76" r="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M30 82 38 69 M57 70H78 M57 77H78 M57 84H78" fill="none" stroke="#090a0c" stroke-width="3.5"/><circle cx="18" cy="13" r="2.1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="82" cy="13" r="2.1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(20 50 50)"><path d="M7 4H90L97 44 81 60H56L44 97H14L28 57H12Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="15" y="10" width="69" height="41" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><path d="M21 33H33L41 20 50 42 60 26 66 33H78" fill="none" stroke="#ffffff" stroke-width="3.5"/><path d="M63 60Q65 78 48 78 M31 61H47M28 70H44M25 79H41 M22 88H38" fill="none" stroke="#090a0c" stroke-width="4"/><rect x="79" y="9" width="12" height="14" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(21 50 50)"><path d="M50 1 83 31 71 76 50 98 29 76 17 31Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 3 50 95 68 74 80 31Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M18 31 50 47 82 31 M50 46V95M50 3V45M28 75 50 59 72 75" fill="none" stroke="#090a0c" stroke-width="2.8"/><path d="M11 58H0M5 49V67 M80 9H96 M88 1V17 M78 80H95 M87 71V89" fill="none" stroke="#ffffff" stroke-width="3.7"/></g>',
    '<g transform="translate(53 84) rotate(7) scale(1.01)"><path d="M-15 0 -18 -53 0 -79 18 -53 15 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M0 -74 15 -51 11 -1 0 -2Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M-16 -51 0 -38 15 -51 M0 -37V-4" fill="none" stroke="#090a0c" stroke-width="2.8"/></g><g transform="translate(36 84) rotate(-28) scale(0.82)"><path d="M-15 0 -18 -53 0 -79 18 -53 15 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M0 -74 15 -51 11 -1 0 -2Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M-16 -51 0 -38 15 -51 M0 -37V-4" fill="none" stroke="#090a0c" stroke-width="2.8"/></g><g transform="translate(64 85) rotate(30) scale(0.68)"><path d="M-15 0 -18 -53 0 -79 18 -53 15 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M0 -74 15 -51 11 -1 0 -2Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M-16 -51 0 -38 15 -51 M0 -37V-4" fill="none" stroke="#090a0c" stroke-width="2.8"/></g><path d="M12 76 32 68 49 79 63 61 88 76 74 91 27 95Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M31 72 41 93 M50 80 58 90 M64 65 71 88" fill="none" stroke="#090a0c" stroke-width="2.5"/>',
    '<path d="M50 4 97 46 50 96 3 46Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 19 82 47 50 81 18 47Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M51 27 37 51H48L43 70 64 43H53Z" fill="#ffffff" stroke="none" stroke-width="0"/><path d="M28 25 36 19 11 45 23 55" fill="none" stroke="#090a0c" stroke-width="2.5"/><g transform="translate(100 0) scale(-1 1)"><path d="M28 25 36 19 11 45 23 55" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><path d="M11 13 21 23 M27 2 30 12M80 23 92 11M73 13 75 3M12 83 21 74M80 74 89 85" fill="none" stroke="#ffffff" stroke-width="4"/>',
    '<g transform="rotate(-17 50 50)"><path d="M22 10H78L71 30 58 49 72 68 78 91H22L28 66 42 49 28 29Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M29 18H71L64 32 53 49 68 76 71 84H29L31 76 47 49 34 33Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M36 28H63L50 45Z M33 81 50 66 67 81Z" fill="#ffffff" stroke="none" stroke-width="0"/><circle cx="50" cy="55" r="2.2" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="62" r="1.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><rect x="15" y="3" width="70" height="12" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="15" y="85" width="70" height="12" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M19 18 26 49 19 82" fill="none" stroke="#090a0c" stroke-width="6"/><path d="M19 18 26 49 19 82" fill="none" stroke="#ffffff" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><path d="M19 18 26 49 19 82" fill="none" stroke="#090a0c" stroke-width="6"/><path d="M19 18 26 49 19 82" fill="none" stroke="#ffffff" stroke-width="3"/></g></g>',
    '<g transform="rotate(34 50 50)"><path d="M50 62Q62 100 36 94T8 81" fill="none" stroke="#090a0c" stroke-width="14"/><path d="M50 62Q62 100 36 94T8 81" fill="none" stroke="#ffffff" stroke-width="8"/><rect x="27" y="22" width="46" height="40" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="21" y="19" width="58" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="31" y="-4" width="10" height="25" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><rect x="31" y="-4" width="10" height="25" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><rect x="37" y="60" width="26" height="18" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M38 68l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M38 68l24 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M52 32L37 47H48L44 59 64 40H53Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M9 24L4 40 15 37 7 55" fill="none" stroke="#ffffff" stroke-width="4"/><g transform="translate(100 0) scale(-1 1)"><path d="M9 24L4 40 15 37 7 55" fill="none" stroke="#ffffff" stroke-width="4"/></g></g>',
    '<rect x="2" y="11" width="35" height="72" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="7" y="18" width="25" height="26" rx="3" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><path d="M10 33H15L18 23 22 39 26 32H30" fill="none" stroke="#ffffff" stroke-width="2.5"/><circle cx="20" cy="63" r="10" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="20" cy="63" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M37 65Q52 90 54 54L65 37" fill="none" stroke="#090a0c" stroke-width="7"/><path d="M37 65Q52 90 54 54L65 37" fill="none" stroke="#ffffff" stroke-width="3.7"/><path d="M57 1Q80 49 55 95H72Q97 46 70 1Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(64 12) rotate(-12) scale(1)"><rect x="-14" y="-6" width="28" height="13" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-8 0H4" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><g transform="translate(72 30) rotate(-10) scale(1)"><rect x="-14" y="-6" width="28" height="13" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-8 0H4" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><g transform="translate(77 48) rotate(0) scale(1)"><rect x="-14" y="-6" width="28" height="13" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-8 0H4" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><g transform="translate(73 66) rotate(12) scale(1)"><rect x="-14" y="-6" width="28" height="13" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-8 0H4" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><g transform="translate(67 84) rotate(18) scale(1)"><rect x="-14" y="-6" width="28" height="13" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-8 0H4" fill="none" stroke="#090a0c" stroke-width="2.5"/></g>',
    '<g transform="rotate(-22 50 50)"><path d="M28 2H69L62 52Q61 63 90 69Q110 90 84 95H27Q10 89 18 67L28 48Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="20" y="3" width="55" height="18" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M24 14L53 4M48 20L70 7M23 72L48 43M24 54L44 70M34 44L54 60M57 81H87" fill="none" stroke="#090a0c" stroke-width="4"/><circle cx="50" cy="33" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(36 50 50)"><rect x="32" y="0" width="36" height="38" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M39 8H46V19H39Z M54 8H61V19H54Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="22" y="26" width="56" height="70" rx="9" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M28 38 70 78 M29 46 68 84 M28 80 72 39 M33 85 72 48" fill="none" stroke="#090a0c" stroke-width="3.1"/><circle cx="50" cy="61" r="19" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="61" r="13" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M50 51 57 67H43Z M49 69V62" fill="none" stroke="#ffffff" stroke-width="2.6"/><rect x="41" y="87" width="18" height="5" rx="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(14 50 50)"><g transform="rotate(-22 50 50)"><rect x="20" y="6" width="60" height="88" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><rect x="19" y="5" width="62" height="90" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M28 14H39V28Q39 38 28 29M72 85H61V71Q61 61 72 70" fill="none" stroke="#090a0c" stroke-width="4"/><path d="M50 27L69 50 50 73 31 50Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M50 39V61M42 48H58" fill="none" stroke="#ffffff" stroke-width="4"/></g>',
    '<g transform="rotate(19 50 50)"><path d="M35 12H65V32Q94 43 81 79 67 105 30 90 10 74 20 47L35 32Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="31" y="8" width="38" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="27" y="19" width="46" height="9" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M21 58Q35 45 51 57T82 54Q86 90 52 93 21 92 21 58Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M50 46Q31 73 46 79 69 83 50 46Z" fill="#ffffff" stroke="none" stroke-width="0"/><path d="M30 40 22 52 M42 11V16 M55 11V16" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-16 50 50)"><path d="M16 20 45 4 76 12 96 45 79 87 48 96 11 73 6 46Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M22 27 47 13 73 21 85 46 73 77 48 86 22 68 15 47Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M62 75C87 62 80 25 52 23 20 19 13 67 45 71 73 74 73 39 51 38 34 36 34 57 49 56L55 52" fill="none" stroke="#ffffff" stroke-width="6"/><path d="M29 18 36 22 M78 73 84 78 M8 47H15 M87 46H93" fill="none" stroke="#090a0c" stroke-width="2.5"/></g>',
    '<g transform="rotate(16 50 50)"><rect x="14" y="4" width="72" height="92" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="17" y="10" width="63" height="79" rx="3" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><rect x="19" y="7" width="10" height="84" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M18 23H28M18 71H28" fill="none" stroke="#090a0c" stroke-width="2.5"/><path d="M36 20H70L36 76H70Z M54 18V77 M37 50H70" fill="none" stroke="#ffffff" stroke-width="3.7"/><circle cx="54" cy="49" r="7" fill="#090a0c" stroke="#ffffff" stroke-width="3"/><rect x="76" y="35" width="13" height="23" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="81" cy="45" r="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<path d="M15 16 76 4 92 69 36 96 5 49Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M21 22 69 12 84 66 39 87 13 49Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M62 19 25 55 44 52 36 80 74 38 54 42Z" fill="#ffffff" stroke="none" stroke-width="0"/><path d="M5 10 14 3 21 9 30 3 M74 92 81 83 87 86 98 73" fill="none" stroke="#ffffff" stroke-width="4"/><path d="M72 13 76 32M22 22 41 17M13 57 22 69" fill="none" stroke="#090a0c" stroke-width="2"/>',
    '<g transform="rotate(40 50 50)"><rect x="41" y="57" width="18" height="51" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M42 65l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M42 65l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M42 65l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M42 65l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M42 65l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 35) rotate(0) scale(1)"><path d="M42 65l16 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><rect x="37" y="62" width="26" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="32" r="35" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="32" r="29" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(50 32) rotate(0) scale(0.72)"><path d="M-37 0Q0 -34 37 0Q0 34 -37 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="0" cy="0" r="14" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="7" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M35 15L43 10M56 54L65 49" fill="none" stroke="#ffffff" stroke-width="3"/><g transform="translate(83 76) rotate(0) scale(0.8)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="rotate(16 50 50)"><rect x="13" y="10" width="8" height="80" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><rect x="13" y="10" width="8" height="80" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><path d="M24 11H76Q76 40 55 50Q76 60 76 89H24Q24 60 45 50Q24 40 24 11Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M31 25H69L50 48Z M30 83L50 69 70 83Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M50 48V70" fill="none" stroke="#090a0c" stroke-width="4"/><rect x="6" y="2" width="88" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="6" y="86" width="88" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<path d="M50 28Q10 -11 8 40L19 80" fill="none" stroke="#090a0c" stroke-width="13"/><path d="M50 28Q10 -11 8 40L19 80" fill="none" stroke="#ffffff" stroke-width="7"/><rect x="8" y="46" width="23" height="41" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="14" y="53" width="10" height="26" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M46 50L33 62 45 83" fill="none" stroke="#090a0c" stroke-width="11"/><path d="M46 50L33 62 45 83" fill="none" stroke="#ffffff" stroke-width="5"/><g transform="translate(100 0) scale(-1 1)"><path d="M50 28Q10 -11 8 40L19 80" fill="none" stroke="#090a0c" stroke-width="13"/><path d="M50 28Q10 -11 8 40L19 80" fill="none" stroke="#ffffff" stroke-width="7"/><rect x="8" y="46" width="23" height="41" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="14" y="53" width="10" height="26" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M46 50L33 62 45 83" fill="none" stroke="#090a0c" stroke-width="11"/><path d="M46 50L33 62 45 83" fill="none" stroke="#ffffff" stroke-width="5"/></g><circle cx="50" cy="35" r="22" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="35" r="15" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M37 36H43L47 28 52 43 57 35H64" fill="none" stroke="#ffffff" stroke-width="3"/><circle cx="50" cy="87" r="9" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/>',
    '<g transform="rotate(-12 50 50)"><rect x="3" y="21" width="94" height="66" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="12" y="11" width="20" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M38 22L45 7H71L81 22Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="5" y="39" width="90" height="36" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="57" cy="55" r="32" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="57" cy="55" r="25" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="57" cy="55" r="19.0" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="57" cy="55" r="13.750000000000002" fill="#a9acb1" stroke="#090a0c" stroke-width="0"/><circle cx="50.5" cy="48.5" r="5.25" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="60" cy="59" r="4.75" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="11" y="26" width="19" height="9" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="16" cy="57" r="5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-12 50 50)"><rect x="6" y="37" width="88" height="54" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="17" y="77" width="66" height="7" rx="2" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="39" r="39" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="39" r="32" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="rotate(0 50 39)"><rect x="44" y="11" width="12" height="25" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="16" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(60 50 39)"><rect x="44" y="11" width="12" height="25" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="16" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(120 50 39)"><rect x="44" y="11" width="12" height="25" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="16" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(180 50 39)"><rect x="44" y="11" width="12" height="25" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="16" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(240 50 39)"><rect x="44" y="11" width="12" height="25" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="16" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(300 50 39)"><rect x="44" y="11" width="12" height="25" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="16" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><circle cx="50" cy="39" r="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="39" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-35 50 50)"><path d="M6 45 18 30H40V72H18L6 62Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="2" y="35" width="11" height="36" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="17" y="27" width="16" height="49" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M20 39H30M20 47H30M20 55H30M20 63H30" fill="none" stroke="#090a0c" stroke-width="2.5"/><g transform="translate(100 0) scale(-1 1)"><path d="M6 45 18 30H40V72H18L6 62Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="2" y="35" width="11" height="36" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="17" y="27" width="16" height="49" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M20 39H30M20 47H30M20 55H30M20 63H30" fill="none" stroke="#090a0c" stroke-width="2.5"/></g><rect x="33" y="35" width="34" height="32" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="51" r="12" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M43 51H57M50 44V58" fill="none" stroke="#ffffff" stroke-width="4"/></g>',
    '<g transform="rotate(13 50 50)"><rect x="20" y="22" width="60" height="74" rx="11" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="23" y="4" width="54" height="20" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(8 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(16 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(24 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(32 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(40 0) rotate(0) scale(1)"><path d="M30 8V18" fill="none" stroke="#090a0c" stroke-width="3"/></g><rect x="21" y="32" width="58" height="54" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(50 61) rotate(0) scale(0.87)"><path d="M-22 3C-40 -47 40 -47 22 3L15 9 13 23H-13L-15 9Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="-11" cy="-6" r="8" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="11" cy="-6" r="8" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M0 -3L5 7H-5Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M-5 14V23M5 14V23" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(85 31) rotate(0) scale(0.7333333333333333)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="translate(24 36) rotate(-22) scale(1)"><path d="M-20 20V-4Q-20 -27 0 -27T20 -4V20L10 12 0 20 -10 12Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-15 -11L-3 -4 -4 3 -14 0Z M15 -11L3 -4 4 3 14 0Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><g transform="translate(76 36) rotate(22) scale(1)"><path d="M-20 20V-4Q-20 -27 0 -27T20 -4V20L10 12 0 20 -10 12Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-15 -11L-3 -4 -4 3 -14 0Z M15 -11L3 -4 4 3 14 0Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><g transform="translate(50 70) rotate(0) scale(1.35)"><path d="M-20 20V-4Q-20 -27 0 -27T20 -4V20L10 12 0 20 -10 12Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M-15 -11L-3 -4 -4 3 -14 0Z M15 -11L3 -4 4 3 14 0Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><g transform="translate(10 78) rotate(0) scale(0.5333333333333333)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="translate(100 0) scale(-1 1)"><g transform="translate(10 78) rotate(0) scale(0.5333333333333333)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="rotate(-11 50 50)"><path d="M4 83V17L19 3H81L96 17V83L81 97H19Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="13" y="12" width="74" height="76" rx="12" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><path d="M21 55L54 21M22 76L75 22M48 78L78 48" fill="none" stroke="#ffffff" stroke-width="7"/><g transform="translate(78 77) rotate(0) scale(0.9333333333333333)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="translate(20 20) rotate(0) scale(0.6666666666666666)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="rotate(-39 50 50)"><path d="M-9 37H33V55H19L-9 69Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="24" y="29" width="44" height="28" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="66" y="36" width="47" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="102" y="29" width="13" height="25" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="36" y="14" width="30" height="13" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(46 43) rotate(0) scale(0.57)"><path d="M-37 0Q0 -34 37 0Q0 34 -37 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="0" cy="0" r="14" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="7" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M-6 45H16L-6 56Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M39 58Q50 78 62 54" fill="none" stroke="#090a0c" stroke-width="10"/><path d="M39 58Q50 78 62 54" fill="none" stroke="#ffffff" stroke-width="4"/><g transform="translate(81 20) rotate(0) scale(0.6666666666666666)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="rotate(37 50 50)"><rect x="44" y="5" width="12" height="22" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="32" y="0" width="36" height="9" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="29" y="20" width="42" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="35" y="28" width="30" height="44" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="44" y="72" width="12" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 82V107" fill="none" stroke="#090a0c" stroke-width="10"/><path d="M50 82V107" fill="none" stroke="#ffffff" stroke-width="4"/><rect x="38" y="46" width="24" height="23" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M36 34H48" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M36 34H48" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M36 34H48" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M70 64Q91 91 70 91Q49 91 70 64Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(11 50 50)"><rect x="10" y="5" width="80" height="90" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="16" y="11" width="68" height="61" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M17 61 31 40 41 51 60 34 83 63 83 70 17 70Z" fill="#a9acb1" stroke="none" stroke-width="0"/><circle cx="33" cy="25" r="9" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><path d="M46 71 48 51 42 46 44 36 54 31 63 36 65 46 58 50 65 71Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M50 40H53 M57 40H59" fill="none" stroke="#ffffff" stroke-width="2.5"/><path d="M20 82H54 M63 82H73" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(24 50 50)"><path d="M5 5Q50 14 95 5L89 28H11Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(13 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(26 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(39 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(52 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(65 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="rotate(180 50 50)"><g transform="translate(0 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(13 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(26 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(39 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(52 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(65 0) rotate(0) scale(1)"><path d="M11 22H24L18 43Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g><path d="M4 42L22 68H78L96 42 88 86Q50 110 12 86Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M21 78Q50 90 79 78" fill="none" stroke="#090a0c" stroke-width="5"/></g>',
    '<g transform="rotate(-39 50 50)"><path d="M50 -9L69 28 57 22 65 47 50 68 35 47 43 22 31 28Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 6L55 41 50 55Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="42" y="61" width="16" height="44" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M43 69l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M43 69l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M43 69l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M43 69l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M43 69l14 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><path d="M18 48L50 61 82 48 74 68H26Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(50 62) rotate(0) scale(0.42)"><path d="M-37 0Q0 -34 37 0Q0 34 -37 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="0" cy="0" r="14" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="7" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><circle cx="50" cy="105" r="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(30 50 50)"><path d="M28 30Q31 3 51 3 70 4 73 30V75H28Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="25" y="64" width="51" height="14" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M29 28H71 M30 57H70" fill="none" stroke="#090a0c" stroke-width="2.5"/><path d="M30 33 44 41 52 31 55 49 62 41 71 35V53H30Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M29 76 31 91Q37 101 41 91L42 82 48 84 51 78 58 87Q66 89 68 76Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="62" cy="95" r="3" fill="#ffffff" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-33 50 50)"><path d="M33 93V49L40 37 42 23 50 -1 59 25 60 37 67 49V93Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="29" y="85" width="42" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M37 57 63 48V61L57 57 55 78 47 68 42 80 37 74Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M42 27H59 M40 37H61 M34 47H66 M45 48V52" fill="none" stroke="#090a0c" stroke-width="3"/><circle cx="62" cy="74" r="2.4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-8 50 50)"><path d="M12 45L63 1" fill="none" stroke="#090a0c" stroke-width="10"/><path d="M12 45L63 1" fill="none" stroke="#ffffff" stroke-width="4"/><circle cx="63" cy="1" r="4" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><rect x="49" y="23" width="38" height="23" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="1" y="33" width="98" height="58" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="8" y="41" width="84" height="17" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M12 50H27L32 44 37 54 43 46 49 50H87" fill="none" stroke="#ffffff" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><rect x="10" y="64" width="46" height="4" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 7) rotate(0) scale(1)"><rect x="10" y="64" width="46" height="4" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(0 14) rotate(0) scale(1)"><rect x="10" y="64" width="46" height="4" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><circle cx="76" cy="74" r="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="76" cy="74" r="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(12 50 50)"><rect x="6" y="10" width="88" height="82" rx="16" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="14" y="18" width="72" height="65" rx="10" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(0 0) rotate(0) scale(1)"><rect x="19" y="20" width="13" height="60" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(16 0) rotate(0) scale(1)"><rect x="19" y="20" width="13" height="60" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(32 0) rotate(0) scale(1)"><rect x="19" y="20" width="13" height="60" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(48 0) rotate(0) scale(1)"><rect x="19" y="20" width="13" height="60" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><rect x="3" y="39" width="94" height="18" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="37" y="31" width="26" height="36" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="44" r="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="47" y="45" width="6" height="13" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="14" cy="48" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><circle cx="14" cy="48" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g>',
    '<g transform="rotate(6 50 50)"><path d="M4 17 32 11 64 20 85 4 97 15 88 45 99 73 70 83 49 78 14 94 6 71 18 51Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M9 20 26 25 33 48 54 57 76 49 91 68 68 79 45 71 18 88Z" fill="#a9acb1" stroke="none" stroke-width="0"/><path d="M17 73 81 23 M17 49 37 73 M29 39 47 60 M44 28 60 50 M56 19 74 39 M16 29 21 39" fill="none" stroke="#090a0c" stroke-width="3.8"/><circle cx="74" cy="63" r="10" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M70 59 78 67 M78 59 70 67" fill="none" stroke="#ffffff" stroke-width="2.3"/></g>',
    '<g transform="rotate(-14 50 50)"><path d="M10 5H74L93 26V83L78 98H23L7 83Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M19 74V15H68L82 29V77L72 87H29Z" fill="none" stroke="#090a0c" stroke-width="4"/><g transform="translate(50 40) rotate(0) scale(0.74)"><path d="M-37 0Q0 -34 37 0Q0 34 -37 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="0" cy="0" r="14" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="7" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M28 63H71M35 73H61" fill="none" stroke="#090a0c" stroke-width="4"/><path d="M9 40L32 54 10 48Z M91 65L68 80 90 53Z" fill="#090a0c" stroke="none" stroke-width="0"/></g>',
    '<path d="M50 94C44 83 5 63 5 33C5 3 39 3 50 25C62 3 95 3 95 33C95 63 55 86 50 94Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M11 46H33L44 26 55 61 63 40 71 47H92L87 54H68L64 50 54 77 43 43 38 54H15Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M20 34Q21 22 32 22" fill="none" stroke="#ffffff" stroke-width="6"/>',
    '<g transform="rotate(13 50 50)"><circle cx="50" cy="50" r="40" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="50" r="28" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="rotate(0.0 50 50)"><path d="M37 18L29 -1 52 14 66 10 54 22 40 24 34 35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(45.0 50 50)"><path d="M37 18L29 -1 52 14 66 10 54 22 40 24 34 35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(90.0 50 50)"><path d="M37 18L29 -1 52 14 66 10 54 22 40 24 34 35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(135.0 50 50)"><path d="M37 18L29 -1 52 14 66 10 54 22 40 24 34 35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(180.0 50 50)"><path d="M37 18L29 -1 52 14 66 10 54 22 40 24 34 35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(225.0 50 50)"><path d="M37 18L29 -1 52 14 66 10 54 22 40 24 34 35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(270.0 50 50)"><path d="M37 18L29 -1 52 14 66 10 54 22 40 24 34 35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(315.0 50 50)"><path d="M37 18L29 -1 52 14 66 10 54 22 40 24 34 35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="rotate(18 50 50)"><rect x="36" y="1" width="28" height="21" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="26" y="15" width="48" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M34 26H66V36C110 56 91 98 50 98S-10 56 34 36Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="65" r="27" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(33 48) rotate(0) scale(0.34)"><path d="M50 94C44 83 5 63 5 33C5 3 39 3 50 25C62 3 95 3 95 33C95 63 55 86 50 94Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><path d="M41 8H59" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<circle cx="50" cy="44" r="40" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="44" r="32" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><circle cx="38" cy="31" r="10" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="51" cy="22" r="3" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><path d="M65 67Q81 54 74 35" fill="none" stroke="#ffffff" stroke-width="3"/><path d="M48 78 21 60 10 58 26 89 46 95Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M19 68 32 84 42 89 32 88Z" fill="#090a0c" stroke="none" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><path d="M48 78 21 60 10 58 26 89 46 95Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M19 68 32 84 42 89 32 88Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><rect x="40" y="89" width="20" height="9" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/>',
    '<g transform="rotate(-16 50 50)"><rect x="20" y="56" width="60" height="43" rx="5" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="12" y="24" width="76" height="50" rx="14" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><rect x="12" y="7" width="19" height="42" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(19 0) rotate(0) scale(1)"><rect x="12" y="7" width="19" height="42" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(38 0) rotate(0) scale(1)"><rect x="12" y="7" width="19" height="42" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(57 0) rotate(0) scale(1)"><rect x="12" y="7" width="19" height="42" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><g transform="rotate(15 10 44)"><rect x="4" y="40" width="53" height="21" rx="8" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><path d="M25 78H76M25 91H76" fill="none" stroke="#090a0c" stroke-width="5"/><g transform="translate(89 66) rotate(0) scale(0.8)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="rotate(-44 50 50)"><rect x="44" y="5" width="12" height="22" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="32" y="0" width="36" height="9" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="29" y="20" width="42" height="8" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="35" y="28" width="30" height="44" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="44" y="72" width="12" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 82V107" fill="none" stroke="#090a0c" stroke-width="10"/><path d="M50 82V107" fill="none" stroke="#ffffff" stroke-width="4"/><g transform="translate(50 48) rotate(0) scale(0.68)"><path d="M-37 0Q0 -34 37 0Q0 34 -37 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="0" cy="0" r="14" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="7" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M39 64H61" fill="none" stroke="#090a0c" stroke-width="4"/><g transform="translate(75 59) rotate(0) scale(0.6666666666666666)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="translate(23 36) rotate(0) scale(0.6666666666666666)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="rotate(0.0 50 50)"><g transform="rotate(45 50 50)"><g transform="translate(50 5) rotate(0) scale(0.8)"><rect x="-13" y="-21" width="26" height="42" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-6" y="-14" width="12" height="28" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="44" y="9" width="12" height="29" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g><g transform="rotate(90.0 50 50)"><g transform="rotate(45 50 50)"><g transform="translate(50 5) rotate(0) scale(0.8)"><rect x="-13" y="-21" width="26" height="42" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-6" y="-14" width="12" height="28" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="44" y="9" width="12" height="29" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g><g transform="rotate(180.0 50 50)"><g transform="rotate(45 50 50)"><g transform="translate(50 5) rotate(0) scale(0.8)"><rect x="-13" y="-21" width="26" height="42" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-6" y="-14" width="12" height="28" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="44" y="9" width="12" height="29" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g><g transform="rotate(270.0 50 50)"><g transform="rotate(45 50 50)"><g transform="translate(50 5) rotate(0) scale(0.8)"><rect x="-13" y="-21" width="26" height="42" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="-6" y="-14" width="12" height="28" rx="6" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><rect x="44" y="9" width="12" height="29" rx="4" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g><circle cx="50" cy="50" r="36" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="50" r="29" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(50 53) rotate(0) scale(0.85)"><path d="M-22 3C-40 -47 40 -47 22 3L15 9 13 23H-13L-15 9Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="-11" cy="-6" r="8" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="11" cy="-6" r="8" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M0 -3L5 7H-5Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M-5 14V23M5 14V23" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-9 50 50)"><path d="M28 5H72L97 51 82 60 71 38 88 96 58 90 50 70 41 98 12 93 27 39 16 61 2 52Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M28 5L50 27 47 57 23 29 31 22 20 20Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M29 56L37 77 27 90Z" fill="#090a0c" stroke="none" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><path d="M28 5L50 27 47 57 23 29 31 22 20 20Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M29 56L37 77 27 90Z" fill="#090a0c" stroke="none" stroke-width="0"/></g><rect x="46" y="28" width="8" height="48" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="60" cy="48" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="60" cy="63" r="3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-26 50 50)"><rect x="42" y="18" width="15" height="95" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="39" y="74" width="21" height="39" rx="3" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M40 82l19 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 7) rotate(0) scale(1)"><path d="M40 82l19 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 14) rotate(0) scale(1)"><path d="M40 82l19 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 21) rotate(0) scale(1)"><path d="M40 82l19 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g><g transform="translate(0 28) rotate(0) scale(1)"><path d="M40 82l19 -5" fill="none" stroke="#090a0c" stroke-width="3"/></g></g><path d="M8 32Q44 -23 105 34L83 30 76 51Q57 21 8 32Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M28 20Q69 1 90 27Q63 15 28 20Z" fill="#090a0c" stroke="none" stroke-width="0"/><g transform="translate(73 49) rotate(0) scale(0.75)"><path d="M-22 3C-40 -47 40 -47 22 3L15 9 13 23H-13L-15 9Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="-11" cy="-6" r="8" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="11" cy="-6" r="8" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M0 -3L5 7H-5Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M-5 14V23M5 14V23" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(13 50 50)"><g transform="translate(50 59) rotate(0) scale(1.65)"><path d="M-22 3C-40 -47 40 -47 22 3L15 9 13 23H-13L-15 9Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="-11" cy="-6" r="8" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="11" cy="-6" r="8" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M0 -3L5 7H-5Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M-5 14V23M5 14V23" fill="none" stroke="#090a0c" stroke-width="3"/></g><circle cx="50" cy="21" r="23" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(25 0) rotate(0) scale(0.45)"><path d="M49 48Q56 39 62 47C70 65 37 70 34 48C31 21 79 15 83 48Q85 73 58 81" fill="none" stroke="#090a0c" stroke-width="9"/></g><path d="M14 19L27 31 13 29Z" fill="#090a0c" stroke="none" stroke-width="0"/></g>',
    '<g transform="rotate(-14 50 50)"><rect x="19" y="20" width="62" height="77" rx="12" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="24" y="4" width="52" height="20" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="25" y="39" width="50" height="50" rx="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M52 43Q76 63 61 81L44 73 37 86 34 60 49 64Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><path d="M32 9V18" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="translate(9 0) rotate(0) scale(1)"><path d="M32 9V18" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="translate(18 0) rotate(0) scale(1)"><path d="M32 9V18" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="translate(27 0) rotate(0) scale(1)"><path d="M32 9V18" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="translate(36 0) rotate(0) scale(1)"><path d="M32 9V18" fill="none" stroke="#090a0c" stroke-width="4"/></g></g>',
    '<g transform="rotate(0.0 50 50)"><path d="M43 18L50 1 57 18Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(45.0 50 50)"><path d="M43 18L50 1 57 18Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(90.0 50 50)"><path d="M43 18L50 1 57 18Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(135.0 50 50)"><path d="M43 18L50 1 57 18Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(180.0 50 50)"><path d="M43 18L50 1 57 18Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(225.0 50 50)"><path d="M43 18L50 1 57 18Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(270.0 50 50)"><path d="M43 18L50 1 57 18Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="rotate(315.0 50 50)"><path d="M43 18L50 1 57 18Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><circle cx="50" cy="50" r="38" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="50" r="32" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(50 50) rotate(0) scale(1.13)"><path d="M-37 0Q0 -34 37 0Q0 34 -37 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="0" cy="0" r="14" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="7" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M50 33L54 50 50 67 46 50Z" fill="#090a0c" stroke="none" stroke-width="0"/>',
    '<g transform="rotate(-38 50 50)"><circle cx="35" cy="50" r="32" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="35" cy="50" r="21" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><circle cx="35" cy="50" r="32" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="35" cy="50" r="21" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M53 23Q69 34 66 57" fill="none" stroke="#090a0c" stroke-width="14"/><path d="M53 23Q69 34 66 57" fill="none" stroke="#ffffff" stroke-width="8"/><path d="M46 77Q30 64 34 44" fill="none" stroke="#090a0c" stroke-width="14"/><path d="M46 77Q30 64 34 44" fill="none" stroke="#ffffff" stroke-width="8"/><path d="M48 14V2M40 17L31 6M58 17L68 6M48 88V98" fill="none" stroke="#ffffff" stroke-width="4"/></g>',
    '<path d="M28 32Q50 -19 72 32" fill="none" stroke="#090a0c" stroke-width="12"/><path d="M28 32Q50 -19 72 32" fill="none" stroke="#ffffff" stroke-width="6"/><rect x="21" y="30" width="58" height="58" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="29" y="44" width="42" height="38" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M10 37L32 20H68L90 37Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="13" y="84" width="74" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(50 62) rotate(0) scale(0.71)"><path d="M-37 0Q0 -34 37 0Q0 34 -37 0Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="0" cy="0" r="14" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="7" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="0" cy="0" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><path d="M13 52L1 46M13 65H-1M13 75L2 81" fill="none" stroke="#ffffff" stroke-width="4"/><g transform="translate(100 0) scale(-1 1)"><path d="M13 52L1 46M13 65H-1M13 75L2 81" fill="none" stroke="#ffffff" stroke-width="4"/></g>',
    '<g transform="rotate(8 50 50)"><path d="M10 9Q47 26 90 7L83 59Q76 78 50 97 23 76 17 57Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M15 19 42 28 48 57 40 49 37 67 34 47 22 49Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M20 30 39 35 43 42 28 39Z" fill="#ffffff" stroke="none" stroke-width="0"/><g transform="translate(100 0) scale(-1 1)"><path d="M15 19 42 28 48 57 40 49 37 67 34 47 22 49Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M20 30 39 35 43 42 28 39Z" fill="#ffffff" stroke="none" stroke-width="0"/></g><path d="M51 50 58 61 47 60Z M27 61Q49 77 73 61 51 97 27 61Z" fill="#090a0c" stroke="none" stroke-width="0"/><path d="M31 22 39 10 45 20 M65 19 70 32" fill="none" stroke="#090a0c" stroke-width="2.7"/></g>',
    '<g transform="rotate(39 50 50)"><path d="M34 48Q33 14 50 -5Q67 14 66 48Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M50 6L60 33H52Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="29" y="36" width="42" height="57" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="25" y="88" width="50" height="10" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="30" y="43" width="40" height="36" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(50 61) rotate(0) scale(1.0)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="translate(8 26) rotate(0) scale(0.6666666666666666)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g><g transform="translate(100 0) scale(-1 1)"><g transform="translate(8 26) rotate(0) scale(0.6666666666666666)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g></g>',
    '<g transform="rotate(15 50 50)"><path d="M13 10H82L70 87H8Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="8" y="3" width="86" height="19" rx="9" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="0" y="77" width="77" height="19" rx="9" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="84" cy="12" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="9" cy="87" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M23 34H70M23 45H53M21 56H42M20 67H38" fill="none" stroke="#090a0c" stroke-width="4"/><path d="M55 60L46 90 61 83 73 97 77 59Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="63" cy="60" r="18" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(63 60) rotate(0) scale(0.6666666666666666)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="rotate(-42 50 50)"><path d="M-12 45L7 40 33 48 58 41V57L29 63 9 57 -8 72Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="30" y="34" width="69" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M95 34L117 25V56L95 46Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="48" y="31" width="10" height="24" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M35 59Q46 77 56 56M32 44L22 27 33 21" fill="none" stroke="#090a0c" stroke-width="11"/><path d="M35 59Q46 77 56 56M32 44L22 27 33 21" fill="none" stroke="#ffffff" stroke-width="5"/><circle cx="13" cy="49" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M66 41H88" fill="none" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-17 50 50)"><rect x="34" y="1" width="32" height="14" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="17" y="12" width="66" height="85" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="25" y="20" width="50" height="68" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M58 20L30 60H47L42 86 72 43H55Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M31 31H42M61 77H71M66 72V82" fill="none" stroke="#ffffff" stroke-width="3"/></g>',
    '<path d="M50 95H14L17 45Q27 38 21 8L36 4Q39 24 50 24Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><path d="M50 95H14L17 45Q27 38 21 8L36 4Q39 24 50 24Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><path d="M14 33L50 23 86 33 80 75 50 98 20 75Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="54" r="26" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(30 35) rotate(0) scale(0.4)"><path d="M50 94C44 83 5 63 5 33C5 3 39 3 50 25C62 3 95 3 95 33C95 63 55 86 50 94Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><path d="M23 68L46 86M19 49L24 37" fill="none" stroke="#090a0c" stroke-width="4"/><g transform="translate(100 0) scale(-1 1)"><path d="M23 68L46 86M19 49L24 37" fill="none" stroke="#090a0c" stroke-width="4"/></g>',
    '<g transform="rotate(23 50 50)"><circle cx="50" cy="11" r="13" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="11" r="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><rect x="37" y="17" width="26" height="11" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="60" r="40" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="60" r="32" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 10) rotate(0) scale(1)"><g transform="rotate(0.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="rotate(30.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="rotate(60.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="rotate(90.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="rotate(120.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="rotate(150.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="rotate(180.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="rotate(210.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="rotate(240.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="rotate(270.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="rotate(300.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g><g transform="rotate(330.0 50 50)"><path d="M50 21V27" fill="none" stroke="#090a0c" stroke-width="4"/></g></g><path d="M36 45L50 60 70 50" fill="none" stroke="#090a0c" stroke-width="5"/><circle cx="50" cy="60" r="5" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(19 50 50)"><path d="M50 50Q58 82 84 96" fill="none" stroke="#090a0c" stroke-width="13"/><path d="M50 50Q58 82 84 96" fill="none" stroke="#ffffff" stroke-width="7"/><g transform="rotate(0.0 50 50)"><g transform="translate(29 3) rotate(0) scale(0.42)"><path d="M50 94C44 83 5 63 5 33C5 3 39 3 50 25C62 3 95 3 95 33C95 63 55 86 50 94Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g><g transform="rotate(90.0 50 50)"><g transform="translate(29 3) rotate(0) scale(0.42)"><path d="M50 94C44 83 5 63 5 33C5 3 39 3 50 25C62 3 95 3 95 33C95 63 55 86 50 94Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g><g transform="rotate(180.0 50 50)"><g transform="translate(29 3) rotate(0) scale(0.42)"><path d="M50 94C44 83 5 63 5 33C5 3 39 3 50 25C62 3 95 3 95 33C95 63 55 86 50 94Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g><g transform="rotate(270.0 50 50)"><g transform="translate(29 3) rotate(0) scale(0.42)"><path d="M50 94C44 83 5 63 5 33C5 3 39 3 50 25C62 3 95 3 95 33C95 63 55 86 50 94Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g></g><circle cx="50" cy="50" r="9" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="50" r="4" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><g transform="translate(88 12) rotate(0) scale(0.7333333333333333)"><path d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z" fill="#ffffff" stroke="#090a0c" stroke-width="2"/></g></g>',
    '<g transform="rotate(-12 50 50)"><path d="M42 37Q77 11 45 10T13 23" fill="none" stroke="#090a0c" stroke-width="11"/><path d="M42 37Q77 11 45 10T13 23" fill="none" stroke="#ffffff" stroke-width="5"/><rect x="0" y="32" width="100" height="61" rx="6" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(0 0) rotate(0) scale(1)"><g transform="translate(0 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(13 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(26 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(39 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(52 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(65 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(78 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g><g transform="translate(0 12) rotate(0) scale(1)"><g transform="translate(0 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(13 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(26 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(39 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(52 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(65 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(78 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g><g transform="translate(0 24) rotate(0) scale(1)"><g transform="translate(0 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(13 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(26 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(39 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(52 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(65 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g><g transform="translate(78 0) rotate(0) scale(1)"><rect x="7" y="40" width="9" height="9" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g></g><rect x="26" y="78" width="48" height="8" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="80" cy="26" r="19" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="80" cy="26" r="14" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M68 26H75L78 17 83 34 87 26H92" fill="none" stroke="#ffffff" stroke-width="3"/></g>',
    '<g transform="rotate(-9 50 50)"><rect x="3" y="6" width="94" height="70" rx="7" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="9" y="13" width="82" height="53" rx="5" fill="#090a0c" stroke="#090a0c" stroke-width="3"/><path d="M39 77H61L65 86H80V93H20V86H35Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M13 39Q51 1 87 39 50 80 13 39Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="39" r="18" fill="#a9acb1" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="39" r="10" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="46" cy="33" r="4" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><path d="M15 21H31 M70 55H88 M23 61H39 M72 27H85" fill="none" stroke="#ffffff" stroke-width="2.4"/><circle cx="85" cy="71" r="2.3" fill="#090a0c" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(-10 50 50)"><rect x="8" y="70" width="20" height="24" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><rect x="8" y="70" width="20" height="24" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><path d="M0 78V56L11 48 23 18H77L89 48 100 56V78Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M19 46L29 25H71L81 46Z" fill="#090a0c" stroke="none" stroke-width="0"/><rect x="6" y="57" width="22" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><g transform="translate(100 0) scale(-1 1)"><rect x="6" y="57" width="22" height="12" rx="2" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g><rect x="34" y="56" width="32" height="17" rx="1" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><path d="M62 4L31 40H48L39 69 71 30H54Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<g transform="rotate(-6 50 50)"><path d="M30 17L9 31 0 68 17 74 26 51 18 96H82L74 51 83 74 100 68 91 31 70 17Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M29 10L50 25 37 47 23 25Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M27 48V93M5 57L21 63M31 68H43M23 83H48" fill="none" stroke="#090a0c" stroke-width="5"/><g transform="translate(100 0) scale(-1 1)"><path d="M29 10L50 25 37 47 23 25Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M27 48V93M5 57L21 63M31 68H43M23 83H48" fill="none" stroke="#090a0c" stroke-width="5"/></g><path d="M50 23V94" fill="none" stroke="#090a0c" stroke-width="5"/><circle cx="65" cy="52" r="7" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="65" cy="52" r="3" fill="#ffffff" stroke="#090a0c" stroke-width="0"/></g>',
    '<g transform="rotate(22 50 50)"><path d="M25 92L31 22Q36 -4 58 5Q75 11 68 41L61 95 46 86 36 97Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><rect x="38" y="11" width="23" height="30" rx="9" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><path d="M34 49L62 53M33 57L54 60M31 73L62 77" fill="none" stroke="#090a0c" stroke-width="4"/><path d="M77 61Q96 90 77 90Q58 90 77 61Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/></g>',
    '<path d="M97.00 50.00 L90.21 58.00 L93.42 67.99 L84.09 72.78 L83.23 83.23 L72.78 84.09 L67.99 93.42 L58.00 90.21 L50.00 97.00 L42.00 90.21 L32.01 93.42 L27.22 84.09 L16.77 83.23 L15.91 72.78 L6.58 67.99 L9.79 58.00 L3.00 50.00 L9.79 42.00 L6.58 32.01 L15.91 27.22 L16.77 16.77 L27.22 15.91 L32.01 6.58 L42.00 9.79 L50.00 3.00 L58.00 9.79 L67.99 6.58 L72.78 15.91 L83.23 16.77 L84.09 27.22 L93.42 32.01 L90.21 42.00Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="50" r="37" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="50" r="31" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="0"/><path d="M50 31V69 M42 31H58 M42 69H58" fill="none" stroke="#090a0c" stroke-width="6"/><circle cx="50" cy="16" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="84" cy="50" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="84" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="16" cy="50" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/>',
    '<path d="M97.00 50.00 L90.21 58.00 L93.42 67.99 L84.09 72.78 L83.23 83.23 L72.78 84.09 L67.99 93.42 L58.00 90.21 L50.00 97.00 L42.00 90.21 L32.01 93.42 L27.22 84.09 L16.77 83.23 L15.91 72.78 L6.58 67.99 L9.79 58.00 L3.00 50.00 L9.79 42.00 L6.58 32.01 L15.91 27.22 L16.77 16.77 L27.22 15.91 L32.01 6.58 L42.00 9.79 L50.00 3.00 L58.00 9.79 L67.99 6.58 L72.78 15.91 L83.23 16.77 L84.09 27.22 L93.42 32.01 L90.21 42.00Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="50" r="37" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="50" r="31" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="0"/><path d="M40 31V69 M60 31V69 M35 31H45 M55 31H65 M35 69H45 M55 69H65" fill="none" stroke="#090a0c" stroke-width="6"/><circle cx="50" cy="16" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="84" cy="50" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="84" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="16" cy="50" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/>',
    '<path d="M97.00 50.00 L90.21 58.00 L93.42 67.99 L84.09 72.78 L83.23 83.23 L72.78 84.09 L67.99 93.42 L58.00 90.21 L50.00 97.00 L42.00 90.21 L32.01 93.42 L27.22 84.09 L16.77 83.23 L15.91 72.78 L6.58 67.99 L9.79 58.00 L3.00 50.00 L9.79 42.00 L6.58 32.01 L15.91 27.22 L16.77 16.77 L27.22 15.91 L32.01 6.58 L42.00 9.79 L50.00 3.00 L58.00 9.79 L67.99 6.58 L72.78 15.91 L83.23 16.77 L84.09 27.22 L93.42 32.01 L90.21 42.00Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="50" r="37" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="50" r="31" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="0"/><path d="M33 33V67 M50 33V67 M67 33V67" fill="none" stroke="#090a0c" stroke-width="6"/><circle cx="50" cy="16" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="84" cy="50" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="84" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="16" cy="50" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/>',
    '<path d="M97.00 50.00 L90.21 58.00 L93.42 67.99 L84.09 72.78 L83.23 83.23 L72.78 84.09 L67.99 93.42 L58.00 90.21 L50.00 97.00 L42.00 90.21 L32.01 93.42 L27.22 84.09 L16.77 83.23 L15.91 72.78 L6.58 67.99 L9.79 58.00 L3.00 50.00 L9.79 42.00 L6.58 32.01 L15.91 27.22 L16.77 16.77 L27.22 15.91 L32.01 6.58 L42.00 9.79 L50.00 3.00 L58.00 9.79 L67.99 6.58 L72.78 15.91 L83.23 16.77 L84.09 27.22 L93.42 32.01 L90.21 42.00Z" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="3"/><circle cx="50" cy="50" r="37" fill="#090a0c" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="50" r="31" fill="url(#nexMetal)" stroke="#090a0c" stroke-width="0"/><path d="M29 34V66 M44 34 56 67 70 34" fill="none" stroke="#090a0c" stroke-width="6"/><circle cx="50" cy="16" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="84" cy="50" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="50" cy="84" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/><circle cx="16" cy="50" r="2.5" fill="#ffffff" stroke="#090a0c" stroke-width="0"/>',
  ];
  const printIndex = new Map(printNames.map((n, i) => [sketchKey(n), i]));
  const printAliases = Array.from(printIndex)
    .map(([n, i]) => [n.split("(elemento)")[0].trim(), i])
    .sort(([a], [b]) => b.length - a.length);
  function gearIcon(name, spaces) {
    const label = Ce(spaces) + (spaces === 1 ? " espaço" : " espaços");
    return `<span class="gear-icon">${nexGlyph(name)}<span class="space-count" title="${label}" role="img" aria-label="${label}">${Ce(spaces)}</span></span>`;
  }
  function nexGlyph(name) {
    const key = sketchKey(name);
    const id =
      printIndex.get(key) ??
      printAliases.find(([n]) => key.startsWith(n + " ") || key.startsWith(n + " ("))?.[1];
    const art =
      printArt[id] ||
      '<path d="M4 17 32 4 60 17V47L32 60 4 47Z M4 17 32 30 60 17 M32 30V60 M18 10 45 24V37"/>';
    return nexFrame(id ?? "custom", nexFit[id ?? 191], art);
  }
  function nexFrame(id, fit, art) {
    return (
      '<svg class="nex-glyph" data-print="' +
      (id ?? "custom") +
      '" aria-hidden="true" viewBox="-1 -1 66 66" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="60" height="60" rx="8" fill="#232324" stroke="#050505" stroke-width="3"/><g transform="' +
      fit +
      '" fill="url(#nexMetal)" stroke="#050506" stroke-width="2.8" style="filter:drop-shadow(.55px .55px .2px #000) drop-shadow(-.55px -.55px .2px #000)">' +
      art +
      "</g></svg>"
    );
  }
  function foraDaOrdem(ficha = d()) {
    return ficha?.patente === "Nenhum";
  }
  function gearRank(cat, count = 0) {
    if (foraDaOrdem()) return "";
    const rank = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"].indexOf(String(cat));
    const level = rank < 0 ? Number(cat) : rank;
    const title =
      "Categoria " + x(cat) + (count ? " (+" + count + (count === 1 ? " melhoria" : " melhorias") + ")" : "");
    if (!Number.isInteger(level) || level < 0 || level > 10)
      return '<span class="gear-rank">' + title + "</span>";
    if (level === 0) return "";
    return (
      '<span class="gear-rank" role="img" aria-label="' +
      title +
      '" title="' +
      title +
      '">' +
      '<span class="lit"></span>'.repeat(level) +
      "</span>"
    );
  }
  function cl(e, a, o) {
    let t = e.trilha === "Aniquilador" && e.nex >= 10,
      r = t && e.favArm === a.n,
      s = vo(a, e),
      i = Ka(a),
      n = Rt(a);
    return `
      <article class="wp-card tam-g${r ? " fav" : ""}" data-org="arm" data-oi="${o}" tabindex="0">
        <div class="wp-top">
          ${gearIcon(a.n, s)}
          <div class="inv-card-title">
            <div class="wp-name"><div class="gear-name"><h4 >${x(a.n)}</h4>${gearRank(ot(a), a.mods?.length)}</div></div>
            <div class="inv-chips">
              ${di(
                a,
                "arm",
                o,
                (mods) => `<div class="wp-info">
                <div class="wp-facts">
                  <span class="inv-chip">${x(a.sk)}${i.hit ? " +" + i.hit : ""}${i.agile ? '<span class="wp-dot"></span>Ágil' : ""}</span>
                  ${i.range != null || a.tipo ? `<span class="inv-chip">${[i.range != null ? (i.range && i.range !== "—" ? x(i.range) : "Corpo a corpo") : "", a.tipo ? x(ja[a.tipo] || a.tipo) : ""].filter(Boolean).join('<span class="wp-dot"></span>')}</span>` : ""}
                </div>
                ${n ? `<div class="wp-facts"><span class="inv-chip">${x(n.m)}</span></div>` : ""}
                ${mods ? `<div class="wp-facts">${mods}</div>` : ""}
              </div>`,
              )}
            </div>
          </div>
        </div>
        ${a.modsMunicao?.length ? `<p class="inv-desc">Munição · ${x(a.modsMunicao.join(" · "))}</p>` : ""}
        ${a.notaMod ? `<p class="inv-desc">${x(a.notaMod)}</p>` : ""}
        ${p1(a, o)}
        <div class="cb-rolls">
          ${Q1(o, i)}
          <button class="cb-roll" data-a="dano" data-i="${o}"><b>Dano</b><i>${x((i.dice + i.extra).toUpperCase())}</i></button>
          <button class="cb-roll" data-a="crit" data-i="${o}"><b>Crítico</b><i>${x(i.crit)}</i></button>
        </div>
        ${h1(a, o)}
        ${
          t
            ? `<footer>
          ${r && foraDaOrdem() && e.nex >= 99 ? `<small class="fav-note">+2 ameaça, +1 dado</small>` : r && !foraDaOrdem() ? `<small class="fav-note">Categoria −${e.nex >= 99 ? 3 : e.nex >= 45 ? 2 : 1}${e.nex >= 99 ? ", +2 ameaça, +1 dado" : ""}</small>` : ""}
          <span style="flex:1"></span>
          <button class="mini-btn${r ? " on" : ""}" data-a="favarm" data-i="${o}">${r ? "Favorita" : "Favoritar"}</button>
        </footer>`
            : ""
        }
        ${Ta("arm", o, a.n)}
      </article>`;
  }
  const invKind = {
    pro: "Proteção",
    mun: "Munição",
    ace: "Acessório",
    exp: "Explosivo",
    ope: "Operacional",
    par: "Paranormal",
    amal: "Amaldiçoado",
  };
  const invGroups = new Map(Object.keys(invKind).flatMap((key) => se[key].map(([name]) => [Qe(name), key])));
  function ll(e, a, o) {
    const t = vo(a, e),
      ammo = tt(a);
    const desc =
      Ds(a) && a.desc === "Não usa espaço e aumenta a capacidade de carga em 2 espaços."
        ? se.ope.find((row) => row[0] === "Mochila militar")[3]
        : a.desc;
    const kind = ammo ? "Munição" : invKind[a.grupo] || invKind[invGroups.get(Qe(a.n))] || "Equipamento";
    return `
      <article class="inv-card item-card tam-g" data-cat="${x(Eo(a))}" data-org="inv" data-oi="${o}" tabindex="0">
        <div class="inv-card-top">
          ${gearIcon(a.n, t)}
          <div class="inv-card-title">
            <div class="wp-name"><div class="gear-name"><h4>${x(a.n)}</h4>${gearRank(Eo(a), a.mods?.length)}</div></div>
            <div class="inv-chips">
              ${di(
                a,
                "inv",
                o,
                (mods) => `<div class="wp-info item-facts"><div class="wp-facts">
                <span class="inv-chip">${x(kind)}</span>
                ${Ds(a) ? '<span class="inv-chip" title="Desconto não cumulativo">−2 na carga</span>' : ""}
                ${mods}
              </div></div>`,
              )}
            </div>
          </div>
        </div>
        ${
          a.notaMod || (!ammo && a.desc)
            ? `<div class="item-copy">
          ${a.notaMod ? `<p class="inv-desc">${x(a.notaMod)}</p>` : ""}
          ${!ammo && a.desc ? `<p class="inv-desc">${x(desc)}</p>` : ""}
        </div>`
            : ""
        }
        ${g1(a, o)}
        ${Ta("inv", o, a.n)}
      </article>`;
  }
  function ed({ ficha: e }) {
    let a = e.origem === "Policial" ? 2 : 0,
      o = st(e, ga("def")),
      t = te("Fortitude", e).t ? Te("Fortitude", e) : "–",
      r = te("Reflexos", e).t ? o + Te("Reflexos", e) : "–",
      s = Ue(e),
      i = s.used,
      n = s.cap,
      c = s.overloaded,
      l = s.excessive,
      f = l ? `Acima do máximo (${Ce(s.maximum)})` : c ? "Sobrecarregado (−5 / −3m)" : "Dentro do limite",
      Q = n > 0 ? Math.max(0, Math.min(100, (i / n) * 100)) : 0,
      g = e.arm.map((S, $) => cl(e, S, $)).join(""),
      m = foraDaOrdem(e)
        ? ""
        : ["I", "II", "III", "IV"]
            .map((S) => {
              const N = e.inv.filter((z) => Eo(z) === S).length + e.arm.filter((z) => ot(z) === S).length;
              return `<div class="inv-cat" title="Categoria ${S} · ${N} ${N === 1 ? "item" : "itens"}"><span class="inv-cat-n">Cat. ${S}</span><em>${N}</em></div>`;
            })
            .join(""),
      h = e.inv.map((S, $) => ll(e, S, $)).join(""),
      A = {};
    ((A.def = `<div class="cb-blk cb-statblk" data-blk="def">
        <div class="cb-stat" title="10 + AGI + Proteção${a ? " + Patrulha (+2)" : ""}${c ? " − Sobrecarga (5)" : ""} − Condições">
          <small>Defesa</small><strong>${o}</strong>
          <em>Prot. +${da("def", _t(e), 'type="number" aria-label="Proteção"')}</em>
        </div></div>`),
      (A.bloq = `<div class="cb-blk cb-statblk" data-blk="bloq">
        <div class="cb-stat" title="Requer treino em Fortitude">
          <small>Bloqueio</small><strong>${t}</strong><em>Redução de dano</em>
        </div></div>`),
      (A.esq = `<div class="cb-blk cb-statblk" data-blk="esq">
        <div class="cb-stat" title="Defesa + Reflexos (requer treino em Reflexos)">
          <small>Esquiva</small><strong>${r}</strong><em>Defesa + Reflexos</em>
        </div></div>`));
    let P = (S) => {
        let $ = it(e)
          ? "Catálogo de armas e inventário"
          : S === "arm"
            ? "Catálogo de armas"
            : "Catálogo de itens";
        return Wa("cat", "Catálogo", $, S);
      },
      E = (S, $ = !1) => {
        let N = S === "arm",
          L = N ? "Armas" : "Inventário",
          w = N ? e.arm.length : e.inv.length,
          y = `<div class="org-grid">${N ? g : h}</div>`;
        if ($) return `<div class="mg-grp combat-part" data-mg="${S}">${y}</div>`;
        let M = ze(L, w, P(N ? "arm" : "all")).replace('class="sec-hd"', 'class="sec-hd combat-grip"');
        return `<div class="cb-blk combat-part" data-blk="${S}">${M}${y}</div>`;
      };
    ((A.arm = E("arm")),
      (A.itens = E("itens")),
      (A.load = `<div class="cb-blk" data-blk="load">
      <div class="inv-load">
        <div class="inv-load-top">
          <div class="inv-load-n">
            <small>Carga</small>
            <strong class="${l ? "over" : c ? "warn" : ""}">${Ce(i)}<i>/${Ce(n)}</i></strong>
          </div>
          <div class="inv-pat"><small>Patente</small>${he({ key: "patente", val: e.patente, options: Object.keys(As), variant: "csel-strip" })}</div>
        </div>
        <div class="inv-load-meta"><span>Máx. <b>${Ce(s.maximum)}</b></span><span>Armas ${Ce(s.usedArm)}</span><span>Itens ${Ce(s.usedItems)}</span>${s.backpackDiscount ? `<span>Mochila −${Ce(s.backpackDiscount)}</span>` : ""}</div>
        ${c ? `<div class="inv-status-row"><span class="inv-status ${l ? "bad" : "warn"}">${f}</span></div>` : ""}
        <div class="inv-bar"><div class="${l ? "over" : c ? "warn" : ""}" style="width:${Q}%"></div></div>
        ${foraDaOrdem(e) ? "" : `<div class="inv-cats">${m}</div>`}
      </div></div>`));
    let p = it(e);
    p &&
      (A.arm = `<div class="cb-blk combat-group" data-blk="arm">
        ${ze("Armas e Inventário", e.arm.length + e.inv.length, P("all")).replace('class="sec-hd"', 'class="sec-hd combat-grip"')}
        ${E("arm", !0)}${E("itens", !0)}
      </div>`);
    let b = ["load", "def", "bloq", "esq", "arm", "itens"],
      q = Array.isArray(e.cbOrder) ? e.cbOrder : [];
    e.cbLoadFirst || (q = ["load", ...q.filter((S) => S !== "load")]);
    let C = q
      .flatMap((S) => (S === "hud" ? ["def", "bloq", "esq"] : [S === "invh" ? "itens" : S]))
      .filter((S, $, N) => b.includes(S) && N.indexOf(S) === $);
    b.forEach((S) => {
      C.includes(S) || C.push(S);
    });
    let V = C.filter((S) => !p || S !== "itens");
    return `<div class="panel-scroll com-inv cb" data-ord="cbOrder" data-cnt="${V.length}">${V.map((S) => A[S]).join("")}</div>`;
  }
  var ci = [
      ["com", "COMBATE", ed],
      ["hab", "HABILIDADES", K1],
      ["rit", "RITUAIS", _1],
      ["anot", "ANOTAÇÕES", X1],
    ],
    es = (e) => ci.findIndex(([a]) => a === e);
  function ml(e) {
    Se().tab === "inv" && De({ tab: "com" });
    let a = es(Se().tab),
      o = a < 0 ? "" : ci[a][2](e);
    return `
  <section class="col-right ${Se().pSec === "right" ? "p-active" : ""}">
    <div class="main-tabs" style="--i:${Math.max(0, a)}"><i class="mt-ind" aria-hidden="true"></i>
      ${ci.map(([t, r]) => `<button data-a="tab" aria-pressed="${Se().tab === t}" data-i="${t}" class="${Se().tab === t ? "on" : ""}">${r}</button>`).join("")}
    </div>
    ${o}
  </section>`;
  }
  function nexIndicatorX(selector) {
    const marker = document.querySelector(selector + " .mt-ind");
    return marker?.getBoundingClientRect().left;
  }
  function od(e, a, o, t, r, previousX) {
    let s = document.querySelector(e + " .mt-ind");
    (s && Oo(s, previousX == null ? (o - t) * s.offsetWidth : previousX - s.getBoundingClientRect().left, !0),
      Oo(document.querySelector(a), Math.sign(t - o) * r));
  }
  function li(e) {
    if (e === ge().only) return;
    let a = document.activeElement?.closest(".sub-tabs-sk"),
      o = Number(ge().only);
    const previousX = nexIndicatorX(".sub-tabs-sk");
    (De({ pSec: "mid" }),
      Ve({ only: e }),
      O(["mid"]),
      a && v(".sub-tabs-sk .on")?.focus({ preventScroll: !0 }),
      od(".sub-tabs.sub-tabs-sk", "#sc", o, Number(e), 18, previousX));
  }
  function td(e) {
    if (e === Se().tab || es(e) < 0) return;
    let a = document.activeElement?.closest(".main-tabs"),
      o = es(Se().tab);
    const previousX = nexIndicatorX(".main-tabs");
    (De({ pSec: "right" }),
      De({ tab: e }),
      O(["right"]),
      a && v(".main-tabs .on")?.focus({ preventScroll: !0 }),
      od(".main-tabs", ".col-right > .panel-scroll", o, es(e), 18, previousX));
  }
  function eo() {
    let e = v("#fsIco"),
      a = v("#fsBtn");
    if (!e || !a) return;
    let o = Se().compactMode || !!(document.fullscreenElement || document.webkitFullscreenElement);
    (v(".stage").classList.toggle("immersive", o),
      a.setAttribute("aria-pressed", String(o)),
      a.classList.toggle("active", o),
      (a.title = o ? "Sair do modo imersivo" : "Tela cheia"),
      a.setAttribute("aria-label", a.title),
      (e.innerHTML = o
        ? '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>'
        : '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>'));
  }
  var Ht = { left: N1, mid: V1, right: ml };
  function mi(e) {
    let a = Object.keys(Ht);
    if (!a.includes(e)) return;
    let o = v("#pnav").dataset.sec;
    (De({ pSec: e }),
      e !== o &&
        (oe(),
        Mt(),
        Nt(),
        It(),
        Vt(),
        Oo(v("#app > .col-" + e), 20 * Math.sign(a.indexOf(e) - a.indexOf(o)))));
  }
  ri(v(".stage"), (e) => {
    let a = v(".stage");
    if (
      a.inert ||
      document.querySelector("dialog[open]") ||
      a.dataset.view !== "single" ||
      oa ||
      e.closest(
        "input, textarea, select, [contenteditable], [data-org]:not(.xp-card), .res-row, .csel, .attr-node, .avatar, .combat-grip, .inv-card-title, .org-x, a, .blk-drag, .org-dragging",
      )
    )
      return;
    let o = e.closest(".main-tabs, .sub-tabs-sk");
    if (o) {
      let s = [...o.querySelectorAll("button")],
        i = s.findIndex((n) => n.classList.contains("on"));
      return { target: o, commit: (n) => s[i + n]?.click() };
    }
    if (!e.closest("#pnav, #app") || e.closest("button:not([data-a=psec])")) return;
    let t = Object.keys(Ht),
      r = t.indexOf(a.dataset.section);
    return {
      target: v("#app > .p-active"),
      commit: (s) => {
        t[r + s] && mi(t[r + s]);
      },
    };
  });
  ri(v("#archiveGrid"), (e) => {
    let a = e.closest(".agent-entry");
    if (!(!a || innerWidth > 740 || e.closest("button, details")))
      return { target: a, leftOnly: !0, commit: () => a.querySelector(".agent-options").click() };
  });
  var rd = (e) => [e.style.getPropertyValue("--fill"), e.style.getPropertyValue("--sat")];
  function ad(e, [a, o]) {
    (e.style.setProperty("--fill", a), e.style.setProperty("--sat", o));
  }
  function ul(e) {
    let a = [];
    for (let o of document.querySelectorAll("#app .res-bar[data-k]")) {
      let t = e.get(o.dataset.k);
      if (!t?.[0]) continue;
      let r = rd(o);
      (t[0] === r[0] && t[1] === r[1]) ||
        Number(t[1]) === 0 ||
        Number(r[1]) === 0 ||
        (ad(o, t), a.push([o, r]));
    }
    a.length &&
      (document.body.offsetWidth,
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          for (let [o, t] of a) ad(o, t);
        }),
      ));
  }
  function O(e = Object.keys(Ht)) {
    let a = v("#app"),
      o = tn();
    o && (Ua(), q1(), Wn(), (e = Object.keys(Ht)));
    let t = d();
    (Mr(t.personagem || ""), bn(t), oe(), ne(), eo());
    let r = !o && a.contains(document.activeElement) ? document.activeElement : null,
      s = r?.dataset.k,
      i = r?.matches(".star-btn, .res-step") && r.matches(":focus-visible");
    o || Mt();
    let n = new Map();
    if (!o && e.includes("left"))
      for (let f of a.querySelectorAll(".res-bar[data-k]")) n.set(f.dataset.k, rd(f));
    let c = { ficha: t, filtros: ge(), navegacao: Se(), tecnologia: Pt(), notaAberta: jo },
      l = { left: "profile", mid: ge().only ? "trained" : "skills", right: Se().tab },
      u = document.createElement("template");
    for (let f of e) {
      let Q = a.querySelector(".col-" + f);
      (f === "mid" && si?.disconnect(), Q && _o(Q), (u.innerHTML = Ht[f](c).trim()));
      let g = u.content.firstElementChild;
      ((g.dataset.position = l[f]),
        f === "right" && Co(g),
        Q ? Q.replaceWith(g) : a.append(g),
        f === "mid" && si?.observe(v("#sc")));
    }
    if (
      (Nt(),
      I1(),
      n.size && ul(n),
      Vt(),
      It(),
      s && a.querySelector(`[data-k="${CSS.escape(s)}"]`)?.focus({ preventScroll: !0 }),
      i && !r.isConnected)
    ) {
      let { a: f, i: Q } = r.dataset;
      (
        a.querySelector(`[data-a="${f}"][data-i="${CSS.escape(Q)}"]`) ||
        (f === "train" ? v(".sub-tabs-sk .on") : null)
      )?.focus({ preventScroll: !0 });
    }
  }
  function sd(e, a, o) {
    let t = "image/webp",
      r = e.toDataURL(t, a);
    if (!r.startsWith("data:image/webp")) {
      let l = e.getContext("2d").getImageData(0, 0, e.width, e.height).data;
      t = "image/jpeg";
      for (let u = 3; u < l.length; u += 4)
        if (l[u] !== 255) {
          t = "image/png";
          break;
        }
      r = e.toDataURL(t, a);
    }
    if ((t !== "image/png" && r.length > o && (r = e.toDataURL(t, 0.68)), r.length <= o)) return r;
    let s = Math.max(0.65, Math.sqrt(o / r.length)),
      i = document.createElement("canvas");
    ((i.width = Math.max(1, Math.round(e.width * s))), (i.height = Math.max(1, Math.round(e.height * s))));
    let n = i.getContext("2d");
    ((n.imageSmoothingQuality = "high"), n.drawImage(e, 0, 0, i.width, i.height));
    let c = i.toDataURL(t, 0.7);
    return c.length < r.length ? c : r;
  }
  function ui(e, a) {
    if (!String(e).startsWith("data:image/")) return;
    let o = new Image();
    ((o.onload = () => {
      let s = Math.min(o.width, o.height),
        i = s / Math.max(o.width, o.height),
        n = 4,
        c = { z: 1, x: 0, y: 0, ...(a || {}) };
      G(
        "Ajustar foto",
        `
      <p class="dlg-hint">Arraste para posicionar. Use o controle, a rolagem do mouse ou dois dedos para mudar o tamanho.</p>
      <canvas class="av-crop" id="avCrop" width="840" height="840" tabindex="0" aria-label="Prévia da foto. Use as setas para mover."></canvas>
      <div class="cfg-slider">
        <div><span>Tamanho</span><strong id="avZoomVal"></strong></div>
        <input type="range" class="op-range" id="avZoom" min="${Math.ceil(i * 100)}" max="${n * 100}" value="${Math.round(c.z * 100)}" aria-label="Tamanho da foto">
      </div>
      <div class="av-tools">
        <button type="button" class="mini-btn" id="avAll">Imagem inteira</button>
        <button type="button" class="mini-btn" id="avFill">Preencher</button>
        <button type="button" class="mini-btn" data-a="avatarpick">Trocar imagem</button>
        <button type="button" class="mini-btn danger" data-a="avatarclear">Remover</button>
      </div>
    `,
        () => {
          let P = document.createElement("canvas");
          ((P.width = P.height = 384),
            Q(P),
            (d().avatar = sd(P, 0.88, 36e3)),
            (d().avatarSrc = e),
            (d().avatarFit = { z: c.z, x: c.x, y: c.y }));
        },
        { size: "sm" },
      );
      let l = v("#avCrop"),
        u = v("#avZoom"),
        f = v("#avZoomVal");
      function Q(P) {
        let E = P.width,
          p = (o.width / s) * c.z,
          b = (o.height / s) * c.z,
          q = Math.abs(p - 1) / 2,
          C = Math.abs(b - 1) / 2;
        ((c.x = Math.max(-q, Math.min(q, c.x))), (c.y = Math.max(-C, Math.min(C, c.y))));
        let V = P.getContext("2d");
        (V.clearRect(0, 0, E, E),
          (V.imageSmoothingQuality = "high"),
          V.drawImage(o, (0.5 - p / 2 + c.x) * E, (0.5 - b / 2 + c.y) * E, p * E, b * E));
      }
      let g = () => {
          (Q(l), (u.value = Math.round(c.z * 100)), (f.textContent = u.value + "%"));
        },
        m = (P, E = 0, p = 0) => {
          let b = Math.max(i, Math.min(n, P)),
            q = b / c.z;
          ((c.x = E - (E - c.x) * q), (c.y = p - (p - c.y) * q), (c.z = b), g());
        },
        h = (P, E) => {
          let p = l.getBoundingClientRect();
          return [(P - p.left) / p.width - 0.5, (E - p.top) / p.height - 0.5];
        },
        A = new Map();
      ((l.onpointerdown = (P) => {
        (l.setPointerCapture(P.pointerId), A.set(P.pointerId, h(P.clientX, P.clientY)));
      }),
        (l.onpointermove = (P) => {
          let E = A.get(P.pointerId);
          if (!E) return;
          let p = h(P.clientX, P.clientY),
            b = [...A].find(([q]) => q !== P.pointerId)?.[1];
          if ((A.set(P.pointerId, p), b)) {
            let q = Math.hypot(E[0] - b[0], E[1] - b[1]),
              C = Math.hypot(p[0] - b[0], p[1] - b[1]);
            ((c.x += (p[0] - E[0]) / 2),
              (c.y += (p[1] - E[1]) / 2),
              q > 0 && m((c.z * C) / q, (p[0] + b[0]) / 2, (p[1] + b[1]) / 2));
          } else ((c.x += p[0] - E[0]), (c.y += p[1] - E[1]), g());
        }),
        (l.onpointerup = l.onpointercancel = (P) => A.delete(P.pointerId)),
        l.addEventListener(
          "wheel",
          (P) => {
            (P.preventDefault(), m(c.z * Math.exp(-P.deltaY * 0.0015), ...h(P.clientX, P.clientY)));
          },
          { passive: !1 },
        ),
        (l.onkeydown = (P) => {
          let E = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[P.key];
          E && (P.preventDefault(), (c.x += E[0] * 0.02), (c.y += E[1] * 0.02), g());
        }),
        (u.oninput = () => m(u.value / 100)),
        (v("#avAll").onclick = () => {
          ((c.x = c.y = 0), m(i));
        }),
        (v("#avFill").onclick = () => {
          ((c.x = c.y = 0), m(1));
        }),
        g());
    }),
      (o.src = e));
  }
  function as(e, a = 240, o = 0.84) {
    let t = v("#file");
    t.value = "";
    let r = d();
    ((t.onchange = async () => {
      let s;
      try {
        if (!t.files?.[0] || ((s = await createImageBitmap(t.files[0])), r !== d())) return;
        let i = Math.min(1, a / Math.max(s.width, s.height)),
          n = document.createElement("canvas");
        ((n.width = Math.max(1, Math.round(s.width * i))),
          (n.height = Math.max(1, Math.round(s.height * i))));
        let c = n.getContext("2d");
        ((c.imageSmoothingEnabled = !0),
          (c.imageSmoothingQuality = "high"),
          c.drawImage(s, 0, 0, n.width, n.height));
        let l = sd(n, o, a > 800 ? 32e4 : 1e5);
        if (!l.startsWith("data:image/")) throw new Error("Imagem inválida");
        (e(l), D(), O());
      } catch {
        r === d() && K("Não foi possível carregar a imagem. Tente um arquivo PNG, JPEG ou WebP.");
      } finally {
        s?.close();
      }
    }),
      t.click());
  }
  function pi(e) {
    let a = sa(e),
      o = a[0] / 255,
      t = a[1] / 255,
      r = a[2] / 255,
      s = Math.max(o, t, r),
      i = Math.min(o, t, r),
      n = s - i,
      c = 0;
    return (
      n &&
        (s === o ? (c = ((t - r) / n) % 6) : s === t ? (c = (r - o) / n + 2) : (c = (o - t) / n + 4),
        (c *= 60),
        c < 0 && (c += 360)),
      { h: c, s: s ? n / s : 0, v: s }
    );
  }
  function Ke(e, a, o) {
    e = ((e % 360) + 360) % 360;
    let t = o * a,
      r = t * (1 - Math.abs(((e / 60) % 2) - 1)),
      s = o - t,
      i = 0,
      n = 0,
      c = 0;
    e < 60
      ? ((i = t), (n = r))
      : e < 120
        ? ((i = r), (n = t))
        : e < 180
          ? ((n = t), (c = r))
          : e < 240
            ? ((n = r), (c = t))
            : e < 300
              ? ((i = r), (c = t))
              : ((i = t), (c = r));
    let l = (u) =>
      Math.round((u + s) * 255)
        .toString(16)
        .padStart(2, "0");
    return "#" + l(i) + l(n) + l(c);
  }
  function id() {
    try {
      let e = JSON.parse(localStorage.getItem("opRecentColors") || "[]");
      return Array.isArray(e)
        ? e
            .filter(function (a) {
              return /^#[0-9a-f]{6}$/i.test(a);
            })
            .slice(0, 11)
        : [];
    } catch {
      return [];
    }
  }
  function pl(e) {
    try {
      let a = id().filter(function (o) {
        return o.toLowerCase() !== e.toLowerCase();
      });
      (a.unshift(e), localStorage.setItem("opRecentColors", JSON.stringify(a.slice(0, 11))));
    } catch {}
  }
  var Qi = { pv: "#b02433", san: "#862699", pe: "#db7612" };
  function Ql(e, a) {
    return e === "cbar" ? (d().customBars || Qi)[a] || Qi[a] : va()[a];
  }
  function nd(e) {
    if (_.attr === "cbar") {
      (d().customBars || (d().customBars = Object.assign({}, Qi)), (d().customBars[_.key] = e));
      let t = _.key === "pv" ? "#prevPv" : _.key === "san" ? "#prevSan" : "#prevPe",
        r = document.querySelector(t);
      r && (r.style.background = e);
    } else (d().customColors || (d().customColors = Ko()), (d().customColors[_.key] = e));
    let a = document.querySelector('[data-hex="' + _.key + '"]');
    a && (a.textContent = e);
    let o = document.querySelector('[data-sw="' + _.attr + ":" + _.key + '"]');
    (o && (o.style.background = e), ne());
  }
  function fl(e, a, o) {
    let t = (s) => Ke(e, Math.max(0, a * (1 - s)), Math.min(1, o + (1 - o) * s)),
      r = (s) => Ke(e, a, o * (1 - s));
    return [
      ["Claro 2", t(0.55)],
      ["Claro 1", t(0.28)],
      ["Escuro 1", r(0.28)],
      ["Escuro 2", r(0.55)],
      ["Complementar", Ke(e + 180, a, o)],
      ["Análoga −", Ke(e - 30, a, o)],
      ["Análoga +", Ke(e + 30, a, o)],
      ["Tríade −", Ke(e - 120, a, o)],
      ["Tríade +", Ke(e + 120, a, o)],
      ["Suave", Ke(e, a * 0.45, Math.min(1, o * 0.95 + 0.1))],
    ];
  }
  function vl(e, a) {
    return (
      '<button type="button" class="cpk-sw" data-a="cpset" data-i="' +
      a +
      '" style="background:' +
      a +
      '" title="' +
      a +
      '"><i>' +
      e +
      "</i></button>"
    );
  }
  function gl() {
    let e = [350, 0, 22, 42, 95, 150, 175, 198, 220, 265, 305],
      a = [
        [0.3, 1],
        [0.52, 0.96],
        [0.74, 0.9],
        [0.9, 0.78],
        [0.95, 0.62],
        [0.9, 0.45],
        [0.85, 0.3],
      ],
      o = "";
    a.forEach(function (n) {
      e.forEach(function (c) {
        let l = Ke(c, n[0], n[1]);
        o +=
          '<button type="button" class="cpk-pal-sw" data-a="cpset" data-i="' +
          l +
          '" style="background:' +
          l +
          '" title="' +
          l +
          '"></button>';
      });
    });
    for (let n = 0; n < 11; n++) {
      let c = Ke(0, 0, 1 - n / 10);
      o +=
        '<button type="button" class="cpk-pal-sw" data-a="cpset" data-i="' +
        c +
        '" style="background:' +
        c +
        '" title="' +
        c +
        '"></button>';
    }
    let t = id()
      .map(function (n) {
        return (
          '<button type="button" class="cpk-pal-sw" data-a="cpset" data-i="' +
          n +
          '" style="background:' +
          n +
          '" title="' +
          n +
          '"></button>'
        );
      })
      .join("");
    (oe(),
      (v("#cpDlg").innerHTML =
        '<h3>Selecionar Cor</h3><div class="cpk-sub">' +
        x(_.label) +
        '</div><div class="cpk-cmp"><div id="cpkOld"><span>Atual</span></div><div id="cpkNew"><span>Nova</span></div></div><div class="cpk-sv" id="cpkSv"><div class="cpk-handle" id="cpkHandle"></div></div><input type="range" class="cpk-hue" id="cpkHue" min="0" max="360" step="1"><div class="cpk-row"><label>HEX</label><input type="text" id="cpkHex" maxlength="7" spellcheck="false" autocomplete="off"><code class="cpk-rgb" id="cpkRgb"></code></div><div class="color-group-lbl">Variações da cor</div><div class="cpk-var" id="cpkVar"></div><div class="color-group-lbl">Paleta</div><div class="cpk-pal">' +
        o +
        "</div>" +
        (t ? `<div class="color-group-lbl">Cores recentes</div><div class="cpk-themes">${t}</div>` : "") +
        '<div class="cpk-foot"><button type="button" class="mini-btn" data-a="cpcancel">Cancelar</button><button type="button" class="mini-btn cpk-ok" data-a="cpok">Aplicar</button></div>'));
    let r = v("#cpkSv"),
      s = function (n) {
        let c = r.getBoundingClientRect();
        ((_.s = Math.min(1, Math.max(0, (n.clientX - c.left) / c.width))),
          (_.v = 1 - Math.min(1, Math.max(0, (n.clientY - c.top) / c.height))),
          dt(!1, !1));
      };
    (r.addEventListener("pointerdown", function (n) {
      (n.preventDefault(), r.setPointerCapture(n.pointerId), (_.drag = !0), s(n));
    }),
      r.addEventListener("pointermove", function (n) {
        _.drag && s(n);
      }));
    let i = function () {
      _ && _.drag && ((_.drag = !1), dt(!1, !0));
    };
    (r.addEventListener("pointerup", i),
      r.addEventListener("pointercancel", i),
      v("#cpkHue").addEventListener("input", function (n) {
        ((_.h = +n.target.value), dt(!1, !1));
      }),
      v("#cpkHue").addEventListener("change", function () {
        dt(!1, !0);
      }),
      v("#cpkHex").addEventListener("input", function (n) {
        let c = n.target.value.trim();
        if ((c[0] !== "#" && (c = "#" + c), /^#[0-9a-fA-F]{6}$/.test(c))) {
          let l = pi(c);
          ((_.h = l.h), (_.s = l.s), (_.v = l.v), dt(!0, !0));
        }
      }));
  }
  function dt(e, a) {
    if (((_.hex = Ke(_.h, _.s, _.v)), dd(e), a)) {
      cd();
      return;
    }
  }
  function dd(e) {
    let a = _.hex,
      o = sa(a),
      t = v("#cpkSv");
    if (!t) return;
    t.style.setProperty("--hue", Ke(_.h, 1, 1));
    let r = v("#cpkHandle");
    ((r.style.left = _.s * 100 + "%"), (r.style.top = (1 - _.v) * 100 + "%"), (r.style.background = a));
    let s = v("#cpkNew");
    ((s.style.background = a),
      (s.style.color = Jo(a)),
      e || (v("#cpkHex").value = a),
      (v("#cpkRgb").textContent = "RGB " + o[0] + ", " + o[1] + ", " + o[2]));
  }
  function cd() {
    if (!_) return;
    let e = v("#cpkOld");
    ((e.style.background = _.orig),
      (e.style.color = Jo(_.orig)),
      (v("#cpkHue").value = Math.round(_.h)),
      (v("#cpkVar").innerHTML = fl(_.h, _.s, _.v)
        .map(function (a) {
          return vl(a[0], a[1]);
        })
        .join("")),
      nd(_.hex));
  }
  function bl(e) {
    (dd(e), cd());
  }
  document.addEventListener(
    "close",
    function (e) {
      if (!e.target || e.target.id !== "cpDlg" || !_) return;
      let a = _;
      ((_ = null),
        a.ok ||
          ((d().customColors = a.snapC ? JSON.parse(a.snapC) : void 0),
          (d().customBars = a.snapB ? JSON.parse(a.snapB) : void 0),
          a.snapC || delete d().customColors,
          a.snapB || delete d().customBars,
          D(),
          ne()),
        v("#dlg") && v("#dlg").open && J("cfg"));
    },
    !0,
  );
  var _ = null;
  ee({
    cpick: (e, a) => {
      let o = String(e).split(":"),
        t = o[0],
        r = o[1],
        s = Ql(t, r) || "#888888",
        i = pi(s);
      ((_ = {
        attr: t,
        key: r,
        label: a || "",
        h: i.h,
        s: i.s,
        v: i.v,
        hex: s,
        orig: s,
        ok: !1,
        drag: !1,
        snapC: d().customColors ? JSON.stringify(d().customColors) : "",
        snapB: d().customBars ? JSON.stringify(d().customBars) : "",
      }),
        gl(),
        v("#cpDlg").showModal(),
        bl(!1));
    },
    cpset: (e) => {
      if (!_) return;
      let a = pi(e);
      ((_.h = a.h), (_.s = a.s), (_.v = a.v), dt(!1, !0));
    },
    cpok: () => {
      _ && (nd(_.hex), pl(_.hex), (_.ok = !0), D(), v("#cpDlg").close());
    },
    cpcancel: () => {
      v("#cpDlg").close();
    },
  });
  function la({
    name: e,
    spaces = 0,
    badge: a = "",
    element: o = "",
    detail: t,
    action: r,
    i: s,
    group: i,
    owned: n,
    blocked: c,
    library: l,
    select: u = "",
  }) {
    let f = "details-" + ir(),
      Q = x(o ? e + " · " + o : e),
      g = a ? (o ? "Círculo " : "Categoria ") + x(a) + " " : "",
      m = o ? `<img class="preview-element" src="${Ya[o]}" alt="${x(o)}">` : "",
      h =
        r === "catadd"
          ? `<span class="preview-name">${gearIcon(e, spaces)}<span class="gear-name">${x(e)}${gearRank(a)}</span></span>`
          : `${a ? `<span class="preview-badge">${x(a)}</span>` : ""}
    <span class="preview-name">${x(e)}</span>${m}`,
      A = `<button type="button" class="preview-toggle" aria-expanded="false"
    aria-label="Detalhes de ${r ? "" : g}${Q}" aria-controls="${f}">${r ? "" : h}${jt}</button>`,
      P = i === "trilhas" ? "Usar" : "Adicionar",
      E = i === "trilhas" ? "na ficha" : "à ficha",
      p = r
        ? `<button type="button" class="preview-item" data-a="${r}" data-i="${x(s)}"
      ${i ? `data-l="${x(i)}"` : ""} ${c ? "disabled" : ""}
      aria-label="${c ? g + Q + " · " + x(c) : P + " " + g + Q + " " + E}">
      ${h}
      ${c ? `<span class="preview-state">${x(c)}</span>` : ""}
      ${r === "catadd" ? `<span class="preview-count">${n ? "×" + n : ""}</span>` : ""}
    </button>${A}`
        : A + u;
    return `<article class="preview-card${l ? " hb-card" : ""}${n ? " on" : ""}">
    <div class="preview-row">${p}</div>
    <div class="xp-body" id="${f}" inert><div class="xp-in"><div class="xp-pad">${t}</div></div></div>
  </article>`;
  }
  function za(e, a) {
    G(e, a, null, { catalog: !0 });
    let o = v("#dlg .cat-top");
    o && zr?.observe(o);
  }
  function ct(e, a, o, t) {
    for (let r of document.querySelectorAll(`#dlg .cat-top [data-a="${e}"]`)) {
      let s = (r.dataset.i ?? r.dataset.l) === String(a);
      (r.classList.toggle("on", s), r.setAttribute("aria-pressed", String(s)));
    }
    ((v(o).innerHTML = t()), (v("#dlg .dlg-body").scrollTop = 0), nexEnterList(v(o)));
  }
  function So(e) {
    let a = v("#dlg .catalog-notice");
    a &&
      ((a.textContent = e),
      clearTimeout(a.expiry),
      (a.expiry = setTimeout(() => {
        a.textContent = "";
      }, 2400)));
  }
  function Oe(...e) {
    return `<div class="preview-info">${e
      .filter(Boolean)
      .map((a) => `<span>${x(a)}</span>`)
      .join("")}</div>`;
  }
  function ma(e) {
    return e ? `<p class="preview-text">${x(e)}</p>` : "";
  }
  var hl = [
      ["", "Todas"],
      ["Luta", "Corpo a corpo"],
      ["Pontaria", "Disparo"],
    ],
    ld = new Map(
      Qr.slice(1).map(([e]) => {
        let a = e === "arm" ? We : se[e];
        return [
          e,
          a.map((o, t) => ({
            e: o,
            i: t,
            group: e,
            searchName: Qe(o[0] + (e === "amal" ? " " + o[5] : "")),
          })),
        ];
      }),
    );
  function El(e) {
    let a = Qe(k().catQ),
      o = e === "all" ? [...ld.keys()] : [e],
      t = e === "arm" || it(d());
    return o.flatMap((r) =>
      r === "arm" && !t
        ? []
        : (ld.get(r) || []).filter(
            ({ e: s, searchName: i }) => i.includes(a) && (e !== "arm" || !k().catSub || s[7] === k().catSub),
          ),
    );
  }
  function md(e) {
    let a = new Map();
    for (let { n: o } of e) a.set(o, (a.get(o) || 0) + 1);
    return a;
  }
  function Gt() {
    let e = El(k().catG);
    if (!e.length)
      return k().catQ.trim() ? '<div class="cb-empty">Nada encontrado para essa busca.</div>' : "";
    let a = md(d().arm),
      o = md(d().inv),
      t = ({ e: s, i, group: n }) => {
        let c = (n === "arm" ? a : o).get(s[0]) || 0;
        if (n === "arm") {
          let f = s[4] && s[4] !== "—" ? s[4] : "Corpo a corpo",
            Q = s[8] ? `${s[8]} · ${s[9]} tiros` : "",
            g = Ao({ n: s[0], sk: s[7] }) ? "Ágil" : xo({ n: s[0] }) ? "Ágil quando fixada" : "";
          return la({
            name: s[0],
            i,
            action: "catadd",
            spaces: n === "arm" ? s[6] : s[2],
            group: n,
            badge: foraDaOrdem() ? "" : s[1],
            owned: c,
            detail: Oe("Dano " + s[2], "Crít " + s[3], f, ja[s[5]] || s[5], g, s[7], s[6] + " esp.", Q),
          });
        }
        let l = Go(s[0]),
          u = [...(foraDaOrdem() ? [] : ["Cat. " + s[1]]), s[2] + " esp."]
            .concat(l ? [l === 1 ? "1 uso" : l + " usos"] : [])
            .concat(s[4] ? ["caixa com " + s[4]] : [])
            .concat(s[5] ? [s[5]] : [])
            .join(" • ");
        return la({
          name: s[0],
          i,
          action: "catadd",
          spaces: n === "arm" ? s[6] : s[2],
          group: n,
          badge: foraDaOrdem() ? "" : s[1],
          owned: c,
          detail: Oe(u) + (n === "mun" ? "" : ma(s[3])),
        });
      };
    if (foraDaOrdem()) e.sort((a, b) => a.e[0].localeCompare(b.e[0], "pt-BR"));
    return (k().catG !== "arm" || foraDaOrdem()) && k().catG !== "all"
      ? e.map(t).join("")
      : (k().catG === "arm" ? ["0", "I", "II", "III", "IV"].map((s) => [s, "Categoria " + s]) : Qr.slice(1))
          .map(([s, i]) => {
            let n = e.filter((c) => (k().catG === "arm" ? c.e[1] : c.group) === s);
            return n.length
              ? `<div class="cat-group"><span>${i}</span><i>${n.length}</i></div>${n.map(t).join("")}`
              : "";
          })
          .join("");
  }
  function os(e) {
    e && le({ catG: e });
    let a = it(d()),
      o = k().catG !== "arm" || a,
      t = a
        ? "Catálogo de Armas e Inventário"
        : k().catG === "arm"
          ? "Catálogo de Armas"
          : "Catálogo de Itens";
    za(
      t,
      `
    <div class="cat-top">
      ${
        o
          ? `<div class="cat-tabs cat-categories" role="group" aria-label="Categorias do catálogo">${Qr.filter(
              ([r]) => a || r !== "arm",
            )
              .map(
                ([r, s]) =>
                  `<button type="button" class="mini-btn${r === k().catG ? " on" : ""}" aria-pressed="${r === k().catG}" data-a="cattab" data-l="${r}">${s}</button>`,
              )
              .join("")}</div>`
          : ""
      }
      ${k().catG === "arm" ? `<div class="cat-subs" role="group" aria-label="Tipos de arma">${hl.map(([r, s]) => `<button type="button" class="mini-btn${r === k().catSub ? " on" : ""}" aria-pressed="${r === k().catSub}" data-a="catsub" data-l="${r}">${s}</button>`).join("")}</div>` : ""}
      <input id="catQ" class="cat-q" type="search" value="${x(k().catQ)}" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Buscar ${k().catG === "arm" ? "arma" : "item"}…" aria-label="Buscar no catálogo">
    </div>
    <div class="cat-list cat-grid dlg-grid-2" id="catList">${Gt()}</div>`,
    );
  }
  var fi = (e, a) =>
    (a.versatilidade?.[a.classe] === "poder:" + e && !!Fo(a)) ||
    a.hab.some((o) => _e(o) === "Poder" && aa(o) === e);
  function wo(e, a) {
    let o = [],
      t = [],
      r = Number(a.nex);
    return (
      Object.entries(e.a || {}).forEach(([s, i]) => {
        (o.push(`${lo[s]} ${i}`), (Number(a.attr[s]) || 0) < i && t.push(1));
      }),
      e.nex && (o.push(`NEX ${e.nex}%`), r < e.nex && t.push(1)),
      (e.t || []).forEach((s) => {
        (o.push(`treinado em ${s}`), te(s, a).t < 1 && t.push(1));
      }),
      e.tAny &&
        (o.push(`treinado em ${e.tAny.join(" ou ")}`), e.tAny.some((s) => te(s, a).t >= 1) || t.push(1)),
      e.p && (o.push(e.p), fi(e.p, a) || t.push(1)),
      { txt: o.join(", "), ok: !t.length }
    );
  }
  function ud(e, a) {
    let o = Ct(e);
    return !o || !ie(o.n + " " + o.desc).includes(ie(a.trim()))
      ? ""
      : la({
          name: o.n,
          action: "versatilidade",
          i: 0,
          blocked: e.nex < o.min ? "NEX 50%" : "",
          detail: Oe("Classe", "NEX 50%") + ma(o.desc),
        });
  }
  function pd(e, a) {
    return a.versatilidade?.[a.classe] === e.id
      ? "Selecionado"
      : !e.multi && a.hab.some((o) => aa(o) === e.nome)
        ? "Já possui"
        : e.req && !wo(e.req, a).ok
          ? "Bloqueado"
          : "";
  }
  function Qd() {
    let e = d(),
      a = xr(e);
    if (!a.length) return;
    za(
      "Versatilidade",
      '<div class="cat-top"><input id="versQ" type="search" class="cat-q" aria-label="Buscar poder ou trilha" placeholder="Buscar poder ou trilha…"></div><div class="cat-list cat-grid dlg-grid-2" id="versLista"></div>',
    );
    let o = v("#versQ"),
      t = v("#versLista");
    function r() {
      let s = ie(o.value.trim());
      t.innerHTML =
        [!1, !0]
          .map((i) => {
            let n = a
              .map((c, l) => {
                if (!!c.trilha !== i || !ie([c.nome, c.trilha, c.desc].join(" ")).includes(s)) return "";
                let u = c.req && wo(c.req, e).txt;
                return la({
                  name: c.trilha ? c.trilha + " · " + c.nome : c.nome,
                  action: "versEscolher",
                  i: l,
                  blocked: pd(c, e),
                  detail: Oe(u ? "Requisito: " + u : "", ...c.custos.map(([f]) => f + " PE")) + ma(c.desc),
                });
              })
              .filter(Boolean);
            return n.length
              ? `<div class="cat-group"><span>${i ? "Outra trilha" : "Poder de classe"}</span><i>${n.length}</i></div>` +
                  n.join("")
              : "";
          })
          .join("") || '<div class="cb-empty">Nenhuma opção encontrada.</div>';
    }
    ((o.oninput = r), r());
  }
  function fd(e, a) {
    let o = xr(e)[a];
    return !o || pd(o, e) ? !1 : ((e.versatilidade = { ...e.versatilidade, [e.classe]: o.id }), !0);
  }
  function vd() {
    let e = ie(k().pwQ.trim());
    return mo(d().classe)
      .map((a, o) => ({ p: a, i: o }))
      .filter(({ p: a }) => !e || ie(a[0] + " " + a[1] + " " + wo(a[3], d()).txt).includes(e));
  }
  function bd(e, a, o, t, r, s, i, n) {
    return la({
      name: o,
      action: e,
      i: a,
      blocked: i && n,
      detail: Oe(t ? t + " PE" : "Passiva", r) + ma(s),
    });
  }
  function gd({ p: [e, a, o, t, r], i: s }) {
    let i = wo(t, d()),
      n = !r && fi(e, d()),
      c = n || !i.ok;
    return bd(
      "pwradd",
      s,
      e,
      o,
      i.txt ? "Requisito: " + i.txt : "",
      a,
      c,
      n ? "Já possui" : i.ok ? "" : "Bloqueado",
    );
  }
  function xl() {
    let e = ie(k().parQ.trim());
    return qa
      .map((a, o) => ({ p: a, i: o }))
      .filter(({ p: [a, o, t, , r] }) => !e || ie([a, o, t, r].join(" ")).includes(e));
  }
  function Al({ p: [e, a, o, t, r], i: s }) {
    let i = e !== "Aprender Ritual" && d().hab.some((n) => _e(n) === "Paranormal" && aa(n) === e);
    return bd("paradd", s, e, t, a + (o ? " • Requisito: " + o : ""), r, i, i ? "Já possui" : "");
  }
  var vi = [
    ["all", "Todos"],
    ["pow", "Classe"],
    ["general", "Gerais"],
    ["par", "Paranormais"],
  ];
  function Bt() {
    let e = k().ppMode === "par" ? [] : vd(),
      a = k().ppMode,
      o = mo(d().classe).length - pa.length,
      t = a === "general" ? [] : e.filter(({ i: c }) => c < o),
      r = a === "pow" ? [] : e.filter(({ i: c }) => c >= o),
      s = a === "par" || a === "all" ? xl() : [],
      i = a === "all" || a === "pow" ? ud(d(), k().pwQ) : "";
    if (!i && !t.length && !r.length && !s.length)
      return k().pwQ.trim() ? '<div class="cb-empty">Nada encontrado para essa busca.</div>' : "";
    let n = (c, l) =>
      k().ppMode === "all" ? `<div class="cat-group"><span>${c}</span><i>${l}</i></div>` : "";
    return (
      (t.length || i ? n("Classe", t.length + +!!i) + t.map(gd).join("") + i : "") +
      (r.length ? n("Gerais", r.length) + r.map(gd).join("") : "") +
      (s.length ? n("Paranormais", s.length) + s.map(Al).join("") : "")
    );
  }
  function Pl() {
    let e = mo(d().classe).length > pa.length;
    return vi
      .filter(([a]) => a !== "pow" || e)
      .map(
        ([a, o]) =>
          `<button type="button" class="mini-btn${k().ppMode === a ? " on" : ""}" data-a="ppmode" data-i="${a}" aria-pressed="${k().ppMode === a}">${o}</button>`,
      )
      .join("");
  }
  function hd() {
    return `<div class="cat-top">
      <div class="cat-tabs" id="ppChips" role="group" aria-label="Filtrar por tipo">${Pl()}</div>
      <input id="ppQ" class="cat-q" type="search" placeholder="Buscar poder…" value="${x(k().pwQ)}" aria-label="Buscar poder ou paranormal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
    </div>
    <div class="cat-list cat-grid dlg-grid-2" id="ppList">${Bt()}</div>`;
  }
  function Cl() {
    let e = ie(k().libQ.trim());
    return $e
      .map((a, o) => ({ r: a, i: o }))
      .filter(
        ({ r: a }) =>
          !e || ie([a.n, a.el, Sa[a.c - 1], a.c + "º circulo", a.c + " circulo"].join(" ")).includes(e),
      );
  }
  var ql = [
    [0, "Todos"],
    [1, "1º Círculo"],
    [2, "2º Círculo"],
    [3, "3º Círculo"],
    [4, "4º Círculo"],
  ];
  function Sl() {
    return To.map(
      (e) =>
        `<button type="button" class="mini-btn lib-el${k().libE === e ? " on" : ""}" aria-pressed="${k().libE === e}" data-a="libel" data-i="${e}" title="${e}" aria-label="${e}"><img src="${Ya[e]}" alt=""></button>`,
    ).join("");
  }
  function wl() {
    return ql
      .filter(([e]) => !k().aprender || e <= xt(d().nex))
      .map(
        ([e, a]) =>
          `<button type="button" class="mini-btn${k().libC === e ? " on" : ""}" aria-pressed="${k().libC === e}" data-a="libtab" data-i="${e}" aria-label="${e ? Sa[e - 1] + " — " : ""}${a}">${e ? `<span class="circle-long">${a}</span><span class="circle-short">${["I", "II", "III", "IV"][e - 1]}</span>` : a}</button>`,
      )
      .join("");
  }
  function gi(e) {
    let a = ii(e).map(([o, t, r]) => o + " · " + t + " PE" + (e[r] ? " · " + e[r] : ""));
    return Oe(e.el, e.c + "º círculo", e.exec, e.alc, e.alvo, e.dur, ko(e)) + Oe(...a) + ma(e.desc);
  }
  function lt() {
    let e = Cl().filter(
      ({ r: o }) =>
        (!k().aprender || o.c <= xt(d().nex)) &&
        (!k().libC || o.c === k().libC) &&
        (!k().libE || o.el === k().libE),
    );
    if (!e.length)
      return k().libQ.trim() ? '<div class="cb-empty">Nada encontrado para essa busca.</div>' : "";
    let a = ({ r: o, i: t }) =>
      la({
        name: o.n,
        i: t,
        action: "add",
        blocked: k().aprender && d().rit.some((r) => r.n === o.n && r.el === o.el) ? "Já conhece" : "",
        badge: Sa[o.c - 1],
        element: o.el,
        detail: gi(o),
      });
    return [1, 2, 3, 4]
      .map((o) => {
        let t = e.filter(({ r }) => r.c === o).sort((r, s) => r.r.n.localeCompare(s.r.n, "pt-BR"));
        return t.length
          ? `<div class="cat-group"><span>${o}º Círculo</span><i>${t.length}</i></div>${t.map(a).join("")}`
          : "";
      })
      .join("");
  }
  function Ed() {
    return `<div class="cat-top">
      <div class="cat-tabs lib-tabs" id="libChips" role="group" aria-label="Filtrar por círculo">${wl()}</div>
      <div class="cat-tabs lib-els" id="libEls" role="group" aria-label="Filtrar por elemento">${Sl()}</div>
      <input id="libQ" class="cat-q" type="search" placeholder="Buscar ritual…" value="${x(k().libQ)}" aria-label="Buscar ritual no grimório" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
    </div>
    <div class="cat-list cat-grid dlg-grid-2" id="libList">${lt()}</div>`;
  }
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
    if (window.OP_SITE?.backups === !1 || T.accountScope || !Jt || !T.checked) return;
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
        (c.codigo && (l.versaoBase = c.versao), c.chave && o !== null && (l.publica = o));
        let u;
        try {
          u = await Qt(c.codigo ? "PUT" : "POST", c.codigo ? "/" + c.codigo : "", l, c.chave);
        } catch (f) {
          throw (
            !c.codigo &&
              f.status === 409 &&
              f.dados?.codigo &&
              ut(t, { ...c, codigo: f.dados.codigo, versao: f.dados.versao, publica: f.dados.publica }),
            f
          );
        }
        return (
          ut(t, { codigo: u.codigo, versao: u.versao, publica: u.publica, chave: c.chave }),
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
        let o = await Pd(e, !0, pe().nuvPendPub);
        if (!o || d() !== e || !v("#dlg").open || !v("#cloudPanel")) return;
        (xe({ nuvPendPub: null }),
          xe({ nuvChaveVisivel: !1 }),
          Re(
            a
              ? "Backup salvo. Versão " + o.versao + "."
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
      f = pe().nuvPendPub ?? a?.publica ?? !1,
      Q = o
        ? `<section class="cloud-option">
    <div class="dlg-section-title">Acesso à ficha</div>
    ${
      n
        ? `<p class="dlg-hint">${f ? "Pública" : "Privada"}</p>`
        : he({
            key: null,
            val: f ? "pub" : "priv",
            variant: "csel-box",
            options: [
              { val: "priv", label: "Privada" },
              { val: "pub", label: "Pública" },
            ],
            onPick: (h) => {
              (xe({ nuvPendPub: (h === "pub") === a.publica ? null : h === "pub" }), yo("csel"));
            },
          })
    }
    <p class="dlg-hint">${f ? "Qualquer pessoa com o código pode ver e editar." : "Só quem tem a chave do proprietário pode abrir."}</p>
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
      ${
        Jt
          ? a
            ? `<div class="item-card cloud-code-card">
              <span class="cloud-code-meta">${a.publica ? "Pública" : "Privada"} · Versão ${a.versao}</span>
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
                    ${pe().nuvPendPub === null ? l("nuvatualizar", "Salvar agora") : ""}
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
      <p class="dlg-hint">Use o código de 10 letras e números. A ficha entra como um novo agente.</p>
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
  async function Kt(e, a) {
    let o = T.slots;
    T.savedVersion(e)
      ? (oo(e, 0), (e = ss(e)))
      : Array.isArray(e.slots) &&
        e.slots.length === o.length &&
        o.every((n, c) => e.slots[c] === n) &&
        (o.forEach((n, c) => oo(n, c * 500)), (e = { ...e, slots: o.map(ss) }));
    let t = window.claude?.use ? await window.claude.use("downloads") : null;
    if (t) {
      try {
        await t.save({ filename: a, data: JSON.stringify(e, null, 2) });
      } catch (n) {
        n.code !== "declined" && K("Não foi possível exportar o arquivo.");
      }
      return;
    }
    let r = new Blob([JSON.stringify(e, null, 2)], { type: "application/json;charset=utf-8" }),
      s = URL.createObjectURL(r),
      i = document.createElement("a");
    ((i.href = s),
      (i.download = a),
      document.body.appendChild(i),
      i.click(),
      i.remove(),
      setTimeout(() => URL.revokeObjectURL(s), 1e3));
  }
  function wd(e) {
    return (
      String(e || "agente")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "") || "agente"
    );
  }
  function Pi() {
    return T.mergeStored({ refreshActive: !0 }) ? (ue(Va()), ne(), !0) : !1;
  }
  v("#dlg").addEventListener("cancel", kr);
  v("#dlg").addEventListener("cancel", () => ia(!1));
  v("#dlg").addEventListener("close", () => {
    (v("#dlg").open || ia(!1), !v("#archive").hidden && !v("#dlg").open && Pi() && ke());
  });
  function yd(e) {
    return e.classe === "Sobrevivente" ? ["Estágio", Dt(e)] : ["NEX", e.nex + "%"];
  }
  function $d(e) {
    return yd(e).join(" ");
  }
  function Ci(e) {
    let a =
      e.nex >= 10 && e.classe !== "Mundano" && !/^(Sem Trilha|Nenhuma)$/i.test(e.trilha) ? e.trilha : "";
    return [e.classe, a].filter(Boolean).join(" · ");
  }
  function qi(e, { detailed: a = !1 } = {}) {
    let o = Y(e),
      t = $t(e.theme, va(e).accent, e.customColors);
    return (
      '<div class="record-bars">' +
      (e.noSan
        ? [
            ["pv", "Vida"],
            ["pe", "Esforço"],
            ["san", "Determinação"],
          ]
        : [
            ["pv", "Vida"],
            ["san", "Sanidade"],
            ["pe", "Esforço"],
          ]
      )
        .map(([s, i]) => {
          let n = Number(o[s]) || 0,
            c = Number(e.cur[s] ?? n) || 0,
            l = e.customBars?.[s],
            u = /^#[0-9a-f]{6}$/i.test(l) ? l : t[s],
            f = `<progress aria-label="${i}" aria-valuetext="${c} de ${n}" max="${Math.max(1, n)}" value="${n ? Math.max(0, c) : 0}"></progress>`;
          if (a) {
            let Q = n > 0 ? Math.max(0, Math.min(100, (c / n) * 100)) : 0;
            return `<label class="res-row${Q ? "" : " is-zero"}"
        style="--meter:${x(u)};--bar-${s}-2:var(--meter);--bar-${s}-1:${Ha(u, -32)}">
        <span class="res-ico" aria-hidden="true">${Da[s]}</span>
        ${f}
        <span aria-hidden="true" class="meter-face res-${s}" style="--fill:${Q}%">
          <span>${i}</span><b>${c} / ${n}</b>
        </span>
      </label>`;
          }
          return `<label style="--meter:${x(u)}">
      <span>${i}</span>
      ${f}
      <b>${c} / ${n}</b>
    </label>`;
        })
        .join("") +
      "</div>"
    );
  }
  function $l(e) {
    let a = v("#archiveStart");
    if (a.hidden !== e) return;
    ((a.hidden = !e),
      (v("#archive .archive-library").hidden = e),
      (v("#archive .archive-actions").hidden = e),
      (Ea.open = !1));
    let o = (s) => v('#archive [data-a="' + s + '"]'),
      t = o("criar"),
      r = e ? "Minha biblioteca" : "Criar conteúdo";
    ((t.querySelector("span").textContent = r),
      t.setAttribute("aria-label", e ? r : "Criar"),
      (t.title = e ? "Gerenciar criações da biblioteca" : "Criar conteúdo na ficha ativa ou na biblioteca"),
      e
        ? (a.querySelector(".first-actions").append(o("slotnew"), o("slotimp"), o("arqimportar")),
          a.append(t))
        : (v("#archive .archive-actions").prepend(o("slotnew")),
          v("#archive .archive-dropdown").prepend(t, o("arqimportar"), o("slotimp"))));
  }
  function Xt(e) {
    return String(e.personagem || "").trim() || "Agente sem nome";
  }
  function ke() {
    let e = !T.slots.length;
    if (($l(e), e)) {
      (v("#archiveGrid").replaceChildren(),
        v("#archiveCount").replaceChildren(),
        v("#archiveCount").removeAttribute("aria-label"));
      return;
    }
    let a = ie(v("#agentSearch").value.trim()),
      o = T.slots.filter((i) => ie([Xt(i), i.jogador, i.classe, i.trilha, i.origem].join(" ")).includes(a)),
      t = v("#archiveSort").value;
    (t === "name" && o.sort((i, n) => Xt(i).localeCompare(Xt(n), "pt-BR")),
      t === "changed" && o.sort((i, n) => n.ts - i.ts),
      t === "nex" && o.sort((i, n) => n.nex - i.nex));
    let r = T.slots.length === 1 ? "1 ficha" : `${T.slots.length} fichas`,
      s = v("#archiveCount");
    ((s.textContent = a ? `${o.length} de ${T.slots.length}` : r),
      s.setAttribute("aria-label", a ? `${o.length} de ${r}` : r),
      (v("#archiveGrid").innerHTML =
        o
          .map((i, n) => {
            let c = Xt(i),
              l = Lt(i.avatar),
              u = new Date(i.ts),
              [f, Q] = yd(i);
            return `<article class="agent-entry">
      <div class="agent-identity">
        <span class="avatar portrait" aria-hidden="true" ${l}>${l ? "" : '<span class="arq-sym"></span>'}</span>
        <div class="agent-details">
          <b>${x(c)}</b>
          <em>${x(Ci(i))}</em>
          ${i.jogador ? `<small>Jogador · ${x(i.jogador)}</small>` : ""}
        </div>
        <span class="agent-level"><span>${x(f)}</span> <b>${x(Q)}</b></span>
      </div>
      <div class="agent-summary">
        ${qi(i, { detailed: !0 })}
        <div class="agent-footer">
          <details class="attribute-preview">
            <summary>Atributos ${jt}</summary>
            <div class="agent-attributes" role="img" aria-label="${Object.entries(Ze)
              .map(([g, [m]]) => m + " " + (Number(i.attr[g]) || 0))
              .join(", ")}">
              ${Kr(!1, { index: n, attr: i.attr })}
            </div>
            ${i.ts && Number.isFinite(u.getTime()) ? `<time datetime="${u.toISOString()}">Editada em ${u.toLocaleDateString("pt-BR")}</time>` : ""}
          </details>
          <div class="agent-actions">
            <button type="button" class="agent-record" data-a="slotload" data-i="${x(i.id)}" aria-label="Abrir ficha de ${x(c)}">Abrir ficha
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
            </button>
            <button type="button" class="agent-options" data-a="agentoptions" data-i="${x(i.id)}" aria-label="Opções de ${x(c)}" title="Opções" aria-haspopup="dialog">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="4"/></svg>
            </button>
          </div>
        </div>
      </div>
    </article>`;
          })
          .join("") ||
        '<p class="archive-empty"><strong>Nenhum agente encontrado.</strong>Tente outro nome, classe ou palavra.</p>'));
  }
  var Ea = v("#archiveTools");
  document.addEventListener("click", (e) => {
    Ea.open && !e.target.closest("#archiveTools summary") && (Ea.open = !1);
  });
  Ea.addEventListener("keydown", (e) => {
    e.key === "Escape" &&
      Ea.open &&
      (e.preventDefault(), (Ea.open = !1), Ea.querySelector("summary").focus());
  });
  Ea.addEventListener("focusout", (e) => {
    e.relatedTarget && !Ea.contains(e.relatedTarget) && (Ea.open = !1);
  });
  v("#archiveGrid").addEventListener("click", (e) => {
    let a = e.target.closest(".agent-identity");
    a && a.closest(".agent-entry").querySelector(".agent-record").click();
  });
  v("#agentSearch").addEventListener("input", ke);
  v("#archiveSort").addEventListener("change", ke);
  function to() {
    (De({ compactMode: !1 }),
      eo(),
      oe(),
      v("#dlg").open && v("#dlg").close(),
      (v(".stage").inert = !0),
      (v("#agentSearch").value = ""),
      Pi(),
      ke(),
      (v("#archive").hidden = !1),
      (v("#archive").scrollTop = 0),
      document.documentElement.classList.remove("loading-archive"));
  }
  function $o() {
    window.dispatchEvent(new CustomEvent("agent-open", { detail: d().id }));
    let e = document.documentElement;
    (e.classList.add("switch-agent"),
      v("#archive").hidden || (De({ pSec: "left" }), De({ tab: "com" })),
      O(),
      (v("#archive").hidden = !0),
      Hs(),
      (v(".stage").inert = !1),
      document.body.offsetWidth,
      e.classList.remove("switch-agent"));
  }
  function Md(e) {
    let a = Xt(e),
      o = e.classe === "Sobrevivente" ? "Estágio " + Dt(e) : "NEX " + e.nex + "%",
      t = Lt(e.avatar),
      r = {
        link: '<path d="M10 13a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5M14 11a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
        file: '<path d="M6 3h7l5 5v13H6zM13 3v5h5M9 13h6M9 17h6"/>',
        copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
        trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7M14 10v7"/>',
      },
      s = (c) => `<svg viewBox="0 0 24 24" aria-hidden="true">${r[c]}</svg>`,
      i =
        '<svg class="agent-action-next" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
      n = ({ action: c, glyph: l, label: u, hint: f, className: Q = "", id: g = "", blocked: m = !1 }) => `
    <button type="button" class="${Q}" data-a="${c}"${g ? ` data-i="${x(g)}"` : ""}${m ? " disabled" : ""}>
      <span class="agent-action-icon">${s(l)}</span>
      <span class="agent-action-copy"><b>${u}</b><small>${f}</small></span>${i}
    </button>`;
    G(
      "Opções do agente",
      `
    <div class="agent-menu">
      <div class="item-card agent-menu-id">
        <span class="agent-menu-avatar" aria-hidden="true" ${t}>${t ? "" : '<span class="arq-sym"></span>'}</span>
        <div><strong class="agent-menu-name">${x(a)}</strong><span class="agent-menu-meta">${x(e.classe)} · ${x(o)}</span></div>
      </div>
      <section class="agent-menu-group" aria-labelledby="agentMenuBackup">
        <h4 id="agentMenuBackup" class="dlg-section-title">Backup e compartilhamento</h4>
        <div class="criar-menu agent-menu-list">
          ${n({ action: "arqcodigo", glyph: "link", label: "Compartilhar por código", hint: "Copiar o código e gerenciar o backup na nuvem", className: "agent-menu-featured" })}
          ${n({ action: "bak", glyph: "file", label: "Backup em JSON", hint: "Baixar ou restaurar uma cópia da ficha" })}
        </div>
      </section>
      <section class="agent-menu-group" aria-labelledby="agentMenuManage">
        <h4 id="agentMenuManage" class="dlg-section-title">Gerenciar ficha</h4>
        <div class="criar-menu agent-menu-list">
          ${n({ action: "slotdup", id: e.id, glyph: "copy", label: "Duplicar ficha", hint: "Criar uma cópia separada" })}
          ${T.slots.length > 1 ? n({ action: "slotdel", id: e.id, glyph: "trash", className: "agent-menu-danger", label: "Excluir do navegador", hint: "Mantém o backup da nuvem" }) : ""}
        </div>
      </section>
    </div>`,
      null,
      { closeLabel: "Fechar" },
    );
  }
  function Si(e) {
    (
      [...document.querySelectorAll("#archive [data-a=agentoptions]")].find((o) => o.dataset.i === e) ||
      v("#archiveTitle")
    ).focus({ preventScroll: !0 });
  }
  window.addEventListener("storage", (e) => {
    e.key !== Ma ||
      !T.checked ||
      T.accountScope ||
      (v("#archive").hidden || v("#dlg").open ? T.mergeStored() : Pi() && ke());
  });
  var { hbListHtml: Id, hbBodyHtml: Ml } = (function () {
    var a = "ficha_op_biblioteca_v1",
      o = {
        rituais: {
          label: "Rituais",
          um: "ritual",
          novo: "Novo ritual",
          dica: "Defina elemento, círculo, custos, efeitos e dados de cada versão.",
        },
        municoes: {
          label: "Munições",
          um: "pacote de munição",
          novo: "Novo pacote",
          dica: "Escolha uma munição compatível com sua arma e a quantidade do pacote.",
        },
        itens: {
          label: "Itens",
          um: "item",
          novo: "Novo item",
          dica: "Equipamentos, consumíveis e objetos próprios.",
        },
        armas: {
          label: "Armas",
          um: "arma",
          novo: "Nova arma",
          dica: "Armas e ataques com dano, crítico e munição.",
        },
        habs: {
          label: "Habilidades",
          um: "habilidade",
          novo: "Nova habilidade",
          dica: "Poderes, passivas e habilidades de origem ou classe.",
        },
        trilhas: {
          label: "Trilhas",
          um: "trilha",
          novo: "Nova trilha",
          dica: "Trilhas novas aparecem na lista de Trilha da classe escolhida, com as 4 habilidades por NEX.",
        },
      },
      t = Object.fromEntries(Object.keys(o).map((E) => [E, []])),
      r = "itens",
      s = {};
    function i(E, p) {
      if (!p || typeof p.n != "string" || Array.isArray(p)) return null;
      if (E === "trilhas") {
        if (
          !Object.hasOwn(Ne, p.classe) ||
          p.n in Object.prototype ||
          Qo(p.n) ||
          !Array.isArray(p.hab) ||
          !p.hab.every((b) => Array.isArray(b) && b.every((q) => typeof q == "string"))
        )
          return null;
      } else if (Object.values(p).some((b) => b != null && typeof b == "object")) return null;
      return { ...p, id: typeof p.id == "string" && p.id ? p.id : ye() };
    }
    function n() {
      try {
        let E = JSON.parse(localStorage.getItem(a) || "null");
        for (let p of Object.keys(t))
          Array.isArray(E?.[p]) && (t[p] = E[p].map((b) => i(p, b)).filter(Boolean));
      } catch {
        K("Não foi possível ler a biblioteca deste navegador.");
      }
    }
    function c(E) {
      try {
        localStorage.setItem(a, JSON.stringify(E));
      } catch {
        return (K("Biblioteca não salva. Verifique o espaço e as permissões do navegador."), !1);
      }
      return ((t = E), ur(t.trilhas), !0);
    }
    var l = {
      itens: [...Po.inv, ...Fr],
      municoes: [
        ["n", "Nome do pacote"],
        ["mun", "Munição compatível", Ro.slice(1)],
        ["cat", "Categoria", ["0", "I", "II", "III", "IV"]],
        ["esp", "Espaços de carga"],
        ["qm", "Quantidade por pacote", "count"],
      ],
      armas: [
        ["n", "Nome da Arma"],
        ["sk", "Perícia de Ataque", ["Luta", "Pontaria", "Ocultismo"]],
        ["agil", "Arma ágil (Luta)", ["Automático", "Sim", "Não"]],
        ["dano", "Dano (ex: 1d10+3)"],
        ["crit", "Crítico (ex: 19/x3)"],
        ["cat", "Categoria", ["0", "I", "II", "III", "IV"]],
        ["alc", "Alcance (ex: Curto)"],
        ["tipo", "Tipo de dano", Object.values(ja)],
        ["esp", "Espaços de Carga"],
        ["cap", "Capacidade do carregador (0 = sem munição)"],
        ["mun", "Munição usada", Ro],
        ["desc", "Modificações & Notas", 1],
      ],
      rituais: Po.rit,
      habs: Po.hab,
    };
    function u(E) {
      return E === "municoes"
        ? { n: "", mun: Ro[1], cat: "0", esp: 1, qm: 20, desc: "" }
        : E === "itens"
          ? { n: "", cat: "0", esp: 1, desc: "" }
          : E === "armas"
            ? {
                n: "",
                sk: "Luta",
                dano: "1d8",
                crit: "19/x2",
                cat: "0",
                alc: "—",
                tipo: "Impacto",
                esp: 1,
                cap: 0,
                mun: "Nenhuma",
                desc: "",
              }
            : E === "rituais"
              ? {
                  n: "",
                  el: "Energia",
                  c: 1,
                  nor: "",
                  dis: "",
                  ver: "",
                  pd: 2,
                  pv: 5,
                  exec: "Padrão",
                  alc: "Toque",
                  alvo: "1 ser",
                  dur: "Instantânea",
                  desc: "",
                }
              : E === "habs"
                ? { n: "", pe: 0, tipo: "Poder", desc: "" }
                : { n: "", classe: "Ocultista", hab: Be.map(() => ["", ""]) };
    }
    var f = (E, p) => (t[E] || []).find((b) => b.id === p);
    function Q(E, p) {
      if (E === "municoes") return `${p.mun} • ${He(p.qm)} un. • Cat. ${p.cat} • ${p.esp} esp.`;
      if (E === "itens")
        return (
          `Cat. ${p.cat} • ${p.esp} esp.` +
          (He(p.usesMax) ? ` • ${p.usesLeft ?? p.usesMax}/${p.usesMax}` : "")
        );
      if (E === "armas")
        return `${p.dano} • Crít ${p.crit} • ${p.sk} • Cat. ${p.cat}${Ao(p) ? " • Força ou Agilidade" : ""}`;
      if (E === "rituais") return `${p.el} • ${p.c}º círculo`;
      if (E === "habs") return `${p.tipo || "Poder"}${+p.pe ? ` • ${p.pe} PE` : ""}`;
      let b = (p.hab || []).filter((q) => q && (q[0] || q[1])).length;
      return `${p.classe} • ${b}/${Be.length} habilidades`;
    }
    function g(E, p) {
      return E === "municoes"
        ? ""
        : E === "trilhas"
          ? (p.hab || [])
              .filter((b) => b && b[0])
              .map((b) => b[0])
              .join(" · ")
          : p.desc || "";
    }
    function m(E, p) {
      if (E === "rituais") return gi(p);
      if (E === "trilhas")
        return (
          Oe(Q(E, p)) + p.hab.map(([C, V], S) => (C || V ? Oe("NEX " + Be[S] + "%", C) + ma(V) : "")).join("")
        );
      let b = E === "armas" ? [p.alc, p.tipo, p.esp + " esp.", p.mun, p.cap ? p.cap + " tiros" : ""] : [],
        q = E === "habs" || (E === "itens" && !tt(p));
      return Oe(Q(E, p), ...b) + (q ? ma(p.desc) : "");
    }
    function h() {
      let E = ie(k().hbQ),
        p = t[r],
        b = p.filter((q) => !E || ie([q.n, Q(r, q), g(r, q)].join(" ")).includes(E));
      return p.length
        ? b.length
          ? b
              .map((q) =>
                la({
                  name: q.n,
                  library: !0,
                  action: T.slots.length ? "hbadd" : "",
                  i: q.id,
                  group: r,
                  detail:
                    m(r, q) +
                    `
    <div class="hb-btns">
      <button type="button" class="mini-btn" data-a="hbedit" data-i="${x(q.id)}" data-l="${r}">Editar</button>
      <button type="button" class="mini-btn danger" data-a="hbdel" data-i="${x(q.id)}" data-l="${r}">Excluir</button>
    </div>`,
                }),
              )
              .join("")
          : `<div class="hb-empty">Nada encontrado para "<b>${x(k().hbQ)}</b>".</div>`
        : "";
    }
    function A() {
      let E = o[r];
      return `<div class="hb-subs">${Object.entries(o)
        .map(
          ([b, q]) =>
            `<button type="button" class="mini-btn${b === r ? " on" : ""}" data-a="hbsub" data-l="${b}">${q.label}${t[b].length ? ` <b>${t[b].length}</b>` : ""}</button>`,
        )
        .join("")}</div>
    <div class="hb-actions">
      <button type="button" class="slot-action-card accent" data-a="hbnew" data-l="${r}">Adicionar</button>
      <div class="search-box">
        <input id="hbSearch" type="search" enterkeyhint="search" placeholder="Buscar em ${x(E.label)}…" value="${x(k().hbQ)}" aria-label="Buscar na biblioteca">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
      </div>
    </div>
    ${!T.slots.length && t[r].length ? '<p class="dlg-hint">Crie ou importe uma ficha para adicionar itens a ela.</p>' : ""}
    <div class="hb-list" id="hbList">${h()}</div>
    <div class="hb-io">
      <button type="button" class="mini-btn" data-a="hbexp">Exportar biblioteca</button>
      <button type="button" class="mini-btn" data-a="hbimp">Importar biblioteca</button>
    </div>`;
    }
    function P(E, p) {
      if (!o[E]) return;
      let b = p ? f(E, p) : null;
      ((s = JSON.parse(JSON.stringify(b || u(E)))), E === "armas" && (s.agil ||= "Automático"));
      let q;
      if (E === "trilhas") {
        let C = Object.keys(Ne).filter((V) => V !== "Mundano");
        (C.includes(s.classe) || (s.classe = C[0]),
          (q = `<div class="form-grid-2">
      <div class="form-span-2 hb-trail-row"><span class="hb-lbl">Nome da Trilha</span><input id="f_n" value="${x(s.n)}"></div>
      <div class="form-span-2 hb-trail-row"><span class="hb-lbl">Classe</span>${he({
        key: "_hb.classe",
        val: s.classe,
        options: C,
        variant: "csel-box",
        onPick: (V) => {
          s.classe = V;
        },
      })}</div>
      ${Be.map(
        (V, S) => `<div class="form-span-2 hb-trail-row"><span class="hb-lbl">Habilidade — NEX ${V}%</span>
        <input id="f_a${S}n" placeholder="Nome da habilidade" value="${x((s.hab[S] || [])[0] || "")}">
        <textarea id="f_a${S}d" rows="3" placeholder="Descrição e custos (ex.: 2 PE)">${x((s.hab[S] || [])[1] || "")}</textarea></div>`,
      ).join("")}
    </div>
    <p class="dlg-hint">Custos escritos como “2 PE” na descrição viram botão de uso na ficha.</p>`));
      } else
        q =
          '<div class="form-grid-2">' +
          l[E].map(([C, V, S]) => {
            let $ = C === "n" || S === 1,
              N;
            return (
              Array.isArray(S)
                ? (N = `<div style="margin-top:4px">${he({
                    key: "_hb." + C,
                    val: s[C],
                    options: S,
                    variant: "csel-box",
                    onPick: (L) => {
                      s[C] = L;
                    },
                  })}</div>`)
                : S === "count"
                  ? (N = Hr(C, C === "usesLeft" && !s.usesMax ? "" : s[C]))
                  : S === 1
                    ? (N = `<textarea id="f_${C}" rows="3">${x(s[C])}</textarea>`)
                    : (N = `<input id="f_${C}" value="${x(s[C])}">`),
              `<label class="${$ ? "form-span-2" : ""}">${V}${N}</label>`
            );
          }).join("") +
          "</div>";
      G(
        (b ? "Editar " : "Criar ") + o[E].um,
        q,
        () => {
          let C = { ...s };
          if (E === "trilhas") {
            for (
              C.n = v("#f_n").value.trim() || "Trilha sem nome", Qo(C.n) && (C.n += " (criada)");
              t.trilhas.some(($) => $.id !== C.id && $.n === C.n);

            )
              C.n += " 2";
            C.hab = Be.map(($, N) => [v("#f_a" + N + "n").value.trim(), v("#f_a" + N + "d").value.trim()]);
          } else
            (l[E].forEach(([$, , N]) => {
              Array.isArray(N) || (C[$] = v("#f_" + $).value);
            }),
              (C.n = String(C.n).trim() || "Sem nome"),
              E === "itens" && Gr(C),
              E === "municoes" && (C.qm = Math.max(1, He(C.qm))),
              E === "rituais" && ((C.c = +C.c || 1), (C.el = wa(C.el))));
          if (((C.id = C.id || ye()), !i(E, C)))
            return (K("Confira os dados da criação e o nome da trilha."), !1);
          let V = t[E].slice(),
            S = V.findIndex(($) => $.id === C.id);
          if ((S < 0 ? V.unshift(C) : (V[S] = C), !c({ ...t, [E]: V }))) return !1;
          ((r = E), le({ hbQ: "" }), setTimeout(() => ft(), 0));
        },
        { okLabel: "Salvar" },
      );
    }
    return (
      ee({
        hbsub: (E, p) => {
          (o[p] && ((r = p), le({ hbQ: "" })), ft());
          let b = v("#dlg .dlg-body");
          b && (b.scrollTop = 0);
        },
        hbnew: (E, p) => P(p, null),
        hbedit: (E, p) => P(p, E),
        hbdel: (E, p) => {
          let b = f(p, E);
          b &&
            G(
              "Excluir " + o[p].um + "?",
              Je(
                `Excluir <b>${x(b.n)}</b> da biblioteca? Cópias já adicionadas às fichas não são removidas.`,
              ),
              () => {
                if (!c({ ...t, [p]: t[p].filter((q) => q.id !== E) })) return !1;
                setTimeout(() => ft(), 0);
              },
              { size: "sm", danger: !0, okLabel: "Excluir" },
            );
        },
        hbadd: (E, p) => {
          if (!T.slots.length) return;
          let b = f(p, E);
          if (b) {
            if (["itens", "municoes", "armas"].includes(p)) {
              let q = p === "armas" ? "arm" : "inv",
                C =
                  q === "inv"
                    ? { n: b.n, cat: b.cat, esp: Ho(b), desc: b.desc }
                    : {
                        n: b.n,
                        sk: b.sk,
                        agil: b.agil || "Automático",
                        dano: b.dano,
                        crit: b.crit,
                        cat: b.cat,
                        alc: b.alc || "—",
                        tipo: Object.keys(ja).find((V) => ja[V] === b.tipo) || "I",
                        esp: Ho(b),
                        desc: b.desc,
                        mun: b.mun || "Nenhuma",
                        cap: +b.cap || 0,
                        carga: 0,
                      };
              if (
                (p === "municoes"
                  ? ((C.desc = ""), (C.mun = b.mun), (C.qm = C.qmax = Math.max(1, He(b.qm))))
                  : p === "itens" &&
                    b.usesMax != null &&
                    ((C.usesMax = He(b.usesMax)),
                    (C.usesLeft = Math.min(C.usesMax, He(b.usesLeft ?? C.usesMax)))),
                !Fa(_a(d(), q, C)))
              ) {
                So("Limite excedido");
                return;
              }
              d()[q].push(C);
            } else if (p === "rituais")
              d().rit.push(
                Object.assign(be(b.n, b.el, +b.c || 1), {
                  nor: b.nor,
                  dis: b.dis,
                  ver: b.ver,
                  pd: b.pd,
                  pv: b.pv,
                  exec: b.exec,
                  alc: b.alc,
                  alvo: b.alvo,
                  dur: b.dur,
                  res: b.res || "",
                  bon: b.bon || "",
                  desc: b.desc,
                }),
              );
            else if (p === "habs") d().hab.push({ n: b.n, pe: b.pe, tipo: b.tipo, desc: b.desc });
            else
              return d().classe !== b.classe
                ? So("Só para " + b.classe)
                : ((d().trilha = b.n),
                  D(),
                  O(),
                  So(+d().nex < 10 ? "✓ Aparece no NEX 10%" : "✓ Trilha definida"));
            (D(), O(), v("#archive").hidden || ke(), So(b.n + " · Adicionado"));
          }
        },
        hbexp: () => Kt({ tipo: "ficha_op_biblioteca", versao: 1, ...t }, "biblioteca_ordem_paranormal.json"),
        hbimp: () =>
          $r((E) => {
            let p = Object.keys(t);
            if (!p.some((C) => Array.isArray(E?.[C]))) return K("Selecione um arquivo de biblioteca.");
            let b = { ...t },
              q = new Set(t.trilhas.map((C) => C.n));
            for (let C of p) {
              if (!(C in E)) continue;
              if (!Array.isArray(E[C])) return K("Biblioteca inválida. Nada foi importado.");
              let V = (b[C] = t[C].slice()),
                S = new Map(V.map(($) => [$.id, $]));
              for (let $ of E[C]) {
                let N = i(C, $);
                if (!N) return K("Criação inválida. Nada foi importado.");
                let L = S.get(N.id);
                if (!(L && JSON.stringify(L) === JSON.stringify(N))) {
                  if ((L && (N.id = ye()), C === "trilhas")) {
                    let w = 2;
                    for (; q.has(N.n); ) N.n = $.n + " " + w++;
                    q.add(N.n);
                  }
                  (V.push(N), S.set(N.id, N));
                }
              }
            }
            c(b) && ft();
          }),
      }),
      n(),
      ur(t.trilhas),
      { hbListHtml: h, hbBodyHtml: A }
    );
  })();
  function ft() {
    (za("Central de Criação", Ml()), v("#dlg").classList.add("hub-dlg"));
  }
  (function () {
    var a = new Map([
        [
          "q",
          {
            clear: "qClear",
            update: (i) => {
              Ve({ q: i });
            },
            list: "#rl",
            html: () => Yr(d(), ge()),
            afterRender: Co,
            count: "#qCount",
            label: () => Zr(d(), ge()),
          },
        ],
        [
          "hq",
          {
            clear: "hClear",
            update: (i) => {
              (Ve({ hq: i }), F1(d(), ge()));
            },
            count: "#hCount",
            label: () => Wr(d(), ge()),
          },
        ],
        [
          "ppQ",
          {
            update: (i) => {
              le({ pwQ: i, parQ: i });
            },
            list: "#ppList",
            html: Bt,
          },
        ],
        [
          "libQ",
          {
            update: (i) => {
              le({ libQ: i });
            },
            list: "#libList",
            html: lt,
          },
        ],
        [
          "catQ",
          {
            update: (i) => {
              le({ catQ: i });
            },
            list: "#catList",
            html: Gt,
          },
        ],
        [
          "hbSearch",
          {
            update: (i) => {
              le({ hbQ: i });
            },
            list: "#hbList",
            html: () => Id(),
          },
        ],
      ]),
      o = new Map(
        Array.from(a)
          .filter(([, i]) => i.clear)
          .map(([i, n]) => [n.clear, i]),
      ),
      t = Array.from(o.keys(), (i) => "#" + i).join(",");
    function r(i, n) {
      i.update(n.value);
      let c = i.list && v(i.list);
      c && ((c.innerHTML = i.html()), i.afterRender?.(c));
      let l = i.count && v(i.count);
      (l && (l.textContent = i.label()),
        i.clear && n.closest(".rit-search")?.classList.toggle("has-q", !!n.value));
    }
    document.addEventListener("input", (i) => {
      let n = a.get(i.target.id);
      n && r(n, i.target);
    });
    function s(i) {
      ((i.value = ""), i.focus(), r(a.get(i.id), i));
    }
    (document.addEventListener("click", (i) => {
      let n = i.target.closest?.(t);
      if (!n) return;
      let c = document.getElementById(o.get(n.id));
      c && s(c);
    }),
      document.addEventListener(
        "keydown",
        (i) => {
          let n = i.target;
          i.key !== "Escape" ||
            i.isComposing ||
            i.defaultPrevented ||
            !a.has(n.id) ||
            !n.value ||
            (i.preventDefault(), n.closest("dialog") && i.stopPropagation(), s(n));
        },
        !0,
      ));
  })();
  ee({
    close: () => {
      (ia(!1), oe(), ba(v("#dlg")));
    },
    ok: () => {
      (oe(), (zt ? zt() : void 0) !== !1 && (v("#dlg").close(), D(), O(), v("#archive").hidden || ke()));
    },
    psec: mi,
  });
  (function () {
    ee({
      arqcodigo: () => {
        (xe({ nuvMsg: Cd(d().id) }),
          xe({ nuvErro: !!pe().nuvMsg }),
          xe({ nuvPendPub: null }),
          xe({ nuvPull: !1 }),
          xe({ nuvChaveVisivel: !1 }),
          yo());
      },
      nuvgerar: xi,
      nuvatualizar: xi,
      nuvhistorico: async () => {
        let a = d(),
          o = ao(d().id);
        if (o?.chave)
          try {
            let t = await Qt("GET", "/" + o.codigo + "/versoes", null, o.chave);
            if (d() !== a || !v("#dlg").open || !v("#cloudPanel")) return;
            G(
              "Histórico de versões",
              `<p class="dlg-hint">Abra uma das últimas 50 versões como cópia local. A ficha atual será mantida.</p>
      <div class="criar-menu">${t.versoes.map((r) => `<button type="button" data-a="nuvversao" data-i="${Number(r.versao)}"><span><b>Versão ${Number(r.versao)}</b><small>${x(new Date(r.data).toLocaleString("pt-BR"))}</small></span></button>`).join("")}</div>`,
            );
          } catch (t) {
            d() === a && Re(t.message, !0);
          }
      },
      nuvversao: async (a) => {
        let o = d(),
          t = ao(d().id);
        if (t?.chave)
          try {
            let r = await Qt("GET", "/" + t.codigo + "/versoes/" + a, null, t.chave);
            if (d() !== o || !v("#dlg").open || !v("#dlg [data-a=nuvversao]") || !Ja()) return;
            (ue(T.importSlot(r.ficha)), v("#dlg").close(), $o());
          } catch (r) {
            d() === o && Re(r.message, !0);
          }
      },
      nuvcopiar: async () => {
        let a = ao(d().id);
        a &&
          Re(
            (await Ei(a.codigo))
              ? "Código " + a.codigo + " copiado."
              : "Não foi possível copiar automaticamente. Selecione o código e copie.",
            !1,
          );
      },
      nuvchavever: () => {
        (xe({ nuvChaveVisivel: !pe().nuvChaveVisivel }), yo());
      },
      nuvchavecopiar: async () => {
        let a = ao(d().id);
        !a ||
          !a.chave ||
          Re(
            (await Ei(a.chave))
              ? "Chave do proprietário copiada."
              : "Não foi possível copiar automaticamente.",
            !1,
          );
      },
      nuvcancelarpuxar: () => {
        (xe({ nuvPull: !1 }), Re(""));
      },
      nuvpuxar: async () => {
        if (pe().nuvMsg === "Salvando..." || pe().nuvMsg === "Baixando...") return;
        let a = ao(d().id);
        if (!a) return;
        if (!pe().nuvPull)
          return (
            xe({ nuvPull: !0 }),
            Re("Baixar da nuvem substitui a ficha deste aparelho. Confirme ou cancele.", !1)
          );
        xe({ nuvPull: !1 });
        let o = d();
        Re("Baixando...");
        try {
          await qd(o.id);
          let t = await Qt("GET", "/" + a.codigo, null, a.chave);
          if (d() !== o || !v("#dlg").open || !v("#cloudPanel")) return;
          let r = fa(t.ficha);
          ((r.id = d().id),
            ue(r),
            Ai(d()),
            D(),
            ut(d().id, { ...a, versao: t.versao, publica: t.publica }),
            O(),
            v("#archive").hidden || ke(),
            Re("Ficha atualizada com a versão " + t.versao + " da nuvem."));
        } catch (t) {
          d() === o && v("#dlg").open && v("#cloudPanel") && Re(t.message, !0);
        }
      },
      arqimportar: is,
      nuvimportar: async () => {
        let a = v("#cloudImportPanel"),
          o = a?.querySelector("[data-a=nuvimportar]");
        if (!o || o.disabled) return;
        let t = v("#impCodigo"),
          r = v("#impChave"),
          s = t.value.trim().toUpperCase(),
          i = (v("#impPrivado").open ? r.value.trim() : "") || Sd(s) || "",
          n = v("#impStatus"),
          c = (u, f = !1) => {
            ((n.textContent = u), n.classList.toggle("cloud-error", f));
          };
        if (((t.value = s), t.removeAttribute("aria-invalid"), !/^[A-Z0-9]{10}$/.test(s))) {
          (t.setAttribute("aria-invalid", "true"), c("O código tem 10 letras e números.", !0), t.focus());
          return;
        }
        ((o.disabled = t.disabled = r.disabled = !0),
          a.setAttribute("aria-busy", "true"),
          c("Buscando ficha…"));
        let l = () => v("#dlg").open && v("#cloudImportPanel") === a;
        try {
          let u = await Qt("GET", "/" + s, null, i);
          if (!l() || !Ja()) return;
          (ue(T.importSlot(u.ficha)),
            Ai(d()),
            ut(d().id, {
              codigo: u.codigo,
              versao: u.versao,
              publica: u.publica,
              chave: u.proprietario ? i : "",
            }),
            v("#dlg").close(),
            $o());
        } catch (u) {
          if (!l()) return;
          (c(
            u.status === 404
              ? "Código não encontrado, ou a ficha é privada. Confira o código e a chave."
              : u.message,
            !0,
          ),
            u.status === 404 && (v("#impPrivado").open = !0));
        } finally {
          l() && ((o.disabled = t.disabled = r.disabled = !1), a.removeAttribute("aria-busy"));
        }
      },
    });
  })();
  function xa() {
    T.checked && (Yo(), v("#archive").hidden && oo(s1(), 0));
  }
  document.addEventListener("visibilitychange", () => {
    document.visibilityState === "hidden" && xa();
  });
  window.addEventListener("pagehide", xa);
  window.addEventListener("blur", xa);
  async function Nd() {
    let e = !1;
    try {
      let a = JSON.parse(await xn());
      (T.restore(a, { onlyIfNewer: !0 }) && ue(Va()), (e = !0));
    } catch (a) {
      console.warn("Não foi possível ler a cópia local de segurança.", a);
    }
    (navigator.storage?.persist?.().catch(() => {}), T.finishLoad({ mirror: e }), ne(), to());
  }
  (function () {
    ee({
      inicio: () => {
        (v("#archive").hidden && xa(), to(), v("#archiveTitle").focus({ preventScroll: !0 }));
      },
      agentoptions: (a) => {
        if (v("#archive").hidden) return;
        let o = T.switchTo(a);
        o && (ue(o), ne(), Md(o));
      },
      slotload: (a) => {
        let o = T.switchTo(a);
        o && (ue(o), v("#dlg")?.open && v("#dlg").close(), $o());
      },
      slotnew: (a) => {
        Ja() && (ue(T.createSlot(a === "starter")), v("#dlg")?.open && v("#dlg").close(), $o());
      },
      slotdup: (a) => {
        if (!Ja()) return;
        let o = T.duplicateSlot(a);
        o && (v("#dlg").close(), ke(), Si(o.id));
      },
      slotimp: () => {
        $r((a) => {
          if (Array.isArray(a?.slots)) {
            if (!Ja(a.slots.length)) return;
            if ((a.slots.forEach(Uo), !a.slots.length || !a.slots.every(window.validarFicha))) {
              K("Backup inválido. Nenhuma ficha foi importada.");
              return;
            }
            let o = Math.max(
                0,
                a.slots.findIndex((r) => r.id === a.activeId),
              ),
              t = a.slots.map((r) => ({ ...fa(r), id: ye(), ts: Date.now() }));
            (ue(T.prependSlots(t, o)), T.persist());
          } else {
            if ((Uo(a), !window.validarFicha?.(a))) return K("Arquivo de ficha inválido.");
            if (!Ja()) return;
            ue(T.importSlot(a));
          }
          (v("#dlg")?.open && v("#dlg").close(), $o());
        });
      },
      slotdel: (a) => {
        let o = T.slots.find((t) => t.id === a);
        o &&
          (T.slots.length <= 1 ||
            G(
              `Excluir Slot: ${x(o.personagem || "Agente sem Nome")}?`,
              Je("Esta ação removerá permanentemente este agente dos seus slots salvos no navegador."),
              () => {
                (T.deleteSlot(a), ue(Va()), O(), ke(), setTimeout(() => Si(d().id), 0));
              },
              { size: "sm", danger: !0, okLabel: "Excluir" },
            ));
      },
    });
  })();
  (function () {
    ee({
      criar: () => {
        if (!T.slots.length) return ft();
        G(
          "Criar",
          `
    <div class="criar-menu creation-options">
      <h3>${v("#archive").hidden ? "Nesta ficha" : "Na ficha: " + x(T.getActive().personagem?.trim() || "Agente sem nome")}</h3>
      <button type="button" data-a="new" data-l="rit"><span><b>Ritual</b><small>Elemento, círculo, custos e efeitos</small></span></button>
      <button type="button" data-a="new" data-l="arm"><span><b>Arma / Ataque</b><small>Ataque com dano, crítico e munição</small></span></button>
      <button type="button" data-a="new" data-l="inv"><span><b>Equipamento / Item</b><small>${foraDaOrdem() ? "Espaços e usos restantes" : "Categoria, espaços e usos restantes"}</small></span></button>
      <button type="button" data-a="new" data-l="hab"><span><b>Habilidade / Poder</b><small>Poder, habilidade de classe ou trilha</small></span></button>
      <button type="button" data-a="new" data-l="anot"><span><b>Anotação</b><small>Texto e imagens da campanha</small></span></button>
      <h3>Biblioteca</h3>
      <button type="button" data-a="hbsub" data-l="itens" style="grid-column:1/-1"><span><b>Minha biblioteca</b><small>Gerenciar criações e adicionar à ficha</small></span></button>
      <button type="button" data-a="hbnew" data-l="municoes"><span><b>Munição</b><small>Criar pacote na biblioteca</small></span></button>
      <button type="button" data-a="hbnew" data-l="trilhas"><span><b>Trilha</b><small>Criar habilidades por NEX na biblioteca</small></span></button>
    </div>`,
          null,
          { closeLabel: "Fechar" },
        );
      },
      fullscreen: async () => {
        let a = document.documentElement;
        if (Se().compactMode) De({ compactMode: !1 });
        else if (document.fullscreenElement || document.webkitFullscreenElement)
          await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else {
          let o = a.requestFullscreen || a.webkitRequestFullscreen;
          try {
            o ? await o.call(a) : De({ compactMode: !0 });
          } catch {
            De({ compactMode: !0 });
          }
        }
        (eo(), Ia());
      },
      dice: () =>
        G(
          "Rolador Rápido de Dados",
          `
    <div class="dlg-section-title first">Dados rápidos</div>
    <div class="dice-quick">
      ${["1d20", "1d100", "1d12", "1d10", "1d8", "1d6", "1d4", "3d6"].map((a) => `<button type="button" class="dice-btn" data-a="qroll" data-i="${a}">${a}</button>`).join("")}
    </div>
    <div class="dlg-section-title">Fórmula personalizada</div>
    <div class="dice-custom">
      <input id="customDice" placeholder="ex: 2d8+4, 4d6-1" value="1d20" aria-label="Fórmula de dados">
      <button type="button" class="dice-btn go" data-a="rollcustom">Rolar</button>
    </div>
    <div id="diceInlineRes" class="dice-result"><span class="dice-empty">Escolha um dado para rolar</span></div>
  `,
          null,
          { size: "sm" },
        ),
      qroll: (a) => {
        let o = ho(`Rolagem (${a})`, a),
          t = v("#diceInlineRes");
        t && o && (t.innerHTML = `<strong>${o.sum}</strong> <small>(${x(a)}: ${o.parts.join(" ")})</small>`);
      },
      rollcustom: () => {
        let a = v("#customDice")?.value || "1d20",
          o = ho(`Rolagem (${a})`, a),
          t = v("#diceInlineRes");
        t &&
          (t.innerHTML = o
            ? `<strong>${o.sum}</strong> <small>(${x(a)}: ${o.parts.join(" ")})</small>`
            : "Fórmula inválida");
      },
      trackability: (a) => {
        let o = rr(d(), +a),
          t = d().trackAbilities?.[o] || {};
        G(
          `Habilidade da Trilha • NEX ${a}%`,
          `
      <label>Nome da habilidade
        <input id="trackAbilityName" value="${x(t.name || "")}" placeholder="Nome conforme o livro">
      </label>
      <label style="margin-top:8px">Descrição e efeito
        <textarea id="trackAbilityDesc" rows="5" placeholder="Cadastre o efeito da habilidade da sua trilha...">${x(t.desc || "")}</textarea>
      </label>
      <small style="color:var(--muted)">O desbloqueio é automático; este cadastro permite inserir o texto da habilidade da sua edição/livro.</small>
    `,
          () => {
            ((d().trackAbilities = d().trackAbilities || {}),
              (d().trackAbilities[o] = {
                name: v("#trackAbilityName").value.trim(),
                desc: v("#trackAbilityDesc").value.trim(),
              }));
          },
        );
      },
      applyori: () => {
        let a = ve[d().origem];
        if (!a) return;
        a.sk.forEach((t) => {
          te(t).t < 1 && (d().sk[t] = { ...te(t), t: 1 });
        });
        let o = `${a.pow} (Origem: ${d().origem})`;
        (d().hab.some((t) => t.n === o) || d().hab.push({ n: o, pe: ka(d().origem), desc: a.desc }),
          D(),
          O());
      },
      csel: (a, o, t) => cn(a, t),
      cselopt: (a, o, t) => {
        let r = t.matches(":focus-visible"),
          s = ln(a);
        if (!s) return oe();
        let i = s.normOpts.find((c) => String(c.val) === String(o)),
          n = i ? i.val : o;
        if (((s.val = n), s.onPick)) {
          s.onPick(n);
          let c = document.querySelector(`[data-csel="${a}"] .csel-val`);
          (c && (c.textContent = i ? i.label : String(n)), oe());
        } else
          s.key
            ? (Zo(s.key, n),
              oe(),
              D(),
              O(),
              r &&
                document
                  .querySelector(`#app [data-field="${CSS.escape(s.key)}"] .csel-btn`)
                  ?.focus({ preventScroll: !0 }))
            : oe();
      },
      avatar: () => (d().avatar ? ui(d().avatarSrc || d().avatar, d().avatarFit) : J("avatarpick")),
      avatarpick: () => as((a) => ui(a, null), 960, 0.86),
      avatarclear: () => {
        ((d().avatar = ""), (d().avatarSrc = ""), (d().avatarFit = null), v("#dlg").close(), D(), O());
      },
    });
  })();
  (function () {
    ee({
      settheme: (a) => {
        ((d().theme = a), (d().customColors = null), D(), ne(), J("cfg"));
      },
      savetheme: () => {
        let a = document.getElementById("svThemeName"),
          o = ((a && a.value) || "").trim().slice(0, 24);
        if (!o) {
          a && (a.focus(), (a.placeholder = "Dê um nome ao tema"));
          return;
        }
        let t = Ba(),
          r = {
            id: "st" + Date.now().toString(36),
            name: o,
            colors: Ko(),
            bars: Xo(),
            panelAlpha: d().panelAlpha ?? 84,
          },
          s = t.findIndex((i) => i.name.toLowerCase() === o.toLowerCase());
        (s >= 0 ? ((r.id = t[s].id), (t[s] = r)) : t.push(r), Fs(t), J("cfg"));
      },
      applysaved: (a) => {
        let o = Ba().find((t) => t.id === a);
        o &&
          ((d().customColors = JSON.parse(JSON.stringify(o.colors))),
          (d().customBars = JSON.parse(JSON.stringify(o.bars))),
          o.panelAlpha != null && (d().panelAlpha = o.panelAlpha),
          D(),
          ne(),
          J("cfg"));
      },
      delsaved: (a) => {
        let o = Ba().find((r) => r.id === a);
        if (!o) return;
        G(
          "Excluir tema?",
          Je(`Excluir o tema “${x(o.name)}” dos temas salvos?`),
          () => (Fs(Ba().filter((r) => r.id !== a)), J("cfg"), !1),
          { size: "sm", danger: !0, okLabel: "Excluir" },
        );
        let t = v('#dlg .dlg-foot [data-a="close"]');
        (t.removeAttribute("data-a"), (t.onclick = () => J("cfg")));
      },
      resetcolors: () => {
        ((d().customColors = null), (d().customBars = null), (d().panelAlpha = 84), D(), ne(), J("cfg"));
      },
      togpwr: (a) => {
        let o = Y();
        if ((d().powers || (d().powers = {}), (d().powers[a] = !d().powers[a]), d().auto)) {
          let t = Y();
          ["pv", "pe", "san"].forEach((r) => {
            (d().cur[r] == null || d().cur[r] === o[r]) && (d().cur[r] = t[r]);
          });
        }
        (D(), O(), J("cfg"));
      },
      uploadbg: () =>
        as(
          (a) => {
            ((d().bgImg = a), (d().bgStyle = "imagem"), v("#dlg").open && J("cfg"));
          },
          2560,
          0.86,
        ),
      defwin: () => {
        let a = st(d(), ga("def")),
          o = Ue(),
          t = te("Fortitude").t > 0,
          r = te("Reflexos").t > 0,
          s = t ? Te("Fortitude") : "–",
          i = r ? a + Te("Reflexos") : "–";
        G(
          "Defesa",
          `
      <div class="dlg-stats">
        <div class="dlg-stat"><strong>${a}</strong><span>Defesa</span></div>
        <div class="dlg-stat${r ? "" : " is-off"}"><strong>${i}</strong><span>Esquiva</span></div>
        <div class="dlg-stat${t ? "" : " is-off"}"><strong>${s}</strong><span>Bloqueio (RD)</span></div>
      </div>
      <div class="dlg-section-title">Cálculo</div>
      <div class="dlg-rows">
        <div class="dlg-row"><b>Defesa</b><span>10 + AGI <em>${Number(d().attr.AGI) || 0}</em> + Proteção <em>${_t(d())}</em>${d().origem === "Policial" ? " + Patrulha <em>2</em>" : ""}${o.overloaded ? " − Sobrecarga <em>5</em>" : ""} − Condições <em>${ga("def")}</em></span></div>
        <div class="dlg-row"><b>Esquiva</b><span>${r ? `Defesa <em>${a}</em> + Reflexos <em>${Te("Reflexos")}</em>` : "Requer treino em Reflexos."}</span></div>
        <div class="dlg-row"><b>Bloqueio</b><span>${t ? `Fortitude <em>${Te("Fortitude")}</em> de redução de dano` : "Requer treino em Fortitude."}</span></div>
      </div>
    `,
        );
      },
      anotmore: (a) => {
        let o = d().anot[+a];
        if (!o) return;
        let t = v(`.anot-card[data-oi="${+a}"]`),
          r = t?.querySelector(".anot-desc"),
          s = t?.querySelector(".anot-more");
        if (!r || !s) return;
        let i = r.getBoundingClientRect().height,
          n = !jo(o);
        if (
          (n ? br(o) : rn(o),
          r.classList.toggle("clamp", !n),
          s.setAttribute("aria-expanded", String(n)),
          (s.textContent = n ? "Ler menos" : "Ler mais"),
          !je.matches && !v("#portal.still") && r.animate)
        ) {
          let c = r.offsetHeight;
          r.animate([{ height: i + "px" }, { height: c + "px" }], {
            duration: nr(),
            easing: "cubic-bezier(.22,.8,.3,1)",
          });
        }
      },
      pinanot: (a) => {
        let o = d().anot[+a];
        o && ((o.pin = !o.pin), D(), O());
      },
      bgpreset: (a) => {
        ((d().bgStyle = a), D(), ne(), v("#dlg").open && J("cfg"));
      },
      clearbg: () => {
        ((d().bgImg = ""), (d().bgStyle = "gradiente"), D(), ne(), v("#dlg").open && J("cfg"));
      },
    });
  })();
  (function () {
    ee({
      condwin: () =>
        G(
          "Condições",
          `<p class="dlg-hint">Toque em uma condição para aplicá-la ou removê-la da ficha.</p><div class="cond-grid">${Object.entries(
            Wo,
          )
            .map(
              ([a, o]) =>
                `<button type="button" class="cond-opt${(d().conditions || []).includes(a) ? " on" : ""}" data-a="condadd" data-i="${a}"><b>${a}</b><small>${o.t}</small></button>`,
            )
            .join("")}</div>`,
        ),
      condadd: (a) => {
        let o = d().conditions || [];
        (o.includes(a) ? ((o = o.filter((t) => t !== a)), Wo[a].next && o.push(Wo[a].next)) : (o = [...o, a]),
          (d().conditions = [...new Set(o)]),
          v("#dlg").close(),
          D(),
          O());
      },
      conddel: (a) => {
        ((d().conditions = (d().conditions || []).filter((o) => o !== a)), D(), O());
      },
      attr: (a) => Ot(Ze[a][0], (Number(d().attr[a]) || 0) - bo(a), 0),
      skill: (a) => Ot(a, Tr(a, d()), Te(a)),
      train: (a) => {
        let o = te(a).t,
          t = o >= 3 ? 0 : o + 1;
        ((d().sk[a] = { ...te(a), t }), D(), O(), Ki(a, o, te(a).t));
      },
      inc: (a) => {
        let o = Y()[a],
          t = d().cur[a] === "" || d().cur[a] == null ? o : +d().cur[a];
        ((d().cur[a] = Math.min(999, t + 1)),
          a === "pv" && d().cur[a] > 0 && (d().morrendoPts = 0),
          a === "san" && d().cur[a] > 0 && (d().insanoPts = 0),
          D(),
          O());
      },
      dec: (a) => {
        if (a === "pe" && ha(d())) {
          (Za(1, d()), D(), O());
          return;
        }
        let o = d().cur[a] ?? Y()[a],
          t = Math.max(0, o - 1);
        ((d().cur[a] = t),
          a === "pv" && o > 0 && t === 0 && (d().morrendoPts = 0),
          a === "san" && o > 0 && t === 0 && (d().insanoPts = 0),
          D(),
          O());
      },
      zero: (a, o, t) => {
        if (
          ((a === "all" ? ["pv", "san", "pe"] : [a]).forEach((s) => {
            (s === "pe" && ha(d()) && (d().scenePE = 0),
              (d().cur[s] = 0),
              s === "pv" && (d().morrendoPts = 0),
              s === "san" && (d().insanoPts = 0));
          }),
          D(),
          O(),
          t)
        ) {
          let s = t.dataset.lbl || t.textContent;
          ((t.dataset.lbl = s),
            (t.textContent = "✔ Zerado"),
            t.classList.add("done"),
            setTimeout(() => {
              t.isConnected && ((t.textContent = s), t.classList.remove("done"));
            }, 1200));
        }
      },
      conddot: (a, o) => {
        let t = Number(o) || 1,
          r = a === "morrendo" ? "morrendoPts" : "insanoPts",
          i = (Number(d()[r]) || 0) === t ? t - 1 : t;
        ((d()[r] = Math.max(0, Math.min(3, i))), d()[r], D(), O());
      },
    });
  })();
  (function () {
    ee({
      fe: (a) => {
        (Ve({ fe: ge().fe === a ? "" : a }), O(["right"]));
      },
      fc: (a) => {
        (Ve({ fc: ge().fc === +a ? 0 : +a }), O(["right"]));
      },
      fclr: () => {
        (Ve({ fe: "" }), Ve({ fc: 0 }), O(["right"]));
      },
      hfil: (a) => {
        (Ve({ hf: a }), O(["right"]));
      },
      hsep: () => {
        ((d().habMerge = []), (d().habMix = []), D(), O(["right"]));
      },
      premonition: () => {
        d().origem === "Profetizado" &&
          (d().scenePE == null ? (d().scenePE = 2) : delete d().scenePE, D(), O());
      },
      hcast: (a) => {
        let o = d().hab[+a];
        if (!o) return;
        let t = Lo(o),
          r = Me(d());
        if (t) {
          if (r < t) {
            let s = document.querySelector(`.use-btn[data-a="hcast"][data-i="${+a}"]`);
            s && (s.classList.remove("shake"), s.offsetWidth, s.classList.add("shake"));
            return;
          }
          (Za(t, d()), D(), O());
        }
      },
      new: (a, o) => {
        (v("#archive").hidden || J("slotload", T.activeId), oi(o, null));
      },
      edit: (a, o) => {
        o !== "anot" || !d().anot[a] || oi(o, +a);
      },
      melhorias: (a, o) => W1(o, +a),
      lib: (a) => {
        (le({ aprender: a === "aprender" }),
          le({ libQ: "" }),
          le({ libC: 0 }),
          le({ libE: "" }),
          za(k().aprender ? "Aprender Ritual" : "Grimório de Rituais", Ed()));
      },
      libel: (a) => {
        (le({ libE: k().libE === a ? "" : a }), ct("libel", k().libE, "#libList", lt));
      },
      libtab: (a) => {
        (le({ libC: +a || 0 }), ct("libtab", k().libC, "#libList", lt));
      },
      versatilidade: Qd,
      versEscolher: (a) => {
        let o = Y();
        fd(d(), +a) && (yr(o), ba(v("#dlg")), D(), O());
      },
      pwrlib: () => {
        (le({ pwQ: "", parQ: "" }), le({ ppMode: "all" }), za("Catálogo de Poderes", hd()));
      },
      ppmode: (a) => {
        vi.some((o) => o[0] === a) && (le({ ppMode: a }), ct("ppmode", k().ppMode, "#ppList", Bt));
      },
      paradd: (a) => {
        let o = qa[+a];
        if (!o) return;
        if (o[0] === "Aprender Ritual") return J("lib", "aprender");
        let t = Y();
        (d().hab.push({ n: o[0], desc: "Poder de " + o[1] + ". " + o[4], pe: o[3] || 0, tipo: "Paranormal" }),
          yr(t),
          ba(v("#dlg")),
          D(),
          O());
      },
      pwradd: (a) => {
        let o = mo(d().classe)[+a];
        if (!o) return;
        let t = Y();
        (d().hab.push({ n: o[0], desc: o[1], pe: o[2] || 0, tipo: "Poder" }), yr(t), ba(v("#dlg")), D(), O());
      },
      add: (a) => {
        let o = $e[+a];
        if (o) {
          if (k().aprender) {
            let t = d();
            if (o.c > xt(t.nex) || t.rit.some((s) => s.n === o.n && s.el === o.el)) return;
            let r = qa.find((s) => s[0] === "Aprender Ritual");
            (t.hab.push({
              n: "Aprender Ritual · " + o.n + " (" + o.el + ")",
              desc: "Poder de " + o.el + ". " + r[4],
              pe: r[3],
              tipo: "Paranormal",
            }),
              le({ aprender: !1 }));
          }
          (d().rit.push({ ...o }), ba(v("#dlg")), D(), O());
        }
      },
      rroll: (a, o) => Xa(d().rit[+a].n, d().rit[+a][o]),
      tecfx: (a) => {
        (sn(a, ((Pt()[a] || 0) + 1) % (vn[a] + 1)), O());
      },
      tecuse: () => {
        let a = Object.values(Pt()).reduce((r, s) => r + s, 0),
          o = qr() * a,
          t = Me(d());
        if (a) {
          if (t < o) {
            K(`PE insuficiente: precisa de ${o}, você tem ${t}.`);
            return;
          }
          (Za(o, d()), nn(), D(), O());
        }
      },
    });
  })();
  (function () {
    ee({
      favarm: (a) => {
        let o = d().arm[a].n;
        ((d().favArm = d().favArm === o ? "" : o), D(), O());
      },
      conj: (a, o, t) => {
        let r = d().rit[+a],
          s = +t.dataset.pe,
          i = Me(d());
        if (i < s) {
          K(`PE insuficiente para ${r.n}: precisa de ${s}, você tem ${i}.`);
          return;
        }
        (Za(s, d()),
          D(),
          O(),
          r[o] &&
            !(r.n === "Lâmina do Medo" && r.desc === $e.find((n) => n.n === r.n)?.desc) &&
            Xa(r.n, r[o], 1, "", `−${s} PE · Restam ${i - s} PE`));
      },
      cast: (a, o) => {
        let t = +a,
          r = +o || 0,
          s = Me(d()),
          i = d().cur.san ?? Y().san;
        if (Number.isFinite(t)) {
          if (s < t) {
            K(`PE insuficiente: precisa de ${t}, você tem ${s}.`);
            return;
          }
          if (i < r) {
            K(`Sanidade insuficiente: precisa de ${r}, você tem ${i}.`);
            return;
          }
          (Za(t, d()), r && (d().cur.san = i - r), D(), O());
        }
      },
      weaponattr: (a, o) => {
        let t = d().arm[+a];
        !t ||
          !Ao(t) ||
          !["FOR", "AGI"].includes(o) ||
          ((t.atributoArma = o),
          D(),
          O(),
          queueMicrotask(() =>
            document
              .querySelector(`.wp-card[data-oi="${+a}"] .attack-pick .csel-btn`)
              ?.focus({ preventScroll: !0 }),
          ));
      },
      bayonet: (a) => {
        let o = d().arm[+a];
        !o || !xo(o) || ((o.fixada = !o.fixada), D(), O());
      },
      atk: (a) => {
        let o = d().arm[+a],
          t = Ka(o);
        Ot(
          `${o.n} · Ataque / ${lo[t.attr]}`,
          (Number(d().attr[t.attr]) || 0) - bo(t.attr, o.sk),
          Te(o.sk) + t.hit,
        );
      },
      dano: (a) => {
        let o = d().arm[+a],
          t = Ka(o);
        Xa(o.n + " · Dano", t.dice, 1, t.extra);
      },
      crit: (a) => {
        let o = d().arm[+a],
          t = Ka(o);
        Xa(o.n + " · Crítico ×" + t.mult, t.dice, t.mult, t.extra);
      },
    });
  })();
  ee({
    cat: (e, a) => {
      (le({ catQ: "" }), le({ catSub: "" }), os(a || "all"));
    },
    cattab: (e, a) => {
      if (a === k().catG) return;
      (os(a),
        (v("#dlg .dlg-body").scrollTop = 0),
        nexEnterList(v("#catList")),
        v("#dlg [data-a=cattab][aria-pressed=true]")?.focus({ preventScroll: !0 }));
    },
    catsub: (e, a) => {
      (le({ catSub: a || "" }), ct("catsub", k().catSub, "#catList", Gt));
    },
    catadd: (e, a, o) => {
      e = +e;
      let t, r;
      if (a === "arm") {
        let s = We[e];
        if (!s) return !1;
        ((t = "arm"),
          (r = {
            n: s[0],
            sk: s[7],
            dano: s[2].split("/")[0],
            crit: s[3],
            cat: s[1],
            alc: s[4],
            tipo: s[5],
            esp: s[6],
            desc: "",
            mun: s[8] || "Nenhuma",
            cap: s[9] || 0,
            carga: 0,
          }));
      } else {
        let s = se[a] && se[a][e];
        if (!s) return !1;
        ((t = "inv"), (r = { grupo: a, n: s[0], cat: s[1], esp: s[2], desc: a === "mun" ? "" : s[3] }));
        let i = Go(s[0]);
        (i != null && (r.usesMax = r.usesLeft = i),
          a === "mun" && Object.assign(r, { mun: s[0], qm: s[4], qmax: s[4] }));
      }
      if (!Fa(_a(d(), t, r))) return !1;
      if ((d()[t].push(r), D(), O(), o)) {
        let s = d()[t].filter((i) => i.n === r.n).length;
        (o.closest(".preview-card").classList.add("on"),
          (o.querySelector(".preview-count").textContent = "×" + s),
          foraDaOrdem() || So(`${r.n} · ${s} na ficha`));
      }
      return !0;
    },
    catmun: (e) => {
      let a = We[+e][8],
        o = se.mun.findIndex((r) => r[0] === a),
        t = k().catG;
      o < 0 || (J("catadd", o, "mun") !== !1 && os(t));
    },
    consumeItem: (e) => _r(Xs(d().inv[+e])),
    reload: (e) => _r(E1(d().arm[+e])),
    usar: (e) => _r(Zs(d().arm[+e], 1)),
    rajada: (e) => {
      let a = d().arm[+e];
      if (!a || !at("auto", a) || !Zs(a, 10)) return;
      (D(), O(["right"]));
      let o = Ka(a),
        t = o.dice.replace(/(\d*)d(\d+)/i, (r, s, i) => Number(s || 1) + 2 + "d" + i);
      Xa(a.n + " · Rajada", t, 1, o.extra);
    },
  });
  var vt = { tab: "cores", palette: !1 };
  document.addEventListener(
    "toggle",
    (e) => {
      e.target.matches?.("#dlg .cfg-fold") && (vt.palette = e.target.open);
    },
    !0,
  );
  (function () {
    ee({
      cfgtab: (a) => {
        if (vt.tab === a) return;
        let o = ["cores", "tela", "regras"],
          t = o.indexOf(a) > o.indexOf(vt.tab) ? 10 : -10;
        ((vt.tab = a), J("cfg"), (v("#dlg .dlg-body").scrollTop = 0));
        for (let r of document.querySelectorAll("#dlg[open] .cfg-tabs ~ *")) Oo(r, t);
      },
      cfg: () => {
        (i1(), Nr());
        let a = va(),
          o = d().customBars || Xo(),
          t = d().powers || {},
          r = d().bonusRes || { pv: 0, pe: 0, san: 0 },
          s = vt.tab || "cores",
          i = (f, Q, g, m) => `
      <button type="button" class="cp-item" data-a="cpick" data-i="${f.replace("data-", "")}:${Q}" data-l="${x(g)}" style="margin:0">
        <span class="cp-sw" data-sw="${f.replace("data-", "")}:${Q}" style="background:${m}"></span>
        <div class="cp-meta"><span>${g}</span><code data-hex="${Q}">${m}</code></div>
        <span class="cp-edit">&#9998;</span>
      </button>`,
          n = (f, Q, g) =>
            `<div class="seg">${g.map(([m, h]) => `<button type="button" class="seg-btn ${Q === m ? "on" : ""}" data-a="cfgset" aria-pressed="${Q === m}" data-i="${f}" data-l="${m}">${h}</button>`).join("")}</div>`,
          c = (f, Q, g) => `
      <button type="button" role="switch" aria-checked="${!!t[f]}" class="chk-pill ${t[f] ? "on" : ""}" data-a="togpwr" data-i="${f}">
        <span class="chk-txt"><b>${Q}</b><small>${g}</small></span>
        <i class="sw" aria-hidden="true"></i>
      </button>`,
          l = (f, Q, g, m, h, A) => `
      <div class="cfg-slider">
        <div><span>${g}</span><strong id="${Q}">${A}%</strong></div>
        <input type="range" class="op-range" aria-label="${x(g)}" id="${f}" min="${m}" max="${h}" value="${A}">
      </div>`,
          u = "";
        (s === "cores"
          ? (u = `
        <div class="cfg-card">
          <div class="cfg-card-hdr">
            <div class="cfg-sec-title">Tema</div>
            <span class="cfg-cur">${d().customColors ? "Personalizado" : ra[d().theme]?.label || ra[ta].label}</span>
          </div>
          <div class="theme-grid">
            ${Jn.map(
              ([f, Q]) =>
                `<b class="theme-grp">${f}</b>` +
                Q.map((g) => {
                  let m = ra[g];
                  return `
              <button type="button" class="theme-pill ${d().theme === g && !d().customColors ? "on" : ""}" style="--sw:${m.swatch}" data-a="settheme" aria-pressed="${d().theme === g && !d().customColors}" data-i="${g}">
                <span class="theme-swatch"></span>
                <span>${x(m.label)}</span>
              </button>`;
                }).join(""),
            ).join("")}
          </div>
        </div>

        <div class="cfg-card">
          <div class="cfg-card-hdr"><div class="cfg-sec-title">Meus temas</div></div>
          <div class="sv-theme-new">
            <input type="text" id="svThemeName" maxlength="24" placeholder="Nome do tema atual" autocomplete="off">
            <button type="button" class="mini-btn primary" data-a="savetheme">Salvar tema</button>
          </div>
          <div class="sv-theme-list">
            ${
              Ba().length
                ? Ba()
                    .map(
                      (f) => `
              <div class="sv-theme-row">
                <button type="button" class="theme-pill sv-theme-pill" style="--sw:${x(f.colors.accent)}" data-a="applysaved" data-i="${x(f.id)}">
                  <span class="theme-swatch"></span>
                  <span>${x(f.name)}</span>
                </button>
                <button type="button" class="mini-btn danger sv-theme-del" data-a="delsaved" data-i="${x(f.id)}" aria-label="Excluir tema">&times;</button>
              </div>`,
                    )
                    .join("")
                : ""
            }
          </div>
        </div>

        <details class="cfg-card cfg-fold" ${vt.palette ? "open" : ""}>
          <summary>
            <span class="cfg-sec-title">Cores personalizadas</span>
            <span class="cfg-chev">&#8964;</span>
          </summary>
          <div class="cfg-fold-body">
            <div class="color-group-lbl">Interface</div>
            <div class="color-custom-grid">
              ${i("data-cp", "accent", "Destaque", a.accent)}
              ${i("data-cp", "accentHi", "Brilho & Bordas", a.accentHi)}
              ${i("data-cp", "tabBg", "Abas Ativas", a.tabBg)}
              ${i("data-cp", "tabFg", "Texto da Aba Ativa", a.tabFg)}
            </div>
            <div class="color-group-lbl">Faixa das Abas</div>
            <div class="color-custom-grid">
              ${i("data-cp", "plate", "Cor da Faixa", a.plate)}
              ${i("data-cp", "line", "Traço da Faixa", a.line)}
            </div>
            <div class="color-group-lbl">Detalhes</div>
            <div class="color-custom-grid">
              ${i("data-cp", "muted", "Texto Secundário", a.muted)}
              ${i("data-cp", "border", "Bordas e Linhas", a.border)}
              ${i("data-cp", "avatar", "Retrato", a.avatar)}
              ${i("data-cp", "hexLine", "Contorno dos Atributos", a.hexLine)}
              ${i("data-cp", "hexFill", "Fundo dos Atributos", a.hexFill)}
            </div>
            <div class="color-group-lbl">Superfícies</div>
            <div class="color-custom-grid">
              ${i("data-cp", "bg", "Fundo da Tela", a.bg)}
              ${i("data-cp", "panelBase", "Painéis", a.panelBase)}
              ${i("data-cp", "text", "Texto", a.text)}
            </div>
            <div class="color-group-lbl">Barras</div>
            <div class="color-custom-grid">
              ${i("data-cbar", "pv", "Vida", o.pv)}
              ${i("data-cbar", "san", "Sanidade", o.san)}
              ${i("data-cbar", "pe", "Esforço", o.pe)}
            </div>
            <button type="button" class="mini-btn cfg-wide" data-a="resetcolors">Restaurar cores padrão</button>
          </div>
        </details>
      `)
          : s === "tela"
            ? (u = `
        <div class="cfg-card">
          <div class="cfg-card-hdr"><div class="cfg-sec-title">Exibição</div></div>
          <div class="cfg-field">
            <div class="cfg-lbl">Tamanho do texto</div>
            ${n("textSize", window.nexTxt(), [
              ["1", "Normal"],
              ["1.15", "Grande"],
              ["1.3", "Maior"],
            ])}
          </div>
          <div class="cfg-field">
            <div class="cfg-lbl">Layout da ficha</div>
            ${n("layoutMode", d().layoutMode || "auto", [
              ["auto", "Automático"],
              ["paisagem", "Paisagem"],
              ["retrato", "Retrato"],
            ])}
          </div>
          ${l("palpha", "palphaVal", "Transparência dos painéis", 30, 100, d().panelAlpha ?? 84)}
        </div>

        <div class="cfg-card">
          <div class="cfg-card-hdr"><div class="cfg-sec-title">Plano de fundo</div></div>
          <div class="bg-presets">
            <b class="theme-grp">Padrão</b>
            <button type="button" class="bg-sw ${d().bgStyle === "gradiente" || !d().bgStyle ? "on" : ""}" data-a="bgpreset" data-i="gradiente" title="Padrão (segue a cor do tema)" style="background:radial-gradient(circle at 12% 18%, var(--glow-1) 0%, transparent 60%), radial-gradient(circle at 90% 78%, var(--glow-2) 0%, transparent 60%), var(--bg)"><span>Padrão</span></button>
            ${d().bgImg ? `<button type="button" class="bg-sw bg-personalizado ${d().bgStyle === "imagem" ? "on" : ""}" data-a="bgpreset" data-i="imagem"><span>Minha imagem</span></button>` : ""}
            ${Kn.map(([f, Q]) => `<b class="theme-grp">${f}</b>` + Q.map(Zn).join("")).join("")}
          </div>
          <div class="cfg-row">
            <button type="button" class="mini-btn" style="flex:1;height:36px" data-a="uploadbg">${d().bgImg ? "Trocar imagem" : "Enviar imagem"}</button>
            ${d().bgImg ? '<button type="button" class="mini-btn danger" style="height:36px" data-a="clearbg">Remover</button>' : ""}
          </div>
          ${d().bgImg && d().bgStyle === "imagem" ? l("bgd", "bgdVal", "Escurecimento da imagem", 0, 85, d().bgDim ?? 35) : ""}
        </div>
      `)
            : (u = `
        <div class="cfg-card">
          <div class="cfg-card-hdr"><div class="cfg-sec-title">Recursos</div></div>
          <div class="cfg-field">
            <div class="cfg-lbl">Cálculo de PV, PE e Sanidade<small>${d().auto ? "Usa classe, trilha, origem e atributos." : "Você edita os máximos livremente."}</small></div>
            ${n("calc", d().auto ? "auto" : "manual", [
              ["auto", "Automático"],
              ["manual", "Manual"],
            ])}
          </div>
          <div class="cfg-field">
            <div class="cfg-lbl">Sobrevivendo ao Horror<small>${d().noSan ? "Pontos de Determinação (PD) no lugar de Sanidade." : "Sanidade e Esforço normais."}</small></div>
            ${n("san", d().noSan ? "pd" : "san", [
              ["san", "Padrão"],
              ["pd", "Sem Sanidade (PD)"],
            ])}
          </div>
          <div class="cfg-field">
            <div class="cfg-lbl">Poderes de bônus<small>Os poderes da ficha já contam no cálculo automático. Ative aqui apenas para aplicar o bônus sem o cartão.</small></div>
            ${c("sangueFerro", "Sangue de Ferro", "+2 PV por nível/NEX")}
            ${c("potencialAprimorado", "Potencial Aprimorado", "+1 PE por nível/NEX")}
          </div>
          <div class="cfg-field" style="margin-bottom:0">
            <div class="cfg-lbl">Bônus permanentes<small>Itens, maldições, idade…</small></div>
            <div class="bonus-3">
              <div><small>PV</small><input id="bpv" type="number" aria-label="Bônus de vida" value="${r.pv || 0}"></div>
              <div><small>PE</small><input id="bpe" type="number" aria-label="Bônus de esforço" value="${r.pe || 0}"></div>
              <div><small>${d().noSan ? "PD" : "SAN"}</small><input id="bsan" type="number" aria-label="${d().noSan ? "Bônus de determinação" : "Bônus de sanidade"}" value="${r.san || 0}"></div>
            </div>
          </div>
        </div>

        <div class="cfg-card">
          <div class="cfg-card-hdr"><div class="cfg-sec-title">Zerar valores atuais</div></div>
          <div class="zero-grid">
            <button type="button" class="mini-btn zero-pv" data-a="zero" data-i="pv">PV</button>
            <button type="button" class="mini-btn zero-san" data-a="zero" data-i="san">${d().noSan ? "PD" : "SAN"}</button>
            <button type="button" class="mini-btn zero-pe" data-a="zero" data-i="pe">PE</button>
            <button type="button" class="mini-btn danger zero-all" data-a="zero" data-i="all">Zerar os três</button>
          </div>
          <div class="cfg-danger">
            <button type="button" class="mini-btn danger cfg-wide" data-a="wipe">Restaurar ficha inicial</button>
          </div>
        </div>
      `),
          G(
            "Configurações",
            `
      <div class="cfg-tabs">
        <button type="button" class="cfg-tab-btn ${s === "cores" ? "on" : ""}" data-a="cfgtab" aria-pressed="${s === "cores"}" data-i="cores">Cores</button>
        <button type="button" class="cfg-tab-btn ${s === "tela" ? "on" : ""}" data-a="cfgtab" aria-pressed="${s === "tela"}" data-i="tela">Tela</button>
        <button type="button" class="cfg-tab-btn ${s === "regras" ? "on" : ""}" data-a="cfgtab" aria-pressed="${s === "regras"}" data-i="regras">Regras</button>
      </div>
      ${u}
    `,
            () => {
              (Nr(), (d().max = { ...Y() }), ia(!0));
            },
          ));
      },
      cfgset: (a, o) => {
        (Nr(),
          a === "textSize"
            ? window.nexTxt(o)
            : a === "layoutMode"
              ? (d().layoutMode = o)
              : a === "calc"
                ? (o === "manual" && d().auto && (d().max = { ...Y() }), (d().auto = o !== "manual"))
                : a === "san" && (d().noSan = o === "pd"),
          D(),
          O(),
          J("cfg"));
      },
      wipe: () =>
        G(
          "Restaurar ficha inicial?",
          Je(
            "Os dados deste personagem serão apagados e restaurados ao padrão inicial. As outras fichas permanecerão intactas.",
          ),
          () => {
            let a = d().id;
            (ia(!0), ue(Bo(!1)), (d().id = a));
          },
          { size: "sm", danger: !0, okLabel: "Restaurar" },
        ),
    });
  })();
  (function () {
    ee({
      bak: () => {
        let a = JSON.stringify(d());
        G(
          "Backup da ficha",
          `
    <div class="backup-files">
      <button type="button" class="slot-action-card" data-a="bakdl">Baixar ficha</button>
      <button type="button" class="slot-action-card" data-a="bakall">Baixar todas (${T.slots.length})</button>
    </div>
    <label>JSON da ficha · Cole outro conteúdo para restaurar.
      <textarea id="bk" rows="8">${x(a)}</textarea>
    </label>
  `,
          () => {
            try {
              let r = JSON.parse(v("#bk").value);
              if ((Uo(r), !window.validarFicha?.(r)))
                return (K("Ficha inválida. Nenhum dado foi alterado."), !1);
              let s = fa(r),
                i = d();
              return (
                (s.id = i.id),
                G(
                  "Substituir ficha?",
                  Je(
                    `A ficha “${x(i.personagem || "Agente sem nome")}” será substituída por “${x(s.personagem || "Agente sem nome")}”. Esta ação é permanente.`,
                  ),
                  () => {
                    if (d() !== i) return !1;
                    ue(s);
                  },
                  { size: "sm", danger: !0, okLabel: "Substituir ficha" },
                ),
                !1
              );
            } catch {
              return (K("JSON inválido. A ficha foi mantida."), !1);
            }
          },
          { okLabel: "Revisar restauração" },
        );
        let o = v("#bk"),
          t = v("#dlg [data-a=ok]");
        ((t.disabled = !0),
          (o.oninput = () => {
            t.disabled = !o.value.trim() || o.value === a;
          }));
      },
      bakdl: () => {
        Kt(d(), `ficha_${wd(d().personagem)}.json`);
      },
      bakall: () => {
        T.slots.length &&
          Kt({ activeId: T.activeId, slots: T.slots }, `arquivo_agentes_ordem_${T.slots.length}_slots.json`);
      },
    });
  })();
  (function () {
    (ee({ all: () => li(!1), only: () => li(!0), tab: td }),
      (() => {
        let a = null,
          o = null,
          t = 0,
          r = 0,
          s = 0,
          i = () => {
            (clearTimeout(a), (a = null), o && (o.classList.remove("holding"), (o = null)));
          };
        (document.addEventListener("pointerdown", (n) => {
          s = 0;
          let c = n.target.closest(
            '.res-bar[data-k] .res-step[data-a="dec"], .res-bar[data-k] .res-step[data-a="inc"]',
          );
          if (!c || (n.pointerType === "mouse" && n.button !== 0)) return;
          (i(), (o = c), (t = n.clientX), (r = n.clientY), c.classList.add("holding"));
          let l = c.dataset.i,
            u = c.dataset.a === "inc";
          a = setTimeout(() => {
            ((a = null),
              (o = null),
              (s = Date.now() + 500),
              navigator.vibrate && navigator.vibrate(40),
              u
                ? ((d().cur[l] = Math.max(Y()[l], +d().cur[l] || 0)),
                  l === "pv" && (d().morrendoPts = 0),
                  l === "san" && (d().insanoPts = 0),
                  D(),
                  O())
                : J("zero", l, null, null));
            let f = document.querySelector('.res-bar[data-k="' + l + '"]');
            if (f) {
              (f.classList.add("zeroed"), setTimeout(() => f.classList.remove("zeroed"), 500));
              let Q = f.querySelector('.res-step[data-a="' + (u ? "inc" : "dec") + '"]');
              Q && (Q.classList.add("done"), setTimeout(() => Q.classList.remove("done"), 500));
            }
          }, 600);
        }),
          document.addEventListener("pointermove", (n) => {
            a && Math.hypot(n.clientX - t, n.clientY - r) > 10 && i();
          }),
          ["pointerup", "pointercancel"].forEach((n) => document.addEventListener(n, i)),
          document.addEventListener(
            "click",
            (n) => {
              Date.now() < s && (n.stopPropagation(), n.preventDefault());
            },
            !0,
          ),
          document.addEventListener("contextmenu", (n) => {
            n.target.closest(".res-bar") && n.preventDefault();
          }));
      })());
  })();
  (function () {
    var a = null;
    (document.addEventListener("pointerdown", (s) => {
      let i = s.target.closest(".sk-dots");
      a = i && !i.contains(document.elementFromPoint(s.clientX, s.clientY)) ? i : null;
    }),
      document.addEventListener("click", (s) => {
        let i = s.target.closest("[data-a]");
        if (i && d1(i.dataset.a)) {
          if ((i === a && s.detail > 0) || (i.matches(".preview-item") && (i.disabled || s.detail > 1)))
            return;
          ([
            "psec",
            "tab",
            "train",
            "inc",
            "dec",
            "qroll",
            "rollcustom",
            "agentoptions",
            "fullscreen",
          ].includes(i.dataset.a) && zo(),
            J(i.dataset.a, i.dataset.i, i.dataset.l, i));
          return;
        }
        !s.target.closest(".csel") && !s.target.closest("#cselMenu") && oe();
      }),
      document.addEventListener("keydown", (s) => {
        if (s.target.matches?.('[data-a="defwin"]') && ["Enter", " "].includes(s.key)) {
          (s.preventDefault(), s.repeat || s.target.click());
          return;
        }
        if (oa) {
          let i = document.querySelector(`[data-csel="${oa}"] .csel-btn`),
            n = Vs();
          if (s.key === "Escape" || s.key === "Tab") {
            (s.key === "Escape" && s.preventDefault(), oe(), i?.focus({ preventScroll: !0 }));
            return;
          }
          if (
            ["ArrowUp", "ArrowDown", "Home", "End"].includes(s.key) &&
            (i === s.target || n.contains(s.target))
          ) {
            let c = Array.from(n.querySelectorAll(".csel-opt"));
            if (!c.length) return;
            s.preventDefault();
            let l = c.indexOf(n.contains(s.target) ? s.target : n.querySelector(".sel")),
              u =
                s.key === "Home"
                  ? 0
                  : s.key === "End"
                    ? c.length - 1
                    : (l + (s.key === "ArrowUp" ? -1 : 1) + c.length) % c.length;
            (c[u].focus({ preventScroll: !0 }), c[u].scrollIntoView({ block: "nearest" }));
            return;
          }
        }
        s.key === "Escape"
          ? oe()
          : (s.ctrlKey || s.metaKey) && s.key.toLowerCase() === "s" && (s.preventDefault(), xa());
      }),
      window.addEventListener(
        "scroll",
        (s) => {
          oa != null && s.target !== v("#cselMenu") && oe();
        },
        { capture: !0, passive: !0 },
      ),
      document.addEventListener("fullscreenchange", eo),
      document.addEventListener("webkitfullscreenchange", eo));
    var o = !1,
      t;
    function r() {
      ((o = !1), t && (requestAnimationFrame(t), (t = null)));
    }
    document.addEventListener(
      "pointerdown",
      (s) => {
        s.isPrimary && (o = !!s.target.closest("#app"));
      },
      !0,
    );
    for (let s of ["pointerup", "pointercancel"])
      document.addEventListener(
        s,
        (i) => {
          i.isPrimary && r();
        },
        !0,
      );
    (window.addEventListener("blur", r),
      document.addEventListener("change", (s) => {
        let i = s.target,
          n = i.dataset.k;
        if (n && (Zo(n, i.value), D(), !["personagem", "jogador"].includes(n))) {
          let c = d(),
            l = () => {
              c === d() && i.isConnected && v("#archive").hidden && O();
            };
          o ? (t = l) : requestAnimationFrame(l);
        }
      }),
      document.addEventListener("input", (s) => {
        let i = s.target;
        if (
          (i.dataset.k?.startsWith("attr.") && (i.dataset.digits = Math.min(4, i.value.length)),
          i.id === "bgd")
        ) {
          d().bgDim = Number(i.value);
          let n = v("#bgdVal");
          (n && (n.textContent = d().bgDim + "%"), ne());
        } else if (i.id === "palpha") {
          d().panelAlpha = Number(i.value);
          let n = v("#palphaVal");
          (n && (n.textContent = d().panelAlpha + "%"), ne());
        } else if (i.dataset.cp) {
          (d().customColors || (d().customColors = Ko()), (d().customColors[i.dataset.cp] = i.value));
          let n = document.querySelector(`[data-hex="${i.dataset.cp}"]`);
          (n && (n.textContent = i.value), D(), ne());
        } else if (i.dataset.cbar) {
          (d().customBars || (d().customBars = Xo()), (d().customBars[i.dataset.cbar] = i.value));
          let n = document.querySelector(`[data-hex="${i.dataset.cbar}"]`);
          n && (n.textContent = i.value);
          let c = i.dataset.cbar === "pv" ? "#prevPv" : i.dataset.cbar === "san" ? "#prevSan" : "#prevPe",
            l = v(c);
          (l && (l.style.background = i.value), D(), ne());
        }
      }));
  })();
  hn(O);
  r1(oo);
  w1();
  var Il = Nd(),
    B = {
      ready: Il,
      showArchive: to,
      agents: () => T.slots,
      resourceSummary: qi,
      classSummary: Ci,
      limits: Y,
      progressLabel: $d,
      openAgent: (e) => J("slotload", e),
      newAgent: () => J("slotnew", "blank"),
      importFile: () => J("slotimp"),
      importCode: is,
      flush: xa,
      fresh() {
        return { activeId: "", slots: [] };
      },
      switchTo(e, a) {
        (ia(!1), xa(), Ua(), T.switchAccount(e, a), ue(Va()), ne(), to());
      },
      snapshot() {
        return (Yo(), structuredClone({ activeId: T.activeId, slots: T.slots, deleted: [...T.deleted] }));
      },
      copyFrom(e) {
        ia(!1);
        let a = e.slots.map((o) => ({ ...fa(o), id: ye(), ts: Date.now() }));
        return a.length ? (ue(T.prependSlots(a)), ne(), T.persist(), to(), a.length) : 0;
      },
      blockSheetDialog() {
        (oe(), v("#dlg").open && v("#dlg").close());
      },
    };
  var Mo = [
      [
        "Antes da missão",
        "Início",
        "O mestre descreve uma cena. Você diz o que seu personagem tenta fazer. Quando houver dúvida sobre o resultado, o mestre pode pedir um teste.",
        "Pergunte ao mestre qual é o NEX inicial, a patente e quais regras a mesa usa. Na tela inicial, <b>Criar personagem</b> abre uma ficha em branco. Você também pode criar uma ao terminar este guia.",
        "Vamos criar Helena, uma investigadora que procura o irmão desaparecido. A mesa começa com NEX 5% e patente Recruta.",
      ],
      [
        "Quem é seu agente?",
        "Agente",
        "Em <b>Jogador</b>, escreva seu nome ou apelido. Em <b>Personagem</b>, coloque o nome do agente. Pense em uma motivação e em algo que ele teme.",
        "A <b>Origem</b> representa sua vida antes do paranormal. Escolha uma e confira as perícias e o poder que ela concede. Você vai usá-los nas próximas etapas.",
        "Helena escolhe Investigador. Sua origem concede Investigação, Percepção e o poder Faro para Pistas.",
      ],
      [
        "Classe, NEX e trilha",
        "Agente",
        "NEX é o nível de exposição paranormal. A ficha começa em <b>Sem classe</b>, com <b>0%</b>. Se a aventura começa em 0%, confirme com o mestre se deve usar Mundano.",
        "Para jogar como agente, escolha <b>Combatente</b> para lutar, <b>Especialista</b> para resolver problemas ou <b>Ocultista</b> para usar rituais. Depois ajuste o NEX. Nessas classes, escolha uma <b>Trilha</b> a partir de 10%.",
        "Helena escolhe Especialista. O NEX passa para 5%. Por enquanto, ela fica sem trilha.",
      ],
      [
        "Distribua os atributos",
        "Agente",
        "Toque nos números para editar. <b>AGI</b> mede agilidade e precisão, <b>FOR</b> mede força, <b>INT</b> ajuda a investigar, <b>PRE</b> representa presença e <b>VIG</b> mede resistência física.",
        "Na criação padrão de um agente de NEX 5%, comece com 1 em cada atributo e distribua mais 4 pontos. O limite inicial é 3. Você pode reduzir um atributo a 0 para ganhar mais 1 ponto.",
        "Helena investe 2 pontos em INT, 1 em AGI e 1 em PRE. Fica com INT 3, AGI 2, PRE 2, FOR 1 e VIG 1.",
      ],
      [
        "Escolha as perícias",
        "Perícias",
        "Abra <b>Todas as perícias</b>. Confira os treinos da origem e da classe. Toque na estrela da linha para mudar o grau. Treinado soma 5, Veterano soma 10 e Expert soma 15. Respeite os graus liberados pelo seu NEX.",
        "Na criação padrão, Especialista escolhe 7 + INT perícias. Combatente escolhe Luta ou Pontaria, Fortitude ou Reflexos e mais 1 + INT. Ocultista recebe Ocultismo e Vontade e escolhe mais 3 + INT.",
        "Além das duas perícias da origem, Helena escolhe 10 pela classe. Ela inclui Tecnologia e Medicina. Confira o total antes de preencher bônus extras.",
      ],
      [
        "Confira seus recursos",
        "Agente",
        "<b>Vida (PV)</b> indica quanto dano você suporta. <b>Sanidade (SAN)</b> acompanha o desgaste mental. <b>Esforço (PE)</b> é gasto em habilidades e rituais.",
        "Confira os máximos depois de definir classe, NEX e atributos. Com o cálculo automático ativo, a ficha recalcula esses valores. Durante a sessão, use os controles das barras para ajustar o valor atual.",
        "Se Helena tem 5 PE e gasta 1 PE para procurar pistas, deve ficar com 4. Confira a barra antes de descontar o custo manualmente.",
      ],
      [
        "Equipe seu agente",
        "Combate",
        "No celular, abra <b>Rituais &amp; Ações</b> e depois <b>Combate</b>. Ajuste a patente ao lado de Carga. Se ainda não entrou na Ordem, selecione <b>Nenhum</b>. Só a carga conta. As demais patentes limitam os itens por categoria.",
        "Em <b>Armas</b> e <b>Inventário</b>, toque em <b>Catálogo</b>. A seta mostra os detalhes. Toque no nome para adicionar. Confira a proficiência, a munição, os espaços ocupados, a Defesa e os limites de categoria.",
        "Helena leva uma lanterna tática e uma faca. Antes de sair, ela confere se a carga cabe na mochila e se sabe usar a arma.",
      ],
      [
        "Poderes e rituais",
        "Habilidades e Rituais",
        "Em <b>Habilidades</b>, confira os poderes de origem, classe e trilha. Abra <b>Catálogo</b> para ver os requisitos. Só adicione poderes quando uma regra permitir a escolha.",
        "Se você conhece rituais, abra <b>Rituais → Grimório</b>. Filtre por círculo ou elemento e toque no nome para adicionar. Confira o custo em PE, a execução, o alcance e os componentes necessários.",
        "Helena confere Faro para Pistas. Como não aprendeu nenhum ritual, deixa o Grimório de lado.",
      ],
      [
        "Faça seu primeiro teste",
        "Perícias",
        "Quando o mestre pedir um teste, toque nos dados abaixo do nome da perícia. Role um d20 por ponto do atributo e use o maior resultado. Com atributo 0, role dois d20 e use o menor.",
        "Some o bônus da perícia ao dado escolhido. Se o total alcançar a dificuldade (DT), você consegue. A ficha já inclui o bônus na rolagem.",
        "Para investigar uma porta, Helena rola 3d20 com INT 3. Saem 4, 12 e 8. Com Investigação treinada, o total é 12 + 5 = 17. Ela supera a DT 15 e encontra uma marca na fechadura.",
      ],
      [
        "Revise e guarde a ficha",
        "Anotações",
        "Em <b>Anotações → Adicionar</b>, dê um título à nota, escreva e toque em <b>Salvar</b>. Registre pistas, contatos e objetivos. Use <b>Fixar</b> para destacar a pista mais importante.",
        "Revise origem, classe, NEX, atributos, treinos, recursos e carga. A ficha fica em <b>Minhas Fichas</b>. Como visitante, seus dados ficam neste navegador. Guarde uma cópia antes de limpar os dados do site.",
        "Helena fixa a nota “Quem tem a chave?” e combina com o grupo como seguir a pista. Agora crie seu próprio agente.",
      ],
    ],
    Vd = "nex.guia.parte",
    Zt = 0;
  try {
    let e = Number(sessionStorage.getItem(Vd));
    Number.isInteger(e) && Mo[e] && (Zt = e);
  } catch {}
  function Dd(e) {
    if (e === "indice")
      return (
        '<div class="guia indice">' +
        Mo.map(([c], l) =>
          U(
            "guia:" + l,
            "<b>" + String(l + 1).padStart(2, "0") + "</b>" + (l === 0 && Zt ? "Recomeçar" : c) + re("arrow"),
          ),
        ).join("") +
        "</div>"
      );
    let a = Number(e),
      o = Number.isInteger(a) && Mo[a] ? a : Zt;
    if (o !== Zt) {
      Zt = o;
      try {
        sessionStorage.setItem(Vd, String(o));
      } catch {}
    }
    let [t, r, s, i, n] = Mo[o];
    return `<div class="guia">
    <div class="guia-topo"><strong>Parte ${o + 1} de ${Mo.length}</strong>${U("guia:indice", re("menu") + "Índice")}</div>
    <div class="guia-progresso" aria-hidden="true">${Mo.map((c, l) => (l <= o ? "<i class=feito></i>" : "<i></i>")).join("")}</div>
    <small>${r}</small><h3>${t}</h3>
    <p>${s}</p><p>${i}</p>
    <aside><strong>Na prática</strong>${n}</aside>
    <div class="guia-nav">${o ? U("guia:" + (o - 1), "Anterior") : ""}
    ${o === Mo.length - 1 ? U("new", "Criar personagem", "primary") : U("guia:" + (o + 1), "Próxima" + re("arrow"), "primary")}</div>
  </div>`;
  }
  (function () {
    var a = (w) => document.querySelector(w),
      o = a("#portal"),
      t = a("#archive");
    o.innerHTML = Hi();
    var r = a("#panel");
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
      s = w.detail;
      let y = s.user?.id;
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
    var q = class extends Error {};
    function C(w, y) {
      let M = f("portal-guest") || {},
        z = { ...M, ...w };
      if (w.games) {
        let X = S(M);
        if (w.games.length === y.length + 1) z.games = [...X, w.games.at(-1)];
        else if (JSON.stringify(X) !== JSON.stringify(y)) throw new q();
      }
      return (Q("portal-guest", z), z);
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
        let M = S(),
          z = () => C(w, M);
        if (((y = navigator.locks ? await navigator.locks.request("portal-guest", z) : z()), l)) return;
      }
      ((i = y), p());
    }
    var S = (w = i) => (Array.isArray(w.games) ? w.games.filter((y) => y && typeof y.title == "string") : []);
    function $(w = -1) {
      !l && w < 0 && (i = f("portal-guest") || {});
      let y = S();
      P("Campanhas", Li(y, w, l));
      let M = a("#panel [name=title]");
      (w >= 0 && M.focus(),
        (M.oninput = () => {
          (M.removeAttribute("aria-invalid"), (a("#panel [role=alert]").textContent = ""));
        }),
        (a("#panel form").onsubmit = (z) => {
          z.preventDefault();
          let X = Object.fromEntries(new FormData(z.target));
          if (((X.title = X.title.trim()), !X.title)) {
            (M.setAttribute("aria-invalid", "true"),
              (a("#panel [role=alert]").textContent = "Informe o nome da campanha."),
              M.focus());
            return;
          }
          let R = y.slice();
          ((R[w < 0 ? y.length : w] = X),
            N({ games: R }, () => {
              $();
              let W = r.querySelectorAll(".campaign-list article"),
                de = W[w < 0 ? W.length - 1 : w];
              (de?.scrollIntoView({ block: "nearest" }),
                de?.querySelector("button")?.focus({ preventScroll: !0 }));
            }));
        }));
    }
    async function N(w, y) {
      let M = r.firstChild;
      if (M.getAttribute("aria-busy") === "true") return;
      M.setAttribute("aria-busy", "true");
      let z = r.querySelector('button.primary, [data-route^="remove:"]'),
        X = z?.textContent,
        R = r.querySelectorAll("form :enabled, .campaign-tools button:enabled, #fx:enabled");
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
          W instanceof q
            ? "As campanhas mudaram em outra aba. Confira a lista atualizada antes de tentar de novo."
            : "Não foi possível salvar. Verifique a conexão e recarregue para sincronizar."),
          de.scrollIntoView({ block: "nearest" }));
      }
    }
    // Conteúdo estático do rodapé. Nenhum dado de conta ou de ficha é interpolado.
    const revisao = '<p class="revisao">Última atualização em <time datetime="2026-12-24">24 de dezembro de 2026</time></p>';
    var L = {
      terms: [
        "Termos de uso",
        `<article class="texto-legal" aria-labelledby="panelTitle">
          ${revisao}
          <p>O Arquivos de Agentes é um projeto independente de fãs. Aqui você pode criar personagens, organizar fichas e consultar material de apoio para suas partidas de Ordem Paranormal RPG.</p>
          <h3>Usar o site e cuidar da conta</h3>
          <p>Você pode jogar como visitante ou entrar em uma conta para sincronizar fichas. Use um e-mail ao qual tenha acesso. Mantenha em segredo sua senha, os links de recuperação e as chaves dos backups.</p>
          <p>Se você for menor de idade, peça a um responsável para ler estes termos com você. Obtenha a autorização necessária antes de criar uma conta ou compartilhar dados pessoais.</p>
          <h3>Compartilhar uma ficha</h3>
          <p><strong>Quem tiver o código de uma ficha pública poderá ler e editar a ficha.</strong> Antes de torná-la pública, revise as anotações e as imagens. Para encerrar a colaboração, escolha “Privada” e confirme em “Aplicar privacidade”. As cópias já baixadas continuarão com quem as recebeu.</p>
          <p>Se outra pessoa compartilhou uma ficha com você, combine as alterações com ela. Não divulgue o código nem repasse o conteúdo sem autorização.</p>
          <h3>Conteúdo e autoria</h3>
          <p>Você mantém os direitos que tiver sobre suas criações. Ao enviar conteúdo, autoriza o site a armazená-lo, exibi-lo, sincronizá-lo e compartilhá-lo conforme os recursos e as opções que escolher.</p>
          <p>Use apenas textos e imagens que tenha permissão para utilizar. Ordem Paranormal RPG é uma criação de Cellbit. Os direitos sobre as obras, marcas e ilustrações de terceiros continuam com seus respectivos titulares.</p>
          <h3>Convivência e moderação</h3>
          <p>Não use o site para assediar pessoas, expor dados alheios, distribuir conteúdo ilegal, acessar contas ou fichas sem permissão ou prejudicar o serviço. A equipe pode analisar denúncias e restringir o acesso em caso de abuso. Para denunciar uma ficha pública, use “Denunciar ficha pública” em “Minha conta”, quando disponível.</p>
          <h3>Salvamento e disponibilidade</h3>
          <p>Falhas de conexão, manutenção, limites de armazenamento e edições simultâneas podem interromper o salvamento. Confira a sincronização antes de sair e exporte uma cópia em JSON antes de limpar o navegador ou trocar de aparelho.</p>
          <h3>Atualizações e privacidade</h3>
          <p>Consulte a data no início deste texto para identificar a versão atual. Estes termos preservam os direitos garantidos pela legislação aplicável.</p>
          <p><a href="#privacidade">Ler a Política de Privacidade</a></p>
        </article>`,
      ],
      privacy: [
        "Política de privacidade",
        `<article class="texto-legal" aria-labelledby="panelTitle">
          ${revisao}
          <p><strong>Mesmo sem conta, sua ficha pode ter um backup na nuvem.</strong> Veja o que fica no aparelho, o que vai para o servidor e quem pode acessar cada cópia.</p>
          <h3>Como visitante</h3>
          <p>O navegador guarda fichas, preferências, itens da biblioteca pessoal e a ordem dos acessos recentes. Com os backups ativos, criar, salvar ou exportar uma ficha pode enviar automaticamente uma cópia ao Supabase. O backup começa privado.</p>
          <h3>Ao entrar na conta</h3>
          <p>O Supabase processa e-mail, senha e dados de sessão para autenticar você e recuperar o acesso. O site usa o nome de jogador e, se você escolher, nome de exibição e foto de perfil. Fichas, imagens, anotações, preferências e dados de campanhas que você salvar na conta podem ser sincronizados entre dispositivos.</p>
          <p>O navegador também guarda dados de sessão e rascunhos. Em aparelhos compartilhados, saia da conta e proteja o perfil do navegador.</p>
          <h3>Código e chave do proprietário</h3>
          <p>Para abrir um backup privado em outro aparelho, guarde o código e a chave do proprietário separadamente. O navegador guarda a chave fora da ficha. Ela não acompanha o arquivo JSON. Quem tiver o código e a chave pode controlar o backup.</p>
          <p><strong>Ficha pública significa acesso para leitura e edição por qualquer pessoa com o código.</strong> Isso inclui fotos e anotações. Voltar ao modo privado impede novos acessos apenas pelo código, sem apagar cópias já baixadas.</p>
          <h3>Hospedagem e segurança</h3>
          <p>O GitHub Pages entrega as páginas do site. O Supabase oferece autenticação, banco de dados e backups. Esses serviços podem processar endereço IP, data, hora e informações do navegador, inclusive fora do Brasil, para operar e proteger o serviço.</p>
          <p>A equipe usa registros de acesso, sincronização e denúncias para investigar falhas e abusos. O painel de administração exige permissões específicas, segundo fator e justificativa para consultar o conteúdo de uma ficha privada.</p>
          <p>Para entender como cada serviço trata seus dados, consulte as políticas de privacidade do <a href="https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">GitHub</a> e do <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">Supabase</a>.</p>
          <h3>Por quanto tempo ficam os dados?</h3>
          <p>Os dados locais podem permanecer até você ou o navegador removê-los. Limpar o navegador pode apagar fichas locais e chaves, mas não apaga os backups no servidor. Exporte suas fichas e guarde as chaves antes de limpar os dados.</p>
          <p>O backup por código mantém até 50 versões recentes por ficha. Ao excluir uma ficha da conta, uma cópia pode permanecer para recuperação. A exclusão local, a exclusão da conta e a remoção de um backup por código são operações distintas.</p>
          <h3>Dados de crianças e adolescentes</h3>
          <p>Se você for menor de idade, peça ajuda a um responsável antes de incluir fotos ou informações pessoais. Prefira um apelido e evite colocar nome completo, escola, endereço ou telefone nas fichas. Responsáveis também podem solicitar a revisão ou a remoção de dados.</p>
          <h3>Seus direitos e como pedir ajuda</h3>
          <p>Nos termos da Lei Geral de Proteção de Dados (LGPD), você pode pedir confirmação do tratamento, acesso, correção, informações sobre compartilhamento e, quando aplicável, portabilidade, bloqueio ou exclusão dos dados. Também pode revogar o consentimento quando ele for a base do tratamento.</p>
          <p>Para baixar suas fichas, use “Minha conta” e “Exportar fichas da conta” ou faça um backup em JSON pelo menu da ficha.</p>
          <p>Para falar com a equipe sobre seus dados, use “Reportar problema” no rodapé apenas para solicitar um canal privado de atendimento.</p>
          <p><strong>Os relatos no GitHub são públicos.</strong> Não publique e-mail, senha, códigos, chaves, arquivos de ficha ou capturas com dados pessoais.</p>
          <p><a href="#termos">Ler os Termos de Uso</a></p>
        </article>`,
      ],
      credits: [
        "Créditos",
        "Ordem Paranormal RPG é uma criação de Cellbit. Arquivos de Agentes é um projeto independente de fãs.",
      ],
    };
    // Os links diretos abrem o mesmo diálogo usado pelos botões do rodapé.
    function documentoDaURL() {
      if (location.hash === "#privacidade") return "privacy";
      if (location.hash === "#termos") return "terms";
    }
    function abrirDocumento() {
      const id = documentoDaURL();
      if (id && !o.hidden) {
        P(...L[id]);
        r.scrollTop = 0;
      } else if (!id && r.open && r.querySelector(".texto-legal")) {
        r.close();
      }
    }
    B.ready.then(abrirDocumento);
    addEventListener("hashchange", abrirDocumento);
    r.addEventListener("close", () => {
      if (!r.open && documentoDaURL() && r.querySelector(".texto-legal"))
        history.replaceState(history.state, "", location.pathname + location.search);
    });
    ((o.onclick = (w) => {
      let y = w.target.closest("[data-route]")?.dataset.route;
      if (!y) return;
      let [M, z] = y.split(":");
      if (M === "guia") {
        P("Como jogar", Dd(z));
        let X = r.querySelector(".guia h3") || r.querySelector("#panelTitle");
        ((X.tabIndex = -1), X.focus({ preventScroll: !0 }));
        return;
      }
      if (M === "close" && r.matches(Or)) return ba(r);
      if (
        (M !== "audio" && M !== "remove" && r.close(),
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
      else if (M === "menu")
        P(
          "Menu",
          Cs +
            U("audio", m(!0), "menu-sound") +
            (!l && s.status?.settings.signup ? U("signup", "Criar conta") : ""),
        );
      else if (M === "news")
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
      else if (M === "games") $();
      else if (M === "edit") $(+z);
      else if (M === "delete" && S()[z])
        (P("Excluir campanha", _i(S()[z], z)), a("#panel [data-route=games]").focus());
      else if (M === "remove") N({ games: S().filter((X, R) => R !== +z) }, () => $());
      else if (M === "privacy" || M === "terms") {
        const hash = M === "privacy" ? "#privacidade" : "#termos";
        history.replaceState(history.state, "", hash);
        abrirDocumento();
      } else if (L[M]) P(...L[M]);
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
    let r = () => e("save", { expected_version: a, archive_data: t });
    if (!a || !o) return r();
    let s = Vl(o, t);
    if (!s) return { version: a };
    if (s.order.every((i) => s.updates[i]?.set.id === i) || JSON.stringify(s).length > 55e5) return r();
    try {
      return await e("delta", { expected_version: a, changes: s });
    } catch (i) {
      if (i?.code !== "PGRST202") throw i;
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
                      ? "O servidor recusou a senha. Confira os requisitos de segurança da conta."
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
              ...(j
                ? { inputMode: "numeric", pattern: "[0-9]{8,128}", title: "Use pelo menos 8 dígitos." }
                : {}),
            }),
            bt = R("div");
          ((bt.className = "op-password"), (Pa.id = "op-password"));
          Pa.placeholder = j ? "Pelo menos 8 dígitos" : "Sua senha";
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
            let qe = R("small", "Enviaremos um link de confirmação por e-mail.");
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
              if (j && (!playerName || !/^[0-9]{8,128}$/.test(Pa.value)))
                return F("Informe o nome e uma senha de pelo menos 8 dígitos.");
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
})();
