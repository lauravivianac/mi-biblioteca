/* ─────────────────────────────────────────────────────────────
   LA REPISA · la pantalla  ·  la idea de Sofi

   DOS MODOS, y la razón es el dedo. Mirando, el dedo baja por la
   página y un toque abre el libro. Acomodando, el dedo agarra lo que
   toca al momento, sin esperar. Las dos cosas a la vez no pueden ser: con
   la repisa llena no quedaría dónde poner el dedo para bajar, o cada
   intento de bajar movería un libro.
   ───────────────────────────────────────────────────────────── */

import { $, esc, toast, openSheet, closeSheet, confirmAction } from './ui.js';
import { ico } from './icons.js';
import { allBooks, findBook, statusOf, coverOf, entry, soyPrivada } from './store.js';
import { ranuraDe } from './lomo.js';
import { refreshAchievements } from './achievements.js';
import {
  MADERAS, CARAS, ANCHO, ALTO, PASO, MAX_POSTITS, adornoDe, adornoDeLogro, medidasLibro,
  girar, inclinar, paletaDe, proponerPostits, caraDe, leerMueble,
} from './repisa-core.js';
import {
  repisa, probar, dejar, reponer, poner, quitar, ponerMadera, otraBalda, menosBalda,
  misAdornos, revisarGente, fotosDe, fotoLista, guardarFoto, subirPendientes,
  postitsDe, guardarPostits, seVe, mostrarEnPerfil, repisaDe, fotoPublicada,
} from './repisa.js';
import { muebleHtml, cosaHtml, caraHtml, banderitas, lugar, medir } from './repisa-dibujo.js';
import { dibujoAdorno } from './adornos.js';
import { abrirFoto, girarFoto, enderezar } from './enderezar.js';
import { openDetail } from './views.js';

let acomodando = false;
let elegido = null;          // lo que está seleccionado al acomodar
let mirada = false;          // ¿ya se miró, en esta visita, si hay premios nuevos?

/** Lo que hace falta de un libro para dibujarlo. */
const ficha = (id) => {
  const b = findBook(id) || {};
  return {
    title: b.title, author: b.author, tela: ranuraDe(b.genre || b.title),
    ...medidasLibro(b, entry(id).fotos), cover: coverOf(id) || '', postits: postitsDe(id),
  };
};
const cosa = (it) => (adornoDe(it.id)
  ? cosaHtml(it) : cosaHtml(it, ficha(it.id), fotoLista(it.id, it.cara)));

/* ── PINTAR ──────────────────────────────────────────────────── */

export function renderRepisa() {
  pintar();
  if (mirada) return;
  mirada = true;
  subirPendientes();
  revisarGente().then(() => {
    const nuevos = refreshAchievements().map((a) => adornoDeLogro(a.id)).filter(Boolean);
    if (!nuevos.length) return;
    toast(`Ganaste ${nuevos.map((a) => `«${a.name}»`).join(' y ')} para tu repisa`);
    pintar();
  });
}

function pintar() {
  const caja = $('repisa-body');
  if (!caja) return;
  const r = repisa();
  document.body.classList.toggle('acomodando', acomodando);

  caja.innerHTML = `
    <div class="rep-cabeza">
      <h2 class="rep-titulo">Mi repisa</h2>
      <button class="${acomodando ? 'btn-magic' : 'btn-ghost'} rep-modo" onclick="acomodar()">${acomodando ? 'Listo' : 'Acomodar'}</button>
    </div>
    <div class="rep-acciones">
      <button class="btn-ghost" onclick="abrirPonerLibros()">${ico('mas')} Libros</button>
      <button class="btn-ghost" onclick="abrirAdornos()">${ico('repisa')} Adornos</button>
      <button class="btn-ghost" onclick="abrirMaderas()"><span class="rep-muestra rep-madera-${esc(r.madera)}"></span> Madera</button>
    </div>
    ${acomodando ? '<p class="planner-hint rep-ayuda">Arrastra para mover. Toca un libro para girarlo o darle la vuelta.</p>' : ''}

    ${muebleHtml(r, r.items.map(cosa).join(''))}

    ${!r.items.length ? `
      <p class="planner-hint rep-ayuda">Está esperando tus libros. Ponlos y acomódalos como quieras.</p>
      <button class="btn-magic full" onclick="abrirPonerLibros()">Poner libros</button>` : ''}
    ${acomodando ? `
      <div class="rep-acciones">
        <button class="btn-ghost" onclick="agregarBalda()">Agregar otra tabla</button>
        <button class="btn-ghost" onclick="quitarBalda()">Quitar la de abajo</button>
      </div>` : ''}

    <div class="set-card rep-visible">
      <div class="set-row" onclick="alternarRepisaVisible()" role="button" tabindex="0">
        <div>
          <div class="set-row-title">Mostrarla en el perfil</div>
          <div class="set-row-sub">${seVe()
    ? (soyPrivada() ? 'La ve quien te sigue.' : 'La puede ver cualquiera que entre a tu perfil.')
    : 'Ahora solo la ves tú.'}</div>
        </div>
        <span class="prof-flag ${seVe() ? 'on' : ''}">${seVe() ? 'Encendido' : 'Apagado'}</span>
      </div>
    </div>`;

  medir(caja);
  pintarBarra();
  completarFotos(r.items);
}

