function setupMobileMenu() {
  const menu = document.querySelector('.mobile-menu');
  if (!menu) return;

  menu.querySelectorAll('nav a').forEach((link) => link.addEventListener('click', () => { menu.open = false; }));
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.preventDefault();
    menu.open = false;
    menu.querySelector('summary')?.focus();
  });
}

function setupGallery(controls) {
  const previous = controls.querySelector('[data-gallery-step="-1"]');
  const next = controls.querySelector('[data-gallery-step="1"]');
  const gallery = next && document.getElementById(next.getAttribute('aria-controls'));
  if (!gallery || !previous) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const updateControls = () => {
    const edge = gallery.scrollWidth - gallery.clientWidth;
    controls.hidden = edge <= 2;
    if (gallery.hasAttribute('data-swipe-gallery')) {
      if (edge > 2) gallery.tabIndex = 0;
      else gallery.removeAttribute('tabindex');
    }
    previous.setAttribute('aria-disabled', String(gallery.scrollLeft <= 2));
    next.setAttribute('aria-disabled', String(gallery.scrollLeft >= edge - 2));
  };

  controls.addEventListener('click', (event) => {
    const control = event.target.closest('[data-gallery-step]');
    const item = gallery.firstElementChild;
    if (!control || !item || control.getAttribute('aria-disabled') === 'true') return;

    const gap = Number.parseFloat(getComputedStyle(gallery).columnGap) || 0;
    const step = Number(control.dataset.galleryStep);
    const stride = item.getBoundingClientRect().width + gap;
    const target = Math.max(0, Math.min(gallery.scrollWidth - gallery.clientWidth, gallery.scrollLeft + step * stride));
    if (event.detail === 0) {
      const visible = Math.max(1, Math.floor((gallery.clientWidth + gap) / stride));
      const index = Math.min(gallery.children.length - 1, Math.round(target / stride) + (step > 0 ? visible - 1 : 0));
      gallery.children[index]?.querySelector('a')?.focus({ preventScroll: true });
    }
    gallery.scrollTo({
      left: target,
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  });

  gallery.addEventListener('scroll', updateControls, { passive: true });
  const observer = new ResizeObserver(updateControls);
  observer.observe(gallery);
  updateControls();
}

const headingSegmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;

function measureHeading(heading) {
  const box = heading.getBoundingClientRect();
  const style = getComputedStyle(heading);
  if (!box.width || !box.height || style.direction === 'rtl' || style.writingMode !== 'horizontal-tb') return;

  const fontSize = Number.parseFloat(style.fontSize);
  const textNodes = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const lines = [];
  const glyphs = [];

  // Measure the browser's existing glyph positions. The real heading never reflows for typing.
  while (textNodes.nextNode()) {
    const node = textNodes.currentNode;
    const text = node.data;
    const segments = headingSegmenter
      ? headingSegmenter.segment(text)
      : Array.from(text.matchAll(/./gu), (match) => ({ segment: match[0], index: match.index }));
    for (const { segment, index } of segments) {
      if (!segment.trim()) continue;
      range.setStart(node, index);
      range.setEnd(node, index + segment.length);
      const rect = range.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;

      const middle = (rect.top + rect.bottom) / 2 - box.top;
      let line = lines.at(-1);
      if (!line || Math.abs(middle - line.middle) > fontSize * 0.55) {
        line = { middle };
        lines.push(line);
      }
      glyphs.push({ left: rect.left - box.left, right: rect.right - box.left, line });
    }
  }
  if (!glyphs.length) return;

  lines.forEach((line, index) => {
    const previous = lines[index - 1];
    const next = lines[index + 1];
    line.top = previous ? (previous.middle + line.middle) / 2 : -4;
    line.bottom = next ? (line.middle + next.middle) / 2 : box.height + 4;
  });
  return { glyphs, width: box.width, height: box.height, fontSize };
}

function typeHeading(heading, timeline) {
  let layout = measureHeading(heading);
  if (!layout) return;

  let shown = -1;
  let restored = false;
  const cursor = { position: 0 };
  const paint = () => {
    if (restored) return;
    const step = Math.min(layout.glyphs.length, Math.floor(cursor.position));
    if (step === shown) return;
    shown = step;

    const { left, right, line } = layout.glyphs[Math.max(0, step - 1)];
    const edge = step ? right + 1 : left;
    const caretTop = Math.max(0, line.top + 2, line.middle - layout.fontSize * 0.37);
    const caretHeight = Math.min(layout.fontSize * 0.74, layout.height - caretTop, line.bottom - caretTop);
    const full = layout.width + 4;
    heading.style.setProperty('--typing-clip', `polygon(-4px -4px, ${full}px -4px, ${full}px ${line.top}px, ${edge}px ${line.top}px, ${edge}px ${line.bottom}px, -4px ${line.bottom}px)`);
    heading.style.setProperty('--typing-caret-x', `${edge}px`);
    heading.style.setProperty('--typing-caret-y', `${caretTop}px`);
    heading.style.setProperty('--typing-caret-height', `${Math.max(0, caretHeight)}px`);
  };
  const refresh = () => {
    if (restored) return;
    const next = measureHeading(heading);
    if (!next || next.glyphs.length !== layout.glyphs.length) {
      restoreHeading();
      return;
    }
    layout = next;
    shown = -1;
    paint();
  };
  const resize = new ResizeObserver((entries) => {
    if (entries.some(({ target }) => {
      const box = target.getBoundingClientRect();
      return box.width !== layout.width || box.height !== layout.height;
    })) refresh();
  });
  const restoreHeading = () => {
    if (restored) return;
    restored = true;
    resize.disconnect();
    document.fonts?.removeEventListener('loadingdone', refresh);
    heading.classList.remove('motion-typing');
    ['--typing-clip', '--typing-caret-x', '--typing-caret-y', '--typing-caret-height'].forEach((property) => heading.style.removeProperty(property));
  };
  paint();
  heading.classList.add('motion-typing');
  resize.observe(heading);
  document.fonts?.addEventListener('loadingdone', refresh);
  timeline.to(cursor, {
    position: layout.glyphs.length,
    duration: Math.min(1.15, 0.24 + layout.glyphs.length * 0.025),
    ease: 'none',
    onUpdate: paint,
  }, 'typing');
  timeline.call(restoreHeading, [], '>');
  return restoreHeading;
}

function playOpening(gsap, intro, heading) {
  const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
  const caption = intro.querySelector('.page-caption');
  const lead = intro.querySelector('.page-lead');
  const actions = intro.querySelectorAll('.page-actions > a');
  const feature = intro.querySelector('.page-feature');
  const pack = intro.querySelector('.layer-pack img');
  const gap = window.matchMedia('(max-width: 720px)').matches ? 16 : 30;

  timeline.addLabel('typing', 0.06).addLabel('swipe', 0.29).addLabel('actions', 0.55);
  const restoreHeading = typeHeading(heading, timeline);
  if (caption) {
    timeline.fromTo(caption, { x: -gap, opacity: 0.65 }, {
      x: 0, opacity: 1, duration: 0.55, clearProps: 'transform,opacity',
    }, 0);
  }
  if (feature) {
    timeline.fromTo(feature, { clipPath: 'inset(0 100% 0 0 round 14px)' }, {
      clipPath: 'inset(0 0% 0 0 round 14px)', duration: 0.93, ease: 'power4.inOut', clearProps: 'clipPath',
    }, 'swipe');
    timeline.fromTo(feature.querySelector('img'), { scale: 1.14, xPercent: 4 }, {
      scale: 1, xPercent: 0, duration: 1.16, clearProps: 'transform',
    }, 'swipe');
  }
  if (pack) {
    timeline.fromTo(pack, { y: gap, scale: 0.89, opacity: 0.6 }, {
      y: 0, scale: 1, opacity: 1, duration: 0.95, ease: 'back.out(1.35)', clearProps: 'transform,opacity',
    }, 'swipe');
  }
  if (lead) {
    timeline.fromTo(lead, { y: 12, opacity: 0.66 }, {
      y: 0, opacity: 1, duration: 0.5, clearProps: 'transform,opacity',
    }, 'actions');
  }
  if (actions.length) {
    timeline.fromTo(actions, { y: 12, scale: 0.9 }, {
      y: 0, scale: 1, duration: 0.65, stagger: 0.07, ease: 'back.out(1.7)', clearProps: 'transform',
    }, 'actions+=0.1');
  }
  return restoreHeading;
}

function revealOnScroll(trigger, start) {
  return { trigger, start, end: 'bottom top', toggleActions: 'restart complete restart complete' };
}

function setupScrollChoreography(gsap, home) {
  const groups = document.querySelectorAll(
    'main :is(.section-head, .solution-copy, .benefits-head, .page-split-copy, .faq-grid > h2, .faq-grid > div:first-child), .footer-cta',
  );
  groups.forEach((group) => {
    if (home?.contains(group)) return;
    gsap.fromTo(group, { x: -16, y: 14, opacity: 0.72 }, {
      x: 0, y: 0, opacity: 1, duration: 0.62, ease: 'power3.out',
      immediateRender: false, clearProps: 'transform,opacity',
      scrollTrigger: revealOnScroll(group, 'top 90%'),
    });
  });

  const grids = document.querySelectorAll('main :is(.plan-grid, .product-grid, .page-tiles)');
  grids.forEach((grid) => {
    [...grid.children].forEach((card, index) => {
      gsap.fromTo(card, { y: 25, scale: 0.965, opacity: 0.78 }, {
        y: 0, scale: 1, opacity: 1, duration: 0.69, ease: 'back.out(1.45)',
        delay: index * 0.075, immediateRender: false, clearProps: 'transform,opacity',
        scrollTrigger: revealOnScroll(card, 'top 88%'),
      });
    });
  });

  const photoGroups = document.querySelectorAll('main :is(.benefit-grid, .page-split, .community-images)');
  photoGroups.forEach((group) => {
    const photos = group.querySelectorAll('.benefit-item img, .page-photo, .reseller-demo .video-poster img, .community-images img');
    if (!photos.length) return;
    gsap.fromTo(photos, { clipPath: 'inset(0 24% 0 0 round 14px)', opacity: 0.76 }, {
      clipPath: 'inset(0 0% 0 0 round 14px)', opacity: 1, duration: 0.72, ease: 'power4.out',
      stagger: 0.095, immediateRender: false, clearProps: 'clipPath,opacity',
      scrollTrigger: revealOnScroll(group, 'top 89%'),
    });
  });
}

function setupHomeChoreography(gsap, ScrollTrigger, context, home) {
  const activeHeadings = new Map();
  const playTyping = context.add(null, (trigger) => {
    const heading = trigger.trigger;
    const bounds = heading.getBoundingClientRect();
    // Deep links and fast scrolling should not spend the effect on unseen headings.
    if (activeHeadings.has(heading) || bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
    const timeline = gsap.timeline().addLabel('typing', 0);
    const restore = typeHeading(heading, timeline);
    if (!restore) return timeline.kill();
    activeHeadings.set(heading, { timeline, restore });
    timeline.eventCallback('onComplete', () => activeHeadings.delete(heading));
  });
  const finishTyping = ({ trigger }) => activeHeadings.get(trigger)?.timeline.progress(1);

  home.querySelectorAll('h2').forEach((heading) => {
    ScrollTrigger.create({
      trigger: heading, start: 'top 88%', end: 'bottom 8%',
      onEnter: playTyping, onEnterBack: playTyping,
      onLeave: finishTyping, onLeaveBack: finishTyping,
    });
  });

  home.querySelectorAll('.solution-callouts, .benefits-stage, .product-price-row').forEach((group) => {
    const badges = group.querySelectorAll('.solution-pill, .btag, .product-tag');
    if (!badges.length) return;
    gsap.fromTo(badges, { scale: 0.58, opacity: 0.56 }, {
      scale: 1, opacity: 1, duration: 0.49, ease: 'back.out(1.9)',
      stagger: { each: 0.046, from: 'center' }, immediateRender: false, clearProps: 'transform,opacity',
      scrollTrigger: revealOnScroll(group, 'top 86%'),
    });
  });

  const narrow = window.matchMedia('(max-width: 720px)');
  home.querySelectorAll('.bento-card').forEach((card, index) => {
    const direction = index % 2 === 0 ? -1 : 1;
    gsap.fromTo(card, {
      x: () => narrow.matches ? -18 : direction * 24,
      clipPath: () => narrow.matches || direction < 0 ? 'inset(0 18% 0 0 round 14px)' : 'inset(0 0 0 18% round 14px)',
      opacity: 0.82,
    }, {
      x: 0, clipPath: 'inset(0 0% 0 0% round 14px)', opacity: 1,
      duration: 0.63, delay: index * 0.065, ease: 'expo.out',
      immediateRender: false, clearProps: 'transform,clipPath,opacity',
      scrollTrigger: revealOnScroll(card, 'top 90%'),
    });
  });

  return () => activeHeadings.forEach(({ restore }) => restore());
}

function setupHomeParallax(gsap, home) {
  const hero = home.querySelector('.hero');
  const photo = hero?.querySelector('.hero-photo');
  if (photo) {
    gsap.to(photo, {
      y: () => Number.parseFloat(getComputedStyle(photo).getPropertyValue('--hero-travel')) || 0,
      ease: 'none',
      scrollTrigger: {
        id: 'hero-parallax', trigger: hero, start: 'top top', end: 'bottom top',
        scrub: true, invalidateOnRefresh: true,
      },
    });
  }

  const backdrop = document.querySelector('.footer-backdrop');
  if (!backdrop) return;

  // The footer reaches its last frame at the page's maximum scroll position.
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      id: 'footer-parallax', trigger: backdrop.closest('.footer'),
      start: 'top bottom', end: 'max', scrub: true,
    },
  })
    .fromTo(backdrop.querySelector('.footer-bar'), { y: -30 }, { y: 38 }, 0)
    .fromTo(backdrop.querySelector('.footer-wordmark'), { y: 36 }, { y: -18 }, 0)
    .fromTo(backdrop.querySelector('.footer-beans'), { y: 32 }, { y: -10 }, 0);
}

