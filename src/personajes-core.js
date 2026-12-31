/* ─────────────────────────────────────────────────────────────
   QUIÉN ES QUIÉN · el núcleo del mapa de personajes

   «Hay gente como yo, que somos medio perdidos…» — para ver que María
   es la mamá de fulano y quién es el protagonista, sin que el mapa
   cuente lo que todavía no has leído.

   ── DE DÓNDE SALEN ──────────────────────────────────────────

   De `mapas/<libro>.json`, uno por libro, escritos y revisados a mano
   contra la fuente que cada uno cita. Los demás los arma Claude en el
   Worker, solo con lo que dice Wikipedia y comprobado frase por frase
   (worker/arbol.js): un parentesco inventado es peor que no tener
   mapa, porque se cree. Sin fuente, la app lo dice y deja armarlo.

   ── CÓMO NO SE CUENTA NADA ──────────────────────────────────

   Un parentesco puede ser EL secreto del libro. Así que cada persona y
   cada lazo lleva `desde`: el porcentaje del libro en el que ya se
   sabe. Se enseña lo que cabe en tu página y nada más, y lo que falta
   se cuenta en total, nunca persona por persona: «Fulano tiene un lazo
   oculto» ya sería contarlo.

   Aquí no hay DOM ni almacén: se prueba en Node.
   ───────────────────────────────────────────────────────────── */

/* Títulos ya plegados (sin tildes ni signos) y un trozo del autor. */
export const MAPAS = [
  { id: 'cien-anos-de-soledad', titulos: ['cien anos de soledad', 'one hundred years of solitude'], autor: 'marquez' },
  { id: 'la-casa-de-los-espiritus', titulos: ['la casa de los espiritus', 'the house of the spirits'], autor: 'allende' },
  { id: 'el-conde-de-montecristo', titulos: ['el conde de montecristo', 'el conde de monte cristo', 'the count of monte cristo'], autor: 'dumas' },
  { id: 'ana-karenina', titulos: ['ana karenina', 'anna karenina', 'ana karenin'], autor: 'tolst' },
  { id: 'orgullo-y-prejuicio', titulos: ['orgullo y prejuicio', 'pride and prejudice'], autor: 'austen' },
  { id: 'harry-potter-1', titulos: ['harry potter y la piedra filosofal', 'harry potter and the philosophers stone', 'harry potter and the sorcerers stone'], autor: 'rowling' },
  { id: 'la-historia-interminable', titulos: ['la historia interminable', 'the neverending story'], autor: 'ende' },
  { id: 'frankenstein', titulos: ['frankenstein'], autor: 'shelley' },
  { id: 'sueno-de-una-noche-de-verano', titulos: ['sueno de una noche de verano', 'el sueno de una noche de verano', 'a midsummer nights dream'], autor: 'shakespeare' },
  { id: 'la-importancia-de-llamarse-ernesto', titulos: ['la importancia de llamarse ernesto', 'the importance of being earnest'], autor: 'wilde' },
  { id: 'notre-dame-de-paris', titulos: ['notre dame de paris', 'nuestra senora de paris', 'el jorobado de notre dame'], autor: 'hugo' },
  { id: 'el-dios-de-las-pequenas-cosas', titulos: ['el dios de las pequenas cosas', 'the god of small things'], autor: 'roy' },
];

const plegar = (s) => String(s ?? '').toLowerCase()
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Qué mapa le toca a un libro, o null.
 *
 * Se piden las dos cosas, título y autor: hay más de un «Frankenstein»,
 * y el mapa de otro libro es justo lo que no puede salir. El título
 * puede traer cola —«Frankenstein o el moderno Prometeo»—, el autor
 * tiene que estar.
 */
export function mapaDe({ title, author } = {}) {
  const t = plegar(title);
  const a = plegar(author);
  return MAPAS.find((m) => a.includes(m.autor)
    && m.titulos.some((x) => t === x || t.startsWith(`${x} `)))?.id || null;
}

