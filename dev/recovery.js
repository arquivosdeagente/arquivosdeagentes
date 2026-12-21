import { authConfig } from '../account-config.js';
const status = document.querySelector('[role=status]'),
  form = document.querySelector('form');
const db = window.supabase.createClient(authConfig.url, authConfig.key, {
  auth: { flowType: 'implicit', storageKey: 'op-recovery', persistSession: false, autoRefreshToken: false },
});
db.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY' && session) {
    history.replaceState(null, '', location.pathname);
    status.textContent = 'Escolha uma senha com ao menos 12 caracteres.';
    form.hidden = false;
  } else if (event === 'INITIAL_SESSION' && !session)
    status.textContent = 'Link ausente ou expirado. Solicite uma nova redefinição.';
});
form.onsubmit = async (e) => {
  e.preventDefault();
  const input = form.querySelector('input'),
    btn = form.querySelector('button');
  btn.disabled = true;
  const { error } = await db.auth.updateUser({ password: input.value });
  input.value = '';
  btn.disabled = false;
  if (error) {
    status.textContent = 'O Auth recusou a alteração. Verifique a senha e a validade do link.';
    return;
  }
  form.hidden = true;
  status.textContent = 'Senha alterada. Entre novamente no site.';
  await db.auth.signOut();
};
