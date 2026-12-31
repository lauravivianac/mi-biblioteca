/* ─────────────────────────────────────────────────────────────
   LA PLAYLIST DE UN LIBRO, EN SU FICHA

   Todos los libros tienen una desde el principio: la suya si está en
   playlists-datos.js y, si no, la de su género. Quien use el asistente
   puede pedir una hecha solo para ese libro.

   Aquí no suena nada: se abre y se comparte. La música vive en la
   página del link (api/playlist.js), que es la misma para quien la
   manda y para quien la recibe.
   ───────────────────────────────────────────────────────────── */

import { findBook, entry, updateEntry } from './store.js';
import { playlistPara } from './playlists-datos.js';
import { bookPlaylist, agentOffered, isDenied } from './agent.js';
import { openDetail } from './views.js';
import { esc, toast } from './ui.js';

/* La página solo existe donde hay funciones: en Vercel. */
const BASE = /(\.vercel\.app|lauracaceres\.com)$/.test(location.hostname)
  ? location.origin : 'https://libros.lauracaceres.com';

/** El link de la playlist de un libro. */
function enlaceDe(id) {
  const libro = findBook(id);
  const propia = entry(id).playlist;
  if (!propia) return `${BASE}/playlist/${playlistPara(libro).slug}`;
  const q = new URLSearchParams({ t: libro.title, a: libro.author || '', i: propia.map((n) => n.toString(36)).join('.') });
  return `${BASE}/playlist?${q}`;
}

/** El bloque que se pinta en la ficha. */
export function renderPlaylist(id) {
  const libro = findBook(id);
  const propia = entry(id).playlist;
  const lista = playlistPara(libro);
  const deGenero = !propia && lista.genero;
  const texto = propia ? 'Una lista hecha solo para este libro.' : lista.nota;
  const cuantas = (propia || lista.canciones).length;

  return `
    <div class="section-heading"><span class="section-heading-text">Su playlist</span></div>
    <div class="pl">
      <span class="pl-disco" aria-hidden="true"></span>
      <div>
        <div class="pl-nota">${esc(texto)}</div>
        <div class="pl-pie">${cuantas} canciones${deGenero ? ` para leer ${esc(lista.genero)}` : ''} · Spotify, Apple Music y YouTube Music</div>
      </div>
    </div>
    <div class="pl-botones">
      <a class="btn-ghost" href="${esc(enlaceDe(id))}" target="_blank" rel="noopener">Escucharla</a>
      <button class="btn-ghost" onclick="sharePlaylist('${id}')">Compartir el link</button>
    </div>
    ${deGenero && agentOffered() ? `<button class="link-btn" id="pl-armar" onclick="armarPlaylist('${id}')">
      Armar una solo para este libro
    </button>` : ''}`;
}

export async function sharePlaylist(id) {
  const url = enlaceDe(id);
  const libro = findBook(id);
  if (navigator.share) {
    try { await navigator.share({ title: `La playlist de ${libro.title}`, url }); } catch { /* se arrepintió */ }
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    toast('Link copiado');
  } catch {
    toast('Tu navegador no dejó copiar', 'error');
  }
}

/**
 * Pedirle al asistente una lista para este libro.
 *
 * Él propone nombres y el servidor deja pasar solo los que existen en
 * el catálogo de Apple. Con menos de cuatro no es una lista: se deja la
 * del género, que ya estaba.
 */
export async function armarPlaylist(id) {
  const boton = document.getElementById('pl-armar');
  if (boton) { boton.disabled = true; boton.textContent = 'Buscando canciones…'; }
  try {
    const nombres = await bookPlaylist(findBook(id));
    const q = new URLSearchParams([['formato', 'json'], ...nombres.map((c) => ['c', `${c.titulo} ~ ${c.artista}`])]);
    const { canciones } = await (await fetch(`${BASE}/playlist?${q}`)).json();
    const ids = [...new Set(canciones.map((c) => c.id))].slice(0, 10);
    if (ids.length < 4) throw new Error('No salieron suficientes canciones. Inténtalo otra vez.');
    updateEntry(id, { playlist: ids });
    openDetail(id);
    toast('Playlist lista');
  } catch (e) {
    if (boton) { boton.disabled = false; boton.textContent = 'Armar una solo para este libro'; }
    if (!isDenied(e)) toast(e.message, 'error');
  }
}
