/* ─────────────────────────────────────────────────────────────
   DIBUJAR LA TARJETA · 1080×1920  ·  historia #90

   Todo en el dispositivo, con Canvas. Nada sale a ningún servidor
   para hacer una imagen.

   LA PRIMERA VERSIÓN ERA LA MISMA CAJA CUATRO VECES: un degradado
   oscuro, un filo dorado y texto centrado. «Están como básicas, como
   feas», y era verdad: podía ser de cualquier app. Ahora cada tarjeta
   es una COSA:

     libro   el libro de pie en una repisa, con lo que costó
     cita    la frase en una hoja, subrayada y con sus post-its
     año     la pila de lo que leíste, lomo a lomo
     logro   la medalla colgada, con su dibujo

   DE DÓNDE SALEN LOS COLORES. De la portada: la pared, el subrayado y
   los post-its toman los tonos del libro del que se habla (la idea es
   de Sofi, que elige sus post-its así). Si no hay portada que leer,
   manda la tela de su género, que ya es del tema. Y es el tema quien
   decide si la pared es oscura o clara, y con qué letra se escribe.

   Las ilustraciones (img/tarjeta/) son sueltas y sin fondo, y no
   llevan NI UNA LETRA: todo el texto se escribe aquí, así que sirven
   para cualquier libro y en cualquier largo.

   EL PELIGRO ESTÁ EN LAS PORTADAS. Dibujar en un canvas una imagen de
   otro dominio lo CONTAMINA, y a partir de ahí toBlob() falla: te
   quedas sin imagen justo al final, después de haberla visto. Aquí se
   piden con crossOrigin y, si el servidor no da permiso, se dibuja una
   tapa encuadernada con su título. Una portada nunca puede costarte la
   tarjeta entera — ni una ilustración que no cargó.
   ───────────────────────────────────────────────────────────── */

import { ANCHO, ALTO, fitText, cardContent, tonosDe, aHsl } from './cards-core.js';
import { ranuraDe } from './lomo.js';

const M = 100;
const CAJA = ANCHO - M * 2;
const CENTRO = ANCHO / 2;

/* Dónde se apoya lo que está en la repisa, y dónde acaba la madera.
   Lo de debajo es para el texto. */
const BALDA = 1130;
const BAJO_BALDA = 1290;
const PIE = 1740;            // más abajo, Instagram pone sus botones

/* La letra de libro. Se pide siempre en index.html, sea cual sea el
   tema: una frase de un libro se lee en letra de libro. */
const LETRA_LIBRO = "'Literata', Georgia, serif";

/* ── COLOR ───────────────────────────────────────────────────── */

const token = (n, fallback) =>
  (getComputedStyle(document.documentElement).getPropertyValue(n) || '').trim() || fallback;

const rgbDe = (hex) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const hsl = (h, s, l, a = 1) =>
  `hsla(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%, ${a})`;

/**
 * Los colores de ESTA tarjeta: los tonos del libro, con la luz del tema.
 */
function paleta(tonos) {
  const [r, g, b] = rgbDe(token('--void', '#0D0A1A'));
  const claro = (r * 0.299 + g * 0.587 + b * 0.114) > 128;
  const acento = aHsl(...rgbDe(token('--purple', '#6C3FC5')));
  const { h, s } = tonos[0] || acento;
  const pared = Math.min(0.42, Math.max(s ? 0.16 : 0, s * 0.6));

  return {
    claro,
    h,
    pared: hsl(h, pared, claro ? 0.86 : 0.17),
    paredLuz: hsl(h, pared, claro ? 0.95 : 0.31),
    paredSombra: hsl(h, pared, claro ? 0.74 : 0.07),
    texto: claro ? hsl(h, 0.3, 0.14) : '#FBF4E6',
    tenue: claro ? hsl(h, 0.22, 0.32) : 'rgba(251, 244, 230, 0.74)',
    realce: claro ? hsl(h, 0.55, 0.3) : '#F0CD84',
    display: token('--font-display', 'Georgia, serif'),
    body: token('--font-body', 'system-ui, sans-serif'),
  };
}

/** Cuatro post-its en pastel: los tonos del libro y, si la portada
    tiene menos de cuatro, los vecinos del que manda. */
