/* ─────────────────────────────────────────────────────────────
   TARJETAS PARA COMPARTIR · el núcleo  ·  historias #90–#93

   A la gente le gusta presumir, y presumir de lo que lee es de las
   pocas formas de presumir que no molestan a nadie. Esto es lo que
   convierte la app en algo que se ve fuera de la app.

   Aquí NO se dibuja nada: aquí se decide QUÉ dice cada tarjeta y CÓMO
   se parte el texto. El dibujo va en cardgen.js, que necesita un
   canvas de verdad; esto se prueba en Node.

   EL PROBLEMA DE VERDAD ES EL TEXTO LARGO, y por eso está aquí y con
   pruebas. «El Extraordinario Viaje del Faquir que se Quedó Atrapado
   en un Armario de Ikea» es un título real, y una tarjeta que lo corta
   a la mitad o lo desborda por el lado no se comparte: se borra. La
   partida y el encogido son la mitad de esta historia, no un detalle.

   `medir` se recibe de fuera —el canvas mide de verdad, las pruebas
   miden a lo bruto— para que este archivo no dependa del navegador.
   ───────────────────────────────────────────────────────────── */

export const ANCHO = 1080;
export const ALTO = 1920;

/**
 * Parte un texto en líneas que quepan.
 *
 * Parte por PALABRAS. Una palabra sola más ancha que la caja —una URL,
 * un título alemán— se deja entera y sobresaldría, así que para eso
 * está `fitText`, que encoge la letra hasta que quepa. Cortar una
 * palabra por la mitad se lee peor que una letra más pequeña.
 */
export function wrapLines(texto, maxAncho, medir) {
  const palabras = String(texto ?? '').trim().split(/\s+/).filter(Boolean);
  if (!palabras.length) return [];

  const lineas = [];
  let actual = palabras[0];

  for (const p of palabras.slice(1)) {
    const prueba = `${actual} ${p}`;
    if (medir(prueba) <= maxAncho) actual = prueba;
    else { lineas.push(actual); actual = p; }
  }
  lineas.push(actual);
  return lineas;
}

/**
 * El tamaño de letra más grande con el que el texto cabe en la caja.
 *
 * Baja de dos en dos hasta que entra en el ancho Y en el número de
 * líneas. Si ni al mínimo cabe, se recorta con puntos suspensivos —
 * pero eso pasa con títulos absurdos, no con los normales, y es
 * preferible a una tarjeta rota.
 */
export function fitText(texto, {
  maxAncho, maxLineas = 3, maxAlto = Infinity, interlinea = 1.2,
  desde = 96, hasta = 44, paso = 4, medir,
}) {
  /* `maxAlto` es para la hoja de la cita: ahí no manda un número de
     líneas sino el papel que hay, y caben más cuanto menor es la letra. */
  const caben = (size) => Math.min(maxLineas, Math.floor(maxAlto / (size * interlinea)));

  for (let size = desde; size >= hasta; size -= paso) {
    const m = (t) => medir(t, size);
    const lineas = wrapLines(texto, maxAncho, m);
    const cabenTodas = lineas.every((l) => m(l) <= maxAncho);
    if (lineas.length <= caben(size) && cabenTodas) return { size, lineas, recortado: false };
  }

  /* Ni al mínimo. Se recorta con «…», que es honesto: se ve que hay
     más, en vez de fingir que el título acaba ahí.

     Ojo con el caso que se olvida: UNA SOLA PALABRA más ancha que la
     caja. Ahí no hay nada que partir —wrapLines devuelve una línea— y
     si solo se recortara cuando sobran líneas, esa palabra se saldría
     de la tarjeta por el lado. Un título alemán, una URL o un título
     sin espacios bastan para provocarlo. Por eso se mira si la última
     línea CABE, y no cuántas líneas hay. */
  const m = (t) => medir(t, hasta);
  const todas = wrapLines(texto, maxAncho, m);
  const tope = caben(hasta);
  const lineas = todas.slice(0, tope);
  const sobranLineas = todas.length > tope;
  const ultimaNoCabe = lineas.length > 0 && m(lineas[lineas.length - 1]) > maxAncho;

  if (lineas.length && (sobranLineas || ultimaNoCabe)) {
    let ultima = lineas[lineas.length - 1];
    while (ultima.length > 1 && m(`${ultima}…`) > maxAncho) ultima = ultima.slice(0, -1);
    lineas[lineas.length - 1] = `${ultima.trimEnd()}…`;
  }
  return { size: hasta, lineas, recortado: true };
}

