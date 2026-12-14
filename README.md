# Sichelschmiede – Website-Entwurf

Scrollytelling-Entwurf (Vite, GSAP ScrollTrigger + SplitText, Lenis) für Hotel & Restaurant Sichelschmiede, Freiburg.
Erstellt von Breisgau Digital. Keine offizielle Website des Hotels.

## Aufbau

- `index.html` – Seite (Deutsch), Kapitel: 1460/heute, Am Bächle, Zimmer, Laternenlicht, Küche, Gäste, Gästebuch, Anreise
- `src/main.js` – Scroll-Szenen (GSAP, Lenis). Bei `prefers-reduced-motion` ohne Animationen
- `src/booking.js` – Kalender, Suche, Weiterleitung zu Booking.com mit eingetragenen Daten
- `src/availability-mock.js` – Beispiel-Verfügbarkeiten. Wird später durch einen Beds24-API-V2-Adapter mit derselben Schnittstelle ersetzt (`getRooms`, `getAvailability`)
- `public/img`, `public/fonts` – Fotos (WebP) und lokal eingebundene Schriften

## Entwickeln

```
npm install
npm run dev
```

Push auf `main` baut und veröffentlicht über GitHub Actions auf GitHub Pages.
