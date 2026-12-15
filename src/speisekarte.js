import { lang, t } from './i18n.js';

// Same data as the digital menu at breisgau-digital.de/m/sichelschmiede, one file per language.
const menus = import.meta.glob('./menu/*.json');

export async function initSpeisekarte({ onShow } = {}) {
  const tabsEl = document.querySelector('.sk-tabs');
  const panel = document.querySelector('.sk-panel');
  if (!tabsEl || !panel) return;
  const load = menus[`./menu/${lang}.json`] || menus['./menu/de.json'];
  const karte = (await load()).default;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };

  const tabs = karte.map((_, i) => {
    const b = el('button', 'sk-tab', t(`menu.tab${i + 1}`));
    b.type = 'button';
    b.id = 'sk-tab-' + i;
    b.setAttribute('role', 'tab');
    b.addEventListener('click', () => show(i));
    tabsEl.appendChild(b);
    return b;
  });

  tabsEl.addEventListener('keydown', e => {
    const cur = tabs.indexOf(document.activeElement);
    if (cur < 0) return;
    const rtl = document.documentElement.dir === 'rtl';
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (cur + step + tabs.length) % tabs.length;
    tabs[i].focus();
    show(i);
  });

  function show(i) {
    tabs.forEach((tab, n) => {
      tab.setAttribute('aria-selected', String(n === i));
      tab.tabIndex = n === i ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tabs[i].id);
    panel.replaceChildren(...karte[i].map(g => {
      const wrap = el('div', 'sk-group');
      wrap.appendChild(el('h3', null, g.title));
      if (g.note) wrap.appendChild(el('p', 'sk-note', g.note));
      const ul = el('ul');
      g.items.forEach(([name, price, desc, num, marks]) => {
        const li = el('li');
        const label = el('span');
        if (num) { const n = el('i', 'sk-num', num); n.dir = 'ltr'; label.append(n, ' '); }
        label.append(name);
        // Kürzel für Zusatzstoffe und Allergene, erklärt unter der Karte
        if (marks) { const m = el('sup', 'sk-marks', marks.replaceAll(',', ', ')); m.dir = 'ltr'; label.append(m); }
        li.appendChild(label);
        const b = el('b', null, price);
        b.dir = 'ltr';
        li.appendChild(b);
        if (desc) li.appendChild(el('small', null, desc));
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
      return wrap;
    }));
    if (onShow) onShow(panel);
  }

  show(1);
}
