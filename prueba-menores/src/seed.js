/* ─────────────────────────────────────────────────────────────
   DATOS SEMILLA
   El plan lector original: 70+ libros repartidos por mes.
   Solo sirve para pasarlo, una vez, a la base de las cuentas que ya
   lo usaban (ver pasarSemillaABD en store.js). Las cuentas nuevas
   empiezan en cero. Aquí no se corrigen ni se añaden libros.
   ───────────────────────────────────────────────────────────── */

export const SEED = [];
export const MONTH_ORDER = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
export const MONTH_COLORS = {
  Mayo:"#4472C4",Junio:"#ED7D31",Julio:"#538135",Agosto:"#C55A11",
  Septiembre:"#7030A0",Octubre:"#555",Noviembre:"#2E75B6",Diciembre:"#C00000",
  Enero:"#1F7A8C",Febrero:"#2E86AB",Marzo:"#A23B72",Abril:"#F18F01"
};
export const MONTH_EMOJIS = {
  Mayo:"🌸",Junio:"☀️",Julio:"🌿",Agosto:"🔥",
  Septiembre:"🍂",Octubre:"🎃",Noviembre:"🌙",Diciembre:"❄️",
  Enero:"✨",Febrero:"💜",Marzo:"🌱",Abril:"🌷"
};

/* Los géneros del plan son propios de esta biblioteca, no los de una API.
   Antes salían de los libros del plan inicial, así que la lista se
   quedaba corta en cuanto se añadía algo distinto: no había dónde
   poner una novela romántica ni una de aventuras. Ahora es una lista
   escrita, más ancha que el plan, y los libros propios pueden traer
   géneros que no estén aquí sin desaparecer del filtro. */
const CATALOGO = [
  'Autobiografía',
  'Aventura',
  'Ciencia ficción',
  'Clásico universal',
  'Ensayo / Filosofía',
  'Fantasía',
  'Fantasía / Juvenil',
  'Historia / Mitología',
  'Humor',
  'Infantil',
  'Latinoamérica',
  'No ficción / Desarrollo',
  'Novela contemporánea',
  'Novela gráfica / Cómic',
  'Novela histórica',
  'Oriente / Espiritualidad',
  'Poesía / Teatro',
  'Romance',
  'Terror / Misterio',
  'Thriller',
];

export const GENRES = [...new Set([...CATALOGO, ...SEED.map((b) => b.genre)])].sort(
  (a, b) => a.localeCompare(b, 'es'),
);

/** Todos los géneros que hay que poder elegir o filtrar, incluidos los
 *  que la usuaria haya escrito en sus propios libros. */
export const allGenres = (books = []) =>
  [...new Set([...GENRES, ...books.map((b) => b.genre).filter(Boolean)])]
    .sort((a, b) => a.localeCompare(b, 'es'));

/** Libros marcados como leídos en los datos originales de Laura.
 *  Antes se forzaban en cada carga, lo que en una app multiusuaria
 *  habría marcado ocho libros como leídos para todo el mundo.
 *  Ahora se aplican UNA vez, durante la migración, como lo que son:
 *  sus datos. Ver src/migrate.js */
export const LEGACY_ALWAYS_READ = [
  'Hechizada', 'El Gato que Amaba los Libros', 'El Laberinto de la Rosa',
  'La Historia Interminable', 'Historia y Nomeolvides', 'Manual del Guerrero de la Luz',
  'La Prueba del Cielo', 'Canción de Navidad',
];

/** "~320" -> 320. Las páginas vienen como texto aproximado. */
export function pageCount(pages) {
  const n = parseInt(String(pages ?? '').replace(/[^0-9]/g, ''), 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export const seedBooks = () => SEED.map((b, i) => ({ ...b, id: 'seed-' + i }));
