/* Keep the document index and every answer available without JavaScript. */
(() => {
  document.querySelectorAll('.pk-footer a').forEach(link => {
    if (link.origin === location.origin && link.pathname === location.pathname && !link.hash) {
      link.setAttribute('aria-current', 'page');
    }
  });

  const index = document.querySelector('.pk-guide .guide-index');
  const links = index?.querySelector('.guide-links');
  const label = index?.querySelector('.guide-index-label');
  const body = document.querySelector('.pk-guide .guide-body');
  if (!links || !label || !body) return;

  const entries = Array.from(links.querySelectorAll('a[href^="#"]'), link => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  })).filter(entry => entry.section);
  if (!entries.length) return;

  index.setAttribute('aria-label', label.textContent);
  links.id = 'guide-topics';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'guide-toggle';
  toggle.textContent = label.textContent;
  toggle.setAttribute('aria-controls', links.id);
  toggle.setAttribute('aria-expanded', 'false');
  links.before(toggle);
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  });
  index.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });

  let current;
  function markSection() {
    let active;
    for (const entry of entries) {
      if (entry.section.hidden) continue;
      if (entry.section.getBoundingClientRect().top <= 152 || !active) active = entry.link;
    }
    if (active === current) return;
    current?.removeAttribute('aria-current');
    active?.setAttribute('aria-current', 'location');
    current = active;
  }
  let scheduled = false;
  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      markSection();
      scheduled = false;
    });
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  body.addEventListener('toggle', scheduleUpdate, true);
  markSection();

  const masthead = document.querySelector('.pk-help .page-copy');
  const questions = Array.from(body.querySelectorAll('details'), detail => ({
    detail,
    text: detail.textContent.toLocaleLowerCase('id-ID'),
  }));
  let search;
  if (masthead && questions.length) {
    const form = document.createElement('div');
    form.className = 'guide-search';
    form.setAttribute('role', 'search');
    search = document.createElement('input');
    search.type = 'search';
    search.setAttribute('aria-label', 'Cari pertanyaan dan jawaban');
    search.placeholder = 'Cari topik, misalnya takaran';
    form.append(search);
    masthead.append(form);
    const result = document.createElement('p');
    result.className = 'guide-result';
    result.setAttribute('role', 'status');
    body.prepend(result);

    function filterQuestions() {
      const terms = search.value.toLocaleLowerCase('id-ID').trim().split(/\s+/).filter(Boolean);
      let count = 0;
      for (const { detail, text } of questions) {
        detail.hidden = !terms.every(term => text.includes(term));
        if (!detail.hidden) count++;
      }
      for (const { section } of entries) {
        section.hidden = !section.querySelector('details:not([hidden])');
      }
      result.textContent = '';
      if (terms.length) {
        result.textContent = count
          ? count + ' pertanyaan ditemukan.'
          : 'Tidak ada hasil. Coba kata lain atau pilih topik untuk melihat semua pertanyaan.';
      }
      markSection();
    }
    search.addEventListener('input', filterQuestions);
    search.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        body.querySelector('details:not([hidden]) summary')?.focus();
      }
    });
    window.addEventListener('pageshow', filterQuestions);
  }

  // Jumping to a topic clears the filter before the browser resolves its anchor.
  for (const { link, section } of entries) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (search?.value) {
        search.value = '';
        search.dispatchEvent(new Event('input'));
      }
      toggle.setAttribute('aria-expanded', 'false');
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    });
  }
})();