function setupPageChoreography() {
  const { gsap, ScrollTrigger } = window;
  if (!gsap) return;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const intro = document.querySelector('.page-intro');
  const heading = intro?.querySelector('h1');
  const home = document.querySelector('[data-home-motion]');
  const media = gsap.matchMedia();
  let playedOpening = false;
  media.add('(prefers-reduced-motion: no-preference)', (context) => {
    let restoreHeading;
    let restoreSectionHeadings;
    if (heading && !playedOpening && window.scrollY < 48 && (!window.location.hash || window.location.hash === '#atas')) {
      playedOpening = true;
      restoreHeading = playOpening(gsap, intro, heading);
    }
    if (ScrollTrigger) {
      setupScrollChoreography(gsap, home);
      if (home) {
        setupHomeParallax(gsap, home);
        restoreSectionHeadings = setupHomeChoreography(gsap, ScrollTrigger, context, home);
      }
    }

    const events = new AbortController();
    const playDisclosure = context.add(null, ({ target }) => {
      if (!target.open) return;
      const answer = target.matches('.faq-items details') ? target.querySelector('p') : null;
      const menu = target.matches('.mobile-menu') ? target.querySelector('nav') : null;
      if (answer || menu) {
        gsap.fromTo(answer || menu, { y: -7, opacity: 0.7, scale: menu ? 0.96 : 1 }, {
          y: 0, opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out',
          overwrite: 'auto', clearProps: 'transform,opacity',
        });
      }
    });
    document.addEventListener('toggle', playDisclosure, { capture: true, signal: events.signal });
    return () => {
      events.abort();
      restoreHeading?.();
      restoreSectionHeadings?.();
    };
  });
}