function postits(tonos, h) {
  const manda = tonos[0] || { h, s: 0.5 };
  const vecinos = [34, -34, 160].map((d) => ({ h: (manda.h + d + 360) % 360, s: 0.5 }));
  return [manda, ...tonos.slice(1), ...vecinos].slice(0, 4)
    .map((t) => hsl(t.h, Math.min(0.66, Math.max(0.4, t.s)), 0.76));
}

/* ── IMÁGENES ────────────────────────────────────────────────── */

/**
 * Cargar una imagen para el canvas SIN contaminarlo.
 *
 * Devuelve null si no se puede en vez de lanzar: quedarse sin portada
 * es un detalle, quedarse sin tarjeta es perder la función.
 */
function cargarImagen(url) {
  return new Promise((resolve) => {
    if (!url) { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';        // sin esto, toBlob() falla después
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);    // el servidor no da permiso CORS
    /* Un servidor lento no puede dejar la tarjeta colgada para siempre. */
    setTimeout(() => resolve(null), 4000);
    img.src = url;
  });
}

const arte = (nombre) => cargarImagen(`./img/tarjeta/${nombre}.webp`);

/* GOOGLE NO DA PERMISO para usar sus portadas en un canvas, y son la
   mitad de las del catálogo en español: esas tarjetas salían siempre
   con la inicial. Pedidas por nuestro propio dominio —la regla
   `/portada-google` de vercel.json— ya no son de otro. */
const porCasa = (url) =>
  url.replace(/^https?:\/\/books\.google\.[a-z.]+\/books\//, '/portada-google/')
    .replace(/^\/portada-google.*/, (u) => `${u.replace('&edge=curl', '')}&fife=w600`);

/* Y llegan en miniatura, que es lo que pide una lista. Aquí el libro
   ocupa media pantalla: a las dos se les pide la grande. */
const enGrande = (url) =>
  url.replace(/(covers\.openlibrary\.org\/.+)-[SM]\.jpg/, '$1-L.jpg');

async function cargarPortada(url) {
  if (!url) return null;
  return (await cargarImagen(enGrande(porCasa(url)))) || cargarImagen(url);
}

/** Los tonos de una portada ya cargada. */
function tonosDeImagen(img) {
  if (!img) return [];
  try {
    const cv = document.createElement('canvas');
    cv.width = 40; cv.height = 60;
    const x = cv.getContext('2d');
    x.drawImage(img, 0, 0, 40, 60);
    return tonosDe(x.getImageData(0, 0, 40, 60).data);
  } catch { return []; }
}

const tonoDeTela = (genero) => {
  const { h, s } = aHsl(...rgbDe(token(`--tela-${ranuraDe(genero)}`, '#5C2A30')));
  return [{ h, s }];
};

/* ── PIEZAS ──────────────────────────────────────────────────── */

const rect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

function resplandor(ctx, x, y, radio, color, transparente) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radio);
  g.addColorStop(0, color);
  g.addColorStop(1, transparente);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ANCHO, ALTO);
}

/** La pared: el tono del libro, con luz detrás y grano de papel. */
function pared(ctx, p) {
  ctx.fillStyle = p.pared;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  resplandor(ctx, CENTRO, 760, 940, p.paredLuz, p.pared.replace(/[\d.]+\)$/, '0)'));

  const v = ctx.createLinearGradient(0, 0, 0, ALTO);
  const nada = p.paredSombra.replace(/[\d.]+\)$/, '0)');
  v.addColorStop(0, p.paredSombra.replace(/[\d.]+\)$/, '0.55)'));
  v.addColorStop(0.28, nada);
  v.addColorStop(0.62, nada);
  v.addColorStop(1, p.paredSombra.replace(/[\d.]+\)$/, '0.85)'));
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  /* El grano. Sin él, al lado de una acuarela, el fondo se ve de
     plástico. Un azulejo pequeño repetido: 1080×1920 al azar tarda. */
  const L = 180;
  const grano = document.createElement('canvas');
  grano.width = L; grano.height = L;
  const gx = grano.getContext('2d');
  const d = gx.createImageData(L, L);
  for (let i = 0; i < d.data.length; i += 4) {
    const n = Math.random() * 255;
    d.data[i] = n; d.data[i + 1] = n; d.data[i + 2] = n;
    d.data[i + 3] = p.claro ? 11 : 15;
  }
  gx.putImageData(d, 0, 0);
  ctx.fillStyle = ctx.createPattern(grano, 'repeat');
  ctx.fillRect(0, 0, ANCHO, ALTO);
}

