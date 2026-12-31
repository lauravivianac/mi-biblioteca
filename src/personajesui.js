/* ─────────────────────────────────────────────────────────────
   QUIÉN ES QUIÉN · la hoja del árbol de personajes

   Tocas a alguien y los demás dicen qué son de esa persona: «su mamá»,
   «su esposo», «su enemigo». Nadie recuerda un árbol entero; lo que se
   pregunta a mitad de un capítulo es «¿y esta quién era?».

   Qué se puede enseñar lo decide personajes-core.js según tu página.
   De dónde sale el árbol: revisado a mano (mapas/), armado por Claude a
   partir de Wikipedia (worker/index.js, `family_tree`), o el tuyo.
   ───────────────────────────────────────────────────────────── */

import { $, esc, toast, openSheet, closeSheet, confirmAction } from './ui.js';
import { ico } from './icons.js';
import { findBook, entry, updateEntry, progressPct, statusOf } from './store.js';
import { pageCount } from './seed.js';
import { setPage } from './views.js';
import { sabeArmarArboles, bookTree, isDenied } from './agent.js';
import {
  mapaDe, hastaAqui, lazosDe, conLoMio, acomodar, anotar, quitarA, hayCambios,
  repartirCaras, PARENTESCOS, RADIO, CELDA,
} from './personajes-core.js';

let libro = null;       // id del libro abierto
let base = null;        // el árbol, sin lo de ella
let elegida = null;     // a quién está mirando
let todo = false;       // ¿pidió ver también lo de más adelante?
let buscando = '';
let conClaude = false;  // ¿se puede ofrecer que lo arme Claude?
let armando = '';       // el libro que Claude está leyendo ahora mismo

/** El botón que va en la ficha de cada libro. */
export const botonMapa = (id) => `
  <button class="btn-ghost full" onclick="openMapa('${id}')" style="margin-top:12px">
    ${ico('arbol')} Árbol de personajes
  </button>`;

/* ── ABRIR Y CERRAR ──────────────────────────────────────────── */