/* Las fotos que no están a mano llegan después, cada una a su libro: la
   repisa no espera por ellas. */
function completarFotos(items) {
  for (const it of items) {
    if (adornoDe(it.id) || !entry(it.id).fotos?.[it.cara] || fotoLista(it.id, it.cara)) continue;
    fotosDe(it.id).then((f) => { if (f[it.cara]) repintarCosa(it.id); });
  }
}
const elemento = (id) => $('repisa-body')?.querySelector(`.rep-item[data-id="${CSS.escape(id)}"]`);
function repintarCosa(id) {
  /* Cambiar el elemento a mitad de un arrastre lo soltaría de la mano. */
  if (lleva) { setTimeout(repintarCosa, 400, id); return; }
  const el = elemento(id);
  const it = repisa().items.find((i) => i.id === id);
  if (el && it) el.outerHTML = cosa(it);
  marcar();
}

window.addEventListener('resize', () => medir($('repisa-body')));

/* ── ACOMODAR ────────────────────────────────────────────────── */

export function acomodar() { acomodando = !acomodando; elegido = null; pintar(); }
/** Al irse a otra pestaña se deja de acomodar. */
export function salirDeRepisa() {
  if (acomodando) { acomodando = false; elegido = null; pintar(); }
}

/* Mover los elementos que ya están, en vez de volver a pintarlos: así
   los de al lado se apartan deslizándose y se entiende qué pasó. */
function recolocar(items) {
  for (const it of items) { const el = elemento(it.id); if (el) el.style.cssText = lugar(it); }
}

function marcar() {
  document.querySelectorAll('#repisa-body .rep-item').forEach((el) => {
    el.classList.toggle('elegido', acomodando && el.dataset.id === elegido);
  });
}

let lleva = null;            // lo que se está arrastrando

function agarrar(e) {
  const el = e.target.closest?.('#repisa-body .rep-item');
  if (!acomodando || !el || lleva || e.button > 0) return;
  e.preventDefault();
  const it = repisa().items.find((i) => i.id === el.dataset.id);
  if (!it) return;
  const capa = el.parentElement;
  const escala = capa.clientWidth / ANCHO;
  const caja = capa.getBoundingClientRect();
  el.setPointerCapture(e.pointerId);
  lleva = {
    el, it, capa, escala, dedo: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY,
    /* Por dónde se agarró, para que no salte bajo el dedo. */
    dx: (e.clientX - caja.left) / escala - it.x,
    dy: (e.clientY - caja.top) / escala - (it.balda * PASO + ALTO - it.y - it.h),
    movido: false, queda: null,
  };
}

function arrastrar(e) {
  if (!lleva || e.pointerId !== lleva.dedo) return;
  lleva.x = e.clientX; lleva.y = e.clientY;
  if (!lleva.movido) {
    if (Math.hypot(lleva.x - lleva.x0, lleva.y - lleva.y0) < 6) return;
    lleva.movido = true;
    lleva.el.classList.add('en-la-mano');
    lleva.sombra = document.createElement('div');
    lleva.sombra.className = 'rep-sombra';
    lleva.capa.appendChild(lleva.sombra);
    seguirBorde();
  }
  llevar();
}

