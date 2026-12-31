/* ─────────────────────────────────────────────────────────────
   LA REPISA · lo que decide  ·  la idea de Sofi

     «Una sección que sea como un bookshelf, como los de BookTok.»
     «Que se puedan mover los libros y organizarlos casi como si fuera
      un bookshelf de verdad: boca arriba, boca abajo, horizontal,
      vertical, como sea.»

   Aquí vive cómo se comporta el mueble, sin pantalla ni Firebase, para
   poder probarlo. La regla que ordena todo: LAS COSAS PESAN. Un libro
   no flota ni atraviesa a otro. Se apoya en la tabla o encima de lo que
   tenga debajo, aparta a los de al lado para entrar, y si quitas el de
   abajo de una pila, los de arriba bajan.

   Las medidas van en UNIDADES DE REPISA, no en píxeles: el hueco mide
   300 × 150 y la pantalla lo estira a lo que tenga. Así la misma repisa
   se ve igual en cualquier teléfono.

   Cada cosa guarda su esquina de abajo a la izquierda (`x`, `y`), con
   `y` contando hacia arriba desde la tabla.
   ───────────────────────────────────────────────────────────── */

import { pageCount } from './seed.js';
import { ranuraDe } from './lomo.js';

export const ANCHO = 300;          // el hueco de una balda
export const ALTO = 150;
export const TABLA = 16.5;         // el grueso de la tabla, el del dibujo
export const PASO = ALTO + TABLA;  // de una balda a la siguiente
export const MAX_BALDAS = 12;

/* Mostrarla en el perfil necesita su regla en Firestore (la de
   profiles/{uid}/repisa en firestore.rules). Mientras no esté puesta en
   el proyecto, el interruptor no se enseña: uno que siempre falla es
   peor que ninguno. Al desplegar las reglas, `true` y ya. */
export const SE_PUEDE_MOSTRAR = false;

/** Las cuatro que pidió. */
export const MADERAS = [
  { id: 'clara', name: 'Madera clara' },
  { id: 'oscura', name: 'Madera oscura' },
  { id: 'rosa', name: 'Rosada' },
  { id: 'azul', name: 'Azul' },
];

export const CARAS = [
  { id: 'lomo', name: 'Lomo' },
  { id: 'frente', name: 'Portada' },
  { id: 'atras', name: 'Atrás' },
];

/* ── LOS ADORNOS Y CÓMO SE GANAN ─────────────────────────────
   «Te ganas la vela para poner en tu bookshelf si registras que te
    leíste un libro de 500 páginas.» «Una plantita por hacer amigos en
    la app o suscribirte a otra account.»

   PARA AÑADIR UNO: una línea aquí con el logro del que cuelga (los de
   src/achievements.js) y su dibujo en img/repisa/<id>.webp. El ancho y
   el alto llevan la proporción del dibujo, que ya viene recortado.
   `logro: null` es el que viene puesto de regalo, para que la repisa no
   empiece pelada. */
export const ADORNOS = [
  { id: 'gato', name: 'Gatito', w: 54, h: 73, logro: null },
  { id: 'vela', name: 'Vela', w: 49, h: 80, logro: 'tomo-500' },
  { id: 'planta', name: 'Plantita', w: 80, h: 78, logro: 'primera-amistad' },
  { id: 'velita', name: 'Velita de frasco', w: 42, h: 48, logro: 'primera-cuenta' },
  { id: 'taza', name: 'Taza', w: 46, h: 64, logro: 'primer-libro' },
  { id: 'flores', name: 'Florero', w: 72, h: 110, logro: 'primera-resena' },
  { id: 'globo', name: 'Globo terráqueo', w: 61, h: 95, logro: 'cinco-generos' },
  { id: 'trofeo', name: 'Trofeo', w: 59, h: 75, logro: 'diez-libros' },
];

const entre = (v, min, max) => Math.max(min, Math.min(max, v));