/** La repisa pintada, y la luz de su vela. */
function repisa(ctx, img, p) {
  if (!img) {
    /* Sin ilustración, una tabla. Fea no: sobria. */
    ctx.fillStyle = '#4A2A1A';
    ctx.fillRect(0, BALDA - 8, ANCHO, BAJO_BALDA - BALDA);
    return;
  }
  const alto = img.height * (ANCHO / img.width);
  const y = BAJO_BALDA - alto;

  const sombra = ctx.createLinearGradient(0, BAJO_BALDA, 0, BAJO_BALDA + 90);
  sombra.addColorStop(0, `rgba(0, 0, 0, ${p.claro ? 0.28 : 0.5})`);
  sombra.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sombra;
  ctx.fillRect(0, BAJO_BALDA - 2, ANCHO, 92);

  ctx.drawImage(img, 0, y, ANCHO, alto);
  resplandor(ctx, 88, y + 48, 330,
    `rgba(255, 190, 90, ${p.claro ? 0.22 : 0.34})`, 'rgba(255, 190, 90, 0)');
}

/* Los títulos van con el grosor que les da el tema, como en la app. */
const pesoDe = (fuente) =>
  (fuente === token('--font-display', '') ? `${token('--display-weight', '400')} ` : '');

/** Un texto centrado que encoge hasta caber. Devuelve dónde acaba. */
function texto(ctx, t, {
  y, fuente, color, desde, hasta, maxLineas = 1, ancho = CAJA, x = CENTRO,
  alinear = 'center', interlinea = 1.16, estilo = pesoDe(fuente),
}) {
  const medir = (s, size) => { ctx.font = `${estilo}${size}px ${fuente}`; return ctx.measureText(s).width; };
  const f = fitText(t, { maxAncho: ancho, maxLineas, desde, hasta, paso: 2, medir });
  ctx.font = `${estilo}${f.size}px ${fuente}`;
  ctx.fillStyle = color;
  ctx.textAlign = alinear;
  let pluma = y;
  f.lineas.forEach((l) => { pluma += f.size * interlinea; ctx.fillText(l, x, pluma); });
  return pluma;
}

/** La tapa que se dibuja cuando no hay portada: tela, filetes y título. */
function tapa(ctx, c, x, y, w, h) {
  const n = ranuraDe(c.genero || c.libro);
  const tela = token(`--tela-${n}`, '#5C2A30');
  const tinta = token(`--tela-${n}-tinta`, '#E8D2A0');
  ctx.fillStyle = tela;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = tinta;
  ctx.lineWidth = w * 0.009;
  ctx.strokeRect(x + w * 0.1, y + w * 0.075, w * 0.83, h - w * 0.15);
  ctx.lineWidth = w * 0.004;
  ctx.strokeRect(x + w * 0.125, y + w * 0.1, w * 0.78, h - w * 0.2);

  const cx = x + w * 0.515;
  const fuente = token('--font-display', 'Georgia, serif');
  const fin = texto(ctx, c.libro, {
    x: cx, y: y + h * 0.2, ancho: w * 0.66, fuente, color: tinta,
    desde: w * 0.15, hasta: w * 0.05, maxLineas: 6, interlinea: 1.14,
  });
  /* El rombo del impresor, entre el título y quien lo escribió. */
  const ry = Math.max(fin + w * 0.13, y + h * 0.62);
  ctx.save();
  ctx.translate(cx, ry);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-w * 0.018, -w * 0.018, w * 0.036, w * 0.036);
  ctx.restore();
  texto(ctx, c.autor || '', {
    x: cx, y: ry + w * 0.05, ancho: w * 0.66, fuente: LETRA_LIBRO, color: tinta,
    desde: w * 0.068, hasta: w * 0.04, maxLineas: 3, estilo: 'italic ', interlinea: 1.25,
  });
}

/**
 * El libro, con cuerpo: el canto de las hojas a la derecha —más ancho
 * cuanto más gordo es—, la bisagra de la tapa y su sombra.
 */