/* ── EL MÉRITO ───────────────────────────────────────────────── */

const DIA = 86400000;

/** A partir de aquí un libro es un ladrillo, y se dice con un sello. */
export const PAGINAS_LADRILLO = 500;

/**
 * Lo que costó terminar un libro: páginas, días y qué número hace en
 * tu año. Solo cuentan los datos que existen; una casilla vacía no se
 * inventa ni se rellena con un guion.
 *
 * LOS SIETE DÍAS EXACTOS NO CUENTAN. Al marcar «Leído» un libro que
 * nunca se empezó, `setStatus` le pone de comienzo hace siete días
 * justos. Sirve para calcular el ritmo, pero en una tarjeta pública
 * sería presumir de algo que nadie sabe si pasó.
 */
export function meritoDe({ paginas, startedAt, finishedAt } = {}, terminados = []) {
  const lapso = finishedAt - startedAt;
  const inventado = Math.abs(lapso - 7 * DIA) < 2000;
  const anio = finishedAt ? new Date(finishedAt).getFullYear() : null;
  return {
    paginas: paginas || 0,
    dias: lapso > 0 && !inventado ? Math.max(1, Math.round(lapso / DIA)) : 0,
    puesto: anio
      ? terminados.filter((t) => t && t <= finishedAt && new Date(t).getFullYear() === anio).length
      : 0,
    anio,
  };
}

const ficha = (n, uno, varios) => (n
  ? { n: n.toLocaleString('es'), t: n === 1 ? uno : varios } : null);

/** «Termina diez libros» pide; en tu tarjeta tiene que contar lo que hiciste. */
export const enPrimeraPersona = (pista = '') => String(pista)
  .replace(/:.*$/, '')
  .replace(/^Termina\b/, 'Terminé').replace(/^Escribe\b/, 'Escribí')
  .replace(/^Sigue\b/, 'Sigo').replace(/^Haz\b/, 'Hice')
  .replace(/\btu\b/g, 'mi');

/* ── LOS COLORES DE LA PORTADA ───────────────────────────────── */

/** RGB 0–255 → { h: 0–360, s: 0–1, l: 0–1 }. */
export function aHsl(r, g, b) {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === R) h = ((G - B) / d) % 6;
  else if (max === G) h = (B - R) / d + 2;
  else h = (R - G) / d + 4;
  return { h: (h * 60 + 360) % 360, s: Math.min(1, s), l };
}

/**
 * Los tonos que mandan en una portada, del que más al que menos.
 *
 * Es la idea de Sofi: los post-its con que marca un libro son de los
 * colores de su portada. `pixeles` es el RGBA de un canvas pequeñito.
 *
 * Se cuentan TONOS y no colores sueltos, y cada píxel pesa lo que
 * tiene de color: si no, ganaría siempre el blanco del papel o el
 * negro del texto. Una portada en blanco y negro devuelve una lista
 * vacía, y quien llama usa los colores del tema.
 */
export function tonosDe(pixeles, cuantos = 4) {
  const CASILLAS = 24;
  const c = Array.from({ length: CASILLAS }, () => ({ peso: 0, x: 0, y: 0, s: 0 }));
  let total = 0;
  for (let i = 0; i < pixeles.length; i += 4) {
    if (pixeles[i + 3] < 128) continue;
    total += 1;
    const { h, s, l } = aHsl(pixeles[i], pixeles[i + 1], pixeles[i + 2]);
    const croma = s * (1 - Math.abs(2 * l - 1));
    if (croma < 0.08) continue;
    const k = c[Math.floor(h / (360 / CASILLAS)) % CASILLAS];
    k.peso += croma;
    k.x += Math.cos((h * Math.PI) / 180) * croma;
    k.y += Math.sin((h * Math.PI) / 180) * croma;
    k.s += s * croma;
  }
  const minimo = total * 0.004;
  const lejos = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) >= 28;
  const elegidos = [];
  for (const k of c.filter((x) => x.peso > minimo).sort((a, b) => b.peso - a.peso)) {
    const h = ((Math.atan2(k.y, k.x) * 180) / Math.PI + 360) % 360;
    if (elegidos.every((e) => lejos(e.h, h))) elegidos.push({ h, s: k.s / k.peso });
    if (elegidos.length === cuantos) break;
  }
  return elegidos;
}

/* ── QUÉ DICE CADA TARJETA ───────────────────────────────────── */

/**
 * El contenido de una tarjeta, según lo que se comparte.
 *
 * Cuatro tipos, que son los cuatro momentos en que de verdad apetece
 * enseñar algo: terminar un libro (#91), una frase que te paró en
 * seco (#91), el año entero (#92) y un logro (#92).
 */