/* ── LOS LAZOS ───────────────────────────────────────────────
   `a` es <tipo> de `b`. De cada tipo salen las dos frases: cómo se
   llama a `a` mirando desde `b`, y al revés. La forma depende de quien
   se nombra; `x` es para un grupo o para quien no se sabe. */

const forma = (f, m, x) => ({ f, m, x });
const igual = (o) => [o, o];

const TIPOS = {
  progenitor: ['familia', forma('su mamá', 'su papá', 'su mamá o papá'), forma('su hija', 'su hijo', 'su hijo o hija')],
  adoptivo: ['familia', forma('su mamá adoptiva', 'su papá adoptivo', 'su familia adoptiva'), forma('su hija adoptiva', 'su hijo adoptivo', 'a quien adoptó')],
  hermano: ['familia', ...igual(forma('su hermana', 'su hermano', 'su hermano o hermana'))],
  gemelo: ['familia', ...igual(forma('su gemela', 'su gemelo', 'su gemelo o gemela'))],
  medio: ['familia', ...igual(forma('su media hermana', 'su medio hermano', 'su medio hermano o hermana'))],
  abuelo: ['familia', forma('su abuela', 'su abuelo', 'su abuela o abuelo'), forma('su nieta', 'su nieto', 'su nieto o nieta')],
  tio: ['familia', forma('su tía', 'su tío', 'su tía o tío'), forma('su sobrina', 'su sobrino', 'su sobrino o sobrina')],
  primo: ['familia', ...igual(forma('su prima', 'su primo', 'su primo o prima'))],
  pareja: ['amor', ...igual(forma('su esposa', 'su esposo', 'su pareja'))],
  expareja: ['amor', ...igual(forma('su exesposa', 'su exesposo', 'su expareja'))],
  companeros: ['amor', ...igual(forma('su compañera', 'su compañero', 'su pareja'))],
  prometidos: ['amor', ...igual(forma('su prometida', 'su prometido', 'su pareja'))],
  amor: ['amor', ...igual(forma('su amor', 'su amor', 'su amor'))],
  quiere: ['amor', forma('su enamorada', 'su enamorado', 'su enamorado o enamorada'), forma('a quien quiere', 'a quien quiere', 'a quien quiere')],
  amigo: ['amistad', ...igual(forma('su amiga', 'su amigo', 'su amigo o amiga'))],
  maestro: ['amistad', forma('su maestra', 'su maestro', 'su maestro o maestra'), forma('su alumna', 'su alumno', 'su alumno o alumna')],
  cuida: ['amistad', forma('su cuidadora', 'su cuidador', 'quien le cuida'), forma('a quien cuida', 'a quien cuida', 'a quien cuida')],
  jefe: ['otro', forma('su jefa', 'su jefe', 'su jefe o jefa'), forma('su empleada', 'su empleado', 'su empleado o empleada')],
  rival: ['rival', ...igual(forma('su enemiga', 'su enemigo', 'su enemigo o enemiga'))],
};

/** Los tipos que sabe nombrar, para que nadie guarde uno que no existe. */
export const tiposDeLazo = () => Object.keys(TIPOS);

/** La clase del lazo, que es lo que le da color y trazo a la línea. */
export const claseDe = (tipo) => (typeof tipo === 'object' ? tipo.clase : TIPOS[tipo]?.[0]) || 'otro';

/** Cómo se llama a `quien` mirándolo desde la otra punta del lazo. */
export function nombreDelLazo(lazo, quien) {
  const esA = lazo.a === quien.id;
  if (typeof lazo.tipo === 'object') return esA ? lazo.tipo.a : lazo.tipo.b;
  const f = TIPOS[lazo.tipo]?.[esA ? 1 : 2];
  return f ? f[quien.g] || f.x : '';
}

/* Lo que se puede elegir al añadir a alguien a mano: «[Nuevo] es ___ de
   [quien ya está]». `alReves` es el mismo lazo leído desde la otra
   punta, para no guardar dos tipos distintos de lo mismo. */