function libro(ctx, img, c, x, y, w, h, paginas = 300) {
  const canto = Math.round(w * Math.min(0.1, 0.028 + paginas / 14000));
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = w * 0.09;
  ctx.shadowOffsetY = w * 0.03;
  ctx.fillStyle = '#E9DDC4';
  rect(ctx, x + w * 0.5, y + h * 0.012, w * 0.5 + canto, h * 0.976, 5);
  ctx.fill();
  rect(ctx, x, y, w, h, [4, 10, 10, 4]);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(120, 92, 56, 0.32)';
  ctx.lineWidth = 1;
  for (let i = 3; i < canto; i += 3) {
    ctx.beginPath();
    ctx.moveTo(x + w + i, y + h * 0.018);
    ctx.lineTo(x + w + i, y + h * 0.982);
    ctx.stroke();
  }

  ctx.save();
  rect(ctx, x, y, w, h, [4, 10, 10, 4]);
  ctx.clip();
  if (img) {
    /* Recorte centrado: una portada apaisada no se deforma, se recorta. */
    const e = Math.max(w / img.width, h / img.height);
    ctx.drawImage(img, x + (w - img.width * e) / 2, y + (h - img.height * e) / 2,
      img.width * e, img.height * e);
  } else tapa(ctx, c, x, y, w, h);

  const luz = ctx.createLinearGradient(x, 0, x + w, 0);
  luz.addColorStop(0, 'rgba(0, 0, 0, 0.36)');
  luz.addColorStop(0.022, 'rgba(255, 255, 255, 0.22)');
  luz.addColorStop(0.05, 'rgba(0, 0, 0, 0.24)');
  luz.addColorStop(0.085, 'rgba(255, 255, 255, 0.10)');
  luz.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
  luz.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
  ctx.fillStyle = luz;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

/** Cinco estrellas, llenas las que le pusiste. Dibujadas, no tecleadas:
    así son iguales en todos los móviles. */
function estrellas(ctx, n, centro, y, p) {
  const R = 25;
  for (let i = 0; i < 5; i += 1) {
    const cx = centro + (i - 2) * 63;
    ctx.beginPath();
    for (let k = 0; k < 10; k += 1) {
      const r = k % 2 ? R * 0.45 : R;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      ctx[k ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), y + r * Math.sin(a));
    }
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = p.realce;
    ctx.stroke();
    if (i < n) { ctx.fillStyle = p.realce; ctx.fill(); }
  }
}

/** Los números del mérito, en fila y separados por un filete. */
function fichas(ctx, lista, y, p) {
  const paso = CAJA / lista.length;
  lista.forEach((f, i) => {
    const x = M + paso * (i + 0.5);
    texto(ctx, f.n, {
      x, y: y - 74, ancho: paso - 40, fuente: p.display, color: p.realce, desde: 78, hasta: 40, interlinea: 1,
    });
    texto(ctx, f.t, {
      x, y: y + 14, ancho: paso - 30, fuente: p.body, color: p.tenue, desde: 32, hasta: 22, interlinea: 1,
    });
    if (i) {
      ctx.fillStyle = p.tenue;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(M + paso * i - 1, y - 52, 2, 92);
      ctx.globalAlpha = 1;
    }
  });
}

/** Tu nombre y la marca. Bajan un poco si lo de arriba los empuja. */
function pie(ctx, c, p, fin = 0) {
  const marca = '✦ Library';
  texto(ctx, c.pie ? `${c.pie}   ·   ${marca}` : marca, {
    y: Math.max(PIE, fin + 74) - 40, fuente: p.body, color: p.tenue, desde: 34, hasta: 24,
  });
}

function mascota(ctx, img, x, base, lado) {
  if (!img) return;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.drawImage(img, x, base - lado, lado, lado);
  ctx.restore();
}

/* ── LAS CUATRO TARJETAS ─────────────────────────────────────── */

