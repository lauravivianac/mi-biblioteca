/* ─────────────────────────────────────────────────────────────
   EL ÁRBOL DE PERSONAJES

   Un modelo al que se le pregunta «¿quién es quién en este libro?»
   contesta siempre, sepa o no: a un libro poco conocido le inventa una
   tía. Así que aquí no se le pregunta lo que sabe. Se busca el artículo
   del libro en Wikipedia, se le da el texto, y tiene que señalar con
   qué frase de ese texto sostiene cada cosa. Lo que no se pueda
   encontrar en el artículo se tira, sin preguntarle.

   Sin artículo no hay árbol, y la app lo dice.
   ───────────────────────────────────────────────────────────── */

import { tiposDeLazo, ponerFilas } from '../src/personajes-core.js';

/* Lo que se lee de cada artículo. Los de los libros con más personajes
   rondan los 60.000 caracteres; con esto entran enteros. */
const MAX_ARTICULO = 60000;
const MIN_ARTICULO = 1500;
const MAX_GENTE = 30;

/* Wikimedia pide que cada programa diga quién es. */
const QUIEN_SOY = 'MiBiblioteca/2.0 (https://libros.lauracaceres.com)';

export const plegar = (s) => String(s ?? '').toLowerCase()
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();

async function wiki(idioma, params) {
  const q = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...params });
  const r = await fetch(`https://${idioma}.wikipedia.org/w/api.php?${q}`, {
    headers: { 'user-agent': QUIEN_SOY, 'api-user-agent': QUIEN_SOY },
  });
  if (!r.ok) throw new Error(`wikipedia ${r.status}`);
  return (await r.json()).query || {};
}

const articulo = async (idioma, titulo) => {
  const p = (await wiki(idioma, {
    titles: titulo, redirects: '1', prop: 'extracts|langlinks', explaintext: '1', lllang: 'en',
  })).pages?.[0];
  return p?.extract ? {
    idioma, titulo: p.title, texto: p.extract.slice(0, MAX_ARTICULO), enIngles: p.langlinks?.[0]?.title || null,
  } : null;
};

/**
 * ¿Es el artículo de ESTE libro?
 *
 * El título tiene que coincidir y el autor salir al principio. Sin lo
 * segundo, «Emma» trae a una cantante y «Drácula» una película.
 */
export function esDelLibro(art, titulo, autor) {
  if (!art || art.texto.length < MIN_ARTICULO) return false;
  const t = plegar(titulo); const a = plegar(art.titulo);
  const apellido = plegar(autor).split(' ').filter((x) => x.length > 2).pop();
  if (!t || !apellido) return false;
  const mismo = a === t || a.startsWith(`${t} `) || t.startsWith(`${a} `);
  return mismo && plegar(art.texto.slice(0, 1500)).includes(apellido);
}

/** Los artículos del libro, en español y en inglés, los que haya. */
export async function buscarFuentes(texto) {
  const [titulo, autor = ''] = texto.split(' — ');
  const buscar = async (idioma) => {
    const r = await wiki(idioma, { list: 'search', srsearch: `${titulo} ${autor}`, srlimit: '4', srprop: '' });
    for (const { title } of r.search || []) {
      if (!plegar(title).startsWith(plegar(titulo).split(' ')[0]) && !plegar(titulo).startsWith(plegar(title))) continue;
      const art = await articulo(idioma, title);
      if (esDelLibro(art, titulo, autor)) return art;
    }
    return null;
  };
  const es = await buscar('es');
  /* El inglés se busca por el enlace del español: el título cambia. */
  const en = es?.enIngles ? await articulo('en', es.enIngles) : await buscar('en');
  return [es, en].filter((x) => x && x.texto.length >= MIN_ARTICULO);
}

export const enlace = ({ idioma, titulo }) =>
  `https://${idioma}.wikipedia.org/wiki/${encodeURIComponent(titulo.replace(/ /g, '_'))}`;

const SERES = ['caballo', 'dragon', 'tortuga', 'leon', 'lobo', 'cabra', 'ave', 'perro', 'gato',
  'gnomo', 'hada', 'centauro', 'criatura', 'mago', 'fantasma'];

