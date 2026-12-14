# Sichelschmiede – Website-Entwurf

Statischer Entwurf (HTML/CSS/JS, kein Build) für Hotel & Restaurant Sichelschmiede, Freiburg.
Erstellt von Breisgau Digital. Keine offizielle Website des Hotels.

## Aufbau

- `index.html` – Seite (Deutsch)
- `css/style.css`, `css/fonts.css` – Gestaltung, Schriften lokal eingebunden (keine Google-Fonts-Anfragen)
- `js/availability-mock.js` – Beispiel-Verfügbarkeiten. Ersetzt später den Adapter zur Beds24 API V2, gleiche Schnittstelle (`getRooms`, `getAvailability`)
- `js/app.js` – Kalender, Suche, Weiterleitung zu Booking.com mit eingetragenen Daten
- `img/` – Fotos von der bisherigen Website und von Booking.com (WebP)

## Lokal starten

```
python -m http.server 5510
```
