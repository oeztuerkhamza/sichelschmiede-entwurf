import de from './i18n/de.json';

// Same 15 languages as the digital menu (breisgau-digital.de/m/sichelschmiede).
export const LANGS = [
  ['de', 'Deutsch'], ['en', 'English'], ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano'],
  ['el', 'Ελληνικά'], ['ru', 'Русский'], ['tr', 'Türkçe'], ['ku', 'Kurdî'], ['ar', 'العربية'],
  ['fa', 'فارسی'], ['ur', 'اردو'], ['hi', 'हिन्दी'], ['zh', '中文'], ['ko', '한국어']
];
// Fraktur initials only work for Latin script.
const LATIN = ['de', 'en', 'fr', 'es', 'it', 'tr', 'ku'];
// Booking.com interface languages; others fall back to English.
const BOOKING_LANG = { de: 'de', en: 'en-gb', fr: 'fr', es: 'es', it: 'it', el: 'el', ru: 'ru', tr: 'tr', ar: 'ar', zh: 'zh-cn', ko: 'ko' };
// Intl locale for dates and numbers (Kurmanji has little Intl data; Latin digits for Urdu/Persian/Arabic stay readable).
const INTL = { ku: 'ku', ar: 'ar-u-nu-latn', fa: 'fa-u-nu-latn', ur: 'ur-u-nu-latn' };

const dicts = import.meta.glob(['./i18n/*.json', '!./i18n/de.json']);

export const lang = document.documentElement.lang || 'de';
export const locale = INTL[lang] || lang;
export const bookingLang = BOOKING_LANG[lang] || 'en-gb';
let dict = de;

export async function loadLang() {
  const loader = dicts[`./i18n/${lang}.json`];
  if (loader) dict = (await loader()).default;
}

export function t(key, vars) {
  let s = dict[key] ?? de[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return s;
}

/** n with the right plural form: keys "<base>.one" / "<base>.other". */
export function plural(base, n) {
  const cat = new Intl.PluralRules(locale).select(n);
  return t(`${base}.${cat === 'one' ? 'one' : 'other'}`, { n: n.toLocaleString(locale) });
}

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function applyLang() {
  document.title = t('meta.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.desc'));
  if (lang !== 'de') {
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ini]').forEach(el => {
      const s = t(el.dataset.i18nIni);
      el.innerHTML = LATIN.includes(lang) ? `<span class="ini">${esc(s.charAt(0))}</span>${esc(s.slice(1))}` : esc(s);
    });
    for (const attr of ['alt', 'aria-label']) {
      document.querySelectorAll(`[data-i18n-${attr}]`).forEach(el => el.setAttribute(attr, t(el.getAttribute(`data-i18n-${attr}`))));
    }
  }
  // Translations are ours, not user input; only the phone link is markup.
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = esc(t(el.dataset.i18nHtml)).replace('{tel}', '<a href="tel:+4976135037">0761 35037</a>');
  });

  // Digital menu opens in the same language; list the other languages below the button.
  const digital = document.querySelector('[data-i18n="menu.digital"]');
  if (digital) digital.href = `https://breisgau-digital.de/m/sichelschmiede?l=${lang}`;
  const langs = document.querySelector('.sk-langs');
  if (langs) langs.textContent = LANGS.filter(([c]) => c !== lang).map(([, n]) => n).join(', ');

  buildSwitcher();
  document.documentElement.classList.remove('i18n-wait');
}

function buildSwitcher() {
  const header = document.querySelector('.site-header');
  const box = document.createElement('details');
  box.className = 'lang-switch';
  const sum = document.createElement('summary');
  sum.textContent = lang.toUpperCase();
  sum.setAttribute('aria-label', t('lang.label'));
  const list = document.createElement('ul');
  LANGS.forEach(([code, name]) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `?l=${code}`;
    a.hreflang = code;
    a.lang = code;
    a.textContent = name;
    if (code === lang) a.setAttribute('aria-current', 'true');
    li.appendChild(a);
    list.appendChild(li);
  });
  box.append(sum, list);
  header.insertBefore(box, header.querySelector('.btn'));
  document.addEventListener('click', e => { if (!box.contains(e.target)) box.open = false; });
}