export const SISTEMA = 'Armas el árbol de personajes de un libro para alguien que lo está leyendo y se pierde '
  + 'entre tanta gente. Te dan el título, el autor y uno o dos artículos de Wikipedia sobre el libro.\n'
  + 'USAS SOLO LO QUE DICEN LOS ARTÍCULOS, aunque sepas más. Si algo no está ahí, no lo pones.\n'
  + 'Formato: {"grupos":["Los Buendía","..."],"gente":[{"id":"p1","nombre":"...","g":"f|m|x","edad":"n|j|a|v",'
  + '"ser":null,"grupo":0,"quien":"...","desde":0,"prota":true}],'
  + '"lazos":[{"a":"p1","tipo":"progenitor","b":"p2","desde":0,"prueba":"..."}]}\n'
  + `· gente: hasta ${MAX_GENTE}, los que más importan primero. "nombre" como se le llama en español. "g": ella, él, o x si `
  + 'son varios o no se sabe. "edad": n niñez, j juventud, a adultez, v vejez. "ser" solo si NO es una persona, y '
  + `solo uno de estos: ${SERES.join(', ')}. "prota" solo en uno o dos.\n`
  + '· "quien": una frase corta, con tus palabras, que lo presente como al principio del libro. Nunca cuenta qué '
  + 'le pasa después, ni muertes, bodas, traiciones, crímenes o identidades secretas. No copies frases del artículo.\n'
  + `· lazos: "a" es <tipo> de "b". Tipos: ${tiposDeLazo().join(', ')}. progenitor = a es la mamá o el papá de b; `
  + 'quiere = a ama a b sin que sea su pareja; jefe = b trabaja para a. Incluye también a quien no es familia: '
  + 'amigos, maestros, rivales.\n'
  + '· "prueba": el trozo del artículo, copiado LETRA POR LETRA, de 4 a 20 palabras, que dice ese lazo. Si es de '
  + 'familia, el trozo incluye la palabra del parentesco (madre, hija, esposo, tía…). Un lazo sin '
  + 'esa frase no se pone. Se comprueba.\n'
  + '· "desde": en qué porcentaje del libro YA lo sabe quien lee. 0 solo si se sabe en las primeras páginas. Si es '
  + 'un secreto, una sorpresa, algo que ocurre a mitad de la historia o no estás seguro de cuándo se sabe, 100. '
  + 'Ante la duda, siempre más tarde: aquí el error grave es contar algo antes de tiempo.';

/** El texto que se le manda al modelo. */
export const encargo = (texto, fuentes) => `LIBRO: ${texto}\n\n`
  + fuentes.map((f) => `ARTÍCULO (${f.idioma}) «${f.titulo}»:\n${f.texto}`).join('\n\n');

const str = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : '');
const porcentaje = (v) => (typeof v === 'number' && v >= 0 && v <= 100 ? Math.round(v) : 100);

/* Un parentesco lo tiene que decir la frase con su palabra. Que dos
   nombres salgan juntos no prueba que uno sea hijo del otro. Son
   principios de palabra, en español y en inglés. */
const hijos = 'madre padre mama papa hij gemel melliz mother father son sons daughter child parent twin';
const boda = 'espos casa caso marid mujer matrimoni boda viud wife husband marr wed spouse widow';
const DICE = {
  progenitor: hijos,
  hermano: `herman brother sister sibling ${hijos}`,
  gemelo: 'gemel melliz twin',
  medio: 'herman medio half step brother sister',
  adoptivo: 'adopt cria crio padrastr madrastr hijastr tutor huerfan foster ward step raise',
  abuelo: 'abuel niet grand',
  tio: 'tio tia sobrin uncle aunt nephew niece',
  primo: 'primo prima cousin',
  pareja: boda,
  expareja: `${boda} divorc separ ex`,
  prometidos: 'promet compromet engag betroth fianc',
};
const dicelo = (tipo, prueba) => {
  const palabras = prueba.split(' ');
  return DICE[tipo].split(' ').some((raiz) => palabras.some((w) => w.startsWith(raiz)));
};

