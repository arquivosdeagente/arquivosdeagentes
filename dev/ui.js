import { authConfig } from '../account-config.js';
export const db = window.supabase.createClient(authConfig.url, authConfig.key, {
  auth: { flowType: 'pkce', storageKey: 'op-account-auth-v1' },
});
export const $ = (q) => document.querySelector(q);
export const me = {};
export const can = (id) => me.permissions?.includes(id);
export const tiers = {
  dev: 'DEV · Proprietário',
  admin: 'Administrador',
  moderator: 'Moderador',
  support: 'Suporte',
  user: 'Usuário',
};
export const states = { active: 'Ativa', pending: 'Não confirmada', banned: 'Banida', suspended: 'Suspensa' };
export const escape = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const date = (v) =>
  v ? new Date(v).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—';
export const local = (v) =>
  v ? new Date(Date.parse(v) - new Date(v).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
export const fmt = (n) => n.toLocaleString('pt-BR');
const paths = {
  home: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  accounts:
    'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12.5 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 3a4 4 0 0 1 0 8M17 14q5 1 5 7',
  sheets: 'M3 5h7l2 3h9v12H3zM3 11h18',
  online: 'M2 12h5l3-8 4 16 3-8h5',
  plan: 'M21 6a6 6 0 0 1-8 7l-8 8-3-3 8-8a6 6 0 0 1 8-7l-4 4 3 3z',
  news: 'M3 10v5h5l12 5V4L8 10zM6 15l2 6h3l-2-6M8 10v5',
  stats: 'M3 3v18h18M8 16v-4m5 4V6m5 10V9',
  audit: 'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2',
  roles: 'M12 2 3 6v6q1 6 9 10 8-4 9-10V6zM8 12l3 3 5-6',
  settings: 'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4h4v4H8zM14 10h4v4h-4zM6 16h4v4H6z',
  menu: 'M3 5h18M3 12h18M3 19h18',
  reload: 'M20 9a8 8 0 1 0 0 6M20 3v6h-6',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  back: 'M20 12H4m7-7-7 7 7 7',
  close: 'm5 5 14 14M5 19 19 5',
  storage: 'M3 5h18v6H3zM3 13h18v6H3zM6 8h2m-2 8h2',
  arrow: 'M9 5l7 7-7 7',
  plus: 'M12 4v16M4 12h16',
};
export const icon = (k) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
let toastTimer;
export function feedback(message, error = false) {
  const node = $('#feedback');
  node.textContent = message;
  node.className = error ? 'error' : '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (node.textContent = ''), 5500);
}
export function showError(err) {
  const msg = err.message || 'Falha de conexão';
  if ($('#drawer')?.open) {
    $('#drawer .error').textContent = msg;
    $('#drawer .error').scrollIntoView({ block: 'nearest' });
  } else feedback(msg, true);
}
export async function rpc(op, p = {}) {
  const { data, error } = await db.rpc('op_dev', { op, p });
  if (error?.code === '42501') {
    if (op !== 'open') location.replace('./dev.html');
    throw Error('Acesso restrito. Verifique seu cargo, sessão e segundo fator.');
  }
  if (error) throw Error('Falha ao consultar a central. Verifique a conexão e a migração SQL.');
  if (data?.error) throw Error(data.error);
  return data;
}
export function dialog(title, body) {
  const dlg = $('#drawer');
  dlg.innerHTML = `<div class="row"><h2>${escape(title)}</h2><button title="Fechar" type="button" data-close>${icon('close')}</button></div><div class="error" role="alert"></div>${body}`;
  dlg.querySelector('[data-close]').onclick = () => dlg.close();
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  return dlg;
}
export function field(label, key, value = '', type = 'text', extra = '') {
  const val = escape(value);
  const el =
    type === 'textarea'
      ? `<textarea name="${key}" ${extra}>${val}</textarea>`
      : type === 'checkbox'
        ? `<input type="checkbox" name="${key}" ${value ? 'checked' : ''} ${extra}>`
        : `<input name="${key}" type="${type}" value="${type === 'datetime-local' ? local(value) : val}" ${extra}>`;
  return type === 'checkbox' ? `<label class="check">${el} ${label}</label>` : `<label>${label}${el}</label>`;
}
export function select(label, key, options, value = '') {
  return `<label>${label}<select name="${key}">${Object.entries(options)
    .map(([k, v]) => `<option value="${escape(k)}" ${value === k ? 'selected' : ''}>${escape(v)}</option>`)
    .join('')}</select></label>`;
}
export function read(form) {
  const obj = Object.fromEntries(new FormData(form));
  for (const input of form.elements) {
    if (!input.name || input.disabled) continue;
    if (input.type === 'checkbox') obj[input.name] = input.checked;
    if (input.type === 'datetime-local')
      obj[input.name] = input.value ? new Date(input.value).toISOString() : null;
    if (input.type === 'number') obj[input.name] = input.value === '' ? null : Number(input.value);
  }
  return obj;
}
export function bind(el, event, fn) {
  el.addEventListener(event, async (e) => {
    if (event === 'submit') e.preventDefault();
    const btn = e.submitter || e.target.closest('button');
    if (btn?.disabled) return;
    if ($('#drawer').open) $('#drawer .error').textContent = '';
    if (btn) {
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
    }
    try {
      await fn(e);
    } catch (err) {
      showError(err);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.removeAttribute('aria-busy');
      }
    }
  });
}
export function details(items) {
  return `<dl>${Object.entries(items)
    .map(([k, v]) => `<div><dt>${escape(k)}</dt><dd>${escape(v ?? '—')}</dd></div>`)
    .join('')}</dl>`;
}
export function saveFile(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
