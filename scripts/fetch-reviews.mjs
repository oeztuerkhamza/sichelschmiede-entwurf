// Holt die Google-Bewertungen beim Bauen (Places API New) und legt sie als statische Dateien ab:
// public/reviews/<lang>.json und die Profilbilder unter public/reviews/img/. Der Besucher lädt so
// nichts von Google, eine Einwilligung ist nicht nötig. Der Workflow baut täglich neu, damit die
// Daten frisch bleiben (Google erlaubt Places-Inhalte nur kurz zwischenzuspeichern).
import { mkdir, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const KEY = process.env.VITE_GMAPS_KEY;
const PLACE_ID = 'ChIJpc3CUJgckUcR6qO9Ojnm0Rg';
// Der Schlüssel ist auf die Seite beschränkt; die Anfrage kommt deshalb mit ihrer Adresse als Referer.
const REFERER = 'https://oeztuerkhamza.github.io/sichelschmiede-entwurf/';
const OUT = new URL('../public/reviews/', import.meta.url);
const G_LANG = { zh: 'zh-CN' };

if (!KEY) {
  console.log('fetch-reviews: kein VITE_GMAPS_KEY, übersprungen');
  process.exit(0);
}

const langs = (await readdir(new URL('../src/i18n/', import.meta.url))).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
await mkdir(new URL('img/', OUT), { recursive: true });
const photos = new Map();

async function photo(uri) {
  if (!uri) return '';
  if (photos.has(uri)) return photos.get(uri);
  const name = createHash('sha1').update(uri).digest('hex').slice(0, 16) + '.jpg';
  const res = await fetch(uri);
  const file = res.ok ? name : '';
  if (res.ok) await writeFile(new URL('img/' + name, OUT), Buffer.from(await res.arrayBuffer()));
  photos.set(uri, file);
  return file;
}

let failed = 0;
for (const lang of langs) {
  const res = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=${G_LANG[lang] || lang}`, {
    headers: { 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri', Referer: REFERER },
  });
  if (!res.ok) { console.warn(`fetch-reviews ${lang}: ${res.status}`); failed++; continue; }
  const p = await res.json();
  const reviews = [];
  for (const r of p.reviews || []) {
    if (!r.text?.text) continue;
    const a = r.authorAttribution || {};
    reviews.push({
      author: a.displayName || '', uri: a.uri || '', photo: await photo(a.photoUri),
      rating: r.rating, when: r.relativePublishTimeDescription || '', text: r.text.text, textLang: r.text.languageCode || '',
    });
  }
  const data = { rating: p.rating, count: p.userRatingCount, uri: p.googleMapsUri || '', reviews };
  await writeFile(new URL(lang + '.json', OUT), JSON.stringify(data));
  console.log(`fetch-reviews ${lang}: ${reviews.length} Bewertungen`);
}
if (failed === langs.length) process.exit(1);
