(() => {
  const motion = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
  const trail = document.createElement('div');
  trail.className = 'cursor-sparkles';
  trail.setAttribute('aria-hidden', 'true');
  let lastTime = -Infinity;
  let x = 0, y = 0;

  function clear() {
    trail.replaceChildren();
    lastTime = -Infinity;
  }

  function sparkle(event) {
    if (event.pointerType !== 'mouse' || event.buttons || !event.isPrimary) return;
    const now = performance.now();
    if (now - lastTime < 23) return;
    if (event.target.closest('input, textarea, [contenteditable="true"]')) return;
    if (Math.hypot(event.clientX - x, event.clientY - y) < 10 && now - lastTime < 150) return;
    x = event.clientX;
    y = event.clientY;
    lastTime = now;

    const star = document.createElement('span');
    const size = 5 + Math.random() * 5;
    star.style.width = size + 'px';
    star.style.left = (x + 3 + Math.random() * 12) + 'px';
    star.style.top = (y + 6 + Math.random() * 12) + 'px';
    star.style.animationDuration = (190 + Math.random() * 100) + 'ms';
    star.addEventListener('animationend', () => star.remove(), { once: true });
    if (trail.childElementCount >= 14) trail.firstElementChild.remove();
    trail.append(star);
  }

  function syncMotion() {
    clear();
    if (motion.matches) {
      document.body.append(trail);
      document.addEventListener('pointermove', sparkle, { passive: true });
    } else {
      document.removeEventListener('pointermove', sparkle);
      trail.remove();
    }
  }
  motion.addEventListener('change', syncMotion);
  window.addEventListener('blur', clear);
  document.addEventListener('pointerdown', clear, { passive: true });
  document.addEventListener('visibilitychange', clear);
  syncMotion();
})();