async function tarjetaLibro(ctx, c, p, { portada, pet }) {
  const [balda, sello] = await Promise.all([arte('repisa'), c.sello ? arte('sello') : null]);
  pared(ctx, p);

  texto(ctx, '¡Lo terminé!', { y: 150, fuente: p.display, color: p.texto, desde: 118, hasta: 70 });

  /* El libro, apoyado en el fondo de la balda: la repisa se pinta
     después y la taza y las hojas quedan por delante. */
  const forma = portada ? portada.width / portada.height : 0.68;
  const w = Math.min(470, Math.max(390, 620 * forma));
  const h = Math.min(620, w / forma);     // una portada cuadrada, cuadrada
  const x = CENTRO - w / 2;
  const y = BALDA - 28 - h;
  libro(ctx, portada, { libro: c.titulo, autor: c.subtitulo, genero: c.genero }, x, y, w, h, c.paginas);
  /* Encima del libro: las estrellas a un lado y quien celebra al otro. */
  mascota(ctx, pet, x + w - 176, y + 22, 188);
  if (c.estrellas) estrellas(ctx, c.estrellas, pet ? x + w / 2 - 112 : CENTRO, y - 72, p);
  repisa(ctx, balda, p);

  if (sello) {
    const L = 196;
    ctx.save();
    ctx.translate(x - 34, y + h * 0.4);
    ctx.rotate(-0.2);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.drawImage(sello, -L / 2, -L / 2, L, L * (sello.height / sello.width));
    ctx.shadowColor = 'transparent';
    const crema = '#FBE9D2';
    texto(ctx, c.sello, { x: 0, y: -44, ancho: 116, fuente: p.display, color: crema, desde: 46, hasta: 28 });
    texto(ctx, 'páginas', { x: 0, y: 6, ancho: 104, fuente: p.body, color: crema, desde: 24, hasta: 16 });
    ctx.restore();
  }

  let fin = texto(ctx, c.titulo, {
    y: BAJO_BALDA + 24, fuente: p.display, color: p.texto, desde: 68, hasta: 38, maxLineas: 2,
  });
  fin = texto(ctx, c.subtitulo, {
    y: fin + 12, fuente: LETRA_LIBRO, color: p.tenue, desde: 40, hasta: 28, estilo: 'italic ',
  });
  if (c.cuerpo) {
    fin = texto(ctx, c.cuerpo, {
      y: fin + 14, fuente: LETRA_LIBRO, color: p.texto, desde: 34, hasta: 30, interlinea: 1.3,
      maxLineas: fin > 1470 ? 1 : 2,
    });
  }
  if (!c.fichas.length) return fin;
  const yFichas = Math.max(fin + 104, 1600);
  fichas(ctx, c.fichas, yFichas, p);
  return yFichas + 46;
}

async function tarjetaCita(ctx, c, p, { portada, pet, tonos }) {
  const hoja = await arte('hoja');
  pared(ctx, p);

  const w = 904;
  const h = 1300;
  const x = CENTRO - w / 2 - 8;
  const y = 168;
  const colores = postits(tonos, p.h);

  ctx.save();
  ctx.translate(CENTRO, y + h / 2);
  ctx.rotate(-0.018);
  ctx.translate(-CENTRO, -(y + h / 2));

  /* Los post-its asoman por la derecha, detrás de la hoja. */
  colores.forEach((color, i) => {
    const py = y + 250 + i * 128;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = color;
    rect(ctx, x + w - 60, py, 122 - (i % 2) * 16, 76, [0, 5, 5, 0]);
    ctx.fill();
    ctx.restore();
  });

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 20;
  if (hoja) ctx.drawImage(hoja, x, y, w, h);
  else { ctx.fillStyle = '#F8EFDC'; rect(ctx, x, y, w, h, 8); ctx.fill(); }
  ctx.restore();

  /* La frase, en letra de libro y tan grande como quepa. */
  const anchoFrase = 690;
  const arriba = y + 200;
  const altoFrase = 750;
  const interlinea = 1.42;
  const medir = (s, size) => { ctx.font = `${size}px ${LETRA_LIBRO}`; return ctx.measureText(s).width; };
  const f = fitText(c.titulo, {
    maxAncho: anchoFrase, maxLineas: 40, maxAlto: altoFrase, interlinea,
    desde: 92, hasta: 26, paso: 2, medir,
  });
  const alto = f.lineas.length * f.size * interlinea;
  const izq = CENTRO - 8 - anchoFrase / 2;
  let pluma = arriba + Math.max(0, altoFrase - alto) * 0.46;

  ctx.font = `600 230px 'Fraunces', Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.fillStyle = hsl(p.h, 0.45, 0.38, 0.9);
  ctx.fillText('“', izq - 14, pluma + 100);
  pluma += 62;

  /* El subrayado va debajo de la letra, renglón a renglón y con el
     pulso un poco torcido, que es como queda un marcador de verdad. */
  ctx.font = `${f.size}px ${LETRA_LIBRO}`;
  f.lineas.forEach((l, i) => {
    const base = pluma + (i + 1) * f.size * interlinea - f.size * 0.36;
    const ancho = ctx.measureText(l).width;
    const t = ((i * 37) % 11) - 5;
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = colores[0];
    ctx.beginPath();
    ctx.moveTo(izq - 12 + t, base - f.size * 0.62);
    ctx.lineTo(izq + ancho + 14 - t, base - f.size * 0.66);
    ctx.lineTo(izq + ancho + 9 + t, base + f.size * 0.2);
    ctx.lineTo(izq - 9 - t, base + f.size * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#2A1F18';
    ctx.fillText(l, izq, base);
  });

  if (c.cuerpo) {
    ctx.font = `italic 34px ${LETRA_LIBRO}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(42, 31, 24, 0.62)';
    ctx.fillText(c.cuerpo, izq + anchoFrase, y + h - 92);
  }
  ctx.restore();

  /* De qué libro es: el propio libro, en pequeño, al lado de su nombre. */
  const lw = 128;
  const lh = 192;
  const ly = 1494;
  const hayLibro = c.libro || portada;
  if (hayLibro) libro(ctx, portada, c, M - 10, ly, lw, lh);
  const tx = M + lw + 32;
  const ancho = (pet ? 800 : ANCHO - M) - tx;
  let fin = 0;
  if (c.libro) {
    fin = texto(ctx, c.libro, {
      x: tx, y: ly + 10, ancho, alinear: 'left', fuente: p.display, color: p.texto,
      desde: 46, hasta: c.libro.length > 60 ? 26 : 30, maxLineas: c.libro.length > 60 ? 3 : 2,
    });
    fin = texto(ctx, c.autor, {
      x: tx, y: fin + 8, ancho, alinear: 'left', fuente: LETRA_LIBRO, color: p.tenue,
      desde: 34, hasta: 24, estilo: 'italic ',
    });
  }
  mascota(ctx, pet, 790, 1700, 260);
  return fin;
}