function llevar() {
  const { el, it, capa, escala, dx, dy, sombra } = lleva;
  const caja = capa.getBoundingClientRect();
  const x = (lleva.x - caja.left) / escala - dx;
  const alto = (lleva.y - caja.top) / escala - dy;
  el.style.left = `${x * escala}px`; el.style.top = `${alto * escala}px`;

  const { baldas } = repisa();
  const balda = Math.max(0, Math.min(baldas - 1, Math.floor((alto + it.h / 2) / PASO)));
  const y = Math.max(0, ALTO - (alto + it.h - balda * PASO));
  lleva.queda = probar({ ...it, balda, x, y });
  const cae = lleva.queda?.find((i) => i.id === it.id);
  sombra.hidden = !cae;
  if (cae) sombra.style.cssText = lugar(cae);
}

/* Cerca del borde, la pantalla baja sola: si no, un libro de arriba no
   podría llegar a la última tabla. */
function seguirBorde() {
  if (!lleva) return;
  const zona = document.querySelector('.scroll-area');
  const b = zona.getBoundingClientRect();
  const cerca = 64;
  const paso = lleva.y < b.top + cerca ? -7 : lleva.y > b.bottom - cerca ? 7 : 0;
  if (paso) { zona.scrollTop += paso; llevar(); }
  requestAnimationFrame(seguirBorde);
}

function soltarDedo(e) {
  if (!lleva || e.pointerId !== lleva.dedo) return;
  const { el, it, movido, queda, sombra } = lleva;
  lleva = null;
  sombra?.remove();
  el.classList.remove('en-la-mano');
  if (!movido) { elegido = elegido === it.id ? null : it.id; marcar(); pintarBarra(); return; }
  if (e.type === 'pointercancel' || !queda) {
    if (e.type !== 'pointercancel') toast('Ahí no cabe. Prueba en otro hueco.');
    recolocar(repisa().items);
    return;
  }
  dejar(queda);
  recolocar(repisa().items);
}

document.addEventListener('pointerdown', agarrar);
document.addEventListener('pointermove', arrastrar);
document.addEventListener('pointerup', soltarDedo);
document.addEventListener('pointercancel', soltarDedo);

function tocar(el) {
  if (acomodando) return;
  const a = adornoDe(el.dataset.id);
  if (a) toast(a.logro ? `${a.name} · ${misAdornos().find((x) => x.id === a.id).falta} ✓` : a.name);
  else abrirLibroRepisa(el.dataset.id);
}
document.addEventListener('click', (e) => {
  const el = e.target.closest?.('#repisa-body .rep-item');
  if (el) tocar(el);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !e.target.matches?.('#repisa-body .rep-item')) return;
  if (acomodando) { elegido = e.target.dataset.id; marcar(); pintarBarra(); } else tocar(e.target);
});

/* ── LA BARRA DE ABAJO, con lo elegido ───────────────────────── */

function pintarBarra() {
  const barra = $('repisa-barra');
  if (!barra) return;
  const it = acomodando && elegido ? repisa().items.find((i) => i.id === elegido) : null;
  barra.hidden = !it;
  marcar();
  if (!it) return;
  const a = adornoDe(it.id);
  barra.innerHTML = `
    <div class="rep-barra-nombre">${esc(a ? a.name : findBook(it.id).title)}</div>
    ${a ? '' : `
      <div class="rep-caras">
        ${CARAS.map((c) => `<button class="${it.cara === c.id ? 'on' : ''}" onclick="ponerCara('${c.id}')">${c.name}</button>`).join('')}
      </div>`}
    <div class="rep-acciones">
      ${a ? '' : `
        <button class="btn-ghost" onclick="girarElegido()">Girar</button>
        <button class="btn-ghost" onclick="inclinarElegido()">Inclinar</button>
        <button class="btn-ghost" onclick="abrirLibroRepisa()">${ico('camara')} Fotos</button>`}
      <button class="btn-ghost" onclick="quitarElegido()">Quitar</button>
    </div>`;
}

