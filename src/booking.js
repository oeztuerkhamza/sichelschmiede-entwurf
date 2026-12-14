import { AvailabilityAPI as API } from './availability-mock.js';

const BOOKING_URL = 'https://www.booking.com/hotel/de/sichelschmiede.de.html';
const IMG = import.meta.env.BASE_URL + 'img/';
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const parse = s => (s ? new Date(s + 'T00:00:00') : null);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmt = d => d.getDate() + '. ' + MONTHS[d.getMonth()];
const euro = n => n.toLocaleString('de-DE') + ' €';
const persons = n => n + (n === 1 ? ' Person' : ' Personen');

export function initBooking() {
  const $ = id => document.getElementById(id);
  const form = $('search-form'), inIn = $('f-checkin'), inOut = $('f-checkout'), inGuests = $('f-guests');
  const monthsEl = $('cal-months'), resultsEl = $('results');

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const state = { checkin: null, checkout: null, guests: 2, view: new Date(today.getFullYear(), today.getMonth(), 1) };
  let rooms = [];
  let avail = {};

  inIn.min = iso(today);
  inOut.min = iso(addDays(today, 1));

  const fitting = () => rooms.filter(r => r.maxGuests >= state.guests);
  const dayFree = key => !!avail[key] && fitting().some(r => avail[key][r.id] > 0);

  async function loadRange() {
    const from = new Date(state.view);
    const to = new Date(state.view.getFullYear(), state.view.getMonth() + 2, 0);
    const end = state.checkout && state.checkout > to ? state.checkout : to;
    Object.assign(avail, await API.getAvailability(iso(from), iso(end)));
  }

  function renderCalendar() {
    monthsEl.innerHTML = '';
    for (let m = 0; m < 2; m++) {
      const first = new Date(state.view.getFullYear(), state.view.getMonth() + m, 1);
      const wrap = document.createElement('div');
      wrap.className = 'cal-month';
      wrap.innerHTML = '<h3>' + MONTHS[first.getMonth()] + ' ' + first.getFullYear() + '</h3>';
      const grid = document.createElement('div');
      grid.className = 'cal-grid';
      WEEKDAYS.forEach(w => grid.insertAdjacentHTML('beforeend', '<span class="cal-wd">' + w + '</span>'));
      for (let i = 0; i < (first.getDay() + 6) % 7; i++) grid.appendChild(document.createElement('span'));

      const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      for (let d = 1; d <= days; d++) {
        const date = new Date(first.getFullYear(), first.getMonth(), d);
        const key = iso(date);
        const past = date < today;
        const free = !past && dayFree(key);
        const isIn = state.checkin && +date === +state.checkin;
        const isOut = state.checkout && +date === +state.checkout;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cal-day ' + (past ? 'is-past' : free ? 'is-free' : 'is-full');
        if (isIn || isOut) btn.classList.add('is-sel');
        if (state.checkin && state.checkout && date > state.checkin && date < state.checkout) btn.classList.add('is-range');
        btn.textContent = d;
        // The departure day is not a night stayed, so it may be a booked-out day.
        const canBeCheckout = state.checkin && !state.checkout && date > state.checkin;
        btn.disabled = past || (!free && !canBeCheckout);
        btn.setAttribute('aria-label', fmt(date) + ' ' + date.getFullYear() + (past ? '' : free ? ', frei' : ', ausgebucht') + (isIn ? ', Anreise' : '') + (isOut ? ', Abreise' : ''));
        btn.addEventListener('click', () => pick(date));
        grid.appendChild(btn);
      }
      wrap.appendChild(grid);
      monthsEl.appendChild(wrap);
    }
    $('cal-prev').disabled = state.view <= new Date(today.getFullYear(), today.getMonth(), 1);
  }

  function pick(date) {
    if (!state.checkin || state.checkout || date <= state.checkin) { state.checkin = date; state.checkout = null; }
    else state.checkout = date;
    sync();
    update();
  }

  function sync() {
    inIn.value = state.checkin ? iso(state.checkin) : '';
    inOut.value = state.checkout ? iso(state.checkout) : '';
    inGuests.value = String(state.guests);
    if (state.checkin) inOut.min = iso(addDays(state.checkin, 1));
  }

  function link() {
    return BOOKING_URL + '?' + new URLSearchParams({
      checkin: iso(state.checkin), checkout: iso(state.checkout), group_adults: String(state.guests),
      group_children: '0', no_rooms: '1', selected_currency: 'EUR', lang: 'de'
    });
  }

  function renderResults() {
    if (!state.checkin) {
      resultsEl.innerHTML = '<p class="results-empty">Wählen Sie im Kalender Ihren Anreisetag.</p>';
      return;
    }
    if (!state.checkout) {
      resultsEl.innerHTML = '<p class="results-empty">Anreise am ' + fmt(state.checkin) + '. Wählen Sie jetzt Ihren Abreisetag.</p>';
      return;
    }
    const nights = Math.round((state.checkout - state.checkin) / 86400000);
    const keys = Array.from({ length: nights }, (_, i) => iso(addDays(state.checkin, i)));
    const list = fitting().map(r => ({ r, ok: keys.every(k => avail[k] && avail[k][r.id] > 0) })).sort((a, b) => b.ok - a.ok);

    let html = '<p class="results-stay">' + fmt(state.checkin) + ' bis ' + fmt(state.checkout) + ', ' + nights + (nights === 1 ? ' Nacht' : ' Nächte') + ', ' + persons(state.guests) + '</p>';
    if (!list.some(x => x.ok)) html += '<p class="results-none">Für diese Tage ist kein passendes Zimmer frei. Grüne Tage im Kalender haben noch Platz.</p>';
    html += '<ul class="results-list">' + list.map(({ r, ok }) =>
      '<li class="result' + (ok ? '' : ' is-taken') + '">' +
        '<img src="' + IMG + r.images[0][0] + '.webp" alt="" width="110" height="76" loading="lazy">' +
        '<div><h3>' + r.name + '</h3><p>' + r.beds + (r.size ? ', ' + r.size + ' m²' : '') + ', bis ' + persons(r.maxGuests) + '</p>' +
        '<p class="result-price">' + (ok ? 'ab ' + euro(r.fromPrice) + ' pro Nacht, Frühstück inklusive' : 'In diesem Zeitraum belegt') + '</p></div>' +
        (ok ? '<a class="btn" href="' + link() + '" target="_blank" rel="noopener">Bei Booking.com buchen</a>' : '') +
      '</li>').join('') + '</ul>';
    html += '<p class="results-note">Den genauen Preis und die Stornobedingungen sehen Sie bei Booking.com, bevor Sie buchen.</p>';
    resultsEl.innerHTML = html;
  }

  async function update() {
    await loadRange();
    renderCalendar();
    renderResults();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const ci = parse(inIn.value), co = parse(inOut.value);
    if (ci && co && co <= ci) {
      inOut.setCustomValidity('Die Abreise muss nach der Anreise liegen.');
      inOut.reportValidity();
      return;
    }
    inOut.setCustomValidity('');
    state.guests = +inGuests.value;
    state.checkin = ci; state.checkout = co;
    if (ci) state.view = new Date(ci.getFullYear(), ci.getMonth(), 1);
    update();
  });
  inOut.addEventListener('input', () => inOut.setCustomValidity(''));
  inIn.addEventListener('change', () => { if (inIn.value) inOut.min = iso(addDays(parse(inIn.value), 1)); });
  inGuests.addEventListener('change', () => { state.guests = +inGuests.value; update(); });
  $('cal-prev').addEventListener('click', () => { state.view = new Date(state.view.getFullYear(), state.view.getMonth() - 1, 1); update(); });
  $('cal-next').addEventListener('click', () => { state.view = new Date(state.view.getFullYear(), state.view.getMonth() + 1, 1); update(); });

  API.getRooms().then(r => { rooms = r; update(); });

  return {
    setGuests(n) { state.guests = n; sync(); update(); }
  };
}
