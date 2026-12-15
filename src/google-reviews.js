import { t, plural, lang, locale } from './i18n.js';

// Live Google reviews via the Maps JavaScript API (Places, New).
// The key is public by design; restrict it in Google Cloud to this site's
// HTTP referrers and to "Maps JavaScript API" + "Places API (New)".
const KEY = import.meta.env.VITE_GMAPS_KEY;
const QUERY = 'Hotel Sichelschmiede, Insel 1, 79098 Freiburg im Breisgau';
const MAPS_SEARCH = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Hotel Sichelschmiede Freiburg');
const G_LANG = { zh: 'zh-CN' }[lang] || lang;
const CONSENT = 'g-consent';

function loadMaps() {
  return new Promise((resolve, reject) => {
    window.__gmReady = resolve;
    window.gm_authFailure = () => reject(new Error('auth'));
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&v=weekly&loading=async&language=${G_LANG}&callback=__gmReady`;
    s.async = true;
    s.onerror = reject;
    document.head.append(s);
  });
}

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

function stars(rating) {
  const r = Math.round(rating);
  const s = el('span', 'g-stars', '★'.repeat(r) + '☆'.repeat(5 - r));
  s.setAttribute('role', 'img');
  s.setAttribute('aria-label', t('g.stars', { rating: rating.toLocaleString(locale, { maximumFractionDigits: 1 }) }));
  return s;
}

function render(place, $) {
  $.sum.replaceChildren(
    el('strong', 'g-rating', place.rating.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })),
    stars(place.rating),
    el('span', 'g-count', plural('g.count', place.userRatingCount)),
  );
  $.list.replaceChildren(...(place.reviews || []).filter(r => r.text).map(r => {
    const li = el('li', 'g-review');
    const who = el('p', 'g-author');
    const a = r.authorAttribution;
    if (a?.photoURI) {
      const img = el('img');
      img.src = a.photoURI; img.alt = ''; img.width = 36; img.height = 36;
      img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
      who.append(img);
    }
    const name = el(a?.uri ? 'a' : 'span', null, a?.displayName || '');
    if (a?.uri) { name.href = a.uri; name.target = '_blank'; name.rel = 'noopener'; }
    who.append(name);
    const meta = el('p', 'g-meta');
    meta.append(stars(r.rating), el('span', null, r.relativePublishTimeDescription || ''));
    const text = el('p', 'g-text', r.text);
    if (r.textLanguageCode) text.lang = r.textLanguageCode;
    li.append(who, meta, text);
    return li;
  }));
  $.all.href = place.googleMapsURI || MAPS_SEARCH;
  $.foot.hidden = false;
}

export function initGoogleReviews() {
  const section = document.getElementById('google-bewertungen');
  if (!KEY || !section) return;
  const $ = {
    sum: document.getElementById('g-sum'),
    list: document.getElementById('g-list'),
    foot: document.getElementById('g-foot'),
    all: document.getElementById('g-all'),
    consent: document.getElementById('g-consent'),
    load: document.getElementById('g-load'),
  };
  section.hidden = false;
  $.all.href = MAPS_SEARCH;

  let started = false;
  async function start() {
    if (started) return;
    started = true;
    $.consent.hidden = true;
    section.setAttribute('aria-busy', 'true');
    try {
      await loadMaps();
      const { Place } = await google.maps.importLibrary('places');
      const { places } = await Place.searchByText({
        textQuery: QUERY,
        fields: ['displayName', 'rating', 'userRatingCount', 'reviews', 'googleMapsURI'],
        language: G_LANG,
        maxResultCount: 1,
      });
      if (!places?.[0]?.rating) throw new Error('no place');
      render(places[0], $);
    } catch {
      $.sum.replaceChildren(el('span', 'g-error', t('g.error')));
      $.foot.hidden = false;
    } finally {
      section.removeAttribute('aria-busy');
    }
  }

  $.load.addEventListener('click', () => {
    try { localStorage.setItem(CONSENT, '1'); } catch {}
    start();
  });

  let consented = false;
  try { consented = localStorage.getItem(CONSENT) === '1'; } catch {}
  if (consented) {
    $.consent.hidden = true;
    new IntersectionObserver((entries, io) => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); start(); }
    }, { rootMargin: '600px 0px' }).observe(section);
  }
}
