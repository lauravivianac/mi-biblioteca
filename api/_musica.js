/* ─────────────────────────────────────────────────────────────
   ¿EXISTE ESTA CANCIÓN?

   Los nombres de una playlist los propone una persona o un modelo, y
   un modelo se inventa títulos. Antes de enseñar una canción se busca
   en el catálogo de Apple (iTunes Search API: gratis y sin llave) y
   solo pasa si coinciden el título y el artista.

   Va en el servidor y no en la app porque Apple contesta a los iPhone
   con una redirección a su propia app en vez de con los datos.
   ───────────────────────────────────────────────────────────── */

const ITUNES = 'https://itunes.apple.com';

export const limpio = (s) => String(s ?? '')
  .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[’'ʻ`]/g, '').replace(/&/g, ' and ')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const palabras = (s, min = 1) => limpio(s).split(' ').filter((p) => p.length >= min);

/* Versiones de otros que se cuelan con el nombre del original. */
const IMITACION = /karaoke|tribute|made famous|originally performed|in the style of|ringtone|8 bit|music box|lullaby (version|rendition)|cover version/;

/* «a-ha» y «AC/DC» no tienen ninguna palabra de tres letras. */
const deArtista = (a) => { const largas = palabras(a, 3); return largas.length ? largas : palabras(a, 2); };

/** ¿Este resultado es la canción que se pidió? */
export function esLaMisma({ t, a }, r) {
  const todo = limpio(`${r.trackName} ${r.artistName} ${r.collectionName}`);
  if (IMITACION.test(todo) && !IMITACION.test(limpio(`${t} ${a}`))) return false;

  const pista = new Set(palabras(`${r.trackName} ${r.collectionName}`));
  const pedidas = palabras(t);
  const hay = pedidas.filter((p) => pista.has(p)).length;
  if (!pedidas.length || hay / pedidas.length < 0.75) return false;

  /* En la clásica el «artista» de Apple es quien toca y el compositor
     va en el título o en el álbum, así que se mira en los tres. */
  return deArtista(a).some((p) => todo.split(' ').includes(p));
}

const forma = (r) => ({ id: r.trackId, t: r.trackName, a: r.artistName });

async function pedir(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error(`Apple contestó ${r.status}`);
  return (await r.json()).results || [];
}

/**
 * La canción en el catálogo, o null si no existe.
 * Lanza si Apple no contestó: «no existe» y «no se sabe» son distintos.
 */
export async function buscar(cancion) {
  const q = new URLSearchParams({
    term: `${cancion.t} ${cancion.a}`, media: 'music', entity: 'song', limit: '15', country: 'CO',
  });
  const buenas = (await pedir(`${ITUNES}/search?${q}`)).filter((r) => esLaMisma(cancion, r));
  /* Primero la que canta quien se pidió: si no, una versión de otros
     que nombra al original en el título se cuela por delante. */
  const suya = buenas.find((r) => deArtista(cancion.a).some((p) => palabras(r.artistName).includes(p)));
  const hallada = suya || buenas[0];
  return hallada ? forma(hallada) : null;
}

/** Los datos de varias canciones a partir de sus números, en ese orden. */
export async function porIds(ids) {
  const q = new URLSearchParams({ id: ids.join(','), entity: 'song', country: 'CO' });
  const de = new Map((await pedir(`${ITUNES}/lookup?${q}`)).map((r) => [r.trackId, forma(r)]));
  return ids.map((id) => de.get(id)).filter(Boolean);
}

/**
 * El video de una canción, para que la lista suene entera en la página.
 * Solo si el proyecto tiene YOUTUBE_API_KEY (gratis, 100 búsquedas al
 * día); sin ella no pasa nada: queda el link a cada app.
 */
export async function video({ t, a }) {
  if (!process.env.YOUTUBE_API_KEY) return null;
  const q = new URLSearchParams({
    part: 'snippet', type: 'video', videoEmbeddable: 'true', videoCategoryId: '10',
    maxResults: '1', safeSearch: 'strict', q: `${t} ${a}`, key: process.env.YOUTUBE_API_KEY,
  });
  try {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/search?${q}`, { signal: AbortSignal.timeout(5000) });
    return (await r.json()).items?.[0]?.id?.videoId || null;
  } catch { return null; }
}

/**
 * La portada del libro, para que el link se vea en WhatsApp.
 * Los mismos dos catálogos y el mismo orden que src/covers.js.
 */
export async function portada(titulo, autor) {
  try {
    const q = encodeURIComponent(`${titulo} ${autor}`);
    const d = await (await fetch(`https://openlibrary.org/search.json?q=${q}&limit=3&fields=cover_i,title`,
      { signal: AbortSignal.timeout(4000) })).json();
    const hay = d.docs?.find((x) => x.cover_i);
    if (hay) return `https://covers.openlibrary.org/b/id/${hay.cover_i}-L.jpg`;
  } catch { /* se prueba el otro */ }
  try {
    const q = encodeURIComponent(`intitle:${titulo} inauthor:${autor}`);
    const d = await (await fetch(`https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=3`,
      { signal: AbortSignal.timeout(4000) })).json();
    const img = d.items?.map((i) => i.volumeInfo?.imageLinks?.thumbnail).find(Boolean);
    return img ? img.replace(/^http:/, 'https:') : null;
  } catch { return null; }
}
