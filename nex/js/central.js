(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) =>
    function __init() {
      if (err) throw err[0];
      try {
        return (fn && (res = (0, fn[__getOwnPropNames(fn)[0]])((fn = 0))), res);
      } catch (e) {
        throw ((err = [e]), e);
      }
    };
  var __export = (target, all) => {
    for (var name in all) __defProp(target, name, { get: all[name], enumerable: true });
  };

  // account-config.js
  var authConfig;
  var init_account_config = __esm({
    "../../tmp/portable-QCv2NJ/account-config.js"() {
      authConfig = {
        url: "https://odwnsrppcdyedcbivdcy.supabase.co",
        key: "sb_publishable_Y6LVGArmBTjGNyx7fVTjeQ_hM6K4Sng",
      };
    },
  });

  // dev/ui.js
  function feedback(message, error = false) {
    const node = $("#feedback");
    node.textContent = message;
    node.className = error ? "error" : "";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (node.textContent = ""), 5500);
  }
  function showError(err) {
    const msg = err.message || "Falha de conex\xE3o";
    if ($("#drawer")?.open) {
      $("#drawer .error").textContent = msg;
      $("#drawer .error").scrollIntoView({ block: "nearest" });
    } else feedback(msg, true);
  }
  async function rpc(op, p = {}) {
    const { data, error } = await db.rpc("op_dev", { op, p });
    if (error?.code === "42501") {
      if (op !== "open") location.replace("?painel=dev");
      throw Error("Acesso restrito. Verifique seu cargo, sess\xE3o e segundo fator.");
    }
    if (error) throw Error("Falha ao consultar a central. Verifique a conex\xE3o e a migra\xE7\xE3o SQL.");
    if (data?.error) throw Error(data.error);
    return data;
  }
  function dialog(title, body) {
    const dlg = $("#drawer");
    dlg.innerHTML = `<div class="row"><h2>${escape(title)}</h2><button title="Fechar" type="button" data-close>${icon("close")}</button></div><div class="error" role="alert"></div>${body}`;
    dlg.querySelector("[data-close]").onclick = () => dlg.close();
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    return dlg;
  }
  function field(label, key, value = "", type = "text", extra = "") {
    const val = escape(value);
    const el =
      type === "textarea"
        ? `<textarea name="${key}" ${extra}>${val}</textarea>`
        : type === "checkbox"
          ? `<input type="checkbox" name="${key}" ${value ? "checked" : ""} ${extra}>`
          : `<input name="${key}" type="${type}" value="${type === "datetime-local" ? local(value) : val}" ${extra}>`;
    return type === "checkbox"
      ? `<label class="check">${el} ${label}</label>`
      : `<label>${label}${el}</label>`;
  }
  function select(label, key, options, value = "") {
    return `<label>${label}<select name="${key}">${Object.entries(options)
      .map(([k, v]) => `<option value="${escape(k)}" ${value === k ? "selected" : ""}>${escape(v)}</option>`)
      .join("")}</select></label>`;
  }
  function read(form) {
    const obj = Object.fromEntries(new FormData(form));
    for (const input of form.elements) {
      if (!input.name || input.disabled) continue;
      if (input.type === "checkbox") obj[input.name] = input.checked;
      if (input.type === "datetime-local")
        obj[input.name] = input.value ? new Date(input.value).toISOString() : null;
      if (input.type === "number") obj[input.name] = input.value === "" ? null : Number(input.value);
    }
    return obj;
  }
  function bind(el, event, fn) {
    el.addEventListener(event, async (e) => {
      if (event === "submit") e.preventDefault();
      const btn = e.submitter || e.target.closest("button");
      if (btn?.disabled) return;
      if ($("#drawer").open) $("#drawer .error").textContent = "";
      if (btn) {
        btn.disabled = true;
        btn.setAttribute("aria-busy", "true");
      }
      try {
        await fn(e);
      } catch (err) {
        showError(err);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.removeAttribute("aria-busy");
        }
      }
    });
  }
  function details(items) {
    return `<dl>${Object.entries(items)
      .map(([k, v]) => `<div><dt>${escape(k)}</dt><dd>${escape(v ?? "\u2014")}</dd></div>`)
      .join("")}</dl>`;
  }
  function saveFile(name, data) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  var db, $, me, can, tiers, states, escape, date, local, fmt, paths, icon, toastTimer;
  var init_ui = __esm({
    "../../tmp/portable-QCv2NJ/dev/ui.js"() {
      init_account_config();
      db = window.supabase.createClient(authConfig.url, authConfig.key, {
        auth: { flowType: "pkce", storageKey: "op-account-auth-v1" },
      });
      $ = (q) => document.querySelector(q);
      me = {};
      can = (id) => me.permissions?.includes(id);
      tiers = {
        dev: "DEV \xB7 Propriet\xE1rio",
        admin: "Administrador",
        moderator: "Moderador",
        support: "Suporte",
        user: "Usu\xE1rio",
      };
      states = { active: "Ativa", pending: "N\xE3o confirmada", banned: "Banida", suspended: "Suspensa" };
      escape = (v) =>
        String(v ?? "").replace(
          /[&<>"']/g,
          (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
        );
      date = (v) =>
        v ? new Date(v).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "\u2014";
      local = (v) =>
        v ? new Date(Date.parse(v) - new Date(v).getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : "";
      fmt = (n) => n.toLocaleString("pt-BR");
      paths = {
        home: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
        accounts:
          "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12.5 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 3a4 4 0 0 1 0 8M17 14q5 1 5 7",
        sheets: "M3 5h7l2 3h9v12H3zM3 11h18",
        online: "M2 12h5l3-8 4 16 3-8h5",
        plan: "M21 6a6 6 0 0 1-8 7l-8 8-3-3 8-8a6 6 0 0 1 8-7l-4 4 3 3z",
        news: "M3 10v5h5l12 5V4L8 10zM6 15l2 6h3l-2-6M8 10v5",
        stats: "M3 3v18h18M8 16v-4m5 4V6m5 10V9",
        audit: "M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2",
        roles: "M12 2 3 6v6q1 6 9 10 8-4 9-10V6zM8 12l3 3 5-6",
        settings: "M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4h4v4H8zM14 10h4v4h-4zM6 16h4v4H6z",
        menu: "M3 5h18M3 12h18M3 19h18",
        reload: "M20 9a8 8 0 1 0 0 6M20 3v6h-6",
        expand: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
        back: "M20 12H4m7-7-7 7 7 7",
        close: "m5 5 14 14M5 19 19 5",
        storage: "M3 5h18v6H3zM3 13h18v6H3zM6 8h2m-2 8h2",
        arrow: "M9 5l7 7-7 7",
        plus: "M12 4v16M4 12h16",
      };
      icon = (k) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
    },
  });

  // dev/transition.js
  var transition_exports = {};
  __export(transition_exports, {
    transitionalPanel: () => transitionalPanel,
  });
  async function transitionalPanel(offset = 0) {
    const { data, error } = await db.rpc("op_account_admin", {
      page_offset: offset,
    });
    if (error) throw Error("N\xE3o foi poss\xEDvel consultar a administra\xE7\xE3o. Atualize a p\xE1gina.");
    const panel = $("#gate section");
    panel.style.width = "min(100%, 740px)";
    panel.innerHTML = `<i class="seal"></i><small>ARQUIVOS DE AGENTES</small>
    <h1>Central DEV</h1>
    <p>As fun\xE7\xF5es avan\xE7adas aguardam a migra\xE7\xE3o do Supabase.</p>
    <h2>${data.maintenance ? "Site em manuten\xE7\xE3o" : "Site aberto"}</h2>
    <button id="change" class="primary">${data.maintenance ? "Reabrir site" : "Ativar manuten\xE7\xE3o"}</button>
    <p>${fmt(data.accounts)} contas confirmadas \xB7 ${fmt(data.signed_in)} com acesso registrado</p>
    <div class="scroll"><table><thead><tr><th>Conta</th><th>\xDAltimo login</th></tr></thead>
    <tbody>${data.users.map((u) => `<tr><td>${escape(u.email)}</td><td>${date(u.last_sign_in_at)}</td></tr>`).join("")}</tbody></table></div>
    <div class="actions"><button id="prev" ${offset ? "" : "disabled"}>Anterior</button>
    <button id="next" ${offset + 30 < data.accounts ? "" : "disabled"}>Pr\xF3xima</button>
    <button id="check">Atualizar</button><a href="?">Voltar ao site</a></div>`;
    bind($("#prev"), "click", () => transitionalPanel(offset - 30));
    bind($("#next"), "click", () => transitionalPanel(offset + 30));
    $("#check").onclick = () => location.reload();
    bind($("#change"), "click", async () => {
      if (!confirm(data.maintenance ? "Liberar o site para todos?" : "Pausar o acesso dos visitantes?"))
        return;
      const result = await db.rpc("op_account_maintenance", {
        new_state: !data.maintenance,
      });
      if (result.error) throw Error("Altera\xE7\xE3o recusada. Atualize a p\xE1gina.");
      location.reload();
    });
    if (!window.opTransitionTimer) {
      db.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT") location.replace("?");
      });
      window.opTransitionTimer = setInterval(async () => {
        const { data: state2 } = await db.rpc("op_account_status");
        if (state2 && (!state2.admin || state2.settings)) location.reload();
      }, 3e4);
      window.addEventListener("pagehide", () => clearInterval(window.opTransitionTimer), { once: true });
    }
  }
  var init_transition = __esm({
    "../../tmp/portable-QCv2NJ/dev/transition.js"() {
      init_ui();
    },
  });

  // dev/overview.js
  var overview_exports = {};
  __export(overview_exports, {
    render: () => render,
  });
  function card(label, value, more, i) {
    const go = can(i === "online" ? "accounts" : i);
    const tag = go ? "a" : "section";
    return `<${tag} class="panel metric" ${go ? 'href="#' + i + '"' : ""}><div class="row">${label}${icon(i)}</div><strong>${value}</strong><small>${more}</small></${tag}>`;
  }
  function graph(root, points) {
    const area = root.querySelector(".graph");
    const keys = /* @__PURE__ */ new Set([0, 1, 2]);
    area.innerHTML = `<div class="legend">${series.map((name, i) => `<button aria-pressed="true" style="--ink:${colors[i]}">${name}</button>`).join("")}</div>
 <div class="plot"></div><div class="ticks"></div><input aria-label="Explorar intervalo" type="range" min="0" max="${points.length - 1}" value="${points.length - 1}"><output></output>`;
    const plot = area.querySelector(".plot"),
      range = area.querySelector("input");
    function draw() {
      const top = Math.max(4, ...points.flatMap((p) => [...keys].map((i) => p[i + 1])));
      const max = Math.ceil(top / 4) * 4;
      const x = (i) => (points.length === 1 ? 500 : (i * 1e3) / (points.length - 1));
      const y = (v) => 208 - (v * 200) / max;
      plot.innerHTML = `<svg viewBox="0 0 1000 216" preserveAspectRatio="none" aria-hidden="true">
    ${[...keys]
      .map((k) => {
        const line = points.map((p, i) => x(i) + "," + y(p[k + 1])).join(" ");
        return `<polygon points="0,208 ${line} 1000,208" fill="${colors[k]}" opacity=".05"/>
      <polyline points="${line}" stroke="${colors[k]}" vector-effect="non-scaling-stroke" stroke-width="2" fill="none"/>`;
      })
      .join(
        "",
      )}</svg>${Array.from({ length: 5 }, (_, i) => `<span style="top:${y((i * max) / 4) / 2.16}%">${fmt((i * max) / 4)}</span>`).join("")}<i></i>`;
      update();
    }
    function update() {
      const row = points[+range.value];
      plot.querySelector("i").style.left =
        (points.length === 1 ? 50 : (range.value * 100) / (points.length - 1)) + "%";
      area.querySelector("output").innerHTML =
        `<time>${date(row[0])}</time>${[...keys].map((k) => `<span style="color:${colors[k]}">${series[k]} \xB7 ${fmt(row[k + 1])}</span>`).join("")}`;
    }
    range.oninput = update;
    plot.onpointermove = (e) => {
      range.value = Math.round(
        ((e.clientX - plot.getBoundingClientRect().left) / plot.clientWidth) * (points.length - 1),
      );
      update();
    };
    area.querySelectorAll("button").forEach(
      (b, k) =>
        (b.onclick = () => {
          if (keys.has(k)) {
            if (keys.size === 1) return;
            keys.delete(k);
          } else keys.add(k);
          b.setAttribute("aria-pressed", keys.has(k));
          draw();
        }),
    );
    const ticks = [.../* @__PURE__ */ new Set([0, Math.round((points.length - 1) / 2), points.length - 1])];
    area.querySelector(".ticks").innerHTML = ticks
      .map((i) => `<small>${date(points[i][0])}</small>`)
      .join("");
    draw();
  }
  async function render(root, key) {
    const reports = key === "stats";
    $("#tools").innerHTML =
      `<div class="period">${["24 h", "7 dias", "30 dias", "Personalizado"].map((t, i) => `<button data-days="${[1, 7, 30, 0][i]}">${t}</button>`).join("")}</div>`;
    root.innerHTML = `<form hidden class="filters">${field("De", "since", "", "datetime-local", "required")}${field("At\xE9", "until", "", "datetime-local", "required")}<button>Aplicar</button></form><div class="dashboard"></div>`;
    const custom = root.querySelector("form"),
      target = root.querySelector(".dashboard");
    let attempt = 0;
    async function load2(days, params) {
      const ticket = ++attempt;
      custom.hidden = days !== 0;
      for (const b of $("#tools").querySelectorAll("button"))
        b.setAttribute("aria-pressed", Number(b.dataset.days) === days);
      if (!days && !params) {
        target.innerHTML = "<p>Escolha o in\xEDcio e o fim do per\xEDodo de at\xE9 366 dias.</p>";
        custom.elements.since.focus();
        return;
      }
      if (
        params &&
        (params.until <= params.since || Date.parse(params.until) - Date.parse(params.since) > 366 * 864e5)
      )
        throw Error("Escolha um intervalo positivo de at\xE9 366 dias.");
      target.innerHTML = '<p class="loading">Calculando indicadores\u2026</p>';
      let data;
      try {
        data = await rpc("stats", params || { days });
      } catch {
        if (ticket !== attempt) return;
        target.textContent =
          "Indicadores indispon\xEDveis. Confira o per\xEDodo (at\xE9 366 dias) e sua conex\xE3o.";
        return;
      }
      if (!root.isConnected || ticket !== attempt) return;
      const total = data.slots + data.codes;
      target.innerHTML = `<div class="metrics">
    ${card("Contas", fmt(data.accounts), fmt(data.today) + " hoje \xB7 Bras\xEDlia", "accounts")}
    ${card("Usu\xE1rios online", fmt(data.online), "Ativos nos \xFAltimos 90 s", "online")}
    ${card("Fichas", fmt(total), fmt(data.public) + " p\xFAblicas \xB7 " + fmt(total - data.public) + " privadas", "sheets")}
    ${card("Armazenamento", (data.bytes / 1048576).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + " MiB", "Fichas, \xEDndices e c\xF3pias", "storage")}
   </div>
   <div class="split"><section class="panel"><div class="row"><h2>Movimenta\xE7\xE3o</h2><small>${days === 1 ? "\xDAltimas 24 horas" : days ? "\xDAltimos " + days + " dias" : date(params.since) + " \u2014 " + date(params.until)}</small></div><div class="graph"></div></section>
   <section class="panel health"><h2>Estado do sistema</h2>
    <div class="stamp">${icon("roles")}<b>${data.paused ? "Manuten\xE7\xE3o" : "Site aberto"}</b></div>
    <div class="row">Banco de dados <span class="good">Conectado</span></div>
    <div class="row">Servidor de c\xF3digos <span id="health">Verificando\u2026</span></div>
    <div class="row">Falhas de sincroniza\xE7\xE3o <b>${fmt(data.errors)}</b></div>
    ${can("maintenance") ? '<a href="#plan">Gerenciar manuten\xE7\xE3o ' + icon("arrow") + "</a>" : ""}</section></div>
   <div class="split lower"><section class="panel"><h2>Contas por situa\xE7\xE3o</h2>
    <div class="counts">${[
      ["Equipe administrativa", data.staff],
      ["Suspensas", data.suspended],
      ["Banidas", data.banned],
    ]
      .map(([name, value]) => `<div><strong>${fmt(value)}</strong>${name}</div>`)
      .join("")}</div>
   </section><section class="panel"><h2>Origem das fichas</h2>
   <div class="row">Contas <b>${fmt(data.slots)}</b></div><div class="row">Por c\xF3digo <b>${fmt(data.codes)}</b></div>
   <div class="row">Recuper\xE1veis <b>${fmt(data.deleted)}</b></div></section></div>
   <p class="hint">Cada c\xF3pia por c\xF3digo \xE9 um registro independente. Fichas locais ficam fora dos totais. Acessos contam retornos autenticados ap\xF3s 90 s de aus\xEAncia. O hist\xF3rico de acessos e de novas fichas de conta come\xE7a na instala\xE7\xE3o da central.</p>`;
      graph(root, data.chart);
      if (reports) {
        target.insertAdjacentHTML(
          "beforeend",
          `<section class="panel"><div class="row"><h2>Dados do per\xEDodo</h2><button>Exportar JSON</button></div>
     <div class="scroll"><table><thead><tr><th>In\xEDcio do intervalo</th><th>Cadastros</th><th>Acessos</th><th>Fichas</th></tr></thead>
     <tbody>${data.chart.map(([d, ...values]) => `<tr><td>${date(d)}</td>${values.map((x) => `<td>${fmt(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>`,
        );
        target.lastElementChild.querySelector("button").onclick = () =>
          saveFile("estatisticas.json", { colunas: ["In\xEDcio", ...series], ...data });
      }
      const status = target.querySelector("#health");
      try {
        const res = await fetch(authConfig.url + "/functions/v1/fichas/healthz", {
          cache: "no-store",
          signal: AbortSignal.timeout(7e3),
        });
        if (!res.ok || !(await res.json()).ok) throw Error();
        status.className = "good";
        status.textContent = "Operacional";
      } catch {
        status.textContent = "Sem resposta";
      }
    }
    for (const b of $("#tools").querySelectorAll("button"))
      bind(b, "click", () => load2(Number(b.dataset.days)));
    bind(custom, "submit", () => load2(0, read(custom)));
    await load2(7);
  }
  var series, colors;
  var init_overview = __esm({
    "../../tmp/portable-QCv2NJ/dev/overview.js"() {
      init_ui();
      init_account_config();
      series = ["Cadastros", "Acessos", "Fichas"];
      colors = ["var(--accent-hi)", "#81d9ba", "#eac17f"];
    },
  });

  // dev/lists.js
  var lists_exports = {};
  __export(lists_exports, {
    render: () => render2,
    table: () => table,
  });
  function account(u) {
    return [
      `<b>${escape(u.name)}</b><small>${escape(u.email)}</small><code>${escape(u.id)}</code>`,
      tiers[u.tier],
      date(u.created_at),
      date(
        Date.parse(u.seen) > Date.parse(u.last_sign_in_at) || !u.last_sign_in_at ? u.seen : u.last_sign_in_at,
      ),
      u.sheets,
      presence(u),
      states[u.state],
    ];
  }
  function sheet(s) {
    return [
      `<b>${escape(s.title || "Sem t\xEDtulo")}</b><small>${escape(s.code || "Conta")}</small>`,
      `${escape(s.owner_name || "Por chave")}<code>${escape(s.owner_id)}</code>`,
      s.shared ? "P\xFAblica" : "Privada",
      date(s.created),
      date(s.updated),
      s.removed ? "Exclu\xEDda" : s.sync_error ? "Falha de sincroniza\xE7\xE3o" : "\u2014",
    ];
  }
  function log(a) {
    return [
      date(a.stamp),
      `<code>${escape(a.actor || "Sistema")}</code>`,
      escape(labels[a.action] || a.action),
      `<code>${escape(a.target)}</code>`,
      a.result === "OK"
        ? '<span class="good">Sucesso</span>'
        : '<span class="error">Falha \xB7 ' + escape(a.result) + "</span>",
      escape(a.reason),
    ];
  }
  async function table(root, key, params, row, action) {
    let page = 0,
      token = 0;
    async function load2() {
      const ticket = ++token;
      root.innerHTML = '<p class="loading">Carregando registros\u2026</p>';
      let data;
      try {
        data = await rpc(key, { ...params, offset: page * 25 });
      } catch (err) {
        root.textContent = err.message;
        return;
      }
      if (ticket !== token || !root.isConnected) return;
      if (page && !data.rows.length) {
        page--;
        return load2();
      }
      root.innerHTML = `<div class="scroll"><table><thead><tr>${columns[key].map((label) => `<th>${label}</th>`).join("")}${action ? "<th>A\xE7\xF5es</th>" : ""}</tr></thead>
   <tbody>${data.rows
     .map(
       (r, i) =>
         `<tr>${row(r)
           .map((c, j) => `<td data-label="${columns[key][j]}">${c}</td>`)
           .join("")}${action ? `<td><button data-index="${i}">Abrir</button></td>` : ""}</tr>`,
     )
     .join("")}</tbody></table></div>
   ${data.total ? "" : "<p>Nenhum registro encontrado.</p>"}
   <div class="pager"><span>${data.total} registros \xB7 P\xE1gina ${page + 1}</span><button ${page ? "" : "disabled"}>Anterior</button><button ${data.total > (page + 1) * 25 ? "" : "disabled"}>Pr\xF3xima</button></div>`;
      if (page) root.scrollIntoView({ block: "start" });
      const [back, next] = root.querySelectorAll(".pager button");
      back.onclick = () => {
        root.scrollIntoView({ block: "start" });
        page--;
        load2();
      };
      next.onclick = () => {
        page++;
        load2();
      };
      for (const b of root.querySelectorAll("[data-index]"))
        bind(b, "click", () => action(data.rows[b.dataset.index], load2));
    }
    await load2();
  }
  function showUser(u, reload) {
    const allowed = me.priority > u.priority;
    const choices = Object.fromEntries(
      tierList.filter((r, i) => 5 - i < me.priority).map((r) => [r, tiers[r]]),
    );
    const actions = {
      assign: select("Novo cargo", "tier", {
        "": "Escolha outro cargo",
        ...Object.fromEntries(Object.entries(choices).filter(([tier]) => tier !== u.tier)),
      }),
      suspend: field("Suspender at\xE9", "until", "", "datetime-local", "required"),
      ban: "",
      release: "",
      warn: field("Mensagem", "body", "", "textarea", 'required maxlength="2000"'),
      reset: "",
      sessions: "",
      delete: field(
        "Digite EXCLUIR seguido de espa\xE7o e do UUID da conta",
        "confirm",
        "",
        "text",
        'required autocomplete="off"',
      ),
    };
    const visible2 = Object.keys(actions).filter(
      (k) =>
        allowed &&
        can(["suspend", "release", "ban"].includes(k) ? "moderate" : k) &&
        (k !== "assign" || u.state !== "pending") &&
        (!["ban", "suspend"].includes(k) || u.state !== "banned") &&
        (k !== "release" || ["banned", "suspended"].includes(u.state)) &&
        (k !== "reset" || u.state === "active"),
    );
    const dlg = dialog(
      u.name,
      details({
        ID: u.id,
        ...(u.email && { "E-mail": u.email }),
        Cargo: tiers[u.tier],
        Situação: states[u.state],
        "Fim da suspens\xE3o": u.state === "suspended" ? date(u.banned_until) : "\u2014",
        Cadastro: date(u.created_at),
        "\xDAltimo login": date(u.last_sign_in_at),
        "\xDAltima presen\xE7a": date(u.seen),
        Fichas: u.sheets,
        "Falha de sincroniza\xE7\xE3o": date(u.sync_error),
      }) +
        `<div class="actions">${can("audit") ? '<button id="history">Hist\xF3rico da conta</button>' : ""}
 ${visible2.map((k) => `<button data-op="${k}" class="${["delete", "ban"].includes(k) ? "danger" : ""}">${labels[k]}</button>`).join("")}</div><div id="operation"></div>`,
    );
    if (can("audit"))
      $("#history").onclick = () => {
        dlg.close();
        sessionStorage.setItem("op-history", u.id);
        location.hash = "audit";
      };
    for (const b of dlg.querySelectorAll("[data-op]"))
      b.onclick = () => {
        const op = b.dataset.op;
        dlg.querySelector(".error").textContent = "";
        const hint = {
          delete: "A conta e o acesso ser\xE3o apagados. O arquivo ficar\xE1 em cust\xF3dia restrita.",
          ban: "Bloqueio permanente at\xE9 libera\xE7\xE3o manual.",
          reset: "O Supabase enviar\xE1 um link para o e-mail da conta.",
          assign: "A altera\xE7\xE3o encerrar\xE1 todas as sess\xF5es da conta.",
        };
        $("#operation").innerHTML =
          `<form><h3>${labels[op]}</h3>${hint[op] ? `<p>${hint[op]}</p>` : ""}${actions[op]}<button class="primary">Confirmar</button></form>`;
        $("#operation").scrollIntoView({ block: "nearest" });
        bind($("#operation form"), "submit", async ({ target }) => {
          const p = read(target);
          if (op === "assign" && (!p.tier || p.tier === u.tier))
            throw Error("Selecione um cargo diferente do atual.");
          if (
            op === "suspend" &&
            !(Date.parse(p.until) > Date.now() && Date.parse(p.until) <= Date.now() + 365 * 864e5)
          )
            throw Error("Escolha uma data futura em at\xE9 365 dias.");
          if (op === "delete" && p.confirm !== "EXCLUIR " + u.id)
            throw Error("A confirma\xE7\xE3o n\xE3o corresponde \xE0 conta.");
          if (!confirm(labels[op] + " para " + (u.email || u.id) + "?")) return;
          const answer = await rpc(op, { id: u.id, ...p });
          if (op === "reset") {
            const client = window.supabase.createClient(authConfig.url, authConfig.key, {
              auth: {
                flowType: "implicit",
                storageKey: "op-recovery-request",
                persistSession: false,
                autoRefreshToken: false,
                detectSessionInUrl: false,
              },
            });
            const { error } = await client.auth.resetPasswordForEmail(answer.email, {
              redirectTo:
                location.protocol === "file:"
                  ? "https://arquivosdeagente.github.io/arquivosdeagentes/recuperar.html"
                  : new URL("?painel=recuperar", location.href).href,
            });
            if (error) throw Error("O Auth recusou o envio. Confira o SMTP e o limite de e-mails.");
          }
          dlg.close();
          feedback(op === "reset" ? "Solicita\xE7\xE3o aceita pelo Auth." : "Opera\xE7\xE3o conclu\xEDda.");
          await reload();
        });
      };
  }
  function showSheet(s, reload) {
    const dlg = dialog(
      s.title || "Sem t\xEDtulo",
      details({
        Registro: s.id,
        Proprietário: s.owner_id || "Chave independente",
        Código: s.code,
        Acesso: s.shared ? "P\xFAblica" : "Privada",
        Criação: date(s.created),
        Alteração: date(s.updated),
        Exclusão: date(s.removed),
        "Falha de sincroniza\xE7\xE3o": date(s.sync_error),
      }) +
        (s.shared || can("private")
          ? `<form>${s.shared ? "" : field("Justificativa do acesso excepcional", "reason", "", "textarea", 'required minlength="12" maxlength="500"')}
   <button>Consultar dados da ficha e registrar acesso</button></form><div id="sheet"></div>`
          : "<p>Leitura privada restrita.</p>") +
        (s.recoverable && can("restore") ? '<button id="restore">Recuperar como nova ficha</button>' : ""),
    );
    if (dlg.querySelector("form"))
      bind(dlg.querySelector("form"), "submit", async ({ target }) => {
        if (!s.shared && !confirm("Confirmar acesso excepcional registrado?")) return;
        $("#sheet").innerHTML = details(await rpc("inspect", { id: s.id, ...read(target) }));
      });
    if ($("#restore"))
      bind($("#restore"), "click", async () => {
        if (!confirm("Adicionar a c\xF3pia \xE0 conta sem substituir os originais?")) return;
        await rpc("restore", { id: s.id });
        dlg.close();
        feedback("Ficha recuperada.");
        await reload();
      });
  }
  function showReport(r, reload) {
    const dlg = dialog(
      "Den\xFAncia \xB7 " + r.code,
      details({
        Data: date(r.stamp),
        Motivo: r.reason,
        Resultado: { dismiss: "Arquivada", hide: "Tornada privada" }[r.resolution] || "Aberta",
      }) +
        (r.resolution
          ? ""
          : '<div class="actions"><button data-act="dismiss">Arquivar</button><button data-act="hide">Tornar privada</button></div>'),
    );
    for (const b of dlg.querySelectorAll("[data-act]"))
      bind(b, "click", async () => {
        if (!confirm(b.textContent + " e encerrar den\xFAncia?")) return;
        await rpc("resolve", { id: r.id, decision: b.dataset.act });
        dlg.close();
        feedback("Den\xFAncia encerrada.");
        await reload();
      });
  }
  async function render2(root, key) {
    const online = key === "online";
    if (online) key = "accounts";
    const accounts = key === "accounts",
      audit = key === "audit";
    const filter = accounts
      ? { ...tiers, ...states, online: "Online", offline: "Offline" }
      : audit
        ? { error: "Falhas", ...labels }
        : { public: "P\xFAblicas", private: "Privadas", removed: "Recuper\xE1veis", error: "Erro na conta" };
    const sort = accounts
      ? {
          "": "Cadastro recente",
          old: "Cadastro antigo",
          access: "\xDAltimo acesso",
          name: "Nome",
          sheets: "Mais fichas",
        }
      : { "": "Altera\xE7\xE3o recente", created: "Cria\xE7\xE3o recente", name: "Nome" };
    const query = audit ? sessionStorage.getItem("op-history") || "" : "";
    if (audit) sessionStorage.removeItem("op-history");
    root.innerHTML = `<section class="panel"><form class="filters">
 ${field(accounts ? "Nome, ID" + (can("email") ? " ou e-mail" : "") : audit ? "Respons\xE1vel, a\xE7\xE3o ou alvo" : "Ficha, propriet\xE1rio ou c\xF3digo", "q", query, "search", 'maxlength="140"')}
 ${online ? "" : select("Filtro", "filter", { "": "Todos", ...filter })}
 ${audit ? field("De", "since", "", "datetime-local") + field("At\xE9", "until", "", "datetime-local") : select("Ordem", "sort", sort)}
 <button class="primary">Pesquisar</button><button type="button" id="clear-search">Limpar filtros</button></form><div id="records"></div></section>`;
    const form = root.querySelector("form");
    function currentFilters() {
      const params = read(form);
      if (params.since && params.until && params.until <= params.since)
        throw Error("O fim do per\xEDodo precisa ser posterior ao in\xEDcio.");
      if (online) params.filter = "online";
      return params;
    }
    function search() {
      const params = currentFilters();
      const dest = document.createElement("div");
      root.querySelector("#records").replaceChildren(dest);
      return table(
        dest,
        key,
        params,
        accounts ? account : audit ? log : sheet,
        accounts ? showUser : audit ? null : showSheet,
      );
    }
    bind(form, "submit", search);
    bind(form.querySelector("#clear-search"), "click", () => {
      form.reset();
      form.elements.q.value = "";
      form.elements.q.focus();
      return search();
    });
    bind(form, "change", (e) => {
      if (e.target.tagName === "SELECT" || (e.target.type === "search" && !e.target.value)) return search();
    });
    if (audit && can("export")) {
      $("#tools").innerHTML = "<button>Exportar registros filtrados</button>";
      bind($("#tools button"), "click", async () => {
        const filter2 = currentFilters();
        if (!confirm("Baixar o hist\xF3rico filtrado em JSON? Proteja os dados pessoais.")) return;
        const first = await rpc("export", filter2),
          records = first.rows;
        for (let i = 25; i < first.total; i += 25) {
          const batch = await rpc("audit", { ...filter2, ceiling: first.rows[0].id, offset: i });
          records.push(...batch.rows);
        }
        saveFile("historico.json", records);
      });
    }
    if (key === "sheets") {
      if (can("stats")) {
        const d = await rpc("stats");
        root.insertAdjacentHTML(
          "afterbegin",
          `<p>${d.slots + d.codes} registros \xB7 ${d.public} p\xFAblicos \xB7 ${d.deleted} recuper\xE1veis \xB7 ${d.errors} contas com falha</p>`,
        );
      }
      if (can("reports")) {
        root.insertAdjacentHTML(
          "beforeend",
          '<section class="panel"><h2>Den\xFAncias de fichas p\xFAblicas</h2><div id="reports"></div></section>',
        );
        await table(
          root.querySelector("#reports"),
          "reports",
          {},
          (r) => [
            escape(r.code),
            date(r.stamp),
            escape(r.reason),
            escape({ dismiss: "Arquivada", hide: "Tornada privada" }[r.resolution] || "Aberta"),
          ],
          async (r, reload) =>
            showReport(r, async () => {
              await reload();
              await search();
            }),
        );
      }
    }
    await search();
  }
  var labels, presence, tierList, columns;
  var init_lists = __esm({
    "../../tmp/portable-QCv2NJ/dev/lists.js"() {
      init_ui();
      init_account_config();
      labels = {
        "maintenance.on": "Bloqueio ativado",
        "maintenance.off": "Bloqueio encerrado",
        open: "Acesso administrativo",
        assign: "Altera\xE7\xE3o de cargo",
        permissions: "Permiss\xF5es",
        sessions: "Encerramento de sess\xF5es",
        suspend: "Suspens\xE3o",
        ban: "Banimento",
        release: "Libera\xE7\xE3o",
        warn: "Aviso individual",
        reset: "Solicita\xE7\xE3o de redefini\xE7\xE3o",
        delete: "Exclus\xE3o de conta",
        inspect: "Consulta de ficha",
        restore: "Recupera\xE7\xE3o",
        schedule: "Manuten\xE7\xE3o",
        reopen: "Reabertura",
        edit_skill: "Editar habilidade",
        reset_skill: "Restaurar habilidade",
        configure: "Configura\xE7\xF5es",
        publish: "Comunicado",
        cancel: "Cancelamento",
        report: "Den\xFAncia",
        resolve: "Modera\xE7\xE3o",
        export: "Exporta\xE7\xE3o",
        "account.sync": "Sincroniza\xE7\xE3o de conta",
        "backup.sync": "Backup por c\xF3digo",
        "sheet.delete": "Exclus\xE3o de ficha",
        "sheet.recovered": "Ficha recuperada",
      };
      presence = (u) => (u.online ? '<span class="good">Online</span>' : "Offline");
      tierList = Object.keys(tiers);
      columns = {
        accounts: [
          "Conta",
          "Cargo",
          "Cadastro",
          "\xDAltimo acesso",
          "Fichas",
          "Presen\xE7a",
          "Situa\xE7\xE3o",
        ],
        sheets: ["Ficha", "Propriet\xE1rio", "Acesso", "Cria\xE7\xE3o", "Altera\xE7\xE3o", "Ocorr\xEAncia"],
        audit: ["Data e hora", "Respons\xE1vel", "A\xE7\xE3o", "Alvo", "Resultado", "Detalhes"],
        reports: ["C\xF3digo", "Data", "Motivo", "Resultado"],
        news: ["Comunicado", "In\xEDcio", "Fim", "Destinat\xE1rio", "Estado"],
      };
    },
  });

  // public-state.js
  function text(tag, value, cls = "") {
    return Object.assign(document.createElement(tag), { textContent: value, className: cls });
  }
  function maintenanceView(plan = {}, feedback2 = "") {
    const box = text("section", "", "op-pause");
    const end = plan.ends || plan.eta;
    box.append(
      text("i", "", "op-seal"),
      text("strong", "ARQUIVOS DE AGENTES"),
      text("small", "SISTEMA TEMPORARIAMENTE INDISPON\xCDVEL"),
      text("h1", plan.title || "Sistema em manuten\xE7\xE3o"),
      text("p", plan.body || "O acesso aos arquivos est\xE1 temporariamente interrompido."),
    );
    if (plan.reason) box.append(text("p", plan.reason, "op-reason"));
    if (plan.progress != null) {
      box.append(
        Object.assign(text("progress", ""), { max: 100, value: plan.progress }),
        text("small", plan.progress + "% conclu\xEDdo"),
      );
    }
    if (end) {
      box.append(
        text(
          "p",
          (plan.ends ? "Reabertura programada para " : "Previs\xE3o de retorno em ") +
            new Date(end).toLocaleString("pt-BR"),
        ),
      );
      if (plan.countdown) {
        let tick = function () {
          const s = Math.max(0, Math.ceil((Date.parse(end) - Date.now()) / 1e3));
          clock.textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
            .map((n) => String(n).padStart(2, "0"))
            .join(":");
          if (s)
            setTimeout(() => {
              if (clock.isConnected) tick();
            }, 1e3);
        };
        const clock = text("time", "");
        box.append(clock);
        tick();
      }
    }
    if (feedback2) box.append(text("small", feedback2));
    return box;
  }
  function noticeView(n, close) {
    const box = text("section", "", "op-message op-" + n.mode);
    box.append(text("strong", n.title), text("p", n.body));
    if (close) box.append(Object.assign(text("button", "Dispensar"), { onclick: close, type: "button" }));
    return box;
  }
  var init_public_state = __esm({
    "../../tmp/portable-QCv2NJ/public-state.js"() {},
  });

  // dev/controls.js
  var controls_exports = {};
  __export(controls_exports, {
    render: () => render3,
  });
  function security(root, roles, reload) {
    root.innerHTML = `<section class="panel"><h2>Autentica\xE7\xE3o multifator</h2>
 <p class="good">Sess\xE3o verificada \xB7 ${tiers[me.tier]}</p>
 <p>O banco exige um segundo fator e uma sess\xE3o v\xE1lida para todas as a\xE7\xF5es da central.</p>
 ${roles.length ? "<p>As a\xE7\xF5es sobre contas e fichas dependem da consulta correspondente. Redefini\xE7\xE3o exige acesso ao e-mail, exporta\xE7\xE3o exige hist\xF3rico e manuten\xE7\xE3o exige acesso durante a pausa.</p>" : ""}</section>`;
    for (const r of roles) {
      const editable = r.priority < 5;
      root.insertAdjacentHTML(
        "beforeend",
        `<form class="panel"><h2>${tiers[r.name]}</h2>
   ${r.name === "user" ? "<p>Conta convencional, sem privil\xE9gios administrativos.</p>" : ""}
   <div class="grid">${r.allowed.map((k) => field(caps[k], k, r.permissions.includes(k), "checkbox", editable ? "" : "disabled")).join("")}</div>
   ${editable ? "<button>Salvar permiss\xF5es</button>" : ""}</form>`,
      );
      if (editable)
        bind(root.lastElementChild, "submit", async ({ target }) => {
          if (!confirm("Alterar permiss\xF5es de todo o cargo " + tiers[r.name] + "?")) return;
          const chosen = read(target);
          const grants = Object.keys(chosen).filter((k) => chosen[k]);
          await rpc("permissions", { id: r.name, grants });
          feedback("Permiss\xF5es atualizadas.");
        });
    }
  }
  function settings(root, s, reload) {
    root.innerHTML = `<form class="panel"><h2>Regras de acesso</h2><div class="grid">
 ${field("Permitir novos cadastros", "signup", s.signup, "checkbox")}
 ${field("Compartilhamento p\xFAblico por c\xF3digo", "sharing", s.sharing, "checkbox")}
 ${field("Gravar backups por c\xF3digo e guardar fichas exclu\xEDdas", "backups", s.backups, "checkbox")}
 ${field("Receber den\xFAncias", "reports", s.reports, "checkbox")}
 ${field("Diagn\xF3stico experimental na conta", "experimental", s.experimental, "checkbox")}
 </div>
 <p>O salvamento normal da conta continua ativo. Reduzir o limite impede novas fichas e preserva as existentes.</p>
 <div class="grid">${field("Fichas por conta", "maximum", s.maximum, "number", 'min="1" max="500" required')}
 ${field("Vers\xE3o do site", "version", s.version, "text", 'maxlength="60"')}</div>
 ${field("Mensagem de boas-vindas", "welcome", s.welcome, "textarea", 'maxlength="500"')}
 <div class="actions"><button class="primary">Salvar configura\xE7\xF5es</button>
 ${can("maintenance") ? '<a href="#plan">Prefer\xEAncias de manuten\xE7\xE3o</a>' : ""}</div></form>`;
    bind(root.querySelector("form"), "submit", async ({ target }) => {
      if (!confirm("Aplicar as novas regras ao site?")) return;
      await rpc("configure", read(target));
      feedback("Configura\xE7\xF5es salvas.");
      reload();
    });
  }
  function preview(n, plan) {
    const dlg = dialog("Pr\xE9via \xB7 sem publica\xE7\xE3o", '<div class="op-preview"></div>');
    dlg.querySelector(".op-preview").append(plan ? maintenanceView(n) : noticeView(n));
  }
  function state(n) {
    return n.cancelled
      ? "Cancelado"
      : Date.parse(n.starts) > Date.now()
        ? "Agendado"
        : Date.parse(n.ends) <= Date.now()
          ? "Expirado"
          : "Publicado";
  }
  function recipientPicker(form) {
    const { recipient, kind } = form.elements;
    const search = form.querySelector("#find-account");
    const selected = form.querySelector("#recipient-name");
    function update() {
      const individual = kind.value === "individual";
      recipient.required = individual;
      recipient.disabled = !individual;
      form.querySelector("#recipient-box").hidden = !individual;
    }
    kind.onchange = update;
    recipient.oninput = () => {
      selected.textContent = "";
    };
    update();
    if (!search) return;
    bind(search, "click", () => {
      const dlg = dialog(
        "Escolher destinat\xE1rio",
        `<form class="filters">
      ${field(can("email") ? "Nome, e-mail ou ID" : "Nome ou ID", "q", "", "search", 'required maxlength="140"')}
      <button>Buscar</button></form><div id="matches" aria-live="polite"></div>`,
      );
      const matches = dlg.querySelector("#matches");
      dlg.querySelector("input").focus();
      bind(dlg.querySelector("form"), "submit", async ({ target }) => {
        const q = read(target).q.trim();
        if (!q) return;
        matches.textContent = "Buscando contas\u2026";
        const { rows, total } = await rpc("accounts", { q }).catch((err) => {
          matches.textContent = "";
          throw err;
        });
        const users = rows.filter((u) => u.priority < me.priority);
        matches.textContent =
          total > 25
            ? "Refine a busca para ver outros resultados."
            : users.length
              ? ""
              : "Nenhuma conta de cargo inferior encontrada.";
        for (const user of users) {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = [user.name, user.email, user.id].filter(Boolean).join(" \xB7 ");
          b.onclick = () => {
            recipient.value = user.id;
            selected.textContent = [user.name, user.email].filter(Boolean).join(" \xB7 ");
            dlg.close();
          };
          matches.append(b);
        }
      });
    });
  }
  function publicationTiming(form, isPlan, s) {
    const { timing, starts, ends, eta, advance, body, title, returnMode, countdown } = form.elements;
    const save = form.querySelector("button[type=submit]");
    const summary = form.querySelector("#time-summary");
    const scheduled = () => timing.value === "later";
    function refresh() {
      starts.disabled = !scheduled();
      starts.required = scheduled();
      starts.parentElement.hidden = starts.disabled;
      if (advance) {
        advance.disabled = !scheduled();
        advance.parentElement.hidden = advance.disabled;
        for (const [input, mode] of [
          [ends, "auto"],
          [eta, "estimate"],
        ]) {
          input.disabled = returnMode.value !== mode;
          input.required = !input.disabled;
          input.parentElement.hidden = input.disabled;
        }
        countdown.disabled = returnMode.value === "manual";
        countdown.parentElement.hidden = countdown.disabled;
      }
      const action = isPlan
        ? scheduled()
          ? "Agendar manuten\xE7\xE3o"
          : s.paused
            ? "Salvar altera\xE7\xF5es"
            : "Ativar manuten\xE7\xE3o agora"
        : scheduled()
          ? "Agendar comunicado"
          : "Publicar agora";
      save.textContent = action;
      const start = scheduled() ? (starts.value ? date(starts.value) : "escolha uma data futura") : "agora";
      const finish =
        !ends.disabled && ends.value
          ? date(ends.value)
          : isPlan
            ? returnMode.value === "auto"
              ? "escolha uma data"
              : "manual"
            : "sem expira\xE7\xE3o";
      summary.textContent =
        (isPlan ? "Bloqueio" : "Publica\xE7\xE3o") +
        " \xB7 " +
        start +
        "   /   " +
        (isPlan ? "Reabertura" : "Fim") +
        " \xB7 " +
        finish +
        (isPlan && !eta.disabled && eta.value ? " \xB7 Previs\xE3o " + date(eta.value) : "");
    }
    form.addEventListener("input", refresh);
    timing.onchange = refresh;
    refresh();
    return () => {
      const p = read(form);
      delete p.timing;
      p.title = p.title.trim();
      p.body = p.body.trim();
      if (isPlan) {
        p.advance = scheduled() && advance.checked;
        delete p.returnMode;
        p.countdown = !countdown.disabled && countdown.checked;
        p.eta = eta.disabled ? null : p.eta;
        p.ends = ends.disabled ? null : p.ends;
        if (!scheduled() && s.paused) p.starts = s.starts;
      }
      const now = Date.now();
      const start = scheduled() ? Date.parse(p.starts) : now;
      const invalid = (input, msg) => {
        input.setCustomValidity(msg);
        input.reportValidity();
        input.setCustomValidity("");
        return null;
      };
      if (!p.title) return invalid(title, "Informe um t\xEDtulo.");
      if (!p.body) return invalid(body, "Escreva a mensagem.");
      if (scheduled() && !(start > now))
        return invalid(starts, "Escolha um hor\xE1rio futuro ou selecione a op\xE7\xE3o imediata.");
      if (p.ends && Date.parse(p.ends) <= start)
        return invalid(ends, "O t\xE9rmino deve ser posterior ao in\xEDcio e ao hor\xE1rio atual.");
      if (p.eta && Date.parse(p.eta) <= start)
        return invalid(eta, "A previs\xE3o deve ser posterior ao in\xEDcio e ao hor\xE1rio atual.");
      if (!form.reportValidity()) return null;
      return p;
    };
  }
  async function publication(root, isPlan, s, reload) {
    const active = s.enabled;
    const later = active && !s.paused;
    const phase = s.paused ? "Em manuten\xE7\xE3o" : later ? "Manuten\xE7\xE3o agendada" : "Site aberto";
    const info = s.paused
      ? s.ends
        ? "Reabertura em " + date(s.ends)
        : "Reabertura manual"
      : later
        ? "In\xEDcio em " + date(s.starts)
        : "Nenhum bloqueio programado";
    root.innerHTML = `<form class="panel"><div class="row"><div><h2>${isPlan ? phase : "Novo comunicado"}</h2>
 ${isPlan ? "<small>" + info + "</small>" : ""}</div>
 ${isPlan && active ? '<button id="stop" class="primary stop" type="button">' + (s.paused ? "Reabrir site" : "Cancelar agenda") + "</button>" : ""}</div>
 ${
   isPlan
     ? ""
     : `<div class="grid">${select("Categoria", "kind", Object.fromEntries(Object.entries(kinds).filter(([k]) => k !== "scheduled")))}
 ${select("Formato", "mode", modes)}</div><div id="recipient-box" hidden>
 <div class="filters">${field("ID da conta destinat\xE1ria", "recipient", "", "text", 'maxlength="36" pattern="[a-fA-F0-9]{8}(-[a-fA-F0-9]{4}){3}-[a-fA-F0-9]{12}" title="Informe o UUID completo da conta"')}
 ${can("accounts") ? '<button type="button" id="find-account">Buscar conta</button>' : ""}</div><small id="recipient-name"></small></div>`
 }
 ${field("T\xEDtulo", "title", s.title ?? (isPlan ? "Sistema em manuten\xE7\xE3o" : ""), "text", 'maxlength="120" required')}
 ${field("Mensagem", "body", s.body ?? (isPlan ? "O acesso aos arquivos foi temporariamente interrompido para atualiza\xE7\xE3o do sistema." : ""), "textarea", 'required maxlength="2000"')}
 ${isPlan ? field("Motivo p\xFAblico", "reason", s.reason, "text", 'maxlength="500"') : ""}
 <div class="grid">${select("Quando", "timing", { now: isPlan ? (s.paused ? "Manter bloqueio" : "Ativar agora") : "Publicar agora", later: "Agendar para depois" }, later ? "later" : "now")}
 ${field("Data e hora de in\xEDcio", "starts", later ? s.starts : null, "datetime-local")}
 ${isPlan ? select("Reabertura", "returnMode", { manual: "Manual", auto: "Autom\xE1tica", estimate: "Manual com previs\xE3o" }, active && s.ends ? "auto" : active && s.eta ? "estimate" : "manual") : ""}
 ${field(isPlan ? "Reabertura autom\xE1tica" : "Expira\xE7\xE3o", "ends", active ? s.ends : null, "datetime-local")}
 ${
   isPlan
     ? field("Previs\xE3o sem reabertura autom\xE1tica", "eta", active ? s.eta : null, "datetime-local") +
       field(
         "Progresso (%) \xB7 vazio para ocultar",
         "progress",
         s.progress ?? "",
         "number",
         'min="0" max="100"',
       )
     : ""
 }</div>
 <p class="hint">Hor\xE1rio local \xB7 ${escape(Intl.DateTimeFormat().resolvedOptions().timeZone)}. ${isPlan ? "Apenas a reabertura autom\xE1tica libera o site no hor\xE1rio informado." : ""}</p>
 ${isPlan ? field("Exibir contagem regressiva", "countdown", s.countdown ?? true, "checkbox") + field("Avisar com anteced\xEAncia ao agendar", "advance", s.advance ?? true, "checkbox") : ""}
 <div class="schedule-summary" id="time-summary" aria-live="polite"></div><div class="actions"><button type="button" id="preview">Ver pr\xE9via</button><button type="submit" class="${isPlan && active ? "" : "primary"}">Salvar</button></div></form>`;
    const form = root.querySelector("form");
    if (!isPlan) recipientPicker(form);
    const payload = publicationTiming(form, isPlan, s);
    const assertCurrent = async () => {
      if (!isPlan) return;
      const latest = await rpc("plan");
      if (JSON.stringify(latest) === JSON.stringify(s)) return;
      throw Error(
        "A manuten\xE7\xE3o mudou desde a abertura da p\xE1gina. Atualize os dados antes de continuar.",
      );
    };
    if (root.querySelector("#stop"))
      bind(root.querySelector("#stop"), "click", async () => {
        if (!confirm("Desativar a manuten\xE7\xE3o e cancelar avisos autom\xE1ticos?")) return;
        await assertCurrent();
        await rpc("reopen");
        feedback("Manuten\xE7\xE3o desativada.");
        reload();
      });
    root.querySelector("#preview").onclick = () => {
      const p = payload();
      if (p) preview(p, isPlan);
    };
    bind(form, "submit", async () => {
      const p = payload();
      if (!p) return;
      const audience = isPlan ? "" : p.recipient ? " para " + p.recipient : " para todos";
      const when = form.elements.timing.value === "later" ? " em " + date(p.starts) : " agora";
      const question = isPlan
        ? form.elements.timing.value === "later"
          ? "Agendar bloqueio" + when + (s.paused ? " e liberar o site at\xE9 l\xE1" : "")
          : s.paused
            ? "Salvar a manuten\xE7\xE3o atual"
            : "Bloquear o site agora"
        : "Publicar \u201C" + p.title + "\u201D" + audience + when;
      if (!confirm(question + "?")) return;
      await assertCurrent();
      if (form.elements.timing.value === "later" && Date.parse(p.starts) <= Date.now())
        throw Error("O hor\xE1rio de in\xEDcio passou. Escolha um novo hor\xE1rio.");
      await rpc(isPlan ? "schedule" : "publish", p);
      feedback(isPlan ? "Manuten\xE7\xE3o salva." : "Publica\xE7\xE3o registrada.");
      reload();
    });
    if (!isPlan) {
      root.insertAdjacentHTML(
        "beforeend",
        '<section class="panel"><h2>Hist\xF3rico de comunicados</h2><div></div></section>',
      );
      await table(
        root.lastElementChild.lastElementChild,
        "news",
        {},
        (n) => [escape(n.title), date(n.starts), date(n.ends), escape(n.recipient || "Todos"), state(n)],
        (n, update) => {
          const dlg = dialog(
            n.title,
            details({
              Categoria: kinds[n.kind],
              Formato: modes[n.mode],
              Responsável: n.author,
              Mensagem: n.body,
            }) +
              (["Publicado", "Agendado"].includes(state(n))
                ? '<button id="cancel">Retirar comunicado</button>'
                : ""),
          );
          if (!n.recipient && n.kind !== "scheduled") {
            dlg.insertAdjacentHTML(
              "beforeend",
              `<form id="editNews">
            ${field("T\xEDtulo", "title", n.title, "text", 'required maxlength="120"')}
            <label>Mensagem<textarea name="body" required maxlength="2000">${escape(n.body)}</textarea></label>
            <label><input type="checkbox" name="pin" ${n.pinned ? "checked" : ""}> Destacar na p\xE1gina inicial</label>
            <button>Salvar altera\xE7\xF5es</button> <button type="button" id="deleteNews">Excluir publica\xE7\xE3o</button></form>`,
            );
            const form2 = $("#editNews");
            async function change(remove) {
              const { error } = await db.rpc("op_home_news", {
                item: n.id,
                heading: form2.elements.title.value,
                message: form2.elements.body.value,
                pin: form2.elements.pin.checked,
                remove_item: remove,
              });
              if (error) throw new Error("N\xE3o foi poss\xEDvel alterar a publica\xE7\xE3o.");
              dlg.close();
              update();
            }
            bind(form2, "submit", async (e) => {
              e.preventDefault();
              await change(false);
            });
            bind($("#deleteNews"), "click", async () => {
              if (confirm("Excluir definitivamente a publica\xE7\xE3o?")) await change(true);
            });
          }
          if ($("#cancel"))
            bind($("#cancel"), "click", async () => {
              if (!confirm("Retirar o comunicado?")) return;
              await rpc("cancel", { id: n.id });
              dlg.close();
              feedback("Comunicado retirado.");
              update();
            });
        },
      );
    }
  }
  async function render3(root, key, reload) {
    if (key === "roles") return security(root, can("permissions") ? await rpc("roles") : [], reload);
    if (key === "settings") return settings(root, await rpc("settings"), reload);
    return publication(root, key === "plan", key === "plan" ? await rpc("plan") : {}, reload);
  }
  var caps, kinds, modes;
  var init_controls = __esm({
    "../../tmp/portable-QCv2NJ/dev/controls.js"() {
      init_ui();
      init_public_state();
      init_lists();
      caps = {
        submit: "Denunciar fichas p\xFAblicas",
        stats: "Estat\xEDsticas",
        accounts: "Consultar contas",
        email: "Ver e pesquisar e-mails",
        moderate: "Suspender e banir",
        warn: "Avisos individuais",
        sessions: "Encerrar sess\xF5es",
        reset: "Solicitar redefini\xE7\xE3o de senha",
        delete: "Excluir contas",
        assign: "Alterar cargos inferiores",
        sheets: "Consultar fichas",
        private: "Acesso excepcional",
        restore: "Recuperar fichas",
        reports: "Moderar den\xFAncias",
        maintenance: "Administrar manuten\xE7\xE3o",
        bypass: "Entrar em manuten\xE7\xE3o",
        news: "Publicar comunicados",
        audit: "Consultar hist\xF3rico",
        export: "Exportar hist\xF3rico",
        settings: "Configurar site",
        permissions: "Gerenciar permiss\xF5es",
      };
      kinds = {
        global: "Aviso global",
        individual: "Aviso individual",
        news: "Novidades",
        update: "Atualiza\xE7\xE3o",
        fix: "Corre\xE7\xE3o de bugs",
        maintenance: "Manuten\xE7\xE3o",
        emergency: "Emerg\xEAncia",
        scheduled: "Manuten\xE7\xE3o programada",
      };
      modes = { banner: "Banner", toast: "Notifica\xE7\xE3o", modal: "Janela central" };
    },
  });

  // dev/main.js
  init_ui();
  var pages = {
    home: ["Vis\xE3o geral", "stats"],
    accounts: ["Gerenciamento de contas", "accounts"],
    sheets: ["Gerenciamento de fichas", "sheets"],
    online: ["Usu\xE1rios online", "accounts"],
    plan: ["Manuten\xE7\xE3o", "maintenance"],
    news: ["Comunicados", "news"],
    stats: ["Relat\xF3rios e estat\xEDsticas", "stats"],
    audit: ["Hist\xF3rico de atividades", "audit"],
    roles: ["Seguran\xE7a"],
    habilidades: ["Habilidades", "settings"],
    settings: ["Configura\xE7\xF5es", "settings"],
  };
  try {
    const palette = JSON.parse(sessionStorage.getItem("op-palette"));
    palette?.forEach((value, i) => {
      if (/^#[a-f0-9]{6}$/i.test(value))
        document.documentElement.style.setProperty(["--accent", "--accent-hi"][i], value);
    });
  } catch {}
  var sessionId;
  var revision = 0;
  function gate(message, html = "") {
    $("#gate").hidden = false;
    $("#shell").hidden = true;
    $("#gate section").innerHTML = `<i class="seal"></i><small>ACESSO RESTRITO</small><h1>Central DEV</h1>
 <p>${escape(message)}</p>${html}<a href="?">${icon("back")} Voltar ao site</a>`;
  }
  async function auth() {
    const {
      data: { session },
    } = await db.auth.getSession();
    if (!session)
      return gate(
        "Entre com sua conta administrativa para continuar.",
        '<a href="?#conta">Entrar na conta</a>',
      );
    sessionId = session.user.id;
    const { data: status, error } = await db.rpc("op_account_status");
    if (error)
      throw Error("Falha ao verificar sess\xE3o. Confira a conex\xE3o e a instala\xE7\xE3o da central.");
    if (!status.admin) return gate("Sua sess\xE3o n\xE3o tem acesso administrativo.");
    if (!status.settings) {
      const { transitionalPanel: transitionalPanel2 } = await Promise.resolve().then(
        () => (init_transition(), transition_exports),
      );
      return transitionalPanel2();
    }
    const { data: assurance, error: aalError } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aalError) throw Error("Falha na verifica\xE7\xE3o de seguran\xE7a.");
    if (assurance.currentLevel === "aal2") return enter();
    const { data, error: err } = await db.auth.mfa.listFactors();
    if (err) throw Error("N\xE3o foi poss\xEDvel consultar os autenticadores.");
    if (data.totp.length) return verify(data.totp);
    gate(
      "Ative a autentica\xE7\xE3o em duas etapas usando um aplicativo autenticador.",
      '<button class="primary" id="enroll">Configurar autenticador</button>',
    );
    bind($("#enroll"), "click", async () => {
      for (const f of data.all.filter(
        (f2) =>
          f2.factor_type === "totp" &&
          f2.status === "unverified" &&
          f2.friendly_name?.startsWith("Arquivos DEV"),
      ))
        await db.auth.mfa.unenroll({ factorId: f.id });
      const { data: factor, error: error2 } = await db.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Arquivos DEV " + Date.now(),
        issuer: "Arquivos de Agentes",
      });
      if (error2) throw Error("N\xE3o foi poss\xEDvel iniciar a configura\xE7\xE3o.");
      verify([factor], factor.totp);
    });
  }
  function verify(factors, totp) {
    const qr = totp?.qr_code;
    const secret =
      typeof totp?.secret === "string" && /^[A-Z2-7]{16,128}={0,6}$/i.test(totp.secret) ? totp.secret : "";
    const manual = secret
      ? `<details class="mfa-manual">
    <summary>Configurar no mesmo celular</summary>
    <p>No Google Authenticator, toque em <b>+</b>, escolha <b>Inserir chave de configura\xE7\xE3o</b>
    e adicione a chave como <b>Baseada no tempo</b>. N\xE3o compartilhe a chave.</p>
    <button id="copy-mfa-key" type="button">Copiar chave de configura\xE7\xE3o</button>
    <label id="manual-mfa-key" hidden>Chave para copiar
      <input readonly autocomplete="off" autocapitalize="off" spellcheck="false">
    </label>
    <p id="mfa-copy-status" role="status"></p>
  </details>`
      : "";
    gate(
      qr
        ? "Escaneie o QR no autenticador ou use a op\xE7\xE3o para configurar no mesmo celular."
        : "Confirme sua identidade com o aplicativo autenticador.",
      `<form>${qr ? '<img alt="QR de configura\xE7\xE3o do autenticador">' : ""}${manual}
 ${factors.length > 1 ? '<select name="factor">' + factors.map((f) => `<option value="${escape(f.id)}">${escape(f.friendly_name)}</option>`).join("") + "</select>" : ""}
 ${field("C\xF3digo de 6 d\xEDgitos", "code", "", "text", 'inputmode="numeric" pattern="[0-9]{6}" autocomplete="one-time-code" required')}
 <button class="primary">Verificar acesso</button></form>`,
    );
    if (qr) $("#gate img").src = qr;
    if (secret) {
      const details2 = $(".mfa-manual");
      const fallback = $("#manual-mfa-key");
      const value = fallback.querySelector("input");
      const status = $("#mfa-copy-status");
      details2.addEventListener("toggle", () => {
        if (details2.open) return;
        value.value = "";
        fallback.hidden = true;
        status.textContent = "";
      });
      $("#copy-mfa-key").addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(secret);
          value.value = "";
          fallback.hidden = true;
          status.textContent = "Chave copiada. Cole no autenticador e volte para confirmar o c\xF3digo.";
        } catch {
          if (!details2.open) return;
          fallback.hidden = false;
          value.value = secret;
          value.focus();
          value.select();
          status.textContent =
            "A c\xF3pia autom\xE1tica n\xE3o est\xE1 dispon\xEDvel. Toque e segure a chave para copiar.";
        }
      });
    }
    bind($("#gate form"), "submit", async ({ target }) => {
      const { error } = await db.auth.mfa.challengeAndVerify({
        factorId: target.factor?.value || factors[0].id,
        code: target.code.value,
      });
      target.code.value = "";
      if (error) throw Error("C\xF3digo inv\xE1lido ou expirado. Tente novamente.");
      await enter();
    });
  }
  var visible = (key) => pages[key] && (!pages[key][1] || can(pages[key][1]));
  async function enter() {
    Object.assign(me, await rpc("open"));
    $("#drawer").onclose = () => {
      if (!$("#drawer").open) $("#drawer").replaceChildren();
    };
    $("#gate").replaceChildren();
    $("#gate").hidden = true;
    $("#shell").hidden = false;
    $("#identity").textContent = tiers[me.tier];
    $("nav").innerHTML = Object.keys(pages)
      .filter(visible)
      .map(
        (k) =>
          `<a href="#${k}" title="${pages[k][0]}">${icon(k === "habilidades" ? "settings" : k)}<span>${pages[k][0]}</span></a>`,
      )
      .join("");
    $(".return").insertAdjacentHTML("afterbegin", icon("back"));
    for (const k of ["toggle", "expand", "reload"]) $("#" + k).innerHTML = icon(k === "toggle" ? "menu" : k);
    const narrow = matchMedia("(max-width: 930px)");
    const menu = (open) => {
      document.body.classList.toggle("open", open && narrow.matches);
      $("#veil").hidden = !(open && narrow.matches);
      $("#sidebar").inert = narrow.matches && !open;
      $("main").inert = open && narrow.matches;
      $("#toggle").setAttribute("aria-expanded", String(open));
      if (open && narrow.matches) $("nav a")?.focus();
    };
    const reset = () => menu(!narrow.matches && !document.body.classList.contains("compact"));
    reset();
    narrow.onchange = reset;
    $("#toggle").onclick = () => {
      if (narrow.matches) menu(true);
      else {
        document.body.classList.toggle("compact");
        reset();
      }
    };
    $("#veil").onclick = reset;
    $("#close-menu").onclick = () => {
      reset();
      $("#toggle").focus();
    };
    $("nav").onclick = reset;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") reset();
    });
    if (!document.fullscreenEnabled) $("#expand").hidden = true;
    else
      bind($("#expand"), "click", () =>
        document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(),
      );
    window.onhashchange = () => load();
    $("#reload").onclick = () => load();
    db.auth.onAuthStateChange((event, s) => {
      if (event === "SIGNED_OUT" || s?.user?.id !== sessionId) location.replace("?");
    });
    setInterval(async () => {
      const { data } = await db.rpc("op_account_status");
      if (data && (!data.admin || (data.maintenance && !data.bypass))) location.replace("?");
    }, 3e4);
    load();
  }
  async function load() {
    const token = ++revision;
    let key = location.hash.slice(1);
    if (!Object.hasOwn(pages, key) || !visible(key)) key = Object.keys(pages).find(visible);
    $("#drawer").close();
    window.scrollTo(0, 0);
    document.title = pages[key][0] + " \u2022 Central DEV";
    for (const a of $("nav").children)
      a.setAttribute("aria-current", a.hash === "#" + key ? "page" : "false");
    $("#title").textContent = pages[key][0];
    $("#section").textContent = "ARQUIVO  /  " + String(Object.keys(pages).indexOf(key) + 1).padStart(2, "0");
    $("#tools").replaceChildren();
    const root = document.createElement("div");
    $("#view").replaceChildren(root);
    root.innerHTML = '<p class="loading">Consultando arquivos\u2026</p>';
    try {
      if (key === "habilidades") return await EditorNex.abrir(root, db);
      const module = await (["stats", "home"].includes(key)
        ? Promise.resolve().then(() => (init_overview(), overview_exports))
        : ["accounts", "online", "sheets", "audit"].includes(key)
          ? Promise.resolve().then(() => (init_lists(), lists_exports))
          : Promise.resolve().then(() => (init_controls(), controls_exports)));
      if (token === revision)
        await module.render(root, key, () => {
          if (token === revision) return load();
        });
    } catch (err) {
      if (token === revision) {
        root.textContent = err.message;
        const retry = document.createElement("button");
        retry.textContent = "Tentar novamente";
        retry.onclick = load;
        root.append(retry);
      }
    }
  }
  auth().catch((err) => gate(err.message));
})();