/**
 * Lo que queda después de comprobarlo.
 *
 * Una persona se queda si su nombre sale en el artículo. Un lazo, si la
 * frase que lo prueba está en el artículo tal cual y, además:
 *  · si es de familia, la frase usa la palabra del parentesco y el
 *    párrafo nombra a uno de los dos («la madre de las chicas», bajo el
 *    nombre de la madre);
 *  · si no lo es, el párrafo nombra a los dos.
 * Con menos de tres personas no hay árbol que valga.
 */
export function podar(o, fuentes) {
  const parrafos = fuentes.flatMap((f) => f.texto.split('\n')).map((x) => ` ${plegar(x)} `).filter((x) => x.length > 2);
  /* Palabras enteras: «Ana» no sale en «hermana». Las muy cortas solo
     cuentan si el nombre no tiene otra, que hay quien se llama Jo. */
  const sale = (nombre, texto) => {
    const todas = plegar(nombre).split(' ');
    const largas = todas.filter((x) => x.length > 2);
    return (largas.length ? largas : todas).some((w) => w && texto.includes(` ${w} `));
  };
  const grupos = (Array.isArray(o?.grupos) ? o.grupos : []).map((x) => str(x, 40)).filter(Boolean).slice(0, 8);

  const gente = [];
  for (const p of (Array.isArray(o?.gente) ? o.gente : []).slice(0, MAX_GENTE)) {
    const id = str(p?.id, 12); const nombre = str(p?.nombre, 60);
    if (!id || !/^\w+$/.test(id) || gente.some((x) => x.id === id)) continue;
    if (!parrafos.some((x) => sale(nombre, x))) continue;
    gente.push({
      id, nombre, g: ['f', 'm'].includes(p.g) ? p.g : 'x',
      edad: ['n', 'j', 'a', 'v'].includes(p.edad) ? p.edad : 'a',
      ...(SERES.includes(p.ser) ? { ser: p.ser } : {}),
      grupo: Number.isInteger(p.grupo) && p.grupo >= 0 && p.grupo < 8 ? p.grupo : 0,
      quien: str(p.quien, 160), desde: porcentaje(p.desde),
      ...(p.prota === true && gente.filter((x) => x.prota).length < 2 ? { prota: true } : {}),
    });
  }
  /* El protagonista se conoce de entrada, y sin él no hay desde dónde
     mirar el árbol. */
  for (const p of gente) if (p.prota) p.desde = 0;
  const de = new Map(gente.map((p) => [p.id, p]));
  const tipos = new Set(tiposDeLazo());

  const lazos = [];
  for (const l of (Array.isArray(o?.lazos) ? o.lazos : []).slice(0, 90)) {
    const a = de.get(l?.a); const b = de.get(l?.b);
    if (!a || !b || a === b || !tipos.has(l.tipo)) continue;
    const prueba = plegar(l.prueba);
    if (prueba.split(' ').length < 3) continue;
    const suyos = parrafos.filter((x) => x.includes(` ${prueba} `));
    const deFamilia = l.tipo in DICE;
    if (deFamilia && !dicelo(l.tipo, prueba)) continue;
    if (!suyos.some((x) => [a, b][deFamilia ? 'some' : 'every']((p) => sale(p.nombre, x)))) continue;
    /* Dos personas pueden ser amigas y después esposas: caben dos lazos
       distintos, y la app enseña el último que ya se sabe. */
    const mismos = lazos.filter((x) => [x.a, x.b].includes(a.id) && [x.a, x.b].includes(b.id));
    if (mismos.length > 1 || mismos.some((x) => x.tipo === l.tipo)) continue;
    if (l.tipo === 'progenitor' && lazos.filter((x) => x.tipo === 'progenitor' && x.b === b.id).length >= 2) continue;
    lazos.push({ a: a.id, tipo: l.tipo, b: b.id, desde: Math.max(porcentaje(l.desde), a.desde, b.desde) });
  }
  if (gente.length < 3 || !lazos.length) return { desconocido: true };
  return {
    grupos, gente: ponerFilas(gente, lazos), lazos,
    fuentes: fuentes.map((f) => ({ nombre: `Wikipedia: ${f.titulo}`, url: enlace(f) })),
  };
}