export async function openMapa(id) {
  const b = findBook(id);
  if (!b) return;
  libro = id; base = null; elegida = null; todo = false; buscando = '';
  $('mapa-title').textContent = 'Quién es quién';
  $('mapa-body').innerHTML = '<p class="planner-hint">Abriendo el árbol…</p>';
  openSheet('mapa-overlay');

  const cual = mapaDe(b);
  if (cual) {
    try {
      const r = await fetch(`./mapas/${cual}.json`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      base = { ...await r.json(), revisado: true };
    } catch {
      if (libro !== id) return;
      $('mapa-body').innerHTML = '<p class="planner-hint warn">No se pudo abrir el árbol. Inténtalo cuando tengas conexión.</p>';
      return;
    }
  } else if (entry(id).arbol) base = entry(id).arbol;
  else conClaude = await sabeArmarArboles();
  if (libro === id) pintar(true);
}

export function closeMapa(e) {
  if (e && e.target !== $('mapa-overlay')) return;
  closeSheet('mapa-overlay');
}

/* ── ARMARLO CON CLAUDE ──────────────────────────────────────── */

export async function armarArbol() {
  const id = libro;
  if (armando) return;
  armando = id;
  pintar();
  try {
    const arbol = await bookTree(findBook(id));
    if (arbol) updateEntry(id, { arbol });
    if (libro === id) {
      if (arbol) base = arbol;
      else toast('No encontré una fuente confiable de este libro');
    }
  } catch (e) {
    if (!isDenied(e)) toast(e.message, 'error');
  }
  armando = '';
  if (libro === id) pintar(true);
}

/* ── LO QUE SE VE AHORA ──────────────────────────────────────── */

const avance = () => (statusOf(libro) === 'read' ? 100 : progressPct(libro));
const completo = () => conLoMio(base, entry(libro).mapa);
const vista = () => hastaAqui(completo(), todo ? 100 : avance());

function pintar(centrar = false) {
  const v = vista();
  if (!v.gente.some((p) => p.id === elegida)) {
    elegida = (v.gente.find((p) => p.prota) || v.gente[0])?.id || null;
  }
  const alto = $('mapa-sheet').scrollTop;
  $('mapa-body').innerHTML = base || v.gente.length ? conArbol(v) : sinArbol();
  if (!centrar) $('mapa-sheet').scrollTop = alto;
  mirarA(elegida, centrar);
}

function sinArbol() {
  const b = findBook(libro);
  if (armando === libro) {
    return `<div class="arbol-vacio">
      <div class="arbol-pensando" aria-hidden="true"></div>
      <p class="arbol-lede">Leyendo quién es quién en «${esc(b.title)}»…</p>
      <p class="planner-hint">Puede tardar hasta un minuto. Si cierras esta hoja, el árbol queda guardado igual.</p>
    </div>`;
  }
  return `<div class="arbol-vacio">
    <img src="./img/arbol/raiz.webp" alt="" width="220">
    <p class="arbol-lede">Este libro todavía no tiene árbol.</p>
    ${conClaude ? `<button class="btn-magic full" onclick="armarArbol()">Armar el árbol con Claude</button>
      <p class="planner-hint" style="margin-top:12px">Lee lo que Wikipedia cuenta del libro y saca de ahí a los
      personajes. Si no encuentra una fuente, te lo dice en vez de inventar.</p>` : ''}
    <button class="btn-ghost full" onclick="editarPersona()">${ico('pluma')} Hacerlo yo, persona por persona</button>
  </div>`;
}

function conArbol(v) {
  const pct = avance();
  return `
    ${pinta(pct, v.faltan)}
    ${v.gente.length ? `<div class="arbol-marco"><div class="arbol-corre" id="mapa-corre">${dibujo(v)}</div></div>
    <div class="arbol-ficha" id="mapa-ficha" aria-live="polite"></div>` : ''}
    ${lista(v)}
    <button class="btn-ghost full" onclick="editarPersona()" style="margin-top:14px">${ico('mas')} Agregar a alguien</button>
    ${pie()}`;
}

/* Por dónde vas, y qué se está callando el árbol por eso. */
function pinta(pct, faltan) {
  const b = findBook(libro);
  const total = pageCount(b.pages);
  const leido = statusOf(libro) === 'read';
  const donde = leido ? 'Ya lo leíste, así que está completo.'
    : todo ? 'Estás viendo todo, también lo que pasa más adelante.'
      : pct ? `Hasta el ${pct}% del libro, que es por donde vas.`
        : 'Solo lo que se sabe al empezar el libro.';
  return `
    <div class="arbol-donde">
      <p class="arbol-lede">${donde}</p>
      ${leido || todo ? '' : `<label class="arbol-pagina">
        <span>${total ? `Voy por la página` : 'Voy por el %'}</span>
        <input class="finput" inputmode="numeric" value="${(total ? entry(libro).page : entry(libro).pct) || ''}"
               placeholder="0" onchange="${total ? 'paginaDelMapa' : 'porcentajeDelMapa'}(this.value)">
        ${total ? `<span>de ${total}</span>` : ''}
      </label>`}
      ${todo ? '<button class="link-btn" onclick="verTodoElMapa(false)">Volver a esconder lo que falta</button>'
        : faltan ? `<p class="arbol-candado">${ico('candado')} ${faltan === 1 ? 'Hay una cosa guardada' : `Hay ${faltan} cosas guardadas`} para más adelante.
          <button class="link-btn" onclick="verTodoElMapa(true)">Ver todo</button></p>` : ''}
    </div>`;
}

export function paginaDelMapa(valor) { setPage(libro, valor); pintar(true); }

export function porcentajeDelMapa(valor) {
  const n = Math.max(0, Math.min(100, parseInt(valor, 10) || 0));
  updateEntry(libro, { pct: n, ...(n && statusOf(libro) === 'pending' ? { status: 'reading' } : {}) });
  pintar(true);
}

export async function verTodoElMapa(si) {
  if (si && !await confirmAction({
    title: '¿Ver el árbol completo?',
    body: 'Vas a ver personajes y parentescos que el libro cuenta más adelante. Algunos son sorpresas.',
    confirmLabel: 'Ver todo',
  })) return;
  todo = si;
  pintar();
}

/* ── EL DIBUJO ───────────────────────────────────────────────── */

const cara = (p, caras, mini = '') => `
  <span class="arbol-cara${mini}${p.prota ? ' arbol-prota' : ''}" style="--tela:var(--tela-${(p.grupo % 8) + 1})">
    <img src="./img/arbol/caras/${caras.get(p.id)}.webp" alt="" loading="lazy">
  </span>`;

function dibujo(v) {
  const ancho = Math.max(320, ($('mapa-sheet').clientWidth || 390) - 42);
  const caras = repartirCaras(completo().gente);
  const { w, h, sitio, trazos } = acomodar(v, ancho);
  return `<div class="arbol" style="width:${w}px;height:${h}px">
    <svg class="arbol-ramas" width="${w}" height="${h}" aria-hidden="true">
      ${trazos.map((t) => `<path d="${t.d}" class="rama rama-${t.clase}${t.suave ? ' rama-suave' : ''}" data-puntas="${t.puntas.join(' ')}"/>`).join('')}
    </svg>
    ${v.gente.map((p) => {
      const s = sitio.get(p.id);
      return `<button class="arbol-quien" data-id="${p.id}" onclick="mirarA('${p.id}')"
        style="left:${s.x - CELDA / 2}px;top:${s.y - RADIO}px;width:${CELDA}px">
        ${cara(p, caras)}
        <span class="arbol-nombre">${esc(p.corto || p.nombre)}</span>
        <span class="arbol-lazo"></span>
      </button>`;
    }).join('')}
  </div>`;
}

/**
 * Mirar el árbol desde alguien: sus lazos se encienden, cada quien dice
 * qué es suyo y el resto se aparta. No se repinta nada — repintar
 * perdería por dónde iba el dedo.
 */
export function mirarA(id, centrar = true) {
  const v = vista();
  const p = v.gente.find((x) => x.id === id);
  const corre = $('mapa-corre');
  if (!p || !corre) return;
  elegida = id;
  const suyos = lazosDe(v, id);
  const dice = new Map(suyos.map((l) => [l.otro.id, l]));

  corre.querySelectorAll('.arbol-quien').forEach((el) => {
    const l = dice.get(el.dataset.id);
    const yo = el.dataset.id === id;
    el.classList.toggle('arbol-yo', yo);
    el.classList.toggle('arbol-lejos', !yo && !l);
    el.setAttribute('aria-pressed', yo);
    const rotulo = el.querySelector('.arbol-lazo');
    rotulo.textContent = yo ? (p.prota ? 'protagonista' : '') : l?.dice || '';
    rotulo.dataset.clase = l?.clase || '';
  });
  corre.querySelectorAll('.rama').forEach((r) => {
    r.classList.toggle('rama-viva', r.dataset.puntas.split(' ').includes(id));
  });
  if (centrar) {
    const el = corre.querySelector(`[data-id="${id}"]`);
    corre.scrollLeft = el.offsetLeft + CELDA / 2 - corre.clientWidth / 2;
  }

  $('mapa-ficha').innerHTML = `
    <div class="arbol-ficha-alto">
      <div class="arbol-ficha-nombre">${esc(p.nombre)}${p.prota ? ' <span class="arbol-sello">protagonista</span>' : ''}</div>
      <div class="arbol-ficha-pie">
        <button class="link-btn" onclick="editarPersona('${id}')">Corregir</button>
        <button class="link-btn" onclick="quitarPersona('${id}')">Quitar</button>
      </div>
    </div>
    ${p.quien ? `<p class="arbol-ficha-quien">${esc(p.quien)}</p>` : ''}
    ${suyos.length ? `<ul class="arbol-suyos">${suyos.map((l) => `
      <li><span class="arbol-punto" data-clase="${l.clase}"></span>${esc(l.otro.corto || l.otro.nombre)}, ${esc(l.dice)}</li>`).join('')}</ul>` : ''}`;
  /* Que la ficha pegada abajo no tape justo a quien se abrió. */
  if (centrar) {
    const tapa = corre.querySelector(`[data-id="${id}"]`).getBoundingClientRect().bottom
      - $('mapa-ficha').getBoundingClientRect().top;
    if (tapa > 0) $('mapa-sheet').scrollTop += tapa + 14;
  }
}

/* ── LA LISTA, PARA BUSCAR UN NOMBRE ─────────────────────────── */

const sinTilde = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function filas(v) {
  const caras = repartirCaras(completo().gente);
  const q = sinTilde(buscando.trim());
  const estos = v.gente.filter((p) => !q || sinTilde(p.nombre).includes(q));
  if (!estos.length) return '<p class="planner-hint">Nadie con ese nombre hasta donde vas.</p>';
  return estos.map((p) => `
    <button class="arbol-fila" onclick="irA('${p.id}')">
      ${cara(p, caras, ' arbol-cara-mini')}
      <span><span class="arbol-fila-nombre">${esc(p.nombre)}</span>
      <span class="arbol-fila-quien">${esc(p.quien)}</span></span>
    </button>`).join('');
}

function lista(v) {
  if (v.gente.length < 2) return '';
  return `
    <div class="section-heading"><span class="section-heading-text">¿Y este quién era?</span></div>
    ${v.gente.length > 7 ? `<div class="search-wrap" style="margin-bottom:10px">
      <span class="search-icon">${ico('lupa')}</span>
      <input type="text" placeholder="Busca un nombre…" value="${esc(buscando)}"
             oninput="buscarPersona(this.value)" aria-label="Buscar un personaje">
    </div>` : ''}
    <div id="mapa-lista">${filas(v)}</div>`;
}

export function buscarPersona(texto) {
  buscando = texto;
  $('mapa-lista').innerHTML = filas(vista());
}

/** De la lista al árbol. */
export function irA(id) {
  mirarA(id);
  document.querySelector('.arbol-marco')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/* ── DE DÓNDE SALE ───────────────────────────────────────────── */

function pie() {
  const mios = hayCambios(entry(libro).mapa);
  const enlaces = (base?.fuentes || [])
    .map((f) => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nombre)}</a>`).join(' · ');
  const quien = !base ? 'Este árbol lo hiciste tú.'
    : base.revisado ? `Árbol revisado a mano. Fuente: ${enlaces}.`
      : `Lo armó Claude leyendo ${enlaces}. Puede tener errores, también en qué parte del libro se sabe algo.`;
  return `<p class="set-fineprint">${quien} Los retratos son de adorno: no dicen cómo es cada quien.
    Lo que corrijas solo lo ves tú.
    ${mios ? '<button class="link-btn" onclick="deshacerMapa()">Deshacer mis cambios</button>' : ''}</p>`;
}

/* ── CORREGIR Y AGREGAR ──────────────────────────────────────── */

export function editarPersona(id = null) {
  const v = vista();
  const p = v.gente.find((x) => x.id === id);
  const otros = v.gente.filter((x) => x.id !== id);
  const g = p?.g || 'x';
  $('mapa-title').textContent = p ? 'Corregir' : 'Agregar a alguien';
  $('mapa-body').innerHTML = `
    <div class="fg"><label class="flabel" for="mp-nombre">Nombre</label>
      <input class="finput" id="mp-nombre" maxlength="60" value="${esc(p?.nombre || '')}" placeholder="María"></div>
    <div class="fg"><label class="flabel" for="mp-quien">Quién es</label>
      <input class="finput" id="mp-quien" maxlength="200" value="${esc(p?.quien || '')}" placeholder="La vecina que lo sabe todo"></div>
    <div class="fg"><label class="flabel" for="mp-g">Al nombrar a esta persona</label>
      <select class="fselect" id="mp-g">
        ${[['f', 'ella'], ['m', 'él'], ['x', 'no sé, o son varios']].map(([k, t]) => `<option value="${k}" ${g === k ? 'selected' : ''}>${t}</option>`).join('')}
      </select></div>
    ${otros.length ? `<div class="frow">
      <div class="fg"><label class="flabel" for="mp-tipo">Es…</label>
        <select class="fselect" id="mp-tipo"><option value="">${p ? 'dejarlo como está' : 'sin lazo'}</option>
          ${PARENTESCOS.map((x) => `<option value="${x.id}">${x.texto}</option>`).join('')}</select></div>
      <div class="fg"><label class="flabel" for="mp-con">de…</label>
        <select class="fselect" id="mp-con">
          ${otros.map((x) => `<option value="${x.id}" ${!p && x.id === elegida ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select></div>
    </div>` : ''}
    <button class="btn-magic full" onclick="guardarPersona('${id || ''}')">Guardar</button>
    <button class="btn-ghost full" onclick="volverAlMapa()">Volver al árbol</button>`;
  $('mapa-sheet').scrollTop = 0;
}

export function volverAlMapa() {
  $('mapa-title').textContent = 'Quién es quién';
  pintar(true);
}

export function guardarPersona(id) {
  const mapa = anotar(entry(libro).mapa, {
    id: id || null,
    nombre: $('mp-nombre').value, quien: $('mp-quien').value, g: $('mp-g').value,
    parentesco: $('mp-tipo')?.value, con: $('mp-con')?.value,
  });
  if (!mapa) { toast('Escribe el nombre', 'error'); return; }
  updateEntry(libro, { mapa });
  elegida = mapa.gente[mapa.gente.length - 1].id;
  volverAlMapa();
}

export async function quitarPersona(id) {
  const p = vista().gente.find((x) => x.id === id);
  if (!p || !await confirmAction({
    title: `¿Quitar a ${esc(p.nombre)}?`, body: 'Sale de tu árbol. Puedes deshacerlo después.', confirmLabel: 'Quitar',
  })) return;
  updateEntry(libro, { mapa: quitarA(entry(libro).mapa, id) });
  pintar();
}

export async function deshacerMapa() {
  if (!await confirmAction({
    title: '¿Deshacer tus cambios?', body: 'Se borra lo que agregaste, corregiste o quitaste en este árbol.',
    confirmLabel: 'Deshacer', danger: true,
  })) return;
  updateEntry(libro, { mapa: null });
  pintar(true);
}