export function cardContent(tipo, datos = {}) {
  const handle = datos.username ? `@${datos.username}` : '';

  switch (tipo) {
    case 'libro':
      return {
        tipo,
        kicker: datos.rating ? '★'.repeat(datos.rating) : 'Terminado',
        titulo: datos.title || '',
        subtitulo: datos.author || '',
        cuerpo: datos.review || '',
        pie: handle,
        portada: datos.cover || null,
        libro: datos.title || '',
        genero: datos.genre || '',
        estrellas: datos.rating || 0,
        paginas: datos.paginas || 0,
        fichas: [
          ficha(datos.paginas, 'página', 'páginas'),
          ficha(datos.dias, 'día', 'días'),
          datos.puesto ? { n: `${datos.puesto}.º`, t: `de mi ${datos.anio}` } : null,
        ].filter(Boolean),
        sello: datos.paginas >= PAGINAS_LADRILLO ? `+${Math.floor(datos.paginas / 100) * 100}` : '',
      };

    case 'cita':
      return {
        tipo,
        kicker: '❝',
        titulo: datos.text || '',
        subtitulo: [datos.bookTitle, datos.bookAuthor].filter(Boolean).join(' · '),
        cuerpo: datos.page ? `pág. ${datos.page}` : '',
        pie: handle,
        portada: datos.cover || null,
        libro: datos.bookTitle || '',
        autor: datos.bookAuthor || '',
        genero: datos.genre || '',
      };

    case 'anio':
      return {
        tipo,
        kicker: datos.enCurso ? `En lo que va de ${datos.anio}` : `${datos.anio} en libros`,
        titulo: String(datos.leidos ?? 0),
        subtitulo: (datos.leidos === 1 ? 'libro' : 'libros'),
        cuerpo: [
          datos.paginas ? `${datos.paginas.toLocaleString('es')} páginas` : '',
          datos.generosDistintos ? `${datos.generosDistintos} géneros` : '',
          datos.rachaMasLarga ? `${datos.rachaMasLarga} días seguidos` : '',
        ].filter(Boolean).join('  ·  '),
        pie: handle,
        portada: null,
        fichas: [
          ficha(datos.paginas, 'página', 'páginas'),
          ficha(datos.generosDistintos, 'género', 'géneros'),
          ficha(datos.rachaMasLarga, 'día seguido', 'días seguidos'),
        ].filter(Boolean),
        libros: datos.libros || [],
      };

    case 'logro':
      return {
        tipo,
        kicker: 'Logro conseguido',
        titulo: datos.name || '',
        subtitulo: datos.icon || '✦',
        cuerpo: datos.hint || '',
        pie: handle,
        portada: null,
        emblema: datos.id || '',
      };

    default:
      return null;
  }
}

/**
 * El texto que acompaña a la imagen al compartir.
 *
 * Corto y sin hashtags de relleno. Nadie comparte algo que suena a
 * anuncio, y una app que escribe por ti «#amoleer #bookstagram» hace
 * exactamente eso.
 */
export function shareCaption(tipo, datos = {}) {
  switch (tipo) {
    case 'libro':
      return `Terminé «${datos.title}»${datos.author ? `, de ${datos.author}` : ''}.`;
    case 'cita':
      return datos.bookTitle ? `De «${datos.bookTitle}».` : 'Una frase que me paró en seco.';
    case 'anio':
      return datos.enCurso
        ? `${datos.leidos} libros en lo que va de ${datos.anio}.`
        : `Mi ${datos.anio} en libros: ${datos.leidos}.`;
    case 'logro':
      return `Nuevo logro: ${datos.name}.`;
    default:
      return '';
  }
}

/** Cómo se llama el archivo. Con fecha, para que no se pisen en la galería. */
export function cardFilename(tipo, datos = {}, hoy = new Date()) {
  const fecha = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  const trozo = String(datos.title || datos.bookTitle || datos.name || tipo)
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || tipo;
  return `library-${trozo}-${fecha}.png`;
}

/* ── LA MEDIDA DE MENTIRA, PARA PROBAR ───────────────────────── */

/**
 * Un medidor aproximado para las pruebas: cada carácter ocupa ~0,52
 * del tamaño de letra. No es exacto —ninguna medida sin canvas lo
 * es— pero basta para comprobar que la partida y el encogido hacen lo
 * que dicen, que es lo que se está probando.
 */
export const medidorDePrueba = (texto, size = 64) => String(texto).length * size * 0.52;
