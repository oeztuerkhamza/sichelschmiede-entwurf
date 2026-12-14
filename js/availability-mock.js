/*
 * Mock availability API.
 * Stands in for the real channel-manager feed (Beds24 API V2: rooms + bookings).
 * Same shape the real adapter should return, so app.js does not change when it is swapped:
 *   getRooms()                      -> Promise<Room[]>
 *   getAvailability(fromISO, toISO) -> Promise<{ [dateISO]: { [roomId]: freeUnits } }>
 * Data is deterministic per date, so every visitor sees the same calendar.
 */
(function () {
  const ROOMS = [
    {
      id: 'ez', name: 'Einzelzimmer', units: 1, maxGuests: 1, size: null, fromPrice: 116,
      beds: '1 Einzelbett',
      features: ['Stadtblick', 'Eigenes Bad mit Dusche und WC', 'Flachbild-TV', 'Minibar'],
      text: 'Ein kleines, warmes Zimmer mit Holzvertäfelung für alle, die allein in Freiburg unterwegs sind.',
      images: [['ez', 'Einzelzimmer mit Holzvertäfelung und rot bezogenem Bett']]
    },
    {
      id: 'eco', name: 'Economy Doppelzimmer', units: 1, maxGuests: 2, size: 18, fromPrice: 116,
      beds: '1 Doppelbett',
      features: ['Stadtblick', 'Eigenes Bad', 'Flachbild-TV', 'Minibar'],
      text: 'Unter dem Dach, mit sichtbaren Balken. Das günstigste Zimmer für zwei.',
      images: [['economy', 'Doppelbett unter dunklen Dachbalken']]
    },
    {
      id: 'dz', name: 'Doppelzimmer', units: 4, maxGuests: 2, size: 18, fromPrice: 143,
      beds: '1 Doppelbett',
      features: ['Stadtblick', 'Eigenes Bad mit Dusche und WC', 'Flachbild-TV', 'Minibar'],
      text: 'Massive Holzbetten, alte Bilder und Blick auf die Altstadt. Vier dieser Zimmer gibt es im Haus.',
      images: [['dz', 'Doppelzimmer mit Holzbett und Gemälde über dem Kopfende'], ['dz-2', 'Helles Doppelzimmer mit Holzdecke'], ['dz-3', 'Doppelzimmer unter der Dachschräge']]
    },
    {
      id: 'suite', name: 'Familiensuite', units: 1, maxGuests: 4, size: 48, fromPrice: 260,
      beds: '1 Doppelbett, 1 Schlafsofa, 1 Futonbett',
      features: ['Stadtblick', 'Badewanne', 'Kühlschrank und Wasserkocher', 'Flachbild-TV', 'Minibar'],
      text: '48 m² unter alten Balken, mit Sitzecke und Badewanne. Platz für bis zu vier Personen.',
      images: [['suite', 'Familiensuite mit Esstisch und Fachwerkbalken'], ['suite-2', 'Wohnbereich der Familiensuite mit Sofa'], ['suite-bad', 'Bad der Familiensuite mit Eckbadewanne']]
    }
  ];

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 10000) / 10000;
  }

  function occupancyRate(d) {
    const day = d.getDay(), m = d.getMonth(), date = d.getDate();
    let p = 0.5;
    if (day === 5 || day === 6) p += 0.28;
    if (m >= 5 && m <= 8) p += 0.15;
    if ((m === 11 && date >= 20) || (m === 0 && date <= 2)) p += 0.25;
    return Math.min(p, 0.95);
  }

  function iso(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function freeUnits(room, d) {
    const p = occupancyRate(d);
    let free = 0;
    for (let u = 0; u < room.units; u++) {
      if (hash(iso(d) + room.id + u) >= p) free++;
    }
    return free;
  }

  window.AvailabilityAPI = {
    getRooms() { return Promise.resolve(ROOMS); },
    getAvailability(fromISO, toISO) {
      const out = {};
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const d = new Date(fromISO + 'T00:00:00'), end = new Date(toISO + 'T00:00:00');
      while (d <= end) {
        const row = {};
        ROOMS.forEach(r => { row[r.id] = d < today ? 0 : freeUnits(r, d); });
        out[iso(d)] = row;
        d.setDate(d.getDate() + 1);
      }
      return new Promise(res => setTimeout(() => res(out), 120));
    }
  };
})();
