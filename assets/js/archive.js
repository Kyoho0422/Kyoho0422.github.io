(() => {
  const shareButton = document.querySelector('.share-trigger');
  const shareStatus = document.querySelector('.share-status');
  let shareTimer;
  const copyPageLink = async () => {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(window.location.href);
        return;
      } catch { /* Try the selection-based fallback. */ }
    }
    const field = document.createElement('textarea');
    field.value = window.location.href;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;left:-9999px;top:0;';
    document.body.append(field);
    try {
      field.select();
      field.setSelectionRange(0, field.value.length);
      if (!document.execCommand('copy')) throw new Error('Copy unavailable');
    } finally {
      field.remove();
      shareButton.focus({ preventScroll: true });
    }
  };
  shareButton?.addEventListener('click', async () => {
    clearTimeout(shareTimer);
    try {
      await copyPageLink();
      shareStatus.textContent = '링크를 복사했습니다.';
    } catch {
      shareStatus.textContent = '주소창의 링크를 복사해 주세요.';
    }
    shareTimer = setTimeout(() => { shareStatus.textContent = ''; }, 3000);
  });

  shareButton.hidden = false;
  const all = (selector) => [...document.querySelectorAll(selector)];
  const byId = (id) => document.getElementById(id);
  const normalize = (s) => s.normalize('NFC').toLocaleLowerCase().trim();
  const choices = all('[data-pick]');
  const posts = all('[data-post-categories]').map(el => {
    const categories = JSON.parse(el.dataset.postCategories);
    const key = normalize([el.querySelector('.entry-title').textContent, ...categories, el.dataset.tags].join(' '));
    return {el, categories, key};
  });
  const search = byId('archive-search');
  const archive = byId('archive');
  const title = byId('archive-title');
  const summary = document.querySelector('.filter-info');
  const pageSize = 10;
  let category = '';
  let page = 1;

  function render(change = '') {
    const choice = choices.find(el => el.dataset.pick === category) || choices[0];
    category = choice.dataset.pick;
    choices.forEach(el => {
      if (el === choice) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
      const href = new URL(el.href);
      if (search.value.trim()) href.searchParams.set('q', search.value.trim());
      else href.searchParams.delete('q');
      el.href = href;
    });
    const term = normalize(search.value);
    const words = term.split(/\s+/);
    const matches = posts.filter(p => (!category || p.categories.includes(category)) && words.every(word => p.key.includes(word)));
    const count = matches.length;
    const pages = Math.max(1, Math.ceil(count / pageSize));
    page = Math.min(pages, Math.max(1, Number.isSafeInteger(page) ? page : 1));
    const visible = new Set(matches.slice((page - 1) * pageSize, page * pageSize));
    posts.forEach(p => { p.el.hidden = !visible.has(p); });
    title.textContent = term ? '검색 결과' : '최근 글';
    byId('archive-count').textContent = String(count);
    summary.hidden = !term && !category;
    byId('filter-description').textContent = term ? [category || '전체 글', '“' + search.value.trim() + '”'].join(' · ') : (choice.dataset.description || category);
    byId('archive-empty').hidden = count > 0;
    byId('archive-empty-text').textContent = term ? '검색 결과가 없습니다. 다른 검색어를 입력해 보세요.' : '아직 작성된 글이 없습니다.';
    document.querySelector('.archive-pagination').hidden = pages === 1;
    byId('archive-prev').disabled = page === 1;
    byId('archive-next').disabled = page === pages;
    byId('archive-page-status').textContent = page + ' / ' + pages;
    if (change && location.protocol !== 'file:') {
      const url = new URL(location.href);
      for (const [name, value] of Object.entries({category, q: search.value.trim(), page: page > 1 ? page : ''})) {
        if (value) url.searchParams.set(name, value);
        else url.searchParams.delete(name);
      }
      url.hash = 'archive';
      history[change](null, '', url);
    }
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    category = params.get('category') || '';
    page = Number(params.get('page') || 1);
    search.value = params.get('q') || '';
    render();
    const active = document.querySelector('.category-list [aria-current]');
    active.parentElement.scrollLeft = active.offsetLeft - choices[0].offsetLeft;
  }
  function showPage(number) {
    page = number;
    render('pushState');
    archive.scrollIntoView({block:'start'});
    title.focus({preventScroll: true});
  }

  search.parentElement.hidden = false;
  search.addEventListener('input', () => { page = 1; render('replaceState'); });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !event.altKey && !event.metaKey && !event.ctrlKey &&
        !event.target.closest('input, textarea, [contenteditable]') && byId('terminal-drawer').hidden) {
      event.preventDefault();
      search.focus();
    }
  });
  choices.forEach(el => {
    const url = new URL(choices[0].href);
    if (el.dataset.pick) url.searchParams.set('category', el.dataset.pick);
    el.href = url;
    el.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      category = el.dataset.pick;
      page = 1;
      render('pushState');
    });
  });
  byId('show-all').addEventListener('click', () => {
    category = '';
    search.value = '';
    showPage(1);
    choices[0].parentElement.scrollLeft = 0;
  });
  byId('archive-prev').addEventListener('click', () => showPage(page - 1));
  byId('archive-next').addEventListener('click', () => showPage(page + 1));
  window.addEventListener('popstate', restore);
  restore();
})();
