/* ─────────────────────────────────────────────────────────────
   LA PLAYLIST DE UN LIBRO, EN SU FICHA

   Todos los libros tienen una desde el principio: la suya si está en
   playlists-datos.js y, si no, la de su género.

   Aquí no suena nada: se abre y se comparte. La música vive en la
   página del link (api/playlist.js), que es la misma para quien la
   manda y para quien la recibe.
   ───────────────────────────────────────────────────────────── */

import { findBook } from './store.js';
import { playlistPara } from './playlists-datos.js';
import { esc, toast } from './ui.js';

/* La página solo existe donde hay funciones: en Vercel. */
const BASE = /(\.vercel\.app|lauracaceres\.com)$/.test(location.hostname)
  ? location.origin : 'https://libros.lauracaceres.com';

const enlaceDe = (id) => `${BASE}/playlist/${playlistPara(findBook(id)).slug}`;

/** El bloque que se pinta en la ficha. */
export function renderPlaylist(id) {
  const lista = playlistPara(findBook(id));
  return `
    <div class="section-heading"><span class="section-heading-text">Su playlist</span></div>
    <div class="pl">
      <span class="pl-disco" aria-hidden="true"></span>
      <div>
        <div class="pl-nota">${esc(lista.nota)}</div>
        <div class="pl-pie">${lista.canciones.length} canciones${lista.genero ? ` para leer ${esc(lista.genero)}` : ''} · Spotify, Apple Music y YouTube Music</div>
      </div>
    </div>
    <div class="pl-botones">
      <a class="btn-ghost" href="${esc(enlaceDe(id))}" target="_blank" rel="noopener">Escucharla</a>
      <button class="btn-ghost" onclick="sharePlaylist('${id}')">Compartir el link</button>
    </div>`;
}

export async function sharePlaylist(id) {
  const url = enlaceDe(id);
  const { genero, titulo } = playlistPara(findBook(id));
  if (navigator.share) {
    const title = genero ? `Música para leer ${genero}` : `La playlist de ${titulo}`;
    try { await navigator.share({ title, url }); } catch { /* se arrepintió */ }
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    toast('Link copiado');
  } catch {
    toast('Tu navegador no dejó copiar', 'error');
  }
}
