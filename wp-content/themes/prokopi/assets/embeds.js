document.addEventListener('click', (event) => {
  const link = event.target.closest(':is(.prokopi-video, .prokopi-map) .wp-block-button__link');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const container = link.closest('.prokopi-video, .prokopi-map');
  const url = new URL(link.href);
  const id = url.searchParams.get('v') ?? '';
  const iframe = document.createElement('iframe');
  let provider;

  if (container.classList.contains('prokopi-video') && url.origin === 'https://www.youtube.com' && url.pathname === '/watch' && /^[A-Za-z0-9_-]{11}$/.test(id)) {
    provider = 'YouTube';
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
    iframe.title = container.querySelector('img')?.alt || 'Video Prokopi';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
    iframe.allowFullscreen = true;
  } else if (container.classList.contains('prokopi-map') && url.origin === 'https://www.google.com' && url.pathname === '/maps/embed' && url.searchParams.has('pb')) {
    provider = 'Google Maps';
    iframe.src = url.href;
    iframe.title = 'Lokasi PT Indotech Berkah Abadi';
  } else {
    return;
  }

  event.preventDefault();
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';

  const frame = document.createElement('div');
  frame.className = 'prokopi-embed-frame';
  const actions = document.createElement('div');
  actions.className = 'prokopi-embed-actions';
  const status = document.createElement('p');
  status.className = 'prokopi-embed-status';
  status.setAttribute('role', 'status');
  status.textContent = `Memuat ${provider}…`;

  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = provider === 'YouTube' ? 'Tutup video' : 'Tutup peta';
  const external = document.createElement('a');
  external.href = link.href;
  external.textContent = `Buka di ${provider}`;
  external.target = '_blank';
  external.rel = 'noopener';

  const finish = () => {
    window.clearTimeout(timeout);
    status.textContent = 'Jika sematan tidak tampil, buka melalui tautan di bawah.';
  };
  const timeout = window.setTimeout(finish, 9000);
  iframe.addEventListener('load', finish, { once: true });
  iframe.addEventListener('error', finish, { once: true });

  const preview = Array.from(container.children).filter((child) => !child.hidden);
  preview.forEach((child) => { child.hidden = true; });
  actions.append(status, close, external);
  frame.append(iframe);
  container.append(frame, actions);
  container.classList.add('is-embedded');
  close.focus();

  close.addEventListener('click', () => {
    window.clearTimeout(timeout);
    frame.remove();
    actions.remove();
    preview.forEach((child) => { child.hidden = false; });
    container.classList.remove('is-embedded');
    link.focus();
  }, { once: true });
});