function cambiar(cambio) {
  if (!elegido) return;
  if (!reponer(elegido, cambio)) { toast('Así no cabe ahí. Hazle un poco de espacio.'); return; }
  pintar();
}
const actual = () => repisa().items.find((i) => i.id === elegido);
export const ponerCara = (cara) => cambiar({ cara });
export const girarElegido = () => cambiar({ ang: girar(actual()?.ang) });
export const inclinarElegido = () => cambiar({ ang: inclinar(actual()?.ang) });
export function quitarElegido() { quitar(elegido); elegido = null; pintar(); }
export function agregarBalda() { otraBalda(); pintar(); }
export function quitarBalda() {
  if (!menosBalda()) toast('Para quitarla, primero déjala vacía.');
  pintar();
}

/* ── LAS HOJAS: LIBROS, ADORNOS Y MADERA ─────────────────────── */

function hoja(titulo, html) {
  $('repisa-hoja-titulo').textContent = titulo;
  $('repisa-hoja-body').innerHTML = html;
  openSheet('repisa-hoja-overlay');
}
export function closeRepisaHoja(e) {
  if (e && e.target !== $('repisa-hoja-overlay')) return;
  closeSheet('repisa-hoja-overlay');
}

let buscado = '';
const sinPoner = () => {
  const puestos = new Set(repisa().items.map((i) => i.id));
  return allBooks().filter((b) => !puestos.has(b.id) && statusOf(b.id) !== 'wished');
};

export function abrirPonerLibros() {
  buscado = '';
  const leidos = sinPoner().filter((b) => statusOf(b.id) === 'read').length;
  hoja('Poner libros', `
    ${leidos > 1 ? `<button class="btn-magic full" onclick="ponerLeidos()">Poner los ${leidos} que ya leí</button>` : ''}
    <input class="finput" placeholder="Buscar título o autor..." aria-label="Buscar" oninput="buscarParaRepisa(this.value)">
    <div id="repisa-lista"></div>`);
  pintarLista();
}
export function buscarParaRepisa(q) { buscado = q; pintarLista(); }

function pintarLista() {
  const q = buscado.trim().toLowerCase();
  const libros = sinPoner().filter((b) => !q || `${b.title} ${b.author}`.toLowerCase().includes(q));
  $('repisa-lista').innerHTML = libros.map((b) => `
    <button class="rep-fila" onclick="ponerEnRepisa('${esc(b.id)}')">
      <span><strong>${esc(b.title)}</strong><em>${esc(b.author)}</em></span>${ico('mas')}
    </button>`).join('') || `
    <p class="planner-hint">${allBooks().length
    ? (q ? 'Ninguno se llama así.' : 'Ya están todos en la repisa.')
    : 'Todavía no hay libros en tu biblioteca. Agrégalos con el botón + de las otras pestañas.'}</p>`;
}

export function ponerEnRepisa(id) {
  if (!poner([id])) { toast('La repisa está llena.'); return; }
  toast('Puesto en la repisa');
  pintar(); pintarLista();
}
export function ponerLeidos() {
  const ids = sinPoner().filter((b) => statusOf(b.id) === 'read').map((b) => b.id);
  const n = poner(ids);
  closeSheet('repisa-hoja-overlay');
  toast(n < ids.length ? `Cupieron ${n}. La repisa está llena.` : `${n} libros en la repisa`);
  pintar();
}

export function abrirAdornos() {
  hoja('Adornos', `
    <p class="planner-hint">Se ganan leyendo y haciendo amistades. Toca uno para ponerlo.</p>
    <div class="rep-premios">
      ${misAdornos().map((a) => `
        <button class="rep-premio ${a.ganado ? '' : 'falta'} ${a.puesto ? 'puesto' : ''}"
                ${a.ganado ? `onclick="alternarAdorno('${esc(a.itemId)}')"` : 'aria-disabled="true"'}>
          <span class="rep-premio-dibujo">${dibujoAdorno(a.id)}</span>
          <strong>${esc(a.name)}</strong>
          ${a.ganado ? `<em>${a.puesto ? 'En tu repisa' : 'Ponerlo'}</em>` : `
            <em>${ico('candado', 'ico-sm')} ${esc(a.falta)}</em>
            <span class="mini-bar"><span class="mini-bar-fill" style="width:${a.pct}%"></span></span>`}
        </button>`).join('')}
    </div>`);
}
export function alternarAdorno(itemId) {
  if (repisa().items.some((i) => i.id === itemId)) quitar(itemId);
  else if (!poner([itemId])) toast('La repisa está llena.');
  pintar(); abrirAdornos();
}

