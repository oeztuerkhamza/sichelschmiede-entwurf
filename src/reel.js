import { t } from './i18n.js';

// Background reel in the intro: films from the house and photos, one after another, muted.
// v = video (public/reel/vN.mp4, still frame vN.webp), p = photo (public/reel/pN.webp)
const ITEMS = ['v1', 'p10', 'p5', 'p1', 'p6', 'v2', 'p2', 'p3', 'p4', 'v3', 'p7', 'p11', 'p9', 'p8'];
const PHOTO_MS = 5500;
const FADE_MS = 1400;

export function initReel() {
  const reel = document.querySelector('.intro-reel');
  const btn = document.querySelector('.reel-toggle');
  if (!reel) return;
  // Still picture only: no motion wanted, or the visitor saves data.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;

  const base = import.meta.env.BASE_URL + 'reel/';
  const el = (tag, cls) => { const n = document.createElement(tag); n.className = cls; return n; };

  const slides = [reel.querySelector('.reel-item')];
  for (const id of ITEMS) {
    const item = el('div', 'reel-item');
    item.setAttribute('aria-hidden', 'true');
    const still = base + id + '.webp';
    const bg = el('img', 'reel-bg');
    bg.alt = ''; bg.loading = 'lazy'; bg.decoding = 'async';
    item.appendChild(bg);
    let fg;
    if (id[0] === 'v') {
      fg = el('video', 'reel-fg');
      fg.muted = true; fg.playsInline = true; fg.preload = 'none';
      fg.setAttribute('muted', ''); fg.setAttribute('playsinline', '');
      fg.poster = still;
      fg.dataset.src = base + id + '.mp4';
    } else {
      fg = el('img', 'reel-fg');
      fg.alt = ''; fg.decoding = 'async';
    }
    item.dataset.still = still;
    item.appendChild(fg);
    reel.appendChild(item);
    slides.push(item);
  }

  // Load an item's files only shortly before it is shown.
  function prepare(item) {
    if (!item || item.dataset.ready) return;
    item.dataset.ready = '1';
    const bg = item.querySelector('.reel-bg'), fg = item.querySelector('.reel-fg');
    if (bg) bg.src = item.dataset.still;
    if (fg.tagName === 'VIDEO') { fg.src = fg.dataset.src; fg.preload = 'auto'; fg.load(); }
    else fg.src = item.dataset.still;
    // Portrait pictures sit whole on a blurred copy on wide screens.
    const mark = (w, h) => item.classList.toggle('is-tall', h > w);
    if (fg.tagName === 'VIDEO') fg.addEventListener('loadedmetadata', () => mark(fg.videoWidth, fg.videoHeight), { once: true });
    else fg.addEventListener('load', () => mark(fg.naturalWidth, fg.naturalHeight), { once: true });
  }

  let cur = 0, timer = 0, paused = false, visible = true;

  function current() { return slides[cur].querySelector('video'); }

  function schedule() {
    clearTimeout(timer);
    if (paused || !visible) return;
    const video = current();
    if (video) {
      video.onended = () => next();
      video.play().catch(() => { timer = setTimeout(next, PHOTO_MS); }); // autoplay refused: show its still
    } else {
      timer = setTimeout(next, cur === 0 ? PHOTO_MS - FADE_MS : PHOTO_MS);
    }
  }

  function next() {
    const prev = slides[cur];
    cur = (cur + 1) % slides.length;
    prepare(slides[cur]);
    prepare(slides[(cur + 1) % slides.length]);
    const item = slides[cur];
    const video = current();
    if (video) { video.currentTime = 0; }
    item.classList.add('is-on');
    prev.classList.remove('is-on');
    setTimeout(() => { const v = prev.querySelector('video'); if (v && !prev.classList.contains('is-on')) v.pause(); }, FADE_MS);
    schedule();
  }

  function halt() { clearTimeout(timer); current()?.pause(); }

  // Run only while the intro is on screen and the tab is open.
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? schedule() : halt(); }).observe(reel);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; visible ? schedule() : halt(); });

  if (btn) {
    btn.hidden = false;
    btn.addEventListener('click', () => {
      paused = !paused;
      btn.setAttribute('aria-pressed', String(paused));
      btn.setAttribute('aria-label', t(paused ? 'intro.play' : 'intro.pause'));
      paused ? halt() : schedule();
    });
  }

  prepare(slides[1]);
  schedule();
}