function setupVideoEmbeds() {
  const main = document.querySelector('main');
  const modal = document.querySelector('.video-modal');
  if (!main || typeof modal?.showModal !== 'function') return;

  const stage = modal.querySelector('.video-modal-stage');
  const closeBtn = modal.querySelector('.video-modal-close');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let triggerEl = null;
  let opening;

  main.querySelectorAll('.video-poster').forEach((poster) => poster.setAttribute('aria-haspopup', 'dialog'));
  main.addEventListener('click', (event) => {
    const poster = event.target.closest('.video-poster');
    if (!poster || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const frame = poster.closest('.video-frame');
    const id = frame?.dataset.videoId ?? '';
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;

    event.preventDefault();
    triggerEl = poster;
    stage.replaceChildren();

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
    iframe.title = frame.dataset.videoTitle || 'Video Pro Kopi';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    stage.append(iframe);

    modal.showModal();
    closeBtn.focus();
    if (window.gsap && !preference.matches) {
      opening = window.gsap.fromTo(stage, { y: 20, scale: 0.87, opacity: 0.56 }, {
        y: 0, scale: 1, opacity: 1, duration: 0.58, ease: 'back.out(1.55)',
        clearProps: 'transform,opacity',
      });
    }
  });

  preference.addEventListener('change', ({ matches }) => {
    if (matches) opening?.progress(1);
  });
  closeBtn.addEventListener('click', () => modal.close());
  modal.addEventListener('click', (event) => {
    if (event.target === modal) modal.close();
  });
  modal.addEventListener('close', () => {
    opening?.progress(1);
    opening = null;
    stage.replaceChildren();
    triggerEl?.focus();
    triggerEl = null;
  });
}

setupMobileMenu();
document.querySelectorAll('.gallery-controls').forEach(setupGallery);
setupVideoEmbeds();
setupPageChoreography();


function setupStickyWaBar() {
  const bar = document.querySelector('.sticky-wa-bar');
  const hero = document.querySelector('.hero');
  if (!bar) return;

  if (!hero || typeof IntersectionObserver !== 'function') {
    bar.dataset.visible = 'true';
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      bar.dataset.visible = entry.isIntersecting ? 'false' : 'true';
    },
    { threshold: 0.12 }
  );
  observer.observe(hero);
}

function setupWaTracking() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-wa-intent]');
    if (!link) return;

    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: 'prokopi_wa_click',
        wa_intent: link.dataset.waIntent || 'unknown',
        wa_section: link.dataset.waSection || 'unknown',
        wa_href: link.href,
      });
    }
  });
}

function setupFloatingHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  const update = () => {
    header.dataset.scrolled = window.scrollY > 48 ? 'true' : 'false';
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

setupFloatingHeader();
setupStickyWaBar();
setupWaTracking();
