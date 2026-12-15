import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { initBooking } from './booking.js';
import { initSpeisekarte } from './speisekarte.js';
import { initGoogleReviews } from './google-reviews.js';
import { initMap } from './map.js';
import { initConsentBanner } from './consent.js';
import { initReel } from './reel.js';
import { loadLang, applyLang, lang, locale } from './i18n.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

// Text first, so animations split and measure the translated page.
await loadLang();
applyLang();

const booking = initBooking();
initGoogleReviews();
initMap();
initConsentBanner();
initReel();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

initSpeisekarte({
  onShow: panel => {
    if (!reduce) gsap.from(panel.querySelectorAll('h3, li'), { opacity: 0, y: 12, duration: 0.6, ease: 'power3.out', stagger: 0.025, overwrite: true });
  }
});

/* Smooth scroll, driven by GSAP's ticker so pinned scenes stay in sync */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* Impressum and Datenschutz sit folded at the bottom; a link to them unfolds them */
const openLegal = id => {
  const d = document.querySelector(id);
  if (d?.tagName === 'DETAILS' && !d.open) { d.open = true; ScrollTrigger.refresh(); }
};
if (location.hash) openLegal(location.hash);

const scrollTo = target => {
  if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
  else document.querySelector(target)?.scrollIntoView();
};

document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  if (id.length < 2 || !document.querySelector(id)) return;
  e.preventDefault();
  if (a.dataset.guests) booking.setGuests(+a.dataset.guests);
  openLegal(id);
  scrollTo(id);
}));

/* Header turns solid after the intro; brass progress thread */
const header = document.querySelector('.site-header');
ScrollTrigger.create({
  start: () => innerHeight * 0.9, end: 'max',
  onToggle: self => header.classList.toggle('is-solid', self.isActive)
});
gsap.to('.progress span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

/* Lantern light follows the pointer (works without motion too, it only answers the user) */
const stage = document.querySelector('.lantern-stage');
const light = { x: 50, y: 45 };
const paintLight = () => {
  stage.style.setProperty('--lx', light.x + '%');
  stage.style.setProperty('--ly', light.y + '%');
};
if (stage) {
  const move = e => {
    const r = stage.getBoundingClientRect();
    gsap.to(light, {
      x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100,
      duration: 0.7, ease: 'power3.out', overwrite: true, onUpdate: paintLight
    });
  };
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerdown', move);
}

/* Rooms: the visual follows the chapter you are reading (also without motion) */
const rvs = [...document.querySelectorAll('.rv')];
const roomEls = [...document.querySelectorAll('.room')];
const rvIndex = [...document.querySelectorAll('.rv-index li')];
let current = 0;
function showRoom(i) {
  if (i === current) return;
  const prev = rvs[current], next = rvs[i];
  current = i;
  rvIndex.forEach((li, n) => li.classList.toggle('is-on', n === i));
  if (reduce) { rvs.forEach((im, n) => im.classList.toggle('is-on', n === i)); return; }
  rvs.forEach(im => { if (im !== prev && im !== next) gsap.set(im, { zIndex: 0 }); });
  gsap.set(prev, { zIndex: 1 });
  gsap.set(next, { zIndex: 2 });
  gsap.fromTo(next, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.1, ease: 'expo.out', overwrite: true });
  gsap.to(prev, { scale: 1.06, duration: 1.1, ease: 'expo.out' });
}
// Measured live on every scroll, so late layout changes above cannot leave it stale.
const pickRoom = () => {
  const line = innerHeight * 0.55;
  let i = 0;
  roomEls.forEach((r, n) => { if (r.getBoundingClientRect().top <= line) i = n; });
  showRoom(i);
};
addEventListener('scroll', pickRoom, { passive: true });
addEventListener('resize', pickRoom);
pickRoom();

/* Count-up scores */
document.querySelectorAll('.count').forEach(el => {
  const to = parseFloat(el.dataset.to);
  const obj = { v: reduce ? to : to - 3 };
  ScrollTrigger.create({
    trigger: el, start: 'top 85%', once: true,
    onEnter: () => gsap.to(obj, { v: to, duration: reduce ? 0 : 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = obj.v.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }); } })
  });
});

