(() => {
  // account-config.js
  var authConfig = {
    url: "https://odwnsrppcdyedcbivdcy.supabase.co",
    key: "sb_publishable_Y6LVGArmBTjGNyx7fVTjeQ_hM6K4Sng",
  };

  // dev/recovery.js
  var status = document.querySelector("[role=status]");
  var form = document.querySelector("form");
  var db = window.supabase.createClient(authConfig.url, authConfig.key, {
    auth: { flowType: "implicit", storageKey: "op-recovery", persistSession: false, autoRefreshToken: false },
  });
  db.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY" && session) {
      history.replaceState(null, "", location.pathname + "?painel=recuperar");
      status.textContent = "Escolha uma senha com pelo menos 8 dígitos.";
      form.hidden = false;
    } else if (event === "INITIAL_SESSION" && form.hidden) {
      history.replaceState(null, "", location.pathname + "?painel=recuperar");
      status.textContent = "Link ausente ou expirado. Solicite uma nova redefinição.";
    }
  });
  form.onsubmit = async (e) => {
    e.preventDefault();
    const input = form.querySelector("input"),
      btn = form.querySelector("button");
    if (btn.disabled || form.hidden || !/^[0-9]{8,128}$/.test(input.value)) return;
    btn.disabled = true;
    status.textContent = "Salvando senha…";
    const { error } = await db.auth.updateUser({ password: input.value });
    input.value = "";
    btn.disabled = false;
    if (error) {
      status.textContent = "O Auth recusou a altera\xE7\xE3o. Verifique a senha e a validade do link.";
      return;
    }
    form.hidden = true;
    status.textContent = "Senha alterada. Entre novamente no site.";
    await db.auth.signOut({ scope: "local" });
  };
})();
