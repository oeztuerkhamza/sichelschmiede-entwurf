import { t } from './i18n.js';

// Intro background: films and photos of the house, muted.
// Wide screens get three portrait panels like a film strip (films in the middle, photos either side);
// narrow screens get the middle panel only, with films and photos in turn.
// v = film (public/reel/vN.mp4, still frame vN.webp), p = photo (public/reel/pN.webp), h = /img/hero.webp
const LANES = {
  main: { wide: ['v1', 'v2', 'v3'], narrow: ['v1', 'p10', 'p5', 'p1', 'p6', 'v2', 'p2', 'p3', 'h', 'v3', 'p7', 'p11', 'p9', 'p4'] },
  left: { wide: ['p5', 'p1', 'p6', 'p3', 'p2', 'p4'], offset: 0 },
  right: { wide: ['p10', 'p7', 'h', 'p11', 'p9', 'p8'], offset: 3250 },
};
const PHOTO_MS = 6500;
const FADE_MS = 1400;

export function initReel() {
  const reel = document.querySelector('.intro-reel');
  const btn = document.querySelector('.reel-toggle');
  if (!reel) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  const wide = matchMedia('(min-aspect-ratio: 5/4) and (min-width: 900px)').matches;

  const base = import.meta.env.BASE_URL;
  const url = id => (id === 'h' ? base + 'img/hero.webp' : base + 'reel/' + id + '.webp');
  const make = id => {
    const item = document.createElement('div');
    item.className = 'reel-item';
    let fg;
    if (id[0] === 'v' && !still) {
      fg = document.createElement('video');
      fg.muted = true; fg.playsInline = true; fg.preload = 'none';
      fg.setAttribute('muted', ''); fg.setAttribute('playsinline', '');
      fg.poster = url(id);
      fg.dataset.src = base + 'reel/' + id + '.mp4';
    } else {
      fg = document.createElement('img');
      fg.alt = ''; fg.decoding = 'async';
      fg.dataset.src = url(id);
    }
    fg.className = 'reel-fg';
    item.appendChild(fg);
    return item;
  };
  const prepare = item => {
    const fg = item?.querySelector('.reel-fg');
    if (!fg || fg.src) return;
    fg.src = fg.dataset.src;
    if (fg.tagName === 'VIDEO') { fg.preload = 'auto'; fg.load(); }
  };

  const lanes = [];
  for (const el of reel.querySelectorAll('.reel-lane')) {
    const cfg = LANES[el.dataset.lane];
    const list = wide ? cfg.wide : cfg.narrow;
    if (!list) continue;
    const slides = list.map(make);
    slides.forEach(s => el.appendChild(s));
    slides[0].classList.add('is-on');
    prepare(slides[0]);
    lanes.push({ slides, cur: 0, timer: 0, offset: cfg.offset ?? 0, first: true });
  }
  if (still) return;

  let paused = false, visible = true;
  const video = lane => lane.slides[lane.cur].querySelector('video');

  function schedule(lane) {
    clearTimeout(lane.timer);
    if (paused || !visible || lane.slides.length < 2) return;
    const v = video(lane);
    if (v) {
      v.onended = () => next(lane);
      v.play().catch(() => { lane.timer = setTimeout(() => next(lane), PHOTO_MS); }); // autoplay refused: hold the still
    } else {
      lane.timer = setTimeout(() => next(lane), PHOTO_MS + (lane.first ? lane.offset : 0));
    }
    lane.first = false;
  }

  function next(lane) {
    const prev = lane.slides[lane.cur];
    lane.cur = (lane.cur + 1) % lane.slides.length;
    const item = lane.slides[lane.cur];
    prepare(item);
    prepare(lane.slides[(lane.cur + 1) % lane.slides.length]);
    const v = video(lane);
    if (v) v.currentTime = 0;
    item.classList.add('is-on');
    prev.classList.remove('is-on');
    setTimeout(() => { const pv = prev.querySelector('video'); if (pv && !prev.classList.contains('is-on')) pv.pause(); }, FADE_MS);
    schedule(lane);
  }

  const run = () => lanes.forEach(schedule);
  const halt = () => lanes.forEach(l => { clearTimeout(l.timer); video(l)?.pause(); });

  // Run only while the intro is on screen and the tab is open.
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? run() : halt(); }).observe(reel);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; visible ? run() : halt(); });

  if (btn) {
    btn.hidden = false;
    btn.addEventListener('click', () => {
      paused = !paused;
      btn.setAttribute('aria-pressed', String(paused));
      btn.setAttribute('aria-label', t(paused ? 'intro.play' : 'intro.pause'));
      paused ? halt() : run();
    });
  }

  lanes.forEach(l => prepare(l.slides[1]));
  run();
}