export function abrirMaderas() {
  const { madera } = repisa();
  hoja('Madera', `
    <div class="rep-maderas">
      ${MADERAS.map((m) => `
        <button class="rep-madera ${m.id === madera ? 'on' : ''}" onclick="elegirMadera('${m.id}')">
          <span class="rep-muestra rep-madera-${m.id}"></span>${esc(m.name)}
        </button>`).join('')}
    </div>`);
}
export function elegirMadera(id) { ponerMadera(id); pintar(); abrirMaderas(); }

/* ── EL LIBRO EN LA MANO ─────────────────────────────────────── */

let enMano = null;           // { id, cara, giro, paleta }
const GIRO = { frente: 28, lomo: 74, atras: 152 };

export function abrirLibroRepisa(id = elegido) {
  const cara = repisa().items.find((i) => i.id === id)?.cara || 'frente';
  enMano = { id, cara, giro: GIRO[cara] };
  pintarLibro();
  openSheet('repisa-libro-overlay');
  fotosDe(id).then(() => { if (enMano?.id === id) pintarLibro(); });
}
export function closeLibroRepisa(e) {
  if (e && e.target !== $('repisa-libro-overlay')) return;
  closeSheet('repisa-libro-overlay');
  enMano = null;
  pintar();
}

function pintarLibro() {
  const { id, cara, giro } = enMano;
  const l = ficha(id);
  const k = 190 / l.alto;
  const foto = (c) => fotoLista(id, c);
  const tiene = Boolean(entry(id).fotos?.[cara]);
  const nombre = CARAS.find((c) => c.id === cara).name.toLowerCase();

  $('repisa-libro-body').innerHTML = `
    <div class="l3-mesa" aria-label="Arrastra para girar el libro">
      <div class="l3" style="--u:${k}px;--w:${l.ancho * k}px;--h:${l.alto * k}px;--g:${l.grueso * k}px;--giro:${giro}deg">
        <span class="l3-hojas">${banderitas(l.postits)}</span>
        <span class="l3-cara l3-frente rep-frente">${caraHtml(l, 'frente', foto('frente'))}</span>
        <span class="l3-cara l3-atras rep-atras">${caraHtml(l, 'atras', foto('atras'))}</span>
        <span class="l3-cara l3-lomo rep-lomo">${caraHtml(l, 'lomo', foto('lomo'))}</span>
        <span class="l3-cara l3-canto"></span><span class="l3-cara l3-arriba"></span>
      </div>
    </div>
    <div class="rep-libro-titulo">${esc(l.title)}<em>${esc(l.author)}</em></div>

    <div class="rep-caras">
      ${CARAS.map((c) => `<button class="${cara === c.id ? 'on' : ''}" onclick="mirarCara('${c.id}')">
        ${c.name}${entry(id).fotos?.[c.id] ? ' ✓' : ''}</button>`).join('')}
    </div>
    <label class="btn-magic full rep-foto">${ico('camara')} ${tiene ? 'Repetir' : 'Tomar'} la foto: ${nombre}
      <input type="file" accept="image/*" capture="environment" onchange="llegoFoto(this)"></label>
    <div class="rep-acciones">
      <label class="btn-ghost rep-foto">Elegir de mis fotos
        <input type="file" accept="image/*" onchange="llegoFoto(this)"></label>
      ${tiene ? '<button class="btn-ghost" onclick="quitarFoto()">Quitar la foto</button>' : ''}
    </div>

    <div class="section-heading"><span class="section-heading-text">Post-its de este libro</span></div>
    <div id="repisa-postits"></div>

    <button class="btn-ghost full" style="margin-top:16px" onclick="fichaDesdeRepisa()">Ver la ficha del libro</button>`;
  pintarPostits();
}

export function mirarCara(cara) { enMano.cara = cara; enMano.giro = GIRO[cara]; pintarLibro(); }
export function fichaDesdeRepisa() { const { id } = enMano; closeLibroRepisa(); openDetail(id); }