async function tarjetaAnio(ctx, c, p, { pet }) {
  const balda = await arte('repisa');
  pared(ctx, p);

  texto(ctx, c.kicker, { y: 128, fuente: p.display, color: p.texto, desde: 62, hasta: 40 });
  const fin = texto(ctx, c.titulo, {
    y: 196, fuente: p.display, color: p.realce, desde: 220, hasta: 150, interlinea: 0.86,
  });
  texto(ctx, c.subtitulo, { y: fin + 6, fuente: p.body, color: p.texto, desde: 46, hasta: 36 });

  /* La pila: cada lomo con la tela de su género, que es la misma que
     lleva en la app, y más grueso cuanto más gordo es el libro. */
  const visibles = c.libros.slice(0, 9);
  const grueso = (l) => 42 + Math.min(34, (l.paginas || 250) / 22);
  const suma = visibles.reduce((a, l) => a + grueso(l), 0);
  const escala = Math.min(1, 440 / (suma || 1));
  let base = BALDA + 8;
  const lomos = visibles.map((l, i) => {
    const h = grueso(l) * escala;
    base -= h;
    const w = 400 + ((ranuraDe(l.title) * 53 + i * 29) % 110);
    return { l, h, w, y: base, x: CENTRO - 14 - w / 2 + (((i * 47) % 41) - 20) };
  });
  repisa(ctx, balda, p);
  for (const { l, h, w, x, y } of lomos) {
    const n = ranuraDe(l.genre || l.title);
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = token(`--tela-${n}`, '#5C2A30');
    rect(ctx, x, y, w, h - 2, 6);
    ctx.fill();
    ctx.restore();
    const luz = ctx.createLinearGradient(0, y, 0, y + h);
    luz.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    luz.addColorStop(0.3, 'rgba(255, 255, 255, 0.04)');
    luz.addColorStop(1, 'rgba(0, 0, 0, 0.34)');
    ctx.fillStyle = luz;
    rect(ctx, x, y, w, h - 2, 6);
    ctx.fill();
    const tinta = token(`--tela-${n}-tinta`, '#E8D2A0');
    ctx.fillStyle = tinta;
    [18, 26, w - 29, w - 21].forEach((f) => ctx.fillRect(x + f, y, 3, h - 2));
    const size = Math.min(30, h * 0.56);
    texto(ctx, l.title, {
      x: x + w / 2, y: y + h / 2 - size * 0.8, ancho: w - 84, fuente: p.display, color: tinta,
      desde: size, hasta: Math.min(size, 17), interlinea: 1.12,
    });
  }
  const cima = lomos.length ? lomos[lomos.length - 1].y : BALDA + 8;
  mascota(ctx, pet, CENTRO - 100, cima + 12, 180);

  if (c.fichas.length) fichas(ctx, c.fichas, 1500, p);
}