const PREFIJO = 'o:';
export const idAdorno = (id) => PREFIJO + id;
export const adornoDe = (itemId) => (String(itemId).startsWith(PREFIJO)
  ? ADORNOS.find((a) => idAdorno(a.id) === itemId) || null : null);
/** El adorno que se gana con un logro, para decirlo al conseguirlo. */
export const adornoDeLogro = (logro) => ADORNOS.find((a) => a.logro === logro) || null;

/* ── LOS POST-ITS ────────────────────────────────────────────
     «Yo uso post-its que sean como de la paleta del color del libro.
      Depende del color que sea la carátula.»

   Por eso la guía es DE CADA LIBRO y no una fija por persona: los
   colores salen de su portada, y quien lee decide qué marca con cada
   uno. Se empieza con las tres cosas que marca ella. */
export const USOS_DE_ENTRADA = ['Frases', 'Momentos especiales', 'Descripciones'];
export const MAX_POSTITS = 8;

const texto = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

/* El color acaba dentro de un `style`, y en el perfil lo pinta el
   teléfono de otra persona: solo pasa lo que sea un color de verdad. */
export const limpiarPostits = (lista) => (Array.isArray(lista) ? lista : [])
  .filter((p) => /^#[0-9a-f]{6}$/i.test(p?.color || ''))
  .slice(0, MAX_POSTITS)
  .map((p) => ({ color: p.color.toLowerCase(), uso: texto(p.uso, 40) }));

function aHsl(r, g, b) {
  const R = r / 255; const G = g / 255; const B = b / 255;
  const max = Math.max(R, G, B); const min = Math.min(R, G, B);
  const l = (max + min) / 2; const d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === R ? ((G - B) / d + 6) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [h * 60, s, l];
}
function aHex(h, s, l) {
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(v * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/**
 * Los colores de post-it que combinan con una portada.
 *
 * Se mira qué tonos pesan más y se aclaran hasta que parecen papel de
 * post-it: el azul noche de una portada, tal cual, no es un post-it.
 * Si la portada es de un solo color, se completa con claros y oscuros
 * del mismo tono, que es lo que combina.
 *
 * @param {ArrayLike<number>} rgba  píxeles tal como los da un canvas
 */
export function paletaDe(rgba, cuantos = 5) {
  const TONOS = 18;
  const cubos = Array.from({ length: TONOS }, () => ({ n: 0, x: 0, y: 0, s: 0 }));
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) continue;
    const [h, s, l] = aHsl(rgba[i], rgba[i + 1], rgba[i + 2]);
    if (s < 0.12 || l < 0.07 || l > 0.95) continue;       // blancos, negros y grises
    const c = cubos[Math.floor(h / (360 / TONOS)) % TONOS];
    const peso = s * (1 - Math.abs(2 * l - 1));
    c.n += peso; c.s += s * peso;
    c.x += Math.cos((h * Math.PI) / 180) * peso; c.y += Math.sin((h * Math.PI) / 180) * peso;
  }
  const total = cubos.reduce((a, c) => a + c.n, 0);
  const tonos = [];
  for (const c of [...cubos].sort((a, b) => b.n - a.n)) {
    if (!c.n || c.n < total * 0.03) break;
    const h = ((Math.atan2(c.y, c.x) * 180) / Math.PI + 360) % 360;
    const lejos = tonos.every((t) => Math.min(Math.abs(t.h - h), 360 - Math.abs(t.h - h)) >= 22);
    if (lejos) tonos.push({ h, s: entre(c.s / c.n, 0.45, 0.85) });
    if (tonos.length === cuantos) break;
  }
  /* Una portada en blanco y negro lleva post-its crema y gris azulado. */
  if (!tonos.length) tonos.push({ h: 45, s: 0.5 }, { h: 215, s: 0.18 });
  const claros = [0.74, 0.86, 0.6, 0.8, 0.67];
  const fuera = [];
  for (const l of claros) {
    for (const t of tonos) if (fuera.length < cuantos) fuera.push(aHex(t.h, t.s, l));
  }
  return fuera;
}

/** Tres post-its para empezar, con los colores de ese libro. */
export const proponerPostits = (paleta) => USOS_DE_ENTRADA
  .map((uso, i) => ({ color: paleta[i % paleta.length], uso }));

/* En las listas la tela dice el género; aquí es una repisa que se arma
   por gusto, y tres del mismo género salían del mismo color. */
export const encuadernacion = (libro) => ranuraDe(`${libro?.author} ${libro?.title}`);

/* ── CUÁNTO MIDE CADA COSA ───────────────────────────────────
   Con foto manda la foto: se recorta por las esquinas del libro, así
   que su proporción ES la del libro. Sin foto, el grueso sale de las
   páginas —un tomo de 900 se ve gordo— y el alto varía un poco de un
   libro a otro, porque una fila de libros iguales parece un código de
   barras y no una repisa. */
function semilla(s) {
  let h = 7;
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** @returns {{alto:number, ancho:number, grueso:number}} */
export function medidasLibro(libro = {}, fotos = null) {
  const alto = 106 + (semilla(libro.id || libro.title) % 21);
  const tapa = fotos?.frente || fotos?.atras || 0.66;
  const lomo = fotos?.lomo;
  return {
    alto,
    ancho: Math.round(alto * entre(tapa, 0.45, 0.95)),
    grueso: Math.round(lomo
      ? entre(alto * lomo, 7, 60)
      : entre(9 + (pageCount(libro.pages) || 250) / 24, 10, 48)),
  };
}

/** Lo que mide la cara que se ve, antes de girarla. */
export const caraDe = (m, cara) => (cara === 'lomo'
  ? { w: m.grueso, h: m.alto } : { w: m.ancho, h: m.alto });

/** Y lo que ocupa ya girada. */
export function huella({ w, h }, ang = 0) {
  const r = (ang * Math.PI) / 180;
  const c = Math.abs(Math.cos(r)); const s = Math.abs(Math.sin(r));
  return {
    w: Math.round((w * c + h * s) * 10) / 10,
    h: Math.round((w * s + h * c) * 10) / 10,
  };
}

/* Un cuarto de vuelta cada vez. Con el lomo a la vista eso ya es todo
   lo que pidió: de pie, acostado boca arriba, de cabeza y acostado boca
   abajo. La primera vuelta es hacia la izquierda, para que el título
   quede al derecho. */
export const girar = (ang = 0) => ((Math.round(ang / 90) + 7) % 4) * 90;

/** Recostado hacia un lado, hacia el otro, y derecho otra vez. */
export function inclinar(ang = 0) {
  const base = Math.round(ang / 90) * 90;
  const resto = ang - base;
  return base + (resto === 0 ? 9 : resto > 0 ? -9 : 0);
}

/* ── LA FÍSICA ───────────────────────────────────────────────── */

const redondo = (n) => Math.round(n * 10) / 10;
const seTocan = (a, b, holgura = 1) => a.x + a.w - b.x > holgura && b.x + b.w - a.x > holgura;

/** Que todo caiga hasta donde haya algo que lo sostenga. */
export function asentar(fila) {
  const puestos = [];
  for (const it of [...fila].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const apoyo = puestos.reduce((y, p) => (seTocan(p, it) ? Math.max(y, p.y + p.h) : y), 0);
    puestos.push({ ...it, y: redondo(apoyo) });
  }
  return puestos;
}

const cabeDeAlto = (fila) => fila.every((it) => it.y + it.h <= ALTO + 0.5);

/* Meter uno entre los que están de pie: se apartan lo justo, y lo que
   tuvieran encima se va con ellos. */
function hacerSitio(fila, nuevo) {
  const base = fila.filter((i) => i.y === 0);
  const encima = fila.filter((i) => i.y > 0);
  const centro = (i) => i.x + i.w / 2;
  const orden = [...base, { ...nuevo, y: 0 }].sort((a, b) => centro(a) - centro(b));
  if (orden.reduce((s, i) => s + i.w, 0) > ANCHO) return null;

  const x = new Map();
  let tope = 0;
  for (const i of orden) { x.set(i.id, Math.max(i.x, tope)); tope = x.get(i.id) + i.w; }
  tope = ANCHO;
  for (const i of [...orden].reverse()) { x.set(i.id, Math.min(x.get(i.id), tope - i.w)); tope = x.get(i.id); }

  const solape = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const movidos = encima.map((e) => {
    const sosten = base.reduce((m, b) => (!m || solape(b, e) > solape(m, e) ? b : m), null);
    const dx = sosten ? x.get(sosten.id) - sosten.x : 0;
    return { ...e, x: redondo(entre(e.x + dx, 0, ANCHO - e.w)) };
  });
  return asentar([...orden.map((i) => ({ ...i, x: redondo(x.get(i.id)) })), ...movidos]);
}

/**
 * Soltar una cosa en un sitio.
 *
 * @param {Array} items  todo lo que hay, con `w` y `h` ya calculados
 * @param {object} cosa  la que se suelta, con `balda`, `x` e `y` donde la dejó el dedo
 * @returns la repisa entera como queda, o null si ahí no cabe
 */
export function soltar(items, cosa) {
  const resto = items.filter((i) => i.id !== cosa.id);
  const otras = resto.filter((i) => i.balda !== cosa.balda);
  const fila = asentar(resto.filter((i) => i.balda === cosa.balda));
  const it = { ...cosa, x: redondo(entre(cosa.x, 0, Math.max(0, ANCHO - cosa.w))), y: Math.max(0, cosa.y) };

  /* Lo de otra balda también se asienta: si la cosa salió de debajo de
     una pila, los que tenía encima tienen que bajar. */
  const baldas = [...new Set(otras.map((i) => i.balda))];
  const listo = (f) => [...baldas.flatMap((b) => asentar(otras.filter((i) => i.balda === b))), ...f];

  const debajo = fila.filter((i) => seTocan(i, it, 3));
  const TOLERA = 14;             // el dedo no apunta al milímetro
  const tapado = debajo.some((i) => i.y + i.h > it.y + TOLERA);
  if (!tapado) {
    const apoyo = debajo.reduce((y, i) => Math.max(y, i.y + i.h), 0);
    const f = asentar([...fila, { ...it, y: apoyo }]);
    if (cabeDeAlto(f)) return listo(f);
  }
  const f = hacerSitio(fila, it);
  return f && cabeDeAlto(f) ? listo(f) : null;
}

/** El primer hueco libre, de izquierda a derecha y de arriba abajo. */
export function primerHueco(items, { w }, baldas) {
  for (let balda = 0; balda < baldas; balda += 1) {
    const fila = items.filter((i) => i.balda === balda).sort((a, b) => a.x - b.x);
    let x = 0;
    for (const i of fila) {
      if (i.x - x >= w) break;
      x = Math.max(x, i.x + i.w);
    }
    if (x + w <= ANCHO) return { balda, x: redondo(x), y: 0 };
  }
  return null;
}

/**
 * Todo en su sitio, aunque algo haya cambiado de tamaño por fuera.
 *
 * Corregir las páginas de un libro lo engorda, y una foto nueva hecha en
 * otro teléfono lo cambia de forma: lo guardado ya no encaja. Se vuelve
 * a colocar en orden, y lo que no quepa pasa al primer hueco.
 */
export function enSuSitio(items, baldas) {
  const filas = Array.from({ length: baldas }, (_, b) => asentar(items.filter((i) => i.balda === b)));
  if (filas.every(cabeDeAlto)) return { items: filas.flat(), baldas };
  let listos = []; let n = baldas; const sobran = [];
  for (const it of [...items].sort((a, b) => a.balda - b.balda || a.y - b.y || a.x - b.x)) {
    const queda = soltar(listos, it);
    if (queda) listos = queda; else sobran.push(it);
  }
  for (const it of sobran) {
    let hueco = primerHueco(listos, it, n);
    if (!hueco) { hueco = { balda: n, x: 0, y: 0 }; n += 1; }
    listos = [...listos, { ...it, ...hueco }];
  }
  return { items: listos, baldas: n };
}

/* ── LO QUE SE PUBLICA ───────────────────────────────────────
   Solo si se enciende el interruptor, y con lo justo para dibujarla:
   ni el estado del libro, ni las notas, ni las fotos que no se ven. */
export const CAMPOS_MUEBLE = ['uid', 'madera', 'baldas', 'items', 'at'];

/**
 * @param {Array} cosas  items con `libro`, `fotos`, `cover` y `postits` ya resueltos
 */
export function mueblePublico({ uid, repisa = {}, cosas = [], at = Date.now() } = {}) {
  if (!uid) return null;
  return {
    uid,
    madera: MADERAS.some((m) => m.id === repisa.madera) ? repisa.madera : 'clara',
    baldas: entre(Number(repisa.baldas) || 3, 1, MAX_BALDAS),
    items: cosas.map((c) => {
      const lugar = { id: c.id, balda: c.balda, x: c.x, y: c.y, cara: c.cara || 'lomo', ang: c.ang || 0 };
      if (adornoDe(c.id)) return lugar;
      const m = medidasLibro(c.libro, c.fotos);
      const hayFoto = Boolean(c.fotos?.[lugar.cara]);
      return {
        ...lugar,
        title: texto(c.libro?.title, 120),
        author: texto(c.libro?.author, 80),
        tela: encuadernacion(c.libro),
        ...m,
        /* La portada de catálogo es una dirección pública; una foto
           guardada como portada NO se manda por aquí. */
        cover: /^https:/.test(c.cover || '') ? c.cover : '',
        foto: hayFoto ? `${lugar.cara}:${c.fotos.v}` : '',
        postits: limpiarPostits(c.postits),
      };
    }),
    at,
  };
}

/**
 * Leer la repisa de OTRA persona sin fiarse de lo que traiga.
 *
 * Ese documento lo escribió el teléfono de alguien, y lo que lleve
 * dentro acaba en el HTML de quien mira. Se queda solo lo que tiene la
 * forma que tiene que tener.
 */
export function leerMueble(d) {
  if (!d || !Array.isArray(d.items)) return null;
  const num = (v, min, max) => entre(Number(v) || 0, min, max);
  const baldas = Math.round(num(d.baldas, 1, MAX_BALDAS));
  return {
    madera: MADERAS.some((m) => m.id === d.madera) ? d.madera : 'clara',
    baldas,
    items: d.items.slice(0, 400).filter((i) => i && i.id).map((i) => {
      const lugar = {
        id: String(i.id), balda: Math.round(num(i.balda, 0, baldas - 1)),
        x: num(i.x, 0, ANCHO), y: num(i.y, 0, ALTO), ang: num(i.ang, -360, 360),
        cara: CARAS.some((c) => c.id === i.cara) ? i.cara : 'lomo',
      };
      const a = adornoDe(lugar.id);
      if (a) return { ...lugar, w: a.w, h: a.h };
      const m = { alto: num(i.alto, 60, ALTO), ancho: num(i.ancho, 20, ALTO), grueso: num(i.grueso, 5, 80) };
      return {
        ...lugar, ...m, ...huella(caraDe(m, lugar.cara), lugar.ang),
        title: texto(i.title, 120), author: texto(i.author, 80),
        tela: Math.round(num(i.tela, 1, 8)),
        cover: /^https:\/\//.test(i.cover || '') ? i.cover : '',
        foto: Boolean(i.foto), postits: limpiarPostits(i.postits),
      };
    }),
  };
}