/* Girarlo con el dedo. */
let vuelta = null;
document.addEventListener('pointerdown', (e) => {
  const mesa = e.target.closest?.('.l3-mesa');
  if (!mesa) return;
  mesa.setPointerCapture(e.pointerId);
  vuelta = { x: e.clientX, giro: enMano.giro, l3: mesa.querySelector('.l3') };
});
document.addEventListener('pointermove', (e) => {
  if (!vuelta || !enMano) return;
  enMano.giro = vuelta.giro + (e.clientX - vuelta.x) * 0.7;
  vuelta.l3.style.setProperty('--giro', `${enMano.giro}deg`);
});
const finVuelta = () => { vuelta = null; };
document.addEventListener('pointerup', finVuelta);
document.addEventListener('pointercancel', finVuelta);

/* ── LOS POST-ITS DEL LIBRO ──────────────────────────────────── */

function pintarPostits() {
  const caja = $('repisa-postits');
  if (!caja || !enMano) return;
  const lista = postitsDe(enMano.id);
  caja.innerHTML = lista.length ? `
    ${lista.map((p, i) => `
      <div class="rep-postit">
        <button style="background:${p.color}" onclick="otroColor(${i})" aria-label="Cambiar el color"></button>
        <input class="finput" maxlength="40" value="${esc(p.uso)}" placeholder="¿Qué marcas con este?"
               aria-label="Qué marca este color" onchange="usoPostit(${i},this.value)">
        <button class="btn-mini" onclick="quitarPostit(${i})" aria-label="Quitar">✕</button>
      </div>`).join('')}
    ${lista.length < MAX_POSTITS ? '<button class="btn-ghost full" onclick="masPostit()">＋ Otro color</button>' : ''}
    <p class="set-fineprint">Toca un color para cambiarlo. Todos salen de la portada.</p>` : `
    <p class="planner-hint">¿De qué color son los de este libro, y qué marcas con cada uno?</p>
    <button class="btn-ghost full" onclick="empezarPostits()">Elegir colores que combinen con la portada</button>`;
}

/** Los colores de la portada: la foto si la hay, si no la del catálogo, si no la tela. */
async function paleta() {
  if (enMano.paleta) return enMano.paleta;
  const mano = enMano;
  const c = document.createElement('canvas'); c.width = 48; c.height = 48;
  const x = c.getContext('2d', { willReadFrequently: true });
  const l = ficha(mano.id);
  const src = (await fotosDe(mano.id)).frente || l.cover;
  let px = null;
  if (src) {
    try {
      const img = new Image();
      /* Sin esto el navegador deja ver la portada de otro servidor pero
         no leer sus colores. Si ese servidor no lo permite, a la tela. */
      if (!src.startsWith('data:')) img.crossOrigin = 'anonymous';
      await new Promise((si, no) => { img.onload = si; img.onerror = no; setTimeout(no, 4000); img.src = src; });
      x.drawImage(img, 0, 0, 48, 48);
      px = x.getImageData(0, 0, 48, 48).data;
    } catch { px = null; }
  }
  if (!px) {
    const lienzo = document.createElement('canvas'); lienzo.width = 1; lienzo.height = 1;
    const y = lienzo.getContext('2d');
    y.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(`--tela-${l.tela}`).trim() || 'gray';
    y.fillRect(0, 0, 1, 1);
    px = y.getImageData(0, 0, 1, 1).data;
  }
  mano.paleta = paletaDe(px);
  return mano.paleta;
}

function cambiarPostits(fn) {
  const { id } = enMano;
  guardarPostits(id, fn(postitsDe(id)));
  pintarLibro();
}
export async function empezarPostits() {
  const p = await paleta();
  if (enMano) cambiarPostits(() => proponerPostits(p));
}
export async function otroColor(i) {
  const p = await paleta();
  if (enMano) cambiarPostits((l) => l.map((x, n) => (n === i ? { ...x, color: p[(p.indexOf(x.color) + 1) % p.length] } : x)));
}
export const usoPostit = (i, uso) => guardarPostits(enMano.id, postitsDe(enMano.id).map((x, n) => (n === i ? { ...x, uso } : x)));
export const quitarPostit = (i) => cambiarPostits((l) => l.filter((_, n) => n !== i));
export async function masPostit() {
  const p = await paleta();
  if (enMano) cambiarPostits((l) => [...l, { color: p.find((c) => !l.some((x) => x.color === c)) || p[0], uso: '' }]);
}

