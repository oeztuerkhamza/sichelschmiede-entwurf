import { AvailabilityAPI as API } from './availability-mock.js';
import { t, plural, locale, bookingLang } from './i18n.js';

const BOOKING_URL = 'https://www.booking.com/hotel/de/sichelschmiede.de.html';
const IMG = import.meta.env.BASE_URL + 'img/';

const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmtDay = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' });
const fmtMonth = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' });
const fmtFull = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' });
const fmtWd = new Intl.DateTimeFormat(locale, { weekday: 'short' });
// Monday-first week; 2024-01-01 was a Monday.
const WEEKDAYS = Array.from({ length: 7 }, (_, i) => fmtWd.format(new Date(2024, 0, 1 + i)));
const euro = n => new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
const persons = n => plural('res.person', n);

export function initBooking() {
  const $ = id => document.getElementById(id);
  const inGuests = $('f-guests'), sumIn = $('sum-in'), sumOut = $('sum-out');
  const monthsEl = $('cal-months'), resultsEl = $('results');

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const state = { checkin: null, checkout: null, guests: +inGuests.value, view: new Date(today.getFullYear(), today.getMonth(), 1) };
  let rooms = [];
  const avail = {};

  const fitting = () => rooms.filter(r => r.maxGuests >= state.guests);
  const dayFree = key => !!avail[key] && fitting().some(r => avail[key][r.id] > 0);

  async function loadRange() {
    const from = new Date(state.view);
    const to = new Date(state.view.getFullYear(), state.view.getMonth() + 1, 0);
    const end = state.checkout && state.checkout > to ? state.checkout : to;
    Object.assign(avail, await API.getAvailability(iso(from), iso(end)));
  }

  function renderCalendar() {
    const first = new Date(state.view);
    const wrap = document.createElement('div');
    wrap.className = 'cal-month';
    const h = document.createElement('h3');
    h.textContent = fmtMonth.format(first);
    wrap.appendChild(h);
    const grid = document.createElement('div');
    grid.className = 'cal-grid';
    WEEKDAYS.forEach(w => { const s = document.createElement('span'); s.className = 'cal-wd'; s.textContent = w; grid.appendChild(s); });
    for (let i = 0; i < (first.getDay() + 6) % 7; i++) grid.appendChild(document.createElement('span'));

    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
      const date = new Date(first.getFullYear(), first.getMonth(), d);
      const past = date < today;
      const free = !past && dayFree(iso(date));
      const isIn = state.checkin && +date === +state.checkin;
      const isOut = state.checkout && +date === +state.checkout;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day ' + (past ? 'is-past' : free ? 'is-free' : 'is-full');
      if (isIn || isOut) btn.classList.add('is-sel');
      if (state.checkin && state.checkout && date > state.checkin && date < state.checkout) btn.classList.add('is-range');
      btn.textContent = d.toLocaleString(locale);
      // The departure day is not a night stayed, so it may be a booked-out day.
      const canBeCheckout = state.checkin && !state.checkout && date > state.checkin;
      btn.disabled = past || (!free && !canBeCheckout);
      btn.setAttribute('aria-label', fmtFull.format(date) + (past ? '' : ', ' + t(free ? 'cal.free' : 'cal.full')) +
        (isIn ? ', ' + t('form.in') : '') + (isOut ? ', ' + t('form.out') : ''));
      btn.addEventListener('click', () => pick(date));
      grid.appendChild(btn);
    }
    wrap.appendChild(grid);
    monthsEl.replaceChildren(wrap);
    $('cal-prev').disabled = state.view <= new Date(today.getFullYear(), today.getMonth(), 1);
  }

  function pick(date) {
    if (!state.checkin || state.checkout || date <= state.checkin) { state.checkin = date; state.checkout = null; }
    else state.checkout = date;
    update();
  }

  function renderSummary() {
    sumIn.textContent = state.checkin ? fmtDay.format(state.checkin) : '–';
    sumOut.textContent = state.checkout ? fmtDay.format(state.checkout) : '–';
  }

  function link() {
    return BOOKING_URL + '?' + new URLSearchParams({
      checkin: iso(state.checkin), checkout: iso(state.checkout), group_adults: String(state.guests),
      group_children: '0', no_rooms: '1', selected_currency: 'EUR', lang: bookingLang
    });
  }

  const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

  function renderResults() {
    if (!state.checkin) { resultsEl.replaceChildren(node('p', 'results-empty', t('res.empty'))); return; }
    if (!state.checkout) { resultsEl.replaceChildren(node('p', 'results-empty', t('res.pickOut', { date: fmtDay.format(state.checkin) }))); return; }

    const nights = Math.round((state.checkout - state.checkin) / 86400000);
    const keys = Array.from({ length: nights }, (_, i) => iso(addDays(state.checkin, i)));
    const list = fitting().map(r => ({ r, ok: keys.every(k => avail[k] && avail[k][r.id] > 0) })).sort((a, b) => b.ok - a.ok);

    const out = [node('p', 'results-stay', t('res.stay', {
      from: fmtDay.format(state.checkin), to: fmtDay.format(state.checkout), nights: plural('res.night', nights), persons: persons(state.guests)
    }))];
    if (!list.some(x => x.ok)) out.push(node('p', 'results-none', t('res.none')));
    const ul = node('ul', 'results-list');
    list.forEach(({ r, ok }) => {
      const li = node('li', 'result' + (ok ? '' : ' is-taken'));
      const img = node('img');
      Object.assign(img, { src: `${IMG}${r.images[0][0]}.webp`, alt: '', width: 110, height: 76, loading: 'lazy' });
      const info = node('div');
      info.append(
        node('h3', null, t(`room.${r.id}.name`)),
        node('p', null, [t(`room.${r.id}.beds`), r.size ? r.size.toLocaleString(locale) + ' m²' : '', t('res.upTo', { persons: persons(r.maxGuests) })].filter(Boolean).join(', ')),
        node('p', 'result-price', ok ? t('res.price', { price: euro(r.fromPrice) }) : t('res.taken'))
      );
      li.append(img, info);
      if (ok) {
        const a = node('a', 'btn', t('res.book'));
        Object.assign(a, { href: link(), target: '_blank', rel: 'noopener' });
        li.appendChild(a);
      }
      ul.appendChild(li);
    });
    out.push(ul, node('p', 'results-note', t('res.note')));
    resultsEl.replaceChildren(...out);
  }

  async function update() {
    await loadRange();
    renderCalendar();
    renderSummary();
    renderResults();
  }

  inGuests.addEventListener('change', () => { state.guests = +inGuests.value; update(); });
  $('cal-prev').addEventListener('click', () => { state.view = new Date(state.view.getFullYear(), state.view.getMonth() - 1, 1); update(); });
  $('cal-next').addEventListener('click', () => { state.view = new Date(state.view.getFullYear(), state.view.getMonth() + 1, 1); update(); });

  API.getRooms().then(r => { rooms = r; update(); });

  return {
    setGuests(n) { state.guests = n; inGuests.value = String(n); update(); }
  };
}
