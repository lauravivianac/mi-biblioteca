/* ─────────────────────────────────────────────────────────────
   LOS SEPARADORES · la colección y la hoja de imprimir

   Seis temáticas de cuatro separadores. Los dibujos son originales, no
   de ninguna película ni de ningún libro (el encargo está en
   docs/ilustraciones.md): la app es de cualquiera que
   entre y estos además salen en papel.

   Aquí no hay pantalla ni Firebase: solo qué separadores hay, cómo se
   reparten en una hoja de verdad —en milímetros— y cómo se escribe el
   PDF. Por eso se puede probar en Node (scripts/test-separadores.mjs).

   EL PDF SE ESCRIBE A MANO, y es a propósito. Imprimir desde la página
   deja el tamaño en manos de cada navegador, y un separador que sale
   al 94 % no es del tamaño que se prometió. Un PDF lleva sus medidas
   dentro, y uno que solo coloca fotos son cincuenta líneas: no hace
   falta traerse una librería.
   ───────────────────────────────────────────────────────────── */

export const TEMATICAS = [
  { id: 'bosque', name: 'Bosque encantado', piezas: ['Sendero de luciérnagas', 'El caracol farolero', 'Hongos de otoño', 'El zorro y la luna'] },
  { id: 'cielo', name: 'Cielo de medianoche', piezas: ['La ballena celeste', 'Las fases de la luna', 'Tres globos', 'Planetas colgantes'] },
  { id: 'dragones', name: 'Dragones y hechizos', piezas: ['El dragón del castillo', 'Espada y rosas', 'El estante de pociones', 'La llave dorada'] },
  { id: 'jardin', name: 'Jardín secreto', piezas: ['Ramo silvestre', 'Amapolas', 'La polilla nocturna', 'La puerta del jardín'] },
  { id: 'mar', name: 'Mar adentro', piezas: ['El faro', 'Medusas', 'Velero al atardecer', 'El estanque de carpas'] },
  { id: 'lluvia', name: 'Tarde de lluvia', piezas: ['La ventana', 'Solo un capítulo más', 'Paraguas', 'Casitas de noche'] },
];

/** Todos, en una lista: { id: 'bosque-1', name, tematica }. */
export const SEPARADORES = TEMATICAS.flatMap((t) =>
  t.piezas.map((name, i) => ({ id: `${t.id}-${i + 1}`, name, tematica: t.id })));

export const findSeparador = (id) => SEPARADORES.find((s) => s.id === id) || null;

export const deTematica = (id) => SEPARADORES.filter((s) => s.tematica === id).map((s) => s.id);

export const imagenDe = (id, { mini = false } = {}) =>
  `./img/separadores/${mini ? 'mini/' : ''}${id}.webp`;

/* ── LA HOJA, EN MILÍMETROS ──────────────────────────────────
   43 × 126 no es un número redondo por casualidad: es la proporción de
   las láminas, y así caben OCHO tanto en Carta como en A4 dejando el
   margen que cualquier impresora de casa necesita. */
export const ANCHO_MM = 43;
export const ALTO_MM = 126;
const HUECO = 4;
const ARRIBA = 8;
const COLUMNAS = 4;
const FILAS = 2;
export const POR_HOJA = COLUMNAS * FILAS;

export const PAPELES = {
  carta: { name: 'Carta', ancho: 215.9, alto: 279.4 },
  a4: { name: 'A4', ancho: 210, alto: 297 },
};

/** Los ocho sitios de una hoja: x e y en mm desde arriba a la izquierda. */
export function huecosDe(papel) {
  const p = PAPELES[papel];
  const izquierda = (p.ancho - COLUMNAS * ANCHO_MM - (COLUMNAS - 1) * HUECO) / 2;
  return Array.from({ length: POR_HOJA }, (_, i) => ({
    x: izquierda + (i % COLUMNAS) * (ANCHO_MM + HUECO),
    y: ARRIBA + Math.floor(i / COLUMNAS) * (ALTO_MM + HUECO),
  }));
}

/**
 * Repartir los elegidos en hojas de ocho. La última se completa
 * repitiendo: una hoja con tres separadores y cinco huecos gasta el
 * mismo papel que una llena.
 */
export function repartir(ids) {
  if (!ids.length) return [];
  const total = Math.ceil(ids.length / POR_HOJA) * POR_HOJA;
  const todos = Array.from({ length: total }, (_, i) => ids[i % ids.length]);
  return Array.from({ length: total / POR_HOJA }, (_, h) =>
    todos.slice(h * POR_HOJA, (h + 1) * POR_HOJA));
}

/* ── EL PDF ──────────────────────────────────────────────────── */

