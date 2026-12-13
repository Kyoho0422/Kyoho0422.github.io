// Build a Monday–Sunday index from the published archive, independent of
// category filtering, search, pagination and the visitor's time zone.
(() => {
  const root = document.getElementById('weekly');
  if (!root) return;
  const one = (s) => root.querySelector(s);
  const all = (s) => Array.from(root.querySelectorAll(s));
  const make = (tag, text = '') => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  const button = (cls) => {
    const el = make('button');
    el.type = 'button';
    el.className = cls;
    return el;
  };
  const entries = new Map();
  function record(date, link, news) {
    if (!entries.has(date)) entries.set(date, { posts: [], news: [] });
    const title = news ? link.textContent : link.querySelector('.entry-title').textContent;
    entries.get(date)[news ? 'news' : 'posts'].push({ title, href: link.href });
  }
  for (const link of document.querySelectorAll('#archive-posts .entry')) {
    record(link.querySelector('time').dateTime.slice(0, 10), link, false);
  }
  for (const link of one('#weekly-news').content.querySelectorAll('a')) {
    record(link.dataset.date, link, true);
  }
  if (!entries.size) return;
  const dates = [...entries.keys()].sort();
  const firstDate = dates[0],
    latestDate = dates[dates.length - 1];
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  const dateMs = 86400000;
  const monday = (iso) => {
    const t = Date.parse(iso + 'T00:00:00Z');
    return t - ((new Date(t).getUTCDay() + 6) % 7) * dateMs;
  };
  const firstMonday = Math.min(monday(firstDate), monday(latestDate) - 35 * dateMs);
  const lastMonday = Math.max(monday(latestDate), monday(today));
  const weeks = [],
    monthTotals = new Map();
  for (let start = firstMonday; start <= lastMonday; start += 7 * dateMs) {
    const list = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start + i * dateMs);
      const iso = date.toISOString().slice(0, 10),
        ym = iso.slice(0, 7);
      const item = entries.get(iso) || { posts: [], news: [] };
      if (iso >= firstDate && iso <= (today > latestDate ? today : latestDate)) {
        if (!monthTotals.has(ym)) monthTotals.set(ym, { posts: 0, news: 0 });
        const total = monthTotals.get(ym);
        total.posts += item.posts.length;
        total.news += item.news.length;
      }
      return {
        iso,
        ym,
        short: iso.slice(5).replace('-', '.'),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate(),
        week: '월화수목금토일'[i],
        ...item,
      };
    });
    const descending = list.slice().reverse();
    const posts = descending.flatMap((d) => d.posts.map((p) => ({ ...p, date: d.short, iso: d.iso })));
    const news = descending.flatMap((d) =>
      d.news.map((p) => ({ ...p, date: d.short, weekday: d.week, iso: d.iso })),
    );
    weeks.push({
      list,
      posts,
      news,
      total: posts.length + news.length,
      start: list[0].short,
      range: list[0].short + ' – ' + list[6].short,
    });
  }
  const lastPublished = (monday(latestDate) - firstMonday) / (7 * dateMs);
  const recent = lastPublished - 5;
  const lastWindow = weeks.length - 6;
  const ui = { first: recent, week: lastPublished, day: -1, allNews: false };
  const imageURL = one('.kh-keys img').src;
  const months = Array.from(monthTotals.keys()).reverse();
  const years = [...new Set(months.map((m) => m.slice(0, 4)))].sort();
  let year = years[years.length - 1];
  const activeMonth = () => weeks[ui.week].list[Math.max(ui.day, 0)].ym;
  function safeCount(m) {
    const { posts, news } = monthTotals.get(m) || { posts: 0, news: 0 };
    return '글 ' + posts + '편 · 뉴스 ' + news + '건';
  }
  function selectMonth(m) {
    // When a month has no entries, select its first Monday if available.
    const firstFullWeek = weeks.find((w) => w.list[0].ym === m)?.list[0].iso;
    const date = dates.find((iso) => iso.startsWith(m)) || firstFullWeek || m + '-01';
    const idx = (monday(date) - firstMonday) / (7 * dateMs);
    const day = weeks[idx].list.findIndex((d) => d.iso === date);
    choose(idx, Math.min(idx, lastWindow), day);
  }
  const trigger = one('.kh-trigger'),
    popup = one('.kh-pop'),
    monthWrap = one('.kh-month');
  const yc = all('.kh-year button');
  function fillMonths() {
    const box = one('.kh-options');
    one('.kh-year strong').textContent = year + '년';
    yc.forEach((btn, i) => {
      btn.hidden = years.length === 1;
      btn.disabled = i === 0 ? year === years[0] : year === years.at(-1);
    });
    const ids = months.filter((m) => m.startsWith(year));
    const grid = ids.length > 3;
    box.classList.toggle('kh-month-grid', grid);
    box.replaceChildren();
    const show = grid
      ? Array.from({ length: 12 }, (_, i) => year + '-' + String(1 + i).padStart(2, '0'))
      : ids;
    for (const m of show) {
      const b = button('kh-choice');
      const active = m === activeMonth();
      b.dataset.value = m;
      b.disabled = !months.includes(m);
      b.setAttribute('aria-pressed', String(active));
      b.append(make('strong', Number(m.slice(5)) + '월'));
      if (!grid) {
        b.append(make('span', safeCount(m)));
        const check = make('i', '✓');
        check.setAttribute('aria-hidden', 'true');
        b.append(check);
      } else b.setAttribute('aria-label', Number(m.slice(5)) + '월 · ' + safeCount(m));
      b.addEventListener('click', () => {
        closeMonth(true);
        selectMonth(m);
      });
      box.append(b);
    }
  }
  function closeMonth(focus = false) {
    popup.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (focus) trigger.focus({ preventScroll: true });
  }
  function toggleMonth(viaKeys) {
    if (!popup.hidden) {
      closeMonth(true);
      return;
    }
    year = activeMonth().slice(0, 4);
    fillMonths();
    popup.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    if (viaKeys) (one('.kh-choice[aria-pressed="true"]') || one('.kh-choice:enabled'))?.focus({ preventScroll: true });
  }
  trigger.addEventListener('click', (e) => toggleMonth(e.detail === 0));
  yc.forEach((b, i) =>
    b.addEventListener('click', () => {
      year = years[years.indexOf(year) + (i === 0 ? -1 : 1)];
      fillMonths();
    }),
  );
  document.addEventListener('pointerdown', (e) => {
    if (!popup.hidden && !monthWrap.contains(e.target)) closeMonth();
  });
  document.addEventListener('focusin', (e) => {
    if (!popup.hidden && !monthWrap.contains(e.target)) closeMonth();
  });
  document.addEventListener('keydown', (e) => {
    if (!popup.hidden && e.key === 'Escape') {
      e.preventDefault();
      closeMonth(true);
    }
  });
  monthWrap.addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    if (popup.hidden) {
      toggleMonth(true);
      return;
    }
    const list = all('.kh-choice:enabled'),
      cur = list.indexOf(document.activeElement);
    const step = one('.kh-options').classList.contains('kh-month-grid') ? 4 : 1;
    const next = {
      ArrowDown: cur + step,
      ArrowUp: cur - step,
      ArrowLeft: cur - 1,
      ArrowRight: cur + 1,
      Home: 0,
      End: list.length - 1,
    }[e.key];
    list[((next % list.length) + list.length) % list.length]?.focus({ preventScroll: true });
  });
  const headers = all('.kh-gridhead span').slice(1, 8);
  const hasRecord = (d) => !!(d.news.length || d.posts.length);
  const describe = (w) => '글 ' + w.posts.length + '편 · 뉴스 ' + w.news.length + '건';
  function choose(week, first, day = -1) {
    if (!weeks[week]) return;
    closeMonth();
    Object.assign(ui, { first, week, day, allNews: false });
    updateRecords();
  }
  function moveWeek(index) {
    if (!weeks[index]) return;
    choose(index, Math.min(index, Math.max(ui.first, index - 5)));
  }
  one('.kw-back').addEventListener('click', () => moveWeek(ui.week - 1));
  one('.kw-fwd').addEventListener('click', () => moveWeek(ui.week + 1));
  one('.kw-recent').addEventListener('click', () => choose(lastPublished, recent));
  one('.kw-blank button').addEventListener('click', () => {
    const idx = weeks.findLastIndex((w, i) => i < ui.week && w.total);
    if (idx !== -1) moveWeek(idx);
  });
  // Reuse buttons across week changes so pointer and keyboard focus stay put.
  const slots = Array.from({ length: 6 }, (_, i) => {
    const row = make('div');
    row.className = 'kh-week';
    row.setAttribute('role', 'group');
    const select = button('kh-select');
    const time = make('time'),
      total = make('b'),
      num = make('span'),
      ratio = make('i');
    ratio.setAttribute('aria-hidden', 'true');
    total.append(num, ratio);
    select.append(time, total);
    select.addEventListener('click', () => choose(ui.first + i, ui.first));
    row.append(select);
    const cells = Array.from({ length: 7 }, (_, k) => {
      const item = button('kh-cell');
      item.dataset.day = k;
      item.addEventListener('click', () => choose(ui.first + i, ui.first, k));
      item.addEventListener('keydown', (event) => {
        const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[event.key];
        if (!delta) return;
        event.preventDefault();
        for (let dest = i * 7 + k + delta; dest >= 0 && dest < 42; dest += delta) {
          const target = slots[Math.floor(dest / 7)].cells[dest % 7];
          if (!target.disabled) {
            target.focus({ preventScroll: true });
            return;
          }
        }
      });
      row.append(item);
      return item;
    });
    one('.kh-rows').append(row);
    return { row, time, select, num, ratio, cells };
  });
  const dayButtons = Array.from({ length: 7 }, (_, i) => {
    const el = button('kw-day');
    el.append(make('span'), make('b'));
    el.addEventListener('click', () => {
      ui.day = i;
      updateRecords();
    });
    one('.kw-days').append(el);
    return el;
  });
  function renderCell(cell, d, active) {
    const label = d.month + '월 ' + d.day + '일 ' + d.week + '요일';
    const info = hasRecord(d)
      ? [
          d.posts.length ? '글 ' + d.posts.length + '편' : '',
          d.news.length ? '뉴스 ' + d.news.length + '건' : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : '기록 없음';
    const tip = label + ' · ' + info;
    cell.setAttribute('aria-pressed', String(active));
    if (cell.dataset.iso === d.iso) return;
    cell.dataset.iso = d.iso;
    cell.disabled = !hasRecord(d);
    cell.setAttribute('aria-label', tip);
    cell.dataset.tooltip = d.short + ' (' + d.week + ') · ' + info;
    cell.classList.toggle('kh-published', !!d.news.length);
    cell.classList.toggle('kh-has-post', !!d.posts.length);
    cell.replaceChildren();
    if (d.posts.length) {
      const mark = make('span');
      const img = make('img');
      img.src = imageURL;
      img.alt = '';
      mark.append(img);
      if (d.posts.length > 1) mark.append(make('sup', d.posts.length));
      cell.append(mark);
    } else cell.append(make('em'));
  }
  function drawWeeks() {
    const w = weeks[ui.week],
      visible = weeks.slice(ui.first, ui.first + 6);
    one('.kw-back').disabled = ui.week === 0;
    one('.kw-fwd').disabled = ui.week === weeks.length - 1;
    one('.kw-recent').disabled = ui.first === recent && ui.week === lastPublished;
    one('.kh-trigger span').textContent =
      activeMonth().slice(0, 4) + '년 ' + Number(activeMonth().slice(5)) + '월';
    headers.forEach((h, k) => h.classList.toggle('kh-active', ui.day === k));
    slots.forEach(({ row, select, num, ratio, time, cells }, i) => {
      const v = visible[i],
        selected = ui.week === ui.first + i;
      const label = v.range + ' · ' + describe(v);
      row.classList.toggle('kh-chosen', selected);
      row.setAttribute('aria-label', v.range);
      select.setAttribute('aria-pressed', String(selected));
      select.setAttribute('aria-label', label);
      select.dataset.tooltip = label;
      time.dateTime = v.list[0].iso;
      time.textContent = v.start;
      num.textContent = v.total;
      ratio.hidden = !v.total;
      ratio.style.setProperty('--kh-proportion', (100 * v.posts.length) / (v.total || 1) + '%');
      v.list.forEach((d, k) => renderCell(cells[k], d, selected && ui.day === k));
    });
    one('.kw-selected').textContent = w.range;
    one('.kw-count').textContent = describe(w);
  }
  function renderNews() {
    const w = weeks[ui.week];
    dayButtons.forEach((btn, i) => {
      const d = w.list[i];
      btn.firstChild.textContent = d.week;
      btn.lastChild.textContent = d.day;
      btn.disabled = !d.news.length;
      btn.setAttribute('aria-pressed', String(i === ui.day));
      btn.setAttribute(
        'aria-label',
        d.month + '월 ' + d.day + '일 ' + d.week + '요일' + (d.news.length ? ' 뉴스' : ' 뉴스 없음'),
      );
    });
    const summary = one('.kw-summary');
    summary.textContent =
      w.list[ui.day]?.news[0]?.title ||
      (w.news.length ? '이날은 올라온 뉴스가 없어요.' : '이번 주에 등록된 뉴스가 없습니다.');
    summary.disabled = !w.news.length;
    summary.setAttribute('aria-label', summary.textContent + (w.news.length ? ' · 전체 뉴스 보기' : ''));

    one('.kw-days').hidden = !w.news.length;
    one('.kw-open').hidden = !w.news.length;
    one('.kw-press h3 span').textContent = w.news.length + '건';
  }
  function updateRecords() {
    const w = weeks[ui.week];
    if (ui.day < 0) {
      ui.day = w.list.findLastIndex(hasRecord);
    }
    drawWeeks();
    one('.kw-blank').hidden = !!w.total;
    one('.kw-blank button').hidden = !weeks.slice(0, ui.week).some((v) => v.total);
    one('.kw-articles').hidden = !w.total;
    one('.kw-press').hidden = !w.total;
    const postList = one('.kw-articles ul');
    postList.replaceChildren();
    for (const post of w.posts) {
      const li = make('li'),
        time = make('time', post.date);
      const text = make('span', post.title);
      time.dateTime = post.iso;
      if (post.date === w.list[ui.day]?.short) li.classList.add('kh-same-date');
      const link = make('a');
      link.className = 'kw-link';
      link.href = post.href;
      link.dataset.tooltip = post.title;
      link.append(time, text);
      li.append(link);
      postList.append(li);
    }
    if (!w.posts.length && w.total) postList.append(make('li', '이번 주에는 뉴스만 있어요.'));
    const activePost = postList.querySelector('.kh-same-date');
    if (activePost)
      postList.scrollTop = Math.max(
        0,
        activePost.offsetTop + activePost.offsetHeight - postList.clientHeight,
      );
    renderNews();
  }
  // Paginate against the fixed panel height after wrapping Korean titles.
  let newsSheets = [],
    sheet = 0;
  function showNews(open) {
    const w = weeks[ui.week];
    ui.allNews = !!open && w.news.length > 0;
    one('.kw-all').hidden = !ui.allNews;
    one('.kw-vine').hidden = ui.allNews;
    one('.kw-details').hidden = ui.allNews;
    if (!ui.allNews) return;
    one('.kw-interval').textContent = w.range;
    one('.kw-all h2 span').textContent = w.news.length + '건';
    const list = one('.kw-all ol');
    list.replaceChildren();
    for (const d of w.news) {
      const li = make('li');
      if (d.iso === w.list[ui.day]?.iso) li.classList.add('kw-picked');
      const link = make('a', d.title),
        time = make('time', d.date + ' ' + d.weekday);
      link.href = d.href;
      time.dateTime = d.iso;
      li.append(time, link);
      list.append(li);
    }
    fitNews(false);
  }
  function fitNews(keep) {
    const body = one('.kw-all'),
      list = one('.kw-all ol');
    if (!body.offsetHeight) return;
    const retained = keep ? newsSheets[sheet]?.[0] : null;
    const nodes = Array.from(list.children);
    nodes.forEach((el) => (el.hidden = false));
    const available = body.getBoundingClientRect().bottom - list.getBoundingClientRect().top - 3;
    const need = list.getBoundingClientRect().height;
    const limit = need > available ? available - 48 : available;
    newsSheets = [[]];
    let used = 0;
    for (const el of nodes) {
      const h = el.getBoundingClientRect().height;
      if (used > 0 && used + h > limit) {
        newsSheets.push([]);
        used = 0;
      }
      used += h;
      newsSheets.at(-1).push(el);
    }
    const item = retained || list.querySelector('.kw-picked');
    showSheet(
      Math.max(
        0,
        newsSheets.findIndex((page) => page.includes(item)),
      ),
    );
  }
  function showSheet(i) {
    sheet = Math.max(0, Math.min(i, newsSheets.length - 1));
    all('.kw-all li').forEach((li) => (li.hidden = !newsSheets[sheet].includes(li)));
    one('.kw-pages').hidden = newsSheets.length < 2;
    one('.kw-pages span').textContent = sheet + 1 + ' / ' + newsSheets.length;
    one('.kw-newer').disabled = sheet === 0;
    one('.kw-older').disabled = sheet === newsSheets.length - 1;
  }
  one('.kw-newer').addEventListener('click', () => showSheet(sheet - 1));
  one('.kw-older').addEventListener('click', () => showSheet(sheet + 1));
  one('.kw-summary').addEventListener('click', () => one('.kw-open').click());
  one('.kw-open').addEventListener('click', () => {
    showNews(true);
    one('.kw-close').focus({ preventScroll: true });
  });
  function closeNews() {
    showNews(false);
    one('.kw-open').focus({ preventScroll: true });
  }
  one('.kw-close').addEventListener('click', closeNews);
  one('.kw-all').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNews();
  });
  // A single, bounds-checked hint for dates and truncated article titles.
  const tip = one('.kw-tip');
  const board = one('.kw-board');
  function hideHint() {
    tip.hidden = true;
  }
  function showHint(e) {
    if (e.pointerType === 'touch') return;
    const target = e.target.closest('[data-tooltip]');
    if (
      !target ||
      (target.matches('.kw-link') && target.lastChild.scrollWidth <= target.lastChild.clientWidth)
    )
      return;
    const bounds = board.getBoundingClientRect(),
      rect = target.getBoundingClientRect();
    tip.textContent = target.dataset.tooltip;
    tip.hidden = false;
    const left = rect.left + rect.width / 2 - bounds.left - tip.offsetWidth / 2;
    tip.style.left = Math.max(4, Math.min(left, bounds.width - tip.offsetWidth - 6)) + 'px';
    tip.style.top = rect.top - bounds.top - tip.offsetHeight - 5 + 'px';
  }
  root.addEventListener('pointerover', showHint);
  root.addEventListener('focusin', (e) => {
    if (e.target.matches(':focus-visible')) showHint(e);
  });
  for (const evt of ['focusout', 'pointerout', 'click']) root.addEventListener(evt, hideHint);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideHint();
  });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      hideHint();
      if (ui.allNews) fitNews(true);
    }).observe(board);
  }
  document.fonts?.ready.then(() => { if (ui.allNews) fitNews(true); });
  root.hidden = false;
  updateRecords();
})();
