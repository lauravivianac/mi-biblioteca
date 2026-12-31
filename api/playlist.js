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

import { PLAYLISTS } from '../src/playlists-datos.js';
import { pagina, noEsta } from './_pagina.js';

/** La portada, con los mismos dos catálogos y el mismo orden que src/covers.js. */
async function portada({ titulo, autor }) {
  const pedir = async (url) => (await fetch(url, { signal: AbortSignal.timeout(4000) })).json();
  try {
    const d = await pedir(`https://openlibrary.org/search.json?q=${encodeURIComponent(`${titulo} ${autor}`)}&limit=3&fields=cover_i,title`);
    const hay = d.docs?.find((x) => x.cover_i);
    if (hay) return `https://covers.openlibrary.org/b/id/${hay.cover_i}-L.jpg`;
  } catch { /* se prueba el otro */ }
  try {
    const d = await pedir(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(`intitle:${titulo} inauthor:${autor}`)}&maxResults=3`);
    const img = d.items?.map((i) => i.volumeInfo?.imageLinks?.thumbnail).find(Boolean);
    return img ? img.replace(/^http:/, 'https:') : null;
  } catch { return null; }
}

export default async function handler(req, res) {
  const slug = new URL(req.url, 'https://libros.lauracaceres.com').searchParams.get('libro');
  const lista = Object.hasOwn(PLAYLISTS, slug) ? PLAYLISTS[slug] : null;
  const img = lista && !lista.genero ? await portada(lista) : null;
  /* Un día sin portada, por si el catálogo no contestó; si salió, un mes. */
  const dura = img || lista?.genero ? 60 * 60 * 24 * 30 : 60 * 60 * 24;

  res.statusCode = lista ? 200 : 404;
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', `public, max-age=0, s-maxage=${lista ? dura : 60}`);
  res.end(lista ? pagina({ ...lista, img }) : noEsta());
}
