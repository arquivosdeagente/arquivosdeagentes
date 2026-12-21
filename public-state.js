function text(tag, value, cls = '') {
  return Object.assign(document.createElement(tag), { textContent: value, className: cls });
}

export function maintenanceView(plan = {}, feedback = '') {
  const box = text('section', '', 'op-pause');
  const end = plan.ends || plan.eta;
  box.append(
    text('i', '', 'op-seal'),
    text('strong', 'ARQUIVOS DE AGENTES'),
    text('small', 'SISTEMA TEMPORARIAMENTE INDISPONÍVEL'),
    text('h1', plan.title || 'Sistema em manutenção'),
    text('p', plan.body || 'O acesso aos arquivos está temporariamente interrompido.'),
  );
  if (plan.reason) box.append(text('p', plan.reason, 'op-reason'));
  if (plan.progress != null) {
    box.append(
      Object.assign(text('progress', ''), { max: 100, value: plan.progress }),
      text('small', plan.progress + '% concluído'),
    );
  }
  if (end) {
    box.append(
      text(
        'p',
        (plan.ends ? 'Reabertura programada para ' : 'Previsão de retorno em ') +
          new Date(end).toLocaleString('pt-BR'),
      ),
    );
    if (plan.countdown) {
      const clock = text('time', '');
      box.append(clock);
      function tick() {
        const s = Math.max(0, Math.ceil((Date.parse(end) - Date.now()) / 1000));
        clock.textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
          .map((n) => String(n).padStart(2, '0'))
          .join(':');
        if (s)
          setTimeout(() => {
            if (clock.isConnected) tick();
          }, 1000);
      }
      tick();
    }
  }
  if (feedback) box.append(text('small', feedback));
  return box;
}

export function noticeView(n, close) {
  const box = text('section', '', 'op-message op-' + n.mode);
  box.append(text('strong', n.title), text('p', n.body));
  if (close) box.append(Object.assign(text('button', 'Dispensar'), { onclick: close, type: 'button' }));
  return box;
}

export function notices() {
  const stack = text('div', '', 'op-messages');
  document.body.append(stack);
  const shown = new Map();
  const seen = new Set();
  return function update(items, scope) {
    const keys = items.map((n) => scope + ':' + n.id);
    for (const [id, node] of shown)
      if (!keys.includes(id)) {
        node.remove();
        shown.delete(id);
      }
    for (const [i, n] of items.entries()) {
      const id = keys[i];
      if (seen.has(id) || shown.has(id)) continue;
      try {
        if (sessionStorage.getItem(id)) continue;
      } catch {}
      const dismiss = () => {
        seen.add(id);
        try {
          sessionStorage.setItem(id, '1');
        } catch {}
        shown.get(id)?.remove();
        shown.delete(id);
      };
      const node = noticeView(n, dismiss);
      if (n.mode === 'modal') {
        if (document.querySelector('dialog[open]')) continue;
        const dlg = text('dialog', '', 'op-bulletin');
        dlg.append(node);
        dlg.oncancel = dismiss;
        document.body.append(dlg);
        shown.set(id, dlg);
        dlg.showModal();
      } else {
        node.setAttribute('role', 'status');
        stack.append(node);
        shown.set(id, node);
        if (n.mode === 'toast') setTimeout(dismiss, 15000);
      }
    }
  };
}
