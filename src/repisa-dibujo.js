/* ─────────────────────────────────────────────────────────────
   CÓMO SE DIBUJA LA REPISA

   Lo usan dos pantallas: la tuya, donde se mueve todo, y el perfil de
   alguien, donde solo se mira. Que las dos salgan de aquí es lo que
   garantiza que lo que tú armas es lo que ven los demás.

   Todo va en unidades de repisa: `--u` es cuánto mide una en píxeles, y
   la pone quien la pinta según el ancho que tenga (`medir`).

   Las ilustraciones (muebles, adornos, lomos y tapas) están en
   img/repisa/ y no llevan una sola letra: el título lo escribe esto. Cómo
   se encargaron y se cortaron: docs/ilustraciones-repisa.md
   ───────────────────────────────────────────────────────────── */

import { esc } from './ui.js';
import { adornoDe, caraDe, ALTO, PASO } from './repisa-core.js';

const u = (n) => `calc(var(--u) * ${Math.round(n * 100) / 100})`;

/** Dónde va una cosa, contando desde arriba del mueble. */
export const lugar = (it) => `left:${u(it.x)};top:${u(it.balda * PASO + ALTO - it.y - it.h)};width:${u(it.w)};height:${u(it.h)}`;

/* Las banderitas de los post-its asoman por donde se abre el libro: a la
   derecha si se ve la portada, a la izquierda si se ve por detrás. */
export const banderitas = (postits) => (postits.length
  ? `<span class="rep-postits">${postits.map((p) => `<i style="background:${p.color}"></i>`).join('')}</span>` : '');

/* El color de cada una de las ocho telas dibujadas, para sacar de ahí los
   post-its de un libro que no tiene portada. */
export const COLOR_TELA = ['#8d2b30', '#c5592c', '#cf8827', '#7c7535', '#344c35', '#34606e', '#343957', '#753f57'];

/* Como fondo y no como <img>: la repisa se vuelve a pintar a cada
   cambio, y un fondo ya visto no se vuelve a pedir ni parpadea.
   El dibujo de la vela no se mueve; lo que tiembla es su luz. */
const LUZ = { vela: 17, velita: 30 };
export const dibujoAdorno = (id) => `${LUZ[id] ? `<i class="rep-luz" style="top:${LUZ[id]}%"></i>` : ''}<span class="adorno" style="background-image:url(./img/repisa/${id}.webp)"></span>`;

/**
 * La letra más grande con la que el título cabe en el lomo.
 *
 * Un lomo gordo lleva dos o tres renglones y uno flaco solo uno: con un
 * tamaño fijo, o sobraba tela o el título salía cortado a la mitad.
 */
function letraDeLomo(titulo, { grueso, alto }) {
  const largo = alto - 33;
  const palabras = String(titulo || '').split(/\s+/);
  for (let letra = 9.5; letra > 5.6; letra -= 0.4) {
    let renglones = 1; let van = 0;
    for (const p of palabras) {
      const mide = p.length * letra * 0.58;
      if (van && van + mide > largo) { renglones += 1; van = 0; }
      van += mide + letra * 0.27;
    }
    if (renglones * letra * 1.08 <= grueso - 2.5) return Math.round(letra * 10) / 10;
  }
  return 5.6;
}

/**
 * Una cara de un libro. Con foto, la foto; sin foto, la encuadernación
 * dibujada, con el título escrito encima.
 *
 * @param {{title, author, tela, cover, postits, alto, grueso}} libro
 */
export function caraHtml(libro, cara, foto) {
  const src = foto || (cara === 'frente' ? libro.cover : '');
  const letra = cara === 'lomo' ? `font-size:${u(letraDeLomo(libro.title, libro))}` : '';
  const pano = `
    <span class="rep-tela rep-tela-${cara} rep-tela-${libro.tela}" style="${letra}">
      ${cara === 'atras' ? '' : `<b>${esc(libro.title)}</b>`}
      ${cara === 'frente' ? `<em>${esc(libro.author)}</em>` : ''}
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

/** Pone `--u` según el ancho que tenga el mueble, montantes incluidos. */
const MUEBLE = 352.3;
export function medir(caja) {
  const mueble = caja?.querySelector('.rep-mueble');
  if (mueble?.clientWidth) mueble.style.setProperty('--u', `${mueble.clientWidth / MUEBLE}px`);
}