/* ── LA FOTO Y SUS CUATRO ESQUINAS ───────────────────────────── */

let foto = null;             // { lienzo, esquinas, id, cara }

export async function llegoFoto(campo) {
  const archivo = campo.files?.[0];
  campo.value = '';
  if (!archivo || !enMano) return;
  const { id, cara } = enMano;
  try {
    foto = { lienzo: await abrirFoto(archivo), id, cara };
  } catch { toast('No se pudo abrir esa foto. Prueba con otra.', 'error'); return; }
  marcoInicial();
  openSheet('repisa-esquinas-overlay');
  pintarEsquinas();
}

/** El marco empieza en el centro y con la forma de lo que se fotografía. */
function marcoInicial() {
  const { width: W, height: H } = foto.lienzo;
  const m = caraDe(medidasLibro(findBook(foto.id), entry(foto.id).fotos), foto.cara);
  const h = Math.min(H * 0.8, (W * 0.8 * m.h) / m.w); const w = (h * m.w) / m.h;
  const [l, t] = [(W - w) / 2, (H - h) / 2];
  foto.esquinas = [{ x: l, y: t }, { x: l + w, y: t }, { x: l + w, y: t + h }, { x: l, y: t + h }];
}

function pintarEsquinas() {
  const { lienzo, cara } = foto;
  $('repisa-esquinas-body').innerHTML = `
    <p class="planner-hint">Pon cada punto en una esquina ${{ lomo: 'del lomo', frente: 'de la portada', atras: 'de la parte de atrás' }[cara]}. Solo se guarda lo de adentro.</p>
    <div class="esq-foto" style="width:calc(54vh * ${lienzo.width / lienzo.height})"><svg viewBox="0 0 ${lienzo.width} ${lienzo.height}"><path/></svg>
      ${[0, 1, 2, 3].map((i) => `<button class="esq-punto" data-i="${i}" aria-label="Esquina ${i + 1}"></button>`).join('')}</div>
    <div class="rep-acciones">
      <button class="btn-ghost" onclick="girarLaFoto()">Girar la foto</button>
      <button class="btn-magic" onclick="aceptarFoto()">Guardar</button>
    </div>`;
  $('repisa-esquinas-body').querySelector('.esq-foto').prepend(lienzo);
  ponerPuntos();
}
function ponerPuntos() {
  const caja = document.querySelector('.esq-foto');
  const { lienzo, esquinas } = foto;
  caja.querySelectorAll('.esq-punto').forEach((p, i) => {
    p.style.left = `${(esquinas[i].x / lienzo.width) * 100}%`;
    p.style.top = `${(esquinas[i].y / lienzo.height) * 100}%`;
  });
  /* Lo de fuera se oscurece: el marco entero, menos el hueco del libro. */
  caja.querySelector('path').setAttribute('d',
    `M0 0H${lienzo.width}V${lienzo.height}H0ZM${esquinas.map((e) => `${e.x} ${e.y}`).join('L')}Z`);
}

let punto = null;
document.addEventListener('pointerdown', (e) => {
  const p = e.target.closest?.('.esq-punto');
  if (!p) return;
  e.preventDefault();
  p.setPointerCapture(e.pointerId);
  const caja = p.parentElement.getBoundingClientRect();
  const c = foto.esquinas[p.dataset.i];
  const k = foto.lienzo.width / caja.width;
  punto = { i: p.dataset.i, caja, k, dx: (e.clientX - caja.left) * k - c.x, dy: (e.clientY - caja.top) * k - c.y };
});
document.addEventListener('pointermove', (e) => {
  if (!punto) return;
  const { i, caja, k, dx, dy } = punto;
  const dentro = (v, max) => Math.max(0, Math.min(max, v));
  foto.esquinas[i] = {
    x: dentro((e.clientX - caja.left) * k - dx, foto.lienzo.width),
    y: dentro((e.clientY - caja.top) * k - dy, foto.lienzo.height),
  };
  ponerPuntos();
});
const finPunto = () => { punto = null; };
document.addEventListener('pointerup', finPunto);
document.addEventListener('pointercancel', finPunto);

export function girarLaFoto() { foto.lienzo = girarFoto(foto.lienzo); marcoInicial(); pintarEsquinas(); }

