/* ─────────────────────────────────────────────────────────────
   LOS SEPARADORES · la pantalla

   Se llega por dos caminos y cada uno sabe a qué viene:
     · desde la ficha de un libro, tocar uno SE LO PONE a ese libro;
     · desde la biblioteca, tocar uno lo enseña en grande y ahí se
       decide si va a un libro o a la hoja de imprimir.

   El separador de cada libro se guarda en su entrada, junto a la
   página por la que vas: viaja a todos los dispositivos y no sale en
   el perfil público.
   ───────────────────────────────────────────────────────────── */

import { allBooks, findBook, entry, statusOf, updateEntry } from './store.js';
import {
  TEMATICAS, SEPARADORES, PAPELES, POR_HOJA,
  findSeparador, deTematica, imagenDe, huecosDe, repartir, hacerPdf,
} from './separadores-core.js';
import { $, esc, toast, openSheet, closeSheet } from './ui.js';
import { ico } from './icons.js';

let paraLibro = null;           // el libro que lo está pidiendo, si lo hay
let elegidos = [];              // los que van a la hoja de imprimir
let papel = 'carta';
let pdf = null;                 // la hoja ya hecha, lista para compartir

const separadorDe = (bookId) => findSeparador(entry(bookId).separador);

const mini = (id) =>
  `<img class="sep-img" src="${imagenDe(id, { mini: true })}" alt="" loading="lazy" width="172" height="504">`;

/* ── DENTRO DE OTRAS PANTALLAS ───────────────────────────────── */

/** Asomando por arriba del libro, en la ficha. Sin separador, nada. */
export function separadorAsoma(bookId) {
  const s = separadorDe(bookId);
  return s ? `<span class="sep-asoma">${mini(s.id)}</span>` : '';
}

/** Al lado del progreso, en «Leyendo ahora». */
export function separadorAlLado(bookId) {
  const s = separadorDe(bookId);
  return s
    ? `<button class="sep-lado" onclick="openSeparadores('${bookId}')" aria-label="Cambiar el separador: ${esc(s.name)}">${mini(s.id)}</button>`
    : '';
}

/** El bloque de la ficha del libro. */
export function renderSeparador(bookId) {
  const s = separadorDe(bookId);
  return `
    <div class="section-heading"><span class="section-heading-text">Tu separador</span></div>
    ${s ? `
      <div class="sep-puesto">
        ${mini(s.id)}
        <div>
          <div class="sep-nombre">${esc(s.name)}</div>
          <div class="sep-tematica">${esc(TEMATICAS.find((t) => t.id === s.tematica).name)}</div>
          <button class="btn-ghost" onclick="openSeparadores('${bookId}')">Cambiar</button>
          <button class="link-btn" onclick="ponerSeparador('${bookId}', null)">Quitarlo</button>
        </div>
      </div>`
    : `<button class="btn-ghost full" onclick="openSeparadores('${bookId}')">${ico('separador')} Ponerle un separador</button>`}`;
}

/* ── LA COLECCIÓN ────────────────────────────────────────────── */

export function openSeparadores(bookId = null) {
  paraLibro = bookId && findBook(bookId) ? bookId : null;
  pintarColeccion();
  openSheet('separadores-overlay');
}

export function closeSeparadores(e) {
  if (e && e.target !== $('separadores-overlay')) return;
  closeSheet('separadores-overlay');
}

/** Cambiar lo de dentro y volver arriba: es otra pantalla, no más lista. */
function pinta(titulo, html) {
  $('separadores-titulo').textContent = titulo;
  $('separadores-body').innerHTML = html;
  $('separadores-body').closest('.sheet').scrollTop = 0;
}

function pintarColeccion() {
  const libro = paraLibro && findBook(paraLibro);
  const puesto = paraLibro && entry(paraLibro).separador;
  pinta(libro ? 'Elige un separador' : 'Separadores', `
    <p class="planner-hint">${libro
    ? `Toca uno y se lo pones a <strong>${esc(libro.title)}</strong>.`
    : 'Toca uno para ponérselo a un libro, o imprímelos para tus libros de papel.'}</p>
    ${TEMATICAS.map((t) => `
      <div class="section-heading"><span class="section-heading-text">${esc(t.name)}</span></div>
      <div class="sep-fila">
        ${deTematica(t.id).map((id) => `
          <button class="sep-boton ${puesto === id ? 'on' : ''}" aria-label="${esc(findSeparador(id).name)}"
                  onclick="${libro ? `ponerSeparador('${paraLibro}','${id}')` : `verSeparador('${id}')`}">${mini(id)}</button>`).join('')}
      </div>
      ${libro ? '' : `<button class="btn-ghost full sep-imprimir" onclick="imprimirTematica('${t.id}')">Imprimir estos cuatro</button>`}`).join('')}`);
}

export function volverASeparadores() { pintarColeccion(); }

/** Uno solo, en grande. */
export function verSeparador(id) {
  const s = findSeparador(id);
  if (!s) return;
  /* Primero lo que estás leyendo y luego lo pendiente: un libro ya
     leído no necesita que le guarden la página. */
  const libros = [...allBooks().filter((b) => statusOf(b.id) === 'reading'),
    ...allBooks().filter((b) => statusOf(b.id) === 'pending')].slice(0, 12);
  pinta(s.name, `
    <img class="sep-grande" src="${imagenDe(id)}" alt="${esc(s.name)}" width="560" height="1641">
    <button class="btn-ghost full" onclick="imprimirSeparador('${id}')">Imprimirlo</button>
    ${libros.length ? `
      <div class="section-heading"><span class="section-heading-text">Ponérselo a un libro</span></div>
      <div class="sep-libros">
        ${libros.map((b) => `<button class="sep-libro" onclick="ponerSeparador('${b.id}','${id}')">
          <span>${esc(b.title)}</span>${entry(b.id).separador === id ? '<span class="sep-libro-on">✓</span>' : ''}</button>`).join('')}
      </div>` : ''}
    <button class="btn-ghost full" onclick="volverASeparadores()" style="margin-top:14px">← Todos los separadores</button>`);
}