async function tarjetaLogro(ctx, c, p, { pet }) {
  const [balda, medalla, emblema] = await Promise.all([
    arte('repisa'), arte('medalla'), c.emblema ? arte(`logro-${c.emblema}`) : null,
  ]);
  pared(ctx, p);
  repisa(ctx, balda, p);
  mascota(ctx, pet, CENTRO - 140, BALDA + 34, 270);

  const cx = CENTRO;
  const cy = 512;
  if (medalla) {
    /* Cuelga del borde de arriba: la cinta nace fuera de la tarjeta. */
    const w = 660;
    const alto = w * (medalla.height / medalla.width);
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 18;
    ctx.drawImage(medalla, cx - w / 2, 0, w, alto);
    ctx.restore();
  }
  if (emblema) {
    const e = Math.min(350 / emblema.width, 330 / emblema.height);
    ctx.drawImage(emblema, cx - (emblema.width * e) / 2, cy - (emblema.height * e) / 2,
      emblema.width * e, emblema.height * e);
  } else {
    /* Un logro sin dibujo todavía lleva su emoji. */
    ctx.font = '210px serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5A3A20';
    ctx.fillText(c.subtitulo, cx, cy + 74);
  }

  let fin = texto(ctx, c.kicker, {
    y: BAJO_BALDA + 34, fuente: p.body, color: p.tenue, desde: 36, hasta: 28,
  });
  fin = texto(ctx, c.titulo, {
    y: fin + 10, fuente: p.display, color: p.realce, desde: 104, hasta: 54, maxLineas: 2, interlinea: 1.08,
  });
  if (c.cuerpo) {
    texto(ctx, c.cuerpo, {
      y: fin + 18, fuente: LETRA_LIBRO, color: p.texto, desde: 42, hasta: 30, maxLineas: 2,
      estilo: 'italic ', interlinea: 1.3,
    });
  }
}

const TARJETAS = {
  libro: tarjetaLibro, cita: tarjetaCita, anio: tarjetaAnio, logro: tarjetaLogro,
};

/**
 * Dibuja la tarjeta y devuelve el canvas.
 *
 * `datos` es lo que sepa quien llama; el reparto por tipo lo hace
 * cardContent, y el tamaño de letra lo decide fitText midiendo con
 * este mismo canvas —que es la única medida que no miente—.
 */
export async function drawCard(tipo, datos = {}, { pet = null } = {}) {
  const c = cardContent(tipo, datos);
  if (!c) return null;

  /* Un canvas no espera a las letras: si la fuente del tema no ha
     bajado, mide y pinta con otra. */
  const titulos = token('--font-display', 'serif');
  const letras = [`${pesoDe(titulos)}40px ${titulos}`, `40px ${token('--font-body', 'serif')}`,
    `40px ${LETRA_LIBRO}`, `italic 40px ${LETRA_LIBRO}`, "600 40px 'Fraunces'"];
  const [portada, dibujo] = await Promise.all([
    cargarPortada(c.portada), cargarImagen(pet),
    ...letras.map((f) => document.fonts.load(f).catch(() => {})),
  ]);

  let tonos = tonosDeImagen(portada);
  if (!tonos.length && !portada && (c.genero || c.libro)) tonos = tonoDeTela(c.genero || c.libro);

  const cv = document.createElement('canvas');
  cv.width = ANCHO;
  cv.height = ALTO;
  const ctx = cv.getContext('2d');
  const p = paleta(tonos);

  const fin = await TARJETAS[tipo](ctx, c, p, { portada, pet: dibujo, tonos });
  pie(ctx, c, p, fin);
  return cv;
}

/**
 * La tarjeta como PNG.
 *
 * Si el canvas quedó contaminado —no debería, con lo de arriba— esto
 * lanza. Se deja lanzar a propósito: quien llama tiene que poder
 * decirlo en pantalla en vez de dejar un botón que no hace nada.
 */
export function canvasToBlob(cv) {
  return new Promise((resolve, reject) => {
    try {
      cv.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo generar la imagen.'))), 'image/png');
    } catch (e) {
      reject(new Error('La portada del libro no dejó exportar la imagen.'));
    }
  });
}
