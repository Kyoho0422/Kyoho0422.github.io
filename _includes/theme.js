(() => {
  const key = 'kyoho-theme';
  const root = document.documentElement;
  const color = document.querySelector('meta[name="theme-color"]');

  function apply(theme) {
    const light = theme === 'light';
    root.dataset.theme = light ? 'light' : 'dark';
    color.content = light ? '#faf9fe' : '#09090e';
    const button = document.querySelector('.theme-toggle');
    if (button) {
      const label = light ? '블랙 모드로 전환' : '라이트 모드로 전환';
      button.title = label;
      button.setAttribute('aria-label', label);
    }
  }

  function restore() {
    try {
      apply(localStorage.getItem(key));
    } catch {
      apply(root.dataset.theme);
    }
  }

  // Set the palette before the first paint, including on article pages.
  restore();
  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.theme-toggle');
    apply(root.dataset.theme);
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      apply(root.dataset.theme === 'light' ? 'dark' : 'light');
      try {
        localStorage.setItem(key, root.dataset.theme);
      } catch { /* The current page still works when storage is blocked. */ }
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });
})();