/** Ponérselo a un libro, o quitárselo con `null`. */
export function ponerSeparador(bookId, id) {
  const libro = findBook(bookId);
  if (!libro || (id && !findSeparador(id))) return;
  updateEntry(bookId, { separador: id });
  toast(id ? `Separador puesto en «${libro.title}»` : 'Separador quitado');
  closeSheet('separadores-overlay');
  /* La ficha se repinta si está abierta, y el inicio siempre. */
  if ($('detail-overlay').classList.contains('open')) window.openDetail(bookId);
  window.renderPlan();
}

/* ── LA HOJA DE IMPRIMIR ─────────────────────────────────────── */

export function imprimirTematica(tematica) { elegidos = deTematica(tematica); pintarHoja(); }
export function imprimirSeparador(id) { elegidos = [id]; pintarHoja(); }

export function papelSeparadores(cual) { papel = cual; pintarHoja(); }

export function elegirParaImprimir(id) {
  elegidos = elegidos.includes(id) ? elegidos.filter((x) => x !== id) : [...elegidos, id];
  pintarHoja({ arriba: false });
}

function pintarHoja({ arriba = true } = {}) {
  pdf = null;                     // cambió algo: la que hubiera ya no vale
  const hojas = repartir(elegidos);
  const hoja = $('separadores-body').closest('.sheet');
  const antes = hoja.scrollTop;
  pinta('Para imprimir', `
    <p class="planner-hint">Caben ${POR_HOJA} por hoja, de 4,3 × 12,6 cm. Si eliges menos, se repiten hasta llenarla.</p>
    <div class="sep-papeles">
      ${Object.entries(PAPELES).map(([id, p]) => `
        <button class="chip ${papel === id ? 'active' : ''}" onclick="papelSeparadores('${id}')">${p.name}</button>`).join('')}
    </div>
    ${hojas.length ? `
      <div class="sep-hoja" style="aspect-ratio:${PAPELES[papel].ancho}/${PAPELES[papel].alto};padding-inline:${100 * huecosDe(papel)[0].x / PAPELES[papel].ancho}%">
        ${hojas[0].map((id) => mini(id)).join('')}
      </div>
      <div id="sep-hacer"><button class="btn-magic full" onclick="hacerHoja()">
        Crear ${hojas.length === 1 ? 'la hoja' : `las ${hojas.length} hojas`}
      </button></div>` : '<p class="planner-hint">Elige al menos uno aquí abajo.</p>'}
    <div class="section-heading"><span class="section-heading-text">Cuáles van</span></div>
    <div class="sep-todos">
      ${SEPARADORES.map((s) => `
        <button class="sep-boton ${elegidos.includes(s.id) ? 'on' : ''}" aria-pressed="${elegidos.includes(s.id)}"
                aria-label="${esc(s.name)}" onclick="elegirParaImprimir('${s.id}')">${mini(s.id)}</button>`).join('')}
    </div>
    <button class="btn-ghost full" onclick="volverASeparadores()" style="margin-top:18px">← Todos los separadores</button>`);
  if (!arriba) hoja.scrollTop = antes;
}

/** La lámina en JPEG, que es lo que un PDF sabe guardar tal cual. */
async function enJpg(id) {
  const img = new Image();
  img.src = imagenDe(id);
  await img.decode();
  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  cv.getContext('2d').drawImage(img, 0, 0);
  const blob = await new Promise((r) => { cv.toBlob(r, 'image/jpeg', 0.92); });
  return { jpg: new Uint8Array(await blob.arrayBuffer()), ancho: cv.width, alto: cv.height };
}

export async function hacerHoja() {
  const slot = $('sep-hacer');
  slot.innerHTML = '<p class="planner-hint">Preparando la hoja…</p>';
  try {
    const fotos = {};
    for (const id of elegidos) fotos[id] = await enJpg(id);
    pdf = new File([hacerPdf(elegidos, papel, fotos)], 'separadores.pdf', { type: 'application/pdf' });
  } catch (e) {
    console.warn('No se pudo hacer la hoja:', e);
    slot.innerHTML = '<p class="planner-hint warn">No se pudo preparar la hoja. ¿Hay conexión? Inténtalo otra vez.</p>'
      + '<button class="btn-magic full" onclick="hacerHoja()">Volver a intentar</button>';
    return;
  }
  /* En dos toques y no en uno: el menú de compartir solo se abre en
     respuesta a un toque, y para cuando la hoja está hecha el primero
     ya caducó. */
  const comparte = Boolean(navigator.canShare?.({ files: [pdf] }));
  slot.innerHTML = `
    ${comparte ? `<button class="btn-magic full" onclick="compartirHoja()">Imprimir o guardar</button>
      <p class="set-fineprint sep-nota">Se abre el menú del celular: ahí está Imprimir.</p>` : ''}
    <button class="btn-ghost full" onclick="descargarHoja()">⤓ Descargar el PDF</button>`;
}

export async function compartirHoja() {
  if (!pdf) return;
  try { await navigator.share({ files: [pdf] }); } catch (e) {
    if (e?.name === 'AbortError') return;         // se arrepintió, y ya está
    toast('No se pudo abrir el menú. Prueba a descargarla.', 'error');
  }
}

export function descargarHoja() {
  if (!pdf) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(pdf);
  a.download = pdf.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
