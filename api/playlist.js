/* ─────────────────────────────────────────────────────────────
   LA PLAYLIST DE UN LIBRO, PARA CUALQUIERA QUE TENGA EL LINK

     /playlist/paris-era-una-fiesta

   POR QUÉ UNA PÁGINA PROPIA. Ninguna app de música sirve para las
   otras: un link de Spotify no le dice nada a quien tiene Apple Music.
   Además Apple no deja crear desde fuera una lista que se pueda
   compartir, y Spotify solo se lo permite a empresas verificadas. Aquí
   la lista es una sola y cada quien la abre donde escucha música.

   No hace falta cuenta para abrirla y no lleva nada de nadie: solo el
   nombre del libro.
   ───────────────────────────────────────────────────────────── */

import { PLAYLISTS, slugDe } from '../src/playlists-datos.js';
import { pagina, noEsta } from './_pagina.js';

/** La portada. Primero Apple Books de España, que trae la edición en
    español, y si no la tiene, OpenLibrary. Google Books, que la app usa de
    segundo, sin clave ya no contesta. `firme` dice si vale la pena guardarla:
    si Apple falló, la del otro catálogo es solo mientras tanto. */
async function portada({ titulo, autor }) {
  const pedir = async (url) => (await fetch(url, { signal: AbortSignal.timeout(3000) })).json();
  const q = encodeURIComponent(`${titulo} ${autor}`);
  const suyo = slugDe(autor).split('-').filter((p) => p.length > 2);
  let firme = true;
  for (let intento = 0; intento < 2; intento += 1) try {
    const d = await pedir(`https://itunes.apple.com/search?term=${q}&country=es&media=ebook&limit=5`);
    const hay = d.results?.find((x) => slugDe(x.trackName).startsWith(slugDe(titulo)) && suyo.some((p) => slugDe(x.artistName).split('-').includes(p)));
    if (hay) return { img: hay.artworkUrl100.replace('100x100bb', '600x900bb'), firme: true };
    firme = true;
    break;
  } catch { firme = false; }
  try {
    const d = await pedir(`https://openlibrary.org/search.json?q=${q}&limit=3&fields=cover_i,title`);
    const hay = d.docs?.find((x) => x.cover_i);
    return { img: hay ? `https://covers.openlibrary.org/b/id/${hay.cover_i}-L.jpg` : null, firme: firme && !!hay };
  } catch { return { img: null, firme: false }; }
}

export default async function handler(req, res) {
  const slug = new URL(req.url, 'https://libros.lauracaceres.com').searchParams.get('libro');
  const lista = Object.hasOwn(PLAYLISTS, slug) ? PLAYLISTS[slug] : null;
  const { img, firme } = lista && !lista.genero ? await portada(lista) : { img: null, firme: true };
  /* Un mes, o diez minutos si algún catálogo no contestó. */
  const dura = firme ? 60 * 60 * 24 * 30 : 600;

  res.statusCode = lista ? 200 : 404;
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', `public, max-age=0, s-maxage=${lista ? dura : 60}`);
  res.end(lista ? pagina({ ...lista, img }) : noEsta());
}