/* Everything below only runs for people who are fine with motion */
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {

  /* 1 · Intro: films and photos of the house behind the name */
  const name = SplitText.create('.intro-name', { type: 'chars', charsClass: 'char' });
  gsap.from(name.chars, { yPercent: 60, opacity: 0, filter: 'blur(12px)', duration: 1.4, ease: 'expo.out', stagger: 0.045, delay: 0.2 });
  gsap.from('.intro-place, .intro-years', { opacity: 0, y: 14, duration: 1.2, ease: 'power3.out', delay: 0.9, stagger: 0.15 });
  // The picture opens from the middle outwards, like shutters on the old window.
  gsap.from('.reel-lane', { clipPath: 'inset(50% 0% 50% 0%)', duration: 1.6, ease: 'expo.inOut' });
  gsap.from('.reel-lane > *', { scale: 1.25, duration: 2.8, ease: 'power3.out' });

  gsap.timeline({
    scrollTrigger: { trigger: '.intro', start: 'top top', end: '+=60%', pin: true, scrub: 0.8, anticipatePin: 1 }
  })
    .to('.scroll-cue', { opacity: 0, duration: 0.1 }, 0)
    .to('.reel-lane', { scale: 1.06, ease: 'none', duration: 1 }, 0)
    .to('.y-then', { opacity: 0, y: -16, duration: 0.25 }, 0.25)
    .fromTo('.y-now', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.25 }, 0.45)
    .to('.intro-name', { scale: 0.86, y: '-6vh', ease: 'power1.inOut', duration: 1 }, 0)
    .to('.intro-shade', { opacity: 0.85, duration: 1 }, 0);

  /* 2 · Statement: words light up as you read */
  const words = SplitText.create('.statement-text', { type: lang === 'zh' ? 'chars' : 'words', wordsClass: 'word', charsClass: 'word' });
  gsap.to(lang === 'zh' ? words.chars : words.words, {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.statement', start: 'top 70%', end: 'bottom 60%', scrub: true }
  });

  gsap.from('.baechle-intro h2', {
    yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: '.baechle', start: 'top 70%' }
  });

  /* 4 · Rooms heading */
  gsap.from('.rooms-head > *', {
    y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12,
    scrollTrigger: { trigger: '.rooms-head', start: 'top 75%' }
  });

  /* 5 · Lantern: on touch screens the light wanders with the scroll */
  if (matchMedia('(hover: none)').matches && stage) {
    gsap.fromTo(light, { x: 15, y: 70 }, {
      x: 85, y: 30, ease: 'none', onUpdate: paintLight,
      scrollTrigger: { trigger: '.lantern', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }
  gsap.fromTo('.lantern-stage', { '--r': '5vmax' }, {
    '--r': '17vmax', ease: 'power2.out',
    scrollTrigger: { trigger: '.lantern', start: 'top 80%', end: 'top 10%', scrub: true }
  });
  gsap.from('.lantern-copy > *', {
    y: 30, opacity: 0, stagger: 0.15, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: '.lantern', start: 'top 40%' }
  });

  /* Kitchen: plates drift at different depths */
  [['.p1', -18], ['.p2', 26], ['.p3', -34], ['.p4', 20]].forEach(([sel, y]) => {
    gsap.fromTo(sel, { yPercent: -y, rotate: -y / 3 }, {
      yPercent: y, rotate: y / 3, ease: 'none',
      scrollTrigger: { trigger: '.kitchen', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
  /* Gaststube: photos drift at their own pace */
  [['.st-1', -6], ['.st-2', 10], ['.st-3', -12], ['.st-4', 16]].forEach(([sel, y]) => {
    gsap.fromTo(sel + ' img', { yPercent: -y / 2, scale: 1.12 }, {
      yPercent: y / 2, scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: sel, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
  gsap.from('.stube-text > *', {
    y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12,
    scrollTrigger: { trigger: '.stube', start: 'top 70%' }
  });

  /* Voices image slow zoom */
  gsap.fromTo('.voices-img', { scale: 1.12, clipPath: 'inset(12% 12% 12% 12%)' }, {
    scale: 1, clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
    scrollTrigger: { trigger: '.voices', start: 'top bottom', end: 'center center', scrub: true }
  });

  /* Section titles with Fraktur initials rise in */
  gsap.utils.toArray('.ledger-head h2, .arrival h2').forEach(h => {
    gsap.from(h, { y: 50, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  /* Footer name grows out of the dark */
  gsap.from('.footer-name', {
    yPercent: 30, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: true }
  });

  return () => { name.revert(); words.revert(); };
});

/* 3 · Am Bächle: wide screens walk sideways along the water, phones scroll straight down */
mm.add('(prefers-reduced-motion: no-preference) and (min-width: 961px)', () => {
  const track = document.querySelector('.baechle-track');
  const dist = () => track.scrollWidth - innerWidth;
  const walk = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: '.baechle', start: 'top top', end: () => '+=' + dist() * 0.6, pin: '.baechle-pin', scrub: 1, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1 }
  });
  document.querySelectorAll('.frame-in img').forEach(img => {
    gsap.fromTo(img, { xPercent: -8 }, {
      xPercent: 8, ease: 'none',
      scrollTrigger: { trigger: img.closest('.frame'), containerAnimation: walk, start: 'left right', end: 'right left', scrub: true }
    });
  });
});
mm.add('(prefers-reduced-motion: no-preference) and (max-width: 960px)', () => {
  document.querySelectorAll('.baechle .frame').forEach((f, i) => {
    const from = i % 2 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)';
    gsap.from(f.querySelector('.frame-in'), {
      clipPath: from, duration: 1.3, ease: 'expo.inOut',
      scrollTrigger: { trigger: f, start: 'top 85%' }
    });
    gsap.fromTo(f.querySelector('img'), { yPercent: -6 }, {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
});

/* Fonts, images and menu tabs change the page height after start: re-measure when it does */
let lastH = 0, refreshTimer;
new ResizeObserver(() => {
  const h = document.body.scrollHeight;
  if (Math.abs(h - lastH) < 2) return;
  lastH = h;
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
}).observe(document.body);
document.fonts?.ready.then(() => ScrollTrigger.refresh());
addEventListener('load', () => ScrollTrigger.refresh());
