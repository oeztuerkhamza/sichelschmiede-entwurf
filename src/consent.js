// One consent for all Google content (map + reviews), stored in localStorage:
// '1' = accepted, '0' = declined, missing = not asked yet.
const KEY = 'g-consent';
const listeners = [];

export function hasConsent() {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

function asked() {
  try { return localStorage.getItem(KEY) !== null; } catch { return false; }
}

function save(value) {
  try { localStorage.setItem(KEY, value); } catch {}
}

/** Run fn now if consent is given, otherwise as soon as it is. */
export function onConsent(fn) {
  listeners.push(fn);
  if (hasConsent()) fn();
}

export function grantConsent() {
  const first = !hasConsent();
  save('1');
  if (first) listeners.forEach(fn => fn());
}

export function initConsentBanner() {
  const box = document.getElementById('consent');
  if (!box) return;
  const close = () => { box.hidden = true; };
  const open = () => { box.hidden = false; document.getElementById('consent-accept').focus(); };
  document.getElementById('consent-accept').addEventListener('click', () => { close(); grantConsent(); });
  document.getElementById('consent-deny').addEventListener('click', () => {
    close();
    if (hasConsent()) { save('0'); location.reload(); } else save('0');
  });
  document.getElementById('consent-open')?.addEventListener('click', open);
  if (!asked()) box.hidden = false;
}
