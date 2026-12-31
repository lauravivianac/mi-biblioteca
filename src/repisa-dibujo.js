/* ─────────────────────────────────────────────────────────────
   CÓMO SE DIBUJA LA REPISA

   Lo usan dos pantallas: la tuya, donde se mueve todo, y el perfil de
   alguien, donde solo se mira. Que las dos salgan de aquí es lo que
   garantiza que lo que tú armas es lo que ven los demás.

   Todo va en unidades de repisa: `--u` es cuánto mide una en píxeles, y
   la pone quien la pinta según el ancho que tenga (`medir`).
   ───────────────────────────────────────────────────────────── */

import { esc } from './ui.js';
import { adornoDe, caraDe, ANCHO, ALTO, PASO } from './repisa-core.js';
import { dibujoAdorno } from './adornos.js';

const u = (n) => `calc(var(--u) * ${Math.round(n * 100) / 100})`;

/** Dónde va una cosa, contando desde arriba del mueble. */
export const lugar = (it) => `left:${u(it.x)};top:${u(it.balda * PASO + ALTO - it.y - it.h)};width:${u(it.w)};height:${u(it.h)}`;

/* Las banderitas de los post-its asoman por donde se abre el libro: a la
   derecha si se ve la portada, a la izquierda si se ve por detrás. */
export const banderitas = (postits) => (postits.length
  ? `<span class="rep-postits">${postits.map((p) => `<i style="background:${p.color}"></i>`).join('')}</span>` : '');

/**
 * Una cara de un libro. Con foto, la foto; sin foto, la misma
 * encuadernación en tela que usa el resto de la app (src/lomo.js).
 *
 * @param {{title, author, tela, cover, postits}} libro
 */
export function caraHtml(libro, cara, foto) {
  const src = foto || (cara === 'frente' ? libro.cover : '');
  const tela = `--tela:var(--tela-${libro.tela});--tinta:var(--tela-${libro.tela}-tinta,var(--lomo-filete))`;
  const pano = `
    <span class="rep-tela rep-tela-${cara}" style="${tela}">
      ${cara === 'atras' ? '<i></i><i></i><i></i><i></i>'
    : `<b>${esc(libro.title)}</b><em>${esc(libro.author)}</em>`}
    </span>`;
  return `${pano}${src ? `<img src="${esc(src)}" alt="" draggable="false" onerror="this.remove()">` : ''}`;
}

function cuerpoLibro(it, libro, foto) {
  const m = caraDe(libro, it.cara);
  return `
    <span class="rep-libro rep-${it.cara}" style="width:${u(m.w)};height:${u(m.h)};transform:translate(-50%,-50%) rotate(${Number(it.ang) || 0}deg)">
      ${it.cara === 'lomo' ? '' : banderitas(libro.postits)}
      ${caraHtml(libro, it.cara, foto)}
    </span>`;
}

/**
 * Una cosa puesta en la repisa.
 * @param {object|null} libro  null si es un adorno
 */
export function cosaHtml(it, libro, foto) {
  const a = adornoDe(it.id);
  const nombre = a ? a.name : libro.title;
  return `<div class="rep-item ${a ? 'rep-adorno' : ''}" data-id="${esc(it.id)}" style="${lugar(it)}"
    role="button" tabindex="0" aria-label="${esc(nombre)}">${a ? dibujoAdorno(a.id) : cuerpoLibro(it, libro, foto)}</div>`;
}

/** El mueble con lo que lleve dentro. `cosas` es HTML ya hecho. */
export function muebleHtml({ madera, baldas }, cosas) {
  return `
    <div class="rep-mueble rep-madera-${esc(madera)}">
      <div class="rep-dentro">
        ${Array.from({ length: baldas }, () => '<div class="rep-balda"></div>').join('')}
        <div class="rep-capa">${cosas}</div>
      </div>
    </div>`;
}

/** Pone `--u` según el ancho que tenga el mueble. */
export function medir(caja) {
  const dentro = caja?.querySelector('.rep-dentro');
  if (dentro?.clientWidth) dentro.style.setProperty('--u', `${dentro.clientWidth / ANCHO}px`);
}