export const PARENTESCOS = [
  { id: 'progenitor', texto: 'mamá o papá' },
  { id: 'hijo', texto: 'hija o hijo', tipo: 'progenitor', alReves: true },
  { id: 'hermano', texto: 'hermana o hermano' },
  { id: 'pareja', texto: 'esposa o esposo' },
  { id: 'amor', texto: 'amor' },
  { id: 'abuelo', texto: 'abuela o abuelo' },
  { id: 'tio', texto: 'tía o tío' },
  { id: 'primo', texto: 'prima o primo' },
  { id: 'amigo', texto: 'amiga o amigo' },
  { id: 'rival', texto: 'enemiga o enemigo' },
  { id: 'jefe', texto: 'jefa o jefe' },
];

/* ── LO QUE CORRIGE QUIEN LEE ────────────────────────────────
   Vive en la ficha de su libro, no en el mapa: es suyo y nadie más lo
   ve. Solo listas de objetos simples, porque Firestore no admite una
   lista dentro de otra. */

const limpio = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

/** Las correcciones con una persona nueva o cambiada. Sin nombre, null. */
export function anotar(mios, { id, nombre, g, quien, parentesco, con }, ahora = Date.now()) {
  const n = limpio(nombre, 60);
  if (!n) return null;
  const persona = {
    id: id || `mio-${ahora.toString(36)}`,
    nombre: n, g: ['f', 'm'].includes(g) ? g : 'x', quien: limpio(quien, 200),
  };
  const gente = [...(mios?.gente || []).filter((p) => p.id !== persona.id), persona];
  const lazos = [...(mios?.lazos || [])];
  const p = PARENTESCOS.find((x) => x.id === parentesco);
  if (p && con && con !== persona.id) {
    const [a, b] = p.alReves ? [con, persona.id] : [persona.id, con];
    lazos.push({ a, tipo: p.tipo || p.id, b });
  }
  return { gente, lazos, fuera: (mios?.fuera || []).filter((x) => x !== persona.id) };
}

/** Quitar a alguien. Si lo puso ella, se va; si es del mapa, se esconde. */
export function quitarA(mios, id) {
  const gente = (mios?.gente || []).filter((p) => p.id !== id);
  const lazos = (mios?.lazos || []).filter((l) => l.a !== id && l.b !== id);
  const fuera = String(id).startsWith('mio-') ? (mios?.fuera || []) : [...new Set([...(mios?.fuera || []), id])];
  return { gente, lazos, fuera };
}

export const hayCambios = (mios) =>
  Boolean(mios && ((mios.gente || []).length || (mios.lazos || []).length || (mios.fuera || []).length));

/** El mapa del libro con lo de ella encima. Lo suyo manda y se ve siempre. */
export function conLoMio(mapa, mios) {
  const base = mapa || { gente: [], lazos: [], grupos: [] };
  if (!hayCambios(mios)) return base;
  const fuera = new Set(mios.fuera || []);
  const suyos = new Map((mios.gente || []).map((p) => [p.id, p]));
  const gente = base.gente.filter((p) => !fuera.has(p.id)).map((p) => {
    const s = suyos.get(p.id);
    if (!s) return p;
    suyos.delete(p.id);
    const { corto, ...resto } = p;
    return { ...resto, nombre: s.nombre, g: s.g, quien: s.quien || p.quien, mio: true };
  });
  const lazosMios = (mios.lazos || []).map((l) => ({ ...l, desde: 0, mio: true }));
  /* La fila de alguien nuevo sale de con quién tiene lazo: su mamá una
     más arriba, su hijo una más abajo, los demás al lado. */
  for (const s of suyos.values()) {
    const l = lazosMios.find((x) => (x.a === s.id || x.b === s.id)
      && gente.some((p) => p.id === (x.a === s.id ? x.b : x.a)));
    const otro = l && gente.find((p) => p.id === (l.a === s.id ? l.b : l.a));
    const salto = l && ['progenitor', 'abuelo', 'tio'].includes(l.tipo) ? (l.a === s.id ? -1 : 1) : 0;
    gente.push({ ...s, desde: 0, grupo: otro ? otro.grupo : 0, fila: otro ? otro.fila + salto : 0, mio: true });
  }
  return { ...base, gente, lazos: [...base.lazos, ...lazosMios] };
}

