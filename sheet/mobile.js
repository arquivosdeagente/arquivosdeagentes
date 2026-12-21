// O navegador mantém o controle da rolagem vertical, do zoom e das bordas.
export function bindSwipe(root, resolve) {
  let drag;
  function reset() {
    if (drag?.frame) cancelAnimationFrame(drag.frame);
    if (drag?.moved) {
      drag.target.classList.remove('swiping');
      drag.target.style.removeProperty('translate');
    }
    drag = null;
  }
  root.addEventListener('touchstart', (event) => {
    reset();
    if (event.touches.length !== 1 || window.visualViewport?.scale > 1.01) return;
    const { clientX: x, clientY: y } = event.touches[0];
    if (x < 24 || x > innerWidth - 24) return;
    const action = resolve(event.target);
    if (action?.target) drag = { ...action, x, y, start: event.timeStamp };
  }, { passive: true });
  root.addEventListener('touchmove', (event) => {
    if (!drag) return;
    if (event.touches.length !== 1 || !drag.target.isConnected) return reset();
    const dx = event.touches[0].clientX - drag.x;
    const dy = event.touches[0].clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) < 9 && !drag.moved) return;
    if (Math.abs(dx) < Math.abs(dy) * 1.6 || (drag.leftOnly && dx > 0)) return reset();
    drag.moved = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('#portal.still')) return;
    drag.offset = Math.sign(dx) * Math.min(26, Math.abs(dx) * .25);
    if (!drag.frame) drag.frame = requestAnimationFrame(() => {
      drag.frame = null;
      drag.target.classList.add('swiping');
      drag.target.style.translate = drag.offset + 'px';
    });
  }, { passive: true });
  root.addEventListener('touchcancel', reset, { passive: true });
  root.addEventListener('touchend', (event) => {
    const swipe = drag;
    reset();
    if (!swipe?.moved || !swipe.target.isConnected || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - swipe.x;
    const dy = event.changedTouches[0].clientY - swipe.y;
    if (Math.abs(dx) < Math.max(50, Math.abs(dy) * 1.6) || event.timeStamp - swipe.start > 850) return;
    if (swipe.leftOnly && dx > 0) return;
    if (event.cancelable) event.preventDefault();
    swipe.commit(dx < 0 ? 1 : -1);
  });
}
