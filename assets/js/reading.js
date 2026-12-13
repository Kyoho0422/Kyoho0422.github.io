(() => {
  const content = document.querySelector('.reading-body .post-content');
  if (!content) return;

  const toc = document.querySelector('.reading-toc');
  const nav = toc.querySelector('nav');
  const picker = toc.querySelector('select');
  const percent = toc.querySelector('.reading-percent');
  const meter = document.querySelector('.reading-progress');

  // Some older posts start at h3 or h4. Keep introductory headings before
  // the first main section, and expand a lone main section to its children.
  const headings = Array.from(content.querySelectorAll('h1, h2, h3, h4, h5, h6'))
    .filter(h => h.id && h.textContent.trim() && !h.closest('blockquote, details, [hidden]'));
  const level = h => Number(h.tagName.slice(1));
  const levels = [...new Set(headings.map(level))].sort();
  const primary = headings.filter(h => level(h) === levels[0]);
  const depth = primary.length === 1 ? levels[1] || levels[0] : levels[0];
  const intro = headings.indexOf(primary[0]);
  const sections = headings.filter((h, i) => i < intro || level(h) <= depth);

  if (sections.length > 1) {
    sections.forEach((heading, i) => {
      const label = heading.textContent.trim().replace(/^\d+[.)]\s+/, '');
      const number = String(i + 1).padStart(2, '0');
      const link = document.createElement('a');
      link.href = '#' + encodeURIComponent(heading.id);
      const prefix = document.createElement('span');
      prefix.textContent = number;
      link.append(prefix, document.createTextNode(label));
      nav.append(link);
      picker.add(new Option(number + '  ' + label, link.hash));
    });
    picker.addEventListener('change', () => { location.hash = picker.value; });
    toc.hidden = false;
    content.closest('.reading-layout').classList.add('reading-indexed');
  }
  meter.hidden = false;

  let active = -1;
  let pending = false;
  function update() {
    pending = false;
    const viewport = document.documentElement.clientHeight;
    const end = content.getBoundingClientRect().bottom + window.scrollY - viewport;
    const fraction = end <= 0 ? 1 : Math.max(0, Math.min(1, window.scrollY / end));
    const value = Math.round(fraction * 100);
    meter.firstElementChild.style.transform = 'scaleX(' + fraction + ')';
    if (value !== Number(meter.getAttribute('aria-valuenow'))) {
      meter.setAttribute('aria-valuenow', value);
      percent.textContent = value + '%';
    }
    if (toc.hidden) return;

    // Include the heading's scroll margin so a hash jump selects its own row.
    const line = Math.max(parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 2, viewport * .16);
    let index = 0;
    while (index + 1 < sections.length && sections[index + 1].getBoundingClientRect().top <= line) index++;
    if (window.scrollY + viewport >= document.documentElement.scrollHeight - 1) index = sections.length - 1;
    if (active === index) return;
    if (active >= 0) nav.children[active].removeAttribute('aria-current');
    active = index;
    const current = nav.children[index];
    current.setAttribute('aria-current', 'location');
    picker.selectedIndex = index;

    // Scroll only the index when a long list would hide the current section.
    if (nav.scrollHeight > nav.clientHeight) {
      const entry = current.getBoundingClientRect();
      const frame = nav.getBoundingClientRect();
      if (entry.top < frame.top) nav.scrollTop += entry.top - frame.top;
      else if (entry.bottom > frame.bottom) nav.scrollTop += entry.bottom - frame.bottom;
    }
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(content);
  update();
})();
