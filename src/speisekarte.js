import KARTE from './speisekarte.json';

// Tabs for the Speisekarte. Data comes from the restaurant's current menu.
export function initSpeisekarte({ onShow } = {}) {
  const tabsEl = document.querySelector('.sk-tabs');
  const panel = document.querySelector('.sk-panel');
  if (!tabsEl || !panel) return;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };

  const tabs = KARTE.map((section, i) => {
    const b = el('button', 'sk-tab', section.tab);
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
    const next = e.key === 'ArrowRight' ? cur + 1 : e.key === 'ArrowLeft' ? cur - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const i = (next + tabs.length) % tabs.length;
    tabs[i].focus();
    show(i);
  });

  function show(i) {
    tabs.forEach((t, n) => {
      t.setAttribute('aria-selected', String(n === i));
      t.tabIndex = n === i ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tabs[i].id);
    panel.replaceChildren(...KARTE[i].groups.map(g => {
      const wrap = el('div', 'sk-group');
      wrap.appendChild(el('h3', null, g.title));
      const ul = el('ul');
      g.items.forEach(it => {
        const li = el('li');
        li.appendChild(el('span', null, it.name));
        li.appendChild(el('b', null, it.price));
        if (it.desc) li.appendChild(el('small', null, it.desc));
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
      return wrap;
    }));
    if (onShow) onShow(panel);
  }

  show(1);
}
