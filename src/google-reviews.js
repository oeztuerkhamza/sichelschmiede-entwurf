import { t, plural, lang, locale } from './i18n.js';

// Google reviews, fetched at build time by scripts/fetch-reviews.mjs into public/reviews/.
// Visitors load only these static files, nothing from Google, so no consent is needed.
const DIR = import.meta.env.BASE_URL + 'reviews/';
const MAPS_SEARCH = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Hotel Sichelschmiede Freiburg');

async function fetchPlace() {
  const res = await fetch(DIR + lang + '.json');
  if (!res.ok) throw new Error(`reviews ${res.status}`);
  return res.json();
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
    el('span', 'g-count', plural('g.count', place.count)),
  );
  $.list.replaceChildren(...place.reviews.map(r => {
    const li = el('li', 'g-review');
    const who = el('p', 'g-author');
    if (r.photo) {
      const img = el('img');
      img.src = DIR + 'img/' + r.photo; img.alt = ''; img.width = 36; img.height = 36;
      img.loading = 'lazy';
      who.append(img);
    }
    const name = el(r.uri ? 'a' : 'span', null, r.author);
    if (r.uri) { name.href = r.uri; name.target = '_blank'; name.rel = 'noopener'; }
    who.append(name);
    const meta = el('p', 'g-meta');
    meta.append(stars(r.rating), el('span', null, r.when));
    const text = el('p', 'g-text', r.text);
    if (r.textLang) text.lang = r.textLang;
    li.append(who, meta, text);
    return li;
  }));
  $.all.href = place.uri || MAPS_SEARCH;
  $.foot.hidden = false;
}

export function initGoogleReviews() {
  const section = document.getElementById('google-bewertungen');
  if (!section) return;
  const $ = {
    sum: document.getElementById('g-sum'),
    list: document.getElementById('g-list'),
    foot: document.getElementById('g-foot'),
    all: document.getElementById('g-all'),
  };
  $.all.href = MAPS_SEARCH;
  fetchPlace().then(place => {
    if (!place.rating) throw new Error('no rating');
    section.hidden = false;
    render(place, $);
  }).catch(err => console.warn('Google reviews:', err));
}