/* ── LO QUE YA SE PUEDE ENSEÑAR ──────────────────────────────── */

/** Una descripción que cambia con el libro: la última que ya se sabe. */
const quienHasta = (quien, pct) =>
  (Array.isArray(quien) ? quien.filter(([d]) => d <= pct).pop()?.[1] || '' : quien || '');

/**
 * El mapa hasta donde va la lectura.
 *
 * Entre dos personas se queda UN lazo, el último que se sabe: de novios
 * a esposos no son dos cosas, es una que cambió.
 */
export function hastaAqui(mapa, pct = 0) {
  const gente = mapa.gente.filter((p) => p.desde <= pct)
    .map((p) => ({ ...p, quien: quienHasta(p.quien, pct) }));
  const estan = new Set(gente.map((p) => p.id));
  const pares = new Map();
  for (const l of mapa.lazos) {
    if (l.desde > pct || l.hasta <= pct || !estan.has(l.a) || !estan.has(l.b)) continue;
    const par = [l.a, l.b].sort().join('|');
    const antes = pares.get(par);
    if (!antes || l.mio || (!antes.mio && l.desde >= antes.desde)) pares.set(par, l);
  }
  return {
    gente,
    lazos: [...pares.values()],
    faltan: mapa.gente.length - gente.length
      + mapa.lazos.filter((l) => l.desde > pct && estan.has(l.a) && estan.has(l.b)).length,
  };
}

/** Todos los lazos de alguien, con los hermanos que salen de sus padres. */
export function lazosDe({ gente, lazos }, id) {
  const de = new Map(gente.map((p) => [p.id, p]));
  const fuera = lazos.filter((l) => l.a === id || l.b === id).map((l) => {
    const otro = de.get(l.a === id ? l.b : l.a);
    return { otro, dice: nombreDelLazo(l, otro), clase: claseDe(l.tipo) };
  });
  const ya = new Set([id, ...fuera.map((x) => x.otro.id)]);
  const padres = lazos.filter((l) => l.tipo === 'progenitor' && l.b === id).map((l) => l.a);
  for (const l of lazos) {
    if (l.tipo !== 'progenitor' || !padres.includes(l.a) || ya.has(l.b)) continue;
    ya.add(l.b);
    const otro = de.get(l.b);
    /* Medio hermano, solo si se conocen los cuatro padres y no son los
       mismos. Con uno sin nombrar no se sabe, y no se afirma. */
    const suyos = lazos.filter((x) => x.tipo === 'progenitor' && x.b === l.b).map((x) => x.a);
    const entero = padres.length < 2 || suyos.length < 2 || suyos.every((p) => padres.includes(p));
    fuera.push({ otro, clase: 'familia', dice: nombreDelLazo({ a: otro.id, tipo: entero ? 'hermano' : 'medio' }, otro) });
  }
  /* La pareja y la familia primero: es lo que más se pregunta. */
  const peso = { amor: 0, familia: 1 };
  return fuera.sort((x, y) => (peso[x.clase] ?? 2) - (peso[y.clase] ?? 2));
}

/* ── LAS FILAS DE UN ÁRBOL QUE NO VIENE ACOMODADO ────────────
   Los mapas hechos a mano dicen en qué fila va cada quien. Los que arma
   Claude no: aquí se deducen de los lazos, que es lo comprobado. Los
   padres arriba de los hijos, las parejas al lado, y quien no es
   familia —la amiga, el maestro, el enemigo— junto a quien conoce. */

const SALTO = { progenitor: 1, adoptivo: 1, tio: 1, abuelo: 2 };
const POR_FILA = 5;

