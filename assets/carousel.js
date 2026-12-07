/* Edit content/hero.json to change the campus slideshow. */
(() => {
  'use strict';
  const root = document.querySelector('.campus-carousel');
  const script = document.currentScript;
  if (!root || !script) return;
  const viewport = root.querySelector('.campus-viewport');
  const track = root.querySelector('.campus-track');
  const caption = root.querySelector('.campus-caption');
  const credit = root.querySelector('.campus-credit');
  const controls = root.querySelector('.campus-controls');
  const dots = root.querySelector('.campus-dots');
  const toggle = root.querySelector('.campus-play');
  const status = root.querySelector('.campus-status');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let slides = [];
  let index = 0;
  let delay = 6000;
  let timer;
  let paused = false;
  let hover = false;
  let focused = false;
  let visible = true;
  let pointer;

  function safeURL(value) {
    if (!value) return '';
    const url = new URL(value, document.baseURI);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Unsupported image URL');
    return url.href;
  }

  function stop() { window.clearInterval(timer); }
  function start() {
    stop();
    if (slides.length > 1 && !paused && !hover && !focused && visible &&
        !document.hidden && !reduced.matches) {
      timer = window.setInterval(() => show(index + 1, false), delay);
    }
  }

  function updateToggle() {
    const stopped = paused || reduced.matches;
    toggle.textContent = stopped ? '\u25b6' : '\u275a\u275a';
    toggle.setAttribute('aria-label', stopped ? 'Start slideshow' : 'Pause slideshow');
    toggle.title = stopped ? 'Start slideshow' : 'Pause slideshow';
  }

  function show(next, announce = true) {
    index = (next + slides.length) % slides.length;
    track.style.transform = 'translateX(-' + index * 100 + '%)';
    [...track.children].forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== index)));
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === index)));
    caption.textContent = slides[index].caption || 'Hiroshima University · Higashi-Hiroshima Campus';
    credit.hidden = !slides[index].source;
    if (slides[index].source) {
      credit.href = safeURL(slides[index].source);
      credit.textContent = slides[index].credit || 'Photo: Hiroshima University';
    }
    if (announce) status.textContent = 'Photo ' + (index + 1) + ' of ' + slides.length;
    start();
  }

  function render(config) {
    if (!Array.isArray(config.slides) || !config.slides.length) throw new Error('No slides configured');
    slides = config.slides.map((slide) => {
      if (!slide || typeof slide.image !== 'string' || !slide.image.trim()) throw new Error('Missing image');
      safeURL(slide.image);
      if (slide.source) safeURL(slide.source);
      return slide;
    });
    delay = Math.max(5000, Number(config.interval_ms) || 6000);
    paused = config.autoplay === false;
    track.replaceChildren();
    dots.replaceChildren();
    slides.forEach((slide, i) => {
      const item = document.createElement('div');
      item.className = 'campus-slide';
      item.setAttribute('role', 'group');
      item.setAttribute('aria-label', (i + 1) + ' of ' + slides.length);
      const image = document.createElement('img');
      image.src = safeURL(slide.image);
      image.alt = slide.alt || slide.caption || 'Hiroshima University campus';
      image.decoding = 'async';
      image.loading = i ? 'lazy' : 'eager';
      image.draggable = false;
      if (i === 0) image.fetchPriority = 'high';
      image.style.objectFit = slide.fit === 'cover' ? 'cover' : 'contain';
      if (slide.position) image.style.objectPosition = slide.position;
      item.append(image);
      track.append(item);
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'campus-dot';
      dot.setAttribute('aria-label', 'Show photo ' + (i + 1));
      dot.addEventListener('click', () => show(i));
      dots.append(dot);
    });
    root.querySelectorAll('.campus-arrow').forEach((button) => {
      button.hidden = slides.length < 2;
    });
    controls.hidden = slides.length < 2;
    updateToggle();
    show(0, false);
  }

  root.querySelector('.campus-prev').addEventListener('click', () => show(index - 1));
  root.querySelector('.campus-next').addEventListener('click', () => show(index + 1));
  toggle.addEventListener('click', () => {
    // A reduced-motion preference keeps automatic movement disabled.
    if (reduced.matches) {
      show(index + 1);
      return;
    }
    paused = !paused;
    updateToggle();
    start();
  });
  root.addEventListener('keydown', (event) => {
    if (!slides.length || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  root.addEventListener('mouseenter', () => { hover = true; stop(); });
  root.addEventListener('mouseleave', () => { hover = false; start(); });
  root.addEventListener('focusin', () => { focused = true; stop(); });
  root.addEventListener('focusout', () => {
    queueMicrotask(() => { focused = root.contains(document.activeElement); start(); });
  });
  viewport.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse') return;
    pointer = {x: event.clientX, y: event.clientY};
    stop();
  });
  viewport.addEventListener('pointerup', (event) => {
    if (!pointer) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    pointer = undefined;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) && slides.length > 1) {
      show(index + (dx < 0 ? 1 : -1));
    } else start();
  });
  viewport.addEventListener('pointercancel', () => { pointer = undefined; start(); });
  document.addEventListener('visibilitychange', start);
  reduced.addEventListener('change', () => { updateToggle(); start(); });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      start();
    });
    observer.observe(root);
  }

  (async () => {
    try {
      const response = await fetch(new URL('../content/hero.json', script.src), {cache: 'no-cache'});
      if (!response.ok) throw new Error('HTTP ' + response.status);
      render(await response.json());
    } catch (error) {
      // The first campus photograph remains visible without JSON or JavaScript.
      console.warn('Could not load campus slideshow; retaining the first photo.', error);
    }
  })();
})();
