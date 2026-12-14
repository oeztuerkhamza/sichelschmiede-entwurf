(function () {
  const API = window.AvailabilityAPI;
  const BOOKING_URL = 'https://www.booking.com/hotel/de/sichelschmiede.de.html';
  const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

  const $ = id => document.getElementById(id);
  const form = $('search-form'), inIn = $('f-checkin'), inOut = $('f-checkout'), inGuests = $('f-guests');
  const monthsEl = $('cal-months'), resultsEl = $('results');

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const state = { checkin: null, checkout: null, guests: 2, view: new Date(today.getFullYear(), today.getMonth(), 1) };
  let rooms = [];
  let avail = {};

  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parse = s => (s ? new Date(s + 'T00:00:00') : null);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmt = d => d.getDate() + '. ' + MONTHS[d.getMonth()];
  const euro = n => n.toLocaleString('de-DE') + ' €';

  inIn.min = iso(today);
  inOut.min = iso(addDays(today, 1));

  function fittingRooms() { return rooms.filter(r => r.maxGuests >= state.guests); }

  function dayFree(dateISO) {
    const row = avail[dateISO];
    return !!row && fittingRooms().some(r => row[r.id] > 0);
  }

  async function loadRange() {
    const from = new Date(state.view);
    const to = new Date(state.view.getFullYear(), state.view.getMonth() + 2, 0);
    const extra = state.checkout && state.checkout > to ? state.checkout : to;
    avail = Object.assign(avail, await API.getAvailability(iso(from), iso(extra)));
  }

  function renderCalendar() {
    monthsEl.innerHTML = '';
    for (let m = 0; m < 2; m++) {
      const first = new Date(state.view.getFullYear(), state.view.getMonth() + m, 1);
      const wrap = document.createElement('div');
      wrap.className = 'cal-month';
      const title = document.createElement('h3');
      title.textContent = MONTHS[first.getMonth()] + ' ' + first.getFullYear();
      wrap.appendChild(title);

      const grid = document.createElement('div');
      grid.className = 'cal-grid';
      grid.setAttribute('role', 'grid');
      WEEKDAYS.forEach(w => { const h = document.createElement('span'); h.className = 'cal-wd'; h.textContent = w; grid.appendChild(h); });
      const offset = (first.getDay() + 6) % 7;
      for (let i = 0; i < offset; i++) grid.appendChild(document.createElement('span'));

      const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      for (let d = 1; d <= days; d++) {
        const date = new Date(first.getFullYear(), first.getMonth(), d);
        const key = iso(date);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cal-day';
        btn.textContent = d;
        const past = date < today;
        const free = !past && dayFree(key);
        const isIn = state.checkin && +date === +state.checkin;
        const isOut = state.checkout && +date === +state.checkout;
        const inRange = state.checkin && state.checkout && date > state.checkin && date < state.checkout;
        if (past) btn.classList.add('is-past');
        else btn.classList.add(free ? 'is-free' : 'is-full');
        if (isIn || isOut) btn.classList.add('is-sel');
        if (inRange) btn.classList.add('is-range');
        // A checkout day only needs to be after check-in; it is not a night stayed.
        const selectableAsCheckout = state.checkin && !state.checkout && date > state.checkin;
        btn.disabled = past || (!free && !selectableAsCheckout);
        btn.setAttribute('aria-label', fmt(date) + ' ' + date.getFullYear() + (past ? '' : free ? ', frei' : ', ausgebucht') + (isIn ? ', Anreise' : '') + (isOut ? ', Abreise' : ''));
        btn.addEventListener('click', () => pickDay(date));
        grid.appendChild(btn);
      }
      wrap.appendChild(grid);
      monthsEl.appendChild(wrap);
    }
    $('cal-prev').disabled = state.view <= new Date(today.getFullYear(), today.getMonth(), 1);
  }

  function pickDay(date) {
    if (!state.checkin || state.checkout || date <= state.checkin) {
      state.checkin = date; state.checkout = null;
    } else {
      state.checkout = date;
    }
    syncInputs();
    update();
  }

  function syncInputs() {
    inIn.value = state.checkin ? iso(state.checkin) : '';
    inOut.value = state.checkout ? iso(state.checkout) : '';
    inGuests.value = String(state.guests);
    if (state.checkin) inOut.min = iso(addDays(state.checkin, 1));
  }

  function bookingLink() {
    const p = new URLSearchParams({
      checkin: iso(state.checkin), checkout: iso(state.checkout),
      group_adults: String(state.guests), no_rooms: '1', group_children: '0',
      selected_currency: 'EUR', lang: 'de'
    });
    return BOOKING_URL + '?' + p.toString();
  }

  function renderResults() {
    if (!state.checkin) {
      resultsEl.innerHTML = '<p class="results-empty">Wählen Sie Anreise und Abreise, dann sehen Sie hier, welche Zimmer frei sind.</p>';
      return;
    }
    if (!state.checkout) {
      resultsEl.innerHTML = '<p class="results-empty">Anreise am ' + fmt(state.checkin) + '. Wählen Sie jetzt Ihren Abreisetag.</p>';
      return;
    }
    const nights = Math.round((state.checkout - state.checkin) / 86400000);
    const nightKeys = Array.from({ length: nights }, (_, i) => iso(addDays(state.checkin, i)));
    const list = fittingRooms().map(r => ({ r, ok: nightKeys.every(k => avail[k] && avail[k][r.id] > 0) }));
    const free = list.filter(x => x.ok);

    let html = '<p class="results-stay">' + fmt(state.checkin) + ' bis ' + fmt(state.checkout) + ', ' + nights + (nights === 1 ? ' Nacht' : ' Nächte') + ', ' + state.guests + (state.guests === 1 ? ' Person' : ' Personen') + '</p>';
    if (!free.length) {
      html += '<p class="results-none">Für diese Daten ist kein passendes Zimmer frei. Wählen Sie im Kalender andere Tage, grüne Tage haben noch Platz.</p>';
    }
    html += '<ul class="results-list">';
    list.sort((a, b) => b.ok - a.ok).forEach(({ r, ok }) => {
      html += '<li class="result' + (ok ? '' : ' is-taken') + '">' +
        '<img src="img/' + r.images[0][0] + '.webp" alt="" width="160" height="107" loading="lazy">' +
        '<div class="result-body"><h3>' + r.name + '</h3>' +
        '<p>' + r.beds + (r.size ? ', ' + r.size + ' m²' : '') + ', bis ' + r.maxGuests + (r.maxGuests === 1 ? ' Person' : ' Personen') + '</p>' +
        (ok
          ? '<p class="result-price">ab ' + euro(r.fromPrice) + ' pro Nacht, Frühstück inklusive</p>'
          : '<p class="result-price">In diesem Zeitraum belegt</p>') +
        '</div>' +
        (ok ? '<a class="btn" href="' + bookingLink() + '" target="_blank" rel="noopener">Bei Booking.com buchen</a>' : '') +
        '</li>';
    });
    html += '</ul><p class="results-note">Den genauen Preis und die Stornobedingungen sehen Sie bei Booking.com, bevor Sie buchen.</p>';
    resultsEl.innerHTML = html;
  }

  async function update() {
    await loadRange();
    renderCalendar();
    renderResults();
  }

  function renderRooms() {
    const el = $('room-list');
    el.innerHTML = rooms.map(r =>
      '<article class="room" id="zimmer-' + r.id + '">' +
        '<div class="room-photos">' + r.images.map(([src, alt], i) =>
          '<img class="' + (i === 0 ? 'room-main' : 'room-thumb') + '" src="img/' + src + '.webp" alt="' + alt + '" loading="lazy" width="1024" height="683">').join('') +
        '</div>' +
        '<div class="room-text">' +
          '<h3>' + r.name + '</h3>' +
          '<p class="room-meta">' + r.beds + (r.size ? ', ' + r.size + ' m²' : '') + ', bis ' + r.maxGuests + (r.maxGuests === 1 ? ' Person' : ' Personen') + (r.units > 1 ? ', ' + r.units + ' Zimmer' : '') + '</p>' +
          '<p>' + r.text + '</p>' +
          '<ul class="room-features">' + r.features.map(f => '<li>' + f + '</li>').join('') + '</ul>' +
          '<p class="room-price">ab ' + euro(r.fromPrice) + ' pro Nacht, mit Frühstück</p>' +
          '<button type="button" class="btn btn-ghost" data-guests="' + Math.min(r.maxGuests, 2) + '">Freie Tage ansehen</button>' +
        '</div>' +
      '</article>').join('');
    el.querySelectorAll('[data-guests]').forEach(b => b.addEventListener('click', () => {
      state.guests = +b.dataset.guests;
      syncInputs();
      update();
      $('verfuegbarkeit').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const ci = parse(inIn.value), co = parse(inOut.value);
    state.guests = +inGuests.value;
    if (ci && co && co <= ci) {
      inOut.setCustomValidity('Die Abreise muss nach der Anreise liegen.');
      inOut.reportValidity();
      return;
    }
    inOut.setCustomValidity('');
    state.checkin = ci; state.checkout = co;
    if (ci) state.view = new Date(ci.getFullYear(), ci.getMonth(), 1);
    update();
    $('verfuegbarkeit').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  inOut.addEventListener('input', () => inOut.setCustomValidity(''));
  inIn.addEventListener('change', () => { if (inIn.value) inOut.min = iso(addDays(parse(inIn.value), 1)); });
  inGuests.addEventListener('change', () => { state.guests = +inGuests.value; update(); });

  $('cal-prev').addEventListener('click', () => { state.view = new Date(state.view.getFullYear(), state.view.getMonth() - 1, 1); update(); });
  $('cal-next').addEventListener('click', () => { state.view = new Date(state.view.getFullYear(), state.view.getMonth() + 1, 1); update(); });

  API.getRooms().then(r => { rooms = r; renderRooms(); update(); });
})();