export async function aceptarFoto() {
  const { id, cara } = foto;
  const { dataUrl, proporcion } = enderezar(foto.lienzo, foto.esquinas);
  closeEsquinas();
  await guardarFoto(id, cara, dataUrl, proporcion);
  if (enMano?.id === id) { enMano.paleta = null; pintarLibro(); }
  pintar();
  toast('Foto guardada');
}
export function closeEsquinas(e) {
  if (e && e.target !== $('repisa-esquinas-overlay')) return;
  closeSheet('repisa-esquinas-overlay');
  foto = null;
}
export async function quitarFoto() {
  await guardarFoto(enMano.id, enMano.cara, null);
  pintarLibro(); pintar();
}

/* ── QUE SE VEA EN EL PERFIL ─────────────────────────────────── */

/**
 * Se pregunta antes de encender, y se dice qué sale. Esta app la usan
 * también niñas, y la repisa lleva fotos hechas en casa: encenderla
 * tiene que ser una decisión y no un toque de paso.
 */
export async function alternarRepisaVisible() {
  if (!seVe()) {
    const si = await confirmAction({
      title: '¿Mostrar tu repisa?',
      body: `La va a poder ver ${soyPrivada() ? '<strong>quien te sigue</strong>'
        : '<strong>cualquier persona</strong> que entre a tu perfil, tenga cuenta o no'}: `
        + 'los libros que pusiste, las fotos que se ven, los adornos y los post-its. '
        + 'Si eres menor de edad, decídelo con tu mamá, tu papá o quien te cuida.',
      confirmLabel: 'Sí, mostrarla',
    });
    if (!si) return;
  }
  const quiere = !seVe();
  const bien = await mostrarEnPerfil(quiere);
  toast(!bien ? 'No se pudo cambiar. Inténtalo otra vez en un rato.'
    : quiere ? 'Tu repisa ya se ve en tu perfil' : 'Tu repisa vuelve a ser solo tuya', bien ? 'info' : 'error');
  pintar();
  if (seVe()) {                                  // muestra: así se ve en un perfil
    $('profile-body').innerHTML = '<div class="prof-head"><div class="prof-avatar">E</div><div class="prof-id"><div class="prof-name">Perfil de ejemplo</div><div class="prof-handle">@ejemplo</div></div></div><div class="prof-sec" id="prof-repisa"></div>';
    openSheet('profile-overlay');
    pintarRepisaAjena($('prof-repisa'), { uid: 'muestra' });
  }
}

/* El perfil se repinta dos o tres veces mientras llegan sus partes. Lo
   que ya se trajo para ESA visita no se vuelve a pedir. */
const traidas = new WeakMap();

/**
 * La repisa de alguien dentro de su perfil. Solo se mira.
 * @param {{uid: string}} visita  el perfil abierto
 */
export async function pintarRepisaAjena(caja, visita) {
  const quien = visita.uid;
  if (!traidas.has(visita)) traidas.set(visita, { mueble: repisaDe(quien), fotos: new Map() });
  const { mueble, fotos } = traidas.get(visita);
  const r = leerMueble(await mueble);
  if (!caja?.isConnected || !r?.items.length) return;
  const { items } = r;
  const libros = items.filter((i) => i.postits?.length);
  caja.innerHTML = `
    <h4 class="prof-sec-title">La repisa</h4>
    ${muebleHtml(r, items.map((i) => cosaHtml(i, i)).join(''))}
    ${libros.length ? `
      <h4 class="prof-sec-title rep-guia-titulo">Los post-its de cada libro</h4>
      ${libros.map((b) => `
        <div class="rep-guia"><strong>${esc(b.title)}</strong>
          ${b.postits.map((p) => `<span><i style="background:${p.color}"></i>${esc(p.uso)}</span>`).join('')}
        </div>`).join('')}` : ''}`;
  medir(caja);
  for (const it of items.filter((i) => i.foto)) {
    if (!fotos.has(it.id)) fotos.set(it.id, fotoPublicada(quien, it.id));
    fotos.get(it.id).then((f) => {
      const el = caja.querySelector(`.rep-item[data-id="${CSS.escape(it.id)}"]`);
      if (f?.startsWith('data:image/') && el) el.outerHTML = cosaHtml(it, it, f);
    });
  }
}
