/* ─────────────────────────────────────────────────────────────
   DATOS SEMILLA
   El plan lector original: 70+ libros repartidos por mes.
   Solo sirve para pasarlo, una vez, a la base de las cuentas que ya
   lo usaban (ver pasarSemillaABD en store.js). Las cuentas nuevas
   empiezan en cero. Aquí no se corrigen ni se añaden libros.
   ───────────────────────────────────────────────────────────── */

export const SEED = [
  {year:2026,month:"Mayo",title:"El Plan de tu Alma",author:"Robert Schwartz",genre:"No ficción / Desarrollo",pages:"~320",role:"⚓ Ancla"},
  {year:2026,month:"Mayo",title:"El Arte de la Guerra",author:"Sun Tzu",genre:"No ficción / Desarrollo",pages:"~70",role:"⚡ Corto"},
  {year:2026,month:"Junio",title:"La Casa de los Espíritus",author:"Isabel Allende",genre:"Latinoamérica",pages:"~450",role:"⚓ Ancla"},
  {year:2026,month:"Junio",title:"Noches Blancas",author:"Fiódor Dostoievski",genre:"Clásico universal",pages:"~100",role:"⚡ Corto"},
  {year:2026,month:"Julio",title:"El Psicoanalista",author:"John Katzenbach",genre:"Thriller",pages:"~550",role:"⚓ Ancla"},
  {year:2026,month:"Julio",title:"La Importancia de Llamarse Ernesto",author:"Oscar Wilde",genre:"Poesía / Teatro",pages:"~80",role:"⚡ Corto"},
  {year:2026,month:"Agosto",title:"Mi Historia",author:"Michelle Obama",genre:"Autobiografía",pages:"~426",role:"⚓ Ancla"},
  {year:2026,month:"Agosto",title:"Los Cuatro Acuerdos",author:"Miguel Ruiz",genre:"No ficción / Desarrollo",pages:"~160",role:"⚡ Corto"},
  {year:2026,month:"Septiembre",title:"La Conjura de los Necios",author:"John K. Toole",genre:"Novela contemporánea",pages:"~405",role:"⚓ Ancla"},
  {year:2026,month:"Septiembre",title:"Bartleby el Escribiente",author:"Herman Melville",genre:"Clásico universal",pages:"~70",role:"⚡ Corto"},
  {year:2026,month:"Octubre",title:"Maleficio",author:"Stephen King",genre:"Terror / Misterio",pages:"~370",role:"⚓ Ancla"},
  {year:2026,month:"Octubre",title:"Poemas",author:"Edgar Allan Poe",genre:"Poesía / Teatro",pages:"~200",role:"⚡ Corto"},
  {year:2026,month:"Noviembre",title:"El Laberinto de los Espíritus",author:"Carlos Ruiz Zafón",genre:"Novela contemporánea",pages:"~900",role:"⚓ Ancla"},
  {year:2026,month:"Noviembre",title:"El Diablo en la Botella",author:"R. L. Stevenson",genre:"Clásico universal",pages:"~60",role:"⚡ Corto"},
  {year:2026,month:"Diciembre",title:"El Conde de Montecristo",author:"Alexandre Dumas",genre:"Clásico universal",pages:"~1200",role:"⚓ Ancla"},
  {year:2026,month:"Diciembre",title:"Los Siete Mejores Cuentos Indios",author:"Varios",genre:"Historia / Mitología",pages:"~120",role:"⚡ Corto"},
  {year:2027,month:"Enero",title:"Kioto",author:"Yasunari Kawabata",genre:"Oriente / Espiritualidad",pages:"~300",role:"⚓ Ancla"},
  {year:2027,month:"Enero",title:"La Librera de Tokio",author:"Nanako Hanada",genre:"Oriente / Espiritualidad",pages:"~250",role:"⚡ Corto"},
  {year:2027,month:"Febrero",title:"El Correo del Crepúsculo",author:"Hiyoko Kurisu",genre:"Oriente / Espiritualidad",pages:"~220",role:"⚓ Ancla"},
  {year:2027,month:"Febrero",title:"Un Último Instante Contigo",author:"Naoko Higashi",genre:"Oriente / Espiritualidad",pages:"~200",role:"⚡ Corto"},
  {year:2027,month:"Marzo",title:"La Vorágine",author:"José Eustasio Rivera",genre:"Latinoamérica",pages:"~320",role:"⚓ Ancla"},
  {year:2027,month:"Marzo",title:"Cometierra",author:"Dolores Reyes",genre:"Latinoamérica",pages:"~180",role:"⚡ Corto"},
  {year:2027,month:"Abril",title:"Zakrana",author:"Juanita Cepero",genre:"Latinoamérica",pages:"~250",role:"⚓ Ancla"},
  {year:2027,month:"Abril",title:"Salvo mi Corazón Todo Está Bien",author:"Abad Faciolince",genre:"Latinoamérica",pages:"~200",role:"⚡ Corto"},
  {year:2027,month:"Mayo",title:"Jaque al Psicoanalista",author:"John Katzenbach",genre:"Thriller",pages:"~500",role:"⚓ Ancla"},
  {year:2027,month:"Mayo",title:"La Senda del Perdedor",author:"Charles Bukowski",genre:"Novela contemporánea",pages:"~250",role:"⚡ Corto"},
  {year:2027,month:"Junio",title:"Into the Water",author:"Paula Hawkins",genre:"Thriller",pages:"~370",role:"⚓ Ancla"},
  {year:2027,month:"Junio",title:"Madam CJ Walker",author:"Varios",genre:"Autobiografía",pages:"~200",role:"⚡ Corto"},
  {year:2027,month:"Julio",title:"Frankenstein",author:"Mary Shelley",genre:"Clásico universal",pages:"~280",role:"⚓ Ancla"},
  {year:2027,month:"Julio",title:"Sueño de una Noche de Verano",author:"William Shakespeare",genre:"Poesía / Teatro",pages:"~90",role:"⚡ Corto"},
  {year:2027,month:"Agosto",title:"Iacocca",author:"David Abodaher",genre:"Autobiografía",pages:"~350",role:"⚓ Ancla"},
  {year:2027,month:"Agosto",title:"Cómo Trabajar con Gente Complicada",author:"Ryan Leak",genre:"No ficción / Desarrollo",pages:"~250",role:"⚡ Corto"},
  {year:2027,month:"Septiembre",title:"El Dios de las Pequeñas Cosas",author:"Arundhati Roy",genre:"Novela contemporánea",pages:"~340",role:"⚓ Ancla"},
  {year:2027,month:"Septiembre",title:"Así es la Vida Amor Mío",author:"Benhur Sánchez Suárez",genre:"No ficción / Desarrollo",pages:"~200",role:"⚡ Corto"},
  {year:2027,month:"Octubre",title:"Antología de Terror",author:"H.P. Lovecraft",genre:"Terror / Misterio",pages:"~400",role:"⚓ Ancla"},
  {year:2027,month:"Octubre",title:"Los Mejores Relatos de Misterio",author:"Varios",genre:"Terror / Misterio",pages:"~280",role:"⚡ Corto"},
  {year:2027,month:"Noviembre",title:"Mitología Griega",author:"Varios",genre:"Historia / Mitología",pages:"~300",role:"⚓ Ancla"},
  {year:2027,month:"Noviembre",title:"Mitología Romana",author:"Varios",genre:"Historia / Mitología",pages:"~300",role:"⚡ Corto"},
  {year:2027,month:"Diciembre",title:"Ana Karenina",author:"León Tolstoi",genre:"Clásico universal",pages:"~864",role:"⚓ Ancla"},
  {year:2027,month:"Diciembre",title:"Diccionario del Diablo",author:"Ambrose Bierce",genre:"Clásico universal",pages:"~200",role:"⚡ Corto"},
  {year:2028,month:"Enero",title:"Mitología Egipcia",author:"Varios",genre:"Historia / Mitología",pages:"~300",role:"⚓ Ancla"},
  {year:2028,month:"Enero",title:"El Libro de Enoc",author:"Anónimo",genre:"Historia / Mitología",pages:"~130",role:"⚡ Corto"},
  {year:2028,month:"Febrero",title:"Moby Dick",author:"Herman Melville",genre:"Clásico universal",pages:"~720",role:"⚓ Ancla"},
  {year:2028,month:"Febrero",title:"El Príncipe",author:"Nicolás Maquiavelo",genre:"No ficción / Desarrollo",pages:"~140",role:"⚡ Corto"},
  {year:2028,month:"Marzo",title:"Notre-Dame de París",author:"Victor Hugo",genre:"Clásico universal",pages:"~600",role:"⚓ Ancla"},
  {year:2028,month:"Marzo",title:"La Niña que Hablaba con los Pájaros",author:"Valentina Toro",genre:"Novela contemporánea",pages:"~200",role:"⚡ Corto"},
  {year:2028,month:"Abril",title:"Las Hijas de Tara",author:"Laura Gallego",genre:"Fantasía / Juvenil",pages:"~400",role:"⚓ Ancla"},
  {year:2028,month:"Abril",title:"Todos los Hombres del Rey",author:"Laura Gallego",genre:"Fantasía / Juvenil",pages:"~400",role:"⚡ Corto"},
  {year:2028,month:"Mayo",title:"Fairy Oak Vol. 1 – Flox de los Colores",author:"Elisabetta Gnone",genre:"Fantasía / Juvenil",pages:"~380",role:"⚓ Ancla"},
  {year:2028,month:"Mayo",title:"Fairy Oak Vol. 2 – Los Hechiceros Días",author:"Elisabetta Gnone",genre:"Fantasía / Juvenil",pages:"~380",role:"⚡ Corto"},
  {year:2028,month:"Junio",title:"Fairy Oak Vol. 3 – Adiós Fairy Oak",author:"Elisabetta Gnone",genre:"Fantasía / Juvenil",pages:"~380",role:"⚓ Ancla"},
  {year:2028,month:"Junio",title:"Las Ciudades Invisibles",author:"Italo Calvino",genre:"Clásico universal",pages:"~165",role:"⚡ Corto"},
  {year:2028,month:"Julio",title:"Cuentos Completos Vol. I",author:"Edgar Allan Poe",genre:"Terror / Misterio",pages:"~500",role:"⚓ Ancla"},
  {year:2028,month:"Julio",title:"Cuentos Completos Vol. II",author:"Edgar Allan Poe",genre:"Terror / Misterio",pages:"~500",role:"⚡ Corto"},
  {year:2028,month:"Agosto",title:"Sapiens: De Animales a Dioses",author:"Yuval Noah Harari",genre:"No ficción / Desarrollo",pages:"~443",role:"⚓ Ancla"},
  {year:2028,month:"Agosto",title:"Pensar Rápido Pensar Despacio",author:"Daniel Kahneman",genre:"No ficción / Desarrollo",pages:"~499",role:"⚡ Corto"},
  {year:2028,month:"Septiembre",title:"La Chica del Tren",author:"Paula Hawkins",genre:"Thriller",pages:"~395",role:"⚓ Ancla"},
  {year:2028,month:"Septiembre",title:"Cómo Mandar a la Mierda de Forma Educada",author:"Alba Cardalda",genre:"No ficción / Desarrollo",pages:"~180",role:"⚡ Corto"},
  {year:2028,month:"Octubre",title:"El Libro de las Tinieblas",author:"Richard Dübell",genre:"Terror / Misterio",pages:"~500",role:"⚓ Ancla"},
  {year:2028,month:"Octubre",title:"Los Mejores Relatos Fantásticos",author:"Varios",genre:"Fantasía / Juvenil",pages:"~280",role:"⚡ Corto"},
  {year:2028,month:"Noviembre",title:"Divina Comedia: Infierno",author:"Dante Alighieri",genre:"Clásico universal",pages:"~300",role:"⚓ Ancla"},
  {year:2028,month:"Noviembre",title:"Divina Comedia: Purgatorio",author:"Dante Alighieri",genre:"Clásico universal",pages:"~300",role:"⚡ Corto"},
  {year:2028,month:"Diciembre",title:"Divina Comedia: Paraíso",author:"Dante Alighieri",genre:"Clásico universal",pages:"~300",role:"⚓ Ancla"},
  {year:2028,month:"Diciembre",title:"Harry Potter y la Piedra Filosofal",author:"J.K. Rowling",genre:"Fantasía / Juvenil",pages:"~309",role:"⚡ Corto"},
  {year:2026,month:"Noviembre",title:"París era una Fiesta",author:"Ernest Hemingway",genre:"Clásico universal",pages:"~240",role:"⚓ Ancla"},
  {year:null,month:null,title:"Hechizada",author:"Elisa S. Amore",genre:"Fantasía / Juvenil",pages:"~400",role:"⚓ Ancla"},
  {year:null,month:null,title:"El Gato que Amaba los Libros",author:"Sosuke Natsukawa",genre:"Novela contemporánea",pages:"~180",role:"⚡ Corto"},
  {year:null,month:null,title:"El Laberinto de la Rosa",author:"Titania Hardie",genre:"Novela contemporánea",pages:"~500",role:"⚓ Ancla"},
  {year:null,month:null,title:"La Historia Interminable",author:"Michael Ende",genre:"Fantasía / Juvenil",pages:"~450",role:"⚓ Ancla"},
  {year:null,month:null,title:"Historia y Nomeolvides",author:"Jairo Aníbal Niño",genre:"Latinoamérica",pages:"~200",role:"⚡ Corto"},
  {year:null,month:null,title:"Manual del Guerrero de la Luz",author:"Paulo Coelho",genre:"No ficción / Desarrollo",pages:"~160",role:"⚡ Corto"},
  {year:null,month:null,title:"La Prueba del Cielo",author:"Eben Alexander",genre:"No ficción / Desarrollo",pages:"~196",role:"⚡ Corto"},
  {year:null,month:null,title:"Canción de Navidad",author:"Charles Dickens",genre:"Clásico universal",pages:"~90",role:"⚡ Corto"}
];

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