export function ponerFilas(gente, lazos) {
  const nivel = new Map();
  const vecinos = (id, soloFamilia) => lazos.flatMap((l) => {
    if (l.a !== id && l.b !== id) return [];
    if (soloFamilia !== ['familia', 'amor'].includes(claseDe(l.tipo))) return [];
    const s = SALTO[l.tipo] || 0;
    return [l.a === id ? [l.b, s] : [l.a, -s]];
  });
  /* Primero toda la familia de alguien, después sus conocidos: si un
     amigo entrara antes, fijaría la fila de una familia que aún no se
     ha visto. */
  const recorrer = (id, n) => {
    const cola = [[id, n]];
    const luego = [];
    while (cola.length || luego.length) {
      const [x, k] = cola.shift() || luego.shift();
      if (nivel.has(x)) continue;
      nivel.set(x, k);
      vecinos(x, true).forEach(([y, s]) => cola.push([y, k + s]));
      vecinos(x, false).forEach(([y, s]) => luego.push([y, k + s]));
    }
  };
  const conLazo = gente.filter((p) => lazos.some((l) => l.a === p.id || l.b === p.id));
  for (const p of [...conLazo].sort((a, b) => Boolean(b.prota) - Boolean(a.prota))) {
    if (!nivel.has(p.id)) recorrer(p.id, 0);
  }
  const min = Math.min(0, ...nivel.values());
  const fondo = Math.max(0, ...nivel.values()) + 1;
  const filaDe = (p) => (nivel.get(p.id) ?? fondo) - min;

  /* Dentro de la fila: debajo de sus padres, y las parejas seguidas. */
  const col = new Map();
  const listas = [];
  for (const n of [...new Set(gente.map(filaDe))].sort((a, b) => a - b)) {
    const peso = (p) => {
      const xs = lazos.filter((l) => SALTO[l.tipo] && l.b === p.id && col.has(l.a)).map((l) => col.get(l.a));
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
    };
    const fila = gente.filter((p) => filaDe(p) === n)
      .map((p, i) => ({ p, k: peso(p) ?? i })).sort((a, b) => a.k - b.k).map((x) => x.p);
    const seguida = [];
    for (const p of fila) {
      if (seguida.includes(p)) continue;
      seguida.push(p);
      const l = lazos.find((x) => ['pareja', 'companeros', 'prometidos', 'expareja', 'amor'].includes(x.tipo)
        && (x.a === p.id || x.b === p.id));
      const con = l && fila.find((x) => x.id === (l.a === p.id ? l.b : l.a));
      if (con && !seguida.includes(con)) seguida.push(con);
    }
    seguida.forEach((p, i) => col.set(p.id, i));
    for (let i = 0; i < seguida.length; i += POR_FILA) listas.push(seguida.slice(i, i + POR_FILA));
  }
  return listas.flatMap((f, i) => f.map((p) => ({ ...p, fila: i })));
}

/* ── LOS RETRATOS ────────────────────────────────────────────
   Dieciséis caras de mujer y dieciséis de hombre, por edades de cuatro
   en cuatro, más unos cuantos seres. Se reparten en orden para que en
   un mismo libro no se repita una cara mientras queden: dos personas
   con la misma cara confundirían más que ninguna. */

const EDADES = ['n', 'j', 'a', 'v'];

export function repartirCaras(gente) {
  const caras = new Map();
  const usadas = new Set();
  for (const p of gente) {
    let c = p.ser || (p.g === 'x' ? 'grupo' : null);
    if (!c) {
      const i = Math.max(0, EDADES.indexOf(p.edad || 'a'));
      const orden = [i, i + 1, i - 1, i + 2, i - 2, i + 3, i - 3].filter((e) => e >= 0 && e < 4);
      const todas = orden.flatMap((e) => [1, 2, 3, 4].map((k) => `${p.g}${e * 4 + k}`));
      c = todas.find((x) => !usadas.has(x)) || todas[caras.size % 4];
    }
    usadas.add(c);
    caras.set(p.id, c);
  }
  return caras;
}

/* ── DÓNDE VA CADA QUIEN ─────────────────────────────────────
   Una fila por generación, como un árbol de familia. En un teléfono
   caben cuatro; si hay más, el mapa se corre de lado. */

