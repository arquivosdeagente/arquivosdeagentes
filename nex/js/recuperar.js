(() => {
  // account-config.js
  var authConfig = {
    url: "https://odwnsrppcdyedcbivdcy.supabase.co",
    key: "sb_publishable_Y6LVGArmBTjGNyx7fVTjeQ_hM6K4Sng",
  };

  const destino = location.pathname.endsWith("/recuperar.html") ? location.pathname : location.pathname + "?painel=recuperar";
  var status = document.querySelector("[role=status]");
  var form = document.querySelector("form");
  const input = form.querySelector("input");
  senhaNova.configurar(input);
  var db = window.supabase.createClient(authConfig.url, authConfig.key, {
    auth: { flowType: "implicit", storageKey: "op-recovery", persistSession: false, autoRefreshToken: false },
  });
  db.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY" && session) {
      history.replaceState(null, "", destino);
      status.textContent = senhaNova.ajuda;
      form.hidden = false;
    } else if (event === "INITIAL_SESSION" && form.hidden) {
      history.replaceState(null, "", destino);
      status.textContent = "Link ausente ou expirado. Solicite uma nova redefinição.";
    }
  });
  form.onsubmit = async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button");
    if (btn.disabled || form.hidden) return;
    if (!senhaNova.validar(input)) return input.reportValidity();
    btn.disabled = true;
    status.textContent = "Salvando senha…";
    const { error } = await db.auth.updateUser({ password: input.value });
    input.value = "";
    btn.disabled = false;
    if (error) {
      status.textContent = error.code === "weak_password" ? senhaNova.ajuda
        : "Não foi possível alterar a senha. Verifique a validade do link.";
      return;
    }
    form.hidden = true;
    status.textContent = "Senha alterada. Entre novamente no site.";
    await db.auth.signOut({ scope: "local" });
  };
})();