const MM = 72 / 25.4;                       // un PDF mide en puntos
const n = (v) => (Math.round(v * 1000) / 1000).toString();

const PIE = 'Imprime al 100 % (tamaño real). Esta raya mide 5 cm. Recorta por la línea.';

/** Latin-1, que es como lee el texto la letra que todo PDF trae puesta. */
const bytes = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 255);

/**
 * @param {string[]} ids      los separadores, ya elegidos
 * @param {string} papel      'carta' | 'a4'
 * @param {Object<string, {jpg: Uint8Array, ancho: number, alto: number}>} fotos
 * @returns {Uint8Array}
 */
export function hacerPdf(ids, papel, fotos) {
  const p = PAPELES[papel];
  const hojas = repartir(ids);
  const usadas = [...new Set(ids)];
  const huecos = huecosDe(papel);
  const w = ANCHO_MM * MM;
  const h = ALTO_MM * MM;

  /* 1 catálogo · 2 páginas · 3 letra · fotos · y por hoja, página y contenido */
  const numFoto = (id) => 4 + usadas.indexOf(id);
  const numPagina = (i) => 4 + usadas.length + i * 2;

  const trozos = [];
  const donde = [];
  let largo = 0;
  const pon = (x) => { const b = typeof x === 'string' ? bytes(x) : x; trozos.push(b); largo += b.length; };
  const objeto = (num, dicc, flujo) => {
    donde[num] = largo;
    pon(`${num} 0 obj\n${dicc}\n`);
    if (flujo) { pon('stream\n'); pon(flujo); pon('\nendstream\n'); }
    pon('endobj\n');
  };

  pon('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  /* PrintScaling None le pide al visor que no encoja la hoja. */
  objeto(1, '<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>');
  objeto(2, `<< /Type /Pages /Count ${hojas.length} /Kids [${hojas.map((_, i) => `${numPagina(i)} 0 R`).join(' ')}] >>`);
  objeto(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  for (const id of usadas) {
    const f = fotos[id];
    objeto(numFoto(id), `<< /Type /XObject /Subtype /Image /Width ${f.ancho} /Height ${f.alto} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${f.jpg.length} >>`, f.jpg);
  }

  hojas.forEach((hoja, i) => {
    const base = p.alto - ARRIBA - FILAS * ALTO_MM - HUECO;   // lo que queda debajo
    let c = '';
    hoja.forEach((id, k) => {
      const x = huecos[k].x * MM;
      const y = (p.alto - huecos[k].y - ALTO_MM) * MM;
      c += `q ${n(w)} 0 0 ${n(h)} ${n(x)} ${n(y)} cm /F${numFoto(id)} Do Q\n`;
      c += `q .45 G .5 w [3 2] 0 d ${n(x)} ${n(y)} ${n(w)} ${n(h)} re S Q\n`;
    });
    const x0 = huecos[0].x * MM;
    const y0 = (base - 4) * MM;
    c += `q .3 G .8 w ${n(x0)} ${n(y0)} m ${n(x0 + 50 * MM)} ${n(y0)} l `
      + `${n(x0)} ${n(y0 - 3)} m ${n(x0)} ${n(y0 + 3)} l ${n(x0 + 50 * MM)} ${n(y0 - 3)} m ${n(x0 + 50 * MM)} ${n(y0 + 3)} l S Q\n`;
    c += `BT /L 7.5 Tf .3 g ${n(x0 + 54 * MM)} ${n(y0 - 2.6)} Td (${PIE.replace(/([()\\])/g, '\\$1')}) Tj ET\n`;

    objeto(numPagina(i), `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(p.ancho * MM)} ${n(p.alto * MM)}] /Contents ${numPagina(i) + 1} 0 R `
      + `/Resources << /Font << /L 3 0 R >> /XObject << ${[...new Set(hoja)].map((id) => `/F${numFoto(id)} ${numFoto(id)} 0 R`).join(' ')} >> >> >>`);
    const flujo = bytes(c);
    objeto(numPagina(i) + 1, `<< /Length ${flujo.length} >>`, flujo);
  });

  const indice = largo;
  pon(`xref\n0 ${donde.length}\n0000000000 65535 f \n`);
  for (let i = 1; i < donde.length; i += 1) pon(`${String(donde[i]).padStart(10, '0')} 00000 n \n`);
  pon(`trailer\n<< /Size ${donde.length} /Root 1 0 R >>\nstartxref\n${indice}\n%%EOF\n`);

  const pdf = new Uint8Array(largo);
  let en = 0;
  for (const t of trozos) { pdf.set(t, en); en += t.length; }
  return pdf;
}
