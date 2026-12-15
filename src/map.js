import { t, lang } from './i18n.js';
import { onConsent, grantConsent } from './consent.js';

// Keyless Google Maps embed (the "Share > Embed a map" endpoint).
const QUERY = 'Sichelschmiede, Insel 1, 79098 Freiburg im Breisgau';
const G_LANG = { zh: 'zh-CN' }[lang] || lang;
const SRC = `https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1s${encodeURIComponent(QUERY).replace(/%20/g, '+')}!3m1!1s${G_LANG}!5m1!1s${G_LANG}`;

export function initMap() {
  const section = document.getElementById('karte');
  if (!section) return;
  document.getElementById('map-load').addEventListener('click', grantConsent);
  onConsent(() => {
    if (section.querySelector('iframe')) return;
    const frame = document.createElement('iframe');
    frame.title = t('map.label');
    frame.src = SRC;
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    frame.allowFullscreen = true;
    document.getElementById('map-consent').hidden = true;
    section.append(frame);
  });
}