export const CELDA = 88;
export const ALTO_FILA = 150;
export const RADIO = 30;
const ARRIBA = 30;            // aire para los arcos de la primera fila
const PIE = 96;               // de la punta del círculo al final del rótulo

export function acomodar({ gente, lazos }, ancho = 0) {
  const nums = [...new Set(gente.map((p) => p.fila))].sort((a, b) => a - b);
  const filas = nums.map((n) => gente.filter((p) => p.fila === n));
  const w = Math.max(ancho, ...filas.map((f) => f.length * CELDA));
  const sitio = new Map();
  filas.forEach((f, i) => f.forEach((p, j) => sitio.set(p.id, {
    x: Math.round(w / 2 + (j - (f.length - 1) / 2) * CELDA),
    y: ARRIBA + RADIO + i * ALTO_FILA, fila: i, col: j,
  })));

  /* Los hijos cuelgan de sus padres: juntos, si están lado a lado. */
  const trazos = [];
  const familias = new Map();
  for (const l of lazos) {
    if (!['progenitor', 'adoptivo'].includes(l.tipo)) continue;
    if (sitio.get(l.a).fila >= sitio.get(l.b).fila) continue;
    if (!familias.has(l.b)) familias.set(l.b, []);
    familias.get(l.b).push(l);
  }
  const barras = new Map();                    // cada pareja, su altura de barra
  for (const [hijo, ls] of familias) {
    const h = sitio.get(hijo);
    const ps = ls.map((l) => sitio.get(l.a));
    const juntos = ps.length === 2 && ps[0].fila === ps[1].fila && Math.abs(ps[0].col - ps[1].col) === 1;
    const salidas = juntos
      ? [{ x: (ps[0].x + ps[1].x) / 2, y: ps[0].y, quienes: ls.map((l) => l.a), l: ls[0] }]
      : ls.map((l, i) => ({ x: ps[i].x, y: ps[i].y - RADIO + PIE, quienes: [l.a], l }));
    for (const s of salidas) {
      const clave = `${h.fila}:${s.quienes.join('+')}`;
      if (!barras.has(clave)) {
        barras.set(clave, [...barras.keys()].filter((k) => k.startsWith(`${h.fila}:`)).length);
      }
      const barra = h.y - RADIO - 10 - (barras.get(clave) % 5) * 7;
      trazos.push({
        d: `M${s.x} ${s.y}V${barra}H${h.x}V${h.y - RADIO}`,
        clase: 'familia', suave: s.l.tipo === 'adoptivo', puntas: [...s.quienes, hijo],
      });
    }
  }

  for (const l of lazos) {
    const a = sitio.get(l.a); const b = sitio.get(l.b);
    const colgado = ['progenitor', 'adoptivo'].includes(l.tipo) && a.fila < b.fila;
    if (colgado) continue;
    let d;
    if (a.fila === b.fila) {
      const [i, k] = a.x < b.x ? [a, b] : [b, a];
      const lejos = Math.abs(a.col - b.col);
      d = lejos === 1
        ? `M${i.x + RADIO} ${i.y}H${k.x - RADIO}`
        : `M${i.x + 8} ${i.y - RADIO + 2}Q${(i.x + k.x) / 2} ${i.y - RADIO - Math.min(48, 16 + lejos * 9)} ${k.x - 8} ${k.y - RADIO + 2}`;
    } else {
      const [i, k] = a.fila < b.fila ? [a, b] : [b, a];
      const y0 = i.y - RADIO + PIE; const y1 = k.y - RADIO;
      const medio = Math.max(24, (y1 - y0) / 2);
      d = `M${i.x} ${y0}C${i.x} ${y0 + medio} ${k.x} ${y1 - medio} ${k.x} ${y1}`;
    }
    trazos.push({ d, clase: claseDe(l.tipo), puntas: [l.a, l.b] });
  }
  return { w, h: ARRIBA + filas.length * ALTO_FILA - (ALTO_FILA - PIE), sitio, trazos };
}
