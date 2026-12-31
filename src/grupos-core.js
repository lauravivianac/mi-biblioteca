/* ─────────────────────────────────────────────────────────────
   GRUPOS DE LECTURA · la parte que se puede probar

   «Que sea social, que se conecte con grupos de lectura.» La idea es de
   Sofi, y es lo que faltaba: seguir a alguien es mirar lo que lee; un
   grupo es leerlo A LA VEZ.

   LO QUE HACE QUE FUNCIONE ES EL SPOILER. En un grupo cada quien va por
   una página distinta, así que comentar es arriesgarse a contarle el
   final a quien va atrás — y por miedo a eso nadie escribe. Aquí nadie
   tiene que acordarse de marcar nada: cada mensaje lleva por dónde iba
   quien lo escribió, y a quien va más atrás le llega tapado.

   Todo se compara en PORCENTAJE y no en páginas, porque dos ediciones
   del mismo libro no tienen las mismas.
   ───────────────────────────────────────────────────────────── */

import { tieneInsulto } from './moderation-core.js';
import { limpiar, validarComentario } from './comments-core.js';

export const MAX_PERSONAS = 50;
export const MAX_NOMBRE = 60;
export const MAX_DESCRIPCION = 300;

export const invitacionId = (grupoId, para) => `${grupoId}_${para}`;
export const permisoId = (grupoId, menor) => `${grupoId}_${menor}`;

/** De qué libro se habla. Sirve para no mezclar avances al cambiar de libro. */
export const claveLibro = (libro = {}) =>
  limpiar(libro?.title).toLowerCase().slice(0, 200);

/**
 * El grupo que se guarda, o el error que se le puede enseñar a alguien.
 *
 * El filtro de insultos mira también el nombre y la descripción: en un
 * grupo abierto son lo primero que lee cualquiera.
 */
export function grupoDoc({
  duena, nombre, descripcion = '', abierto = false, libro, meta = '', at = Date.now(),
} = {}) {
  const datos = datosDeGrupo({ nombre, descripcion, libro, meta });
  if (!datos.ok) return datos;
  if (!duena) return { ok: false, error: 'Necesitas iniciar sesión.' };
  return {
    ok: true,
    grupo: {
      ...datos.datos, abierto: abierto === true, duena, miembros: [duena], fuera: [], at,
    },
  };
}

/** Lo que se puede cambiar después. Abierto o cerrado, NO: ver las reglas. */
export function datosDeGrupo({ nombre, descripcion = '', libro, meta = '' } = {}) {
  const n = limpiar(nombre);
  const d = limpiar(descripcion);
  if (n.length < 3) return { ok: false, error: 'Ponle un nombre al grupo, de tres letras o más.' };
  if (n.length > MAX_NOMBRE) return { ok: false, error: `El nombre, de ${MAX_NOMBRE} letras como mucho.` };
  if (tieneInsulto(n) || tieneInsulto(d)) {
    return { ok: false, error: 'El nombre o la descripción lleva un insulto. Prueba con otras palabras.' };
  }
  const titulo = limpiar(libro?.title).slice(0, 200);
  if (!titulo) return { ok: false, error: 'Elige qué libro van a leer.' };
  const paginas = parseInt(libro?.pages, 10);
  return {
    ok: true,
    datos: {
      nombre: n,
      descripcion: d.slice(0, MAX_DESCRIPCION),
      libro: {
        title: titulo,
        author: limpiar(libro?.author).slice(0, 120),
        cover: /^https:\/\//.test(libro?.cover || '') ? libro.cover : '',
        pages: paginas > 0 ? paginas : 0,
      },
      meta: /^\d{4}-\d{2}-\d{2}$/.test(meta || '') ? meta : '',
    },
  };
}

/** De página a porcentaje. Sin páginas del libro, lo escrito ya es un %. */
export function aPorcentaje(valor, paginas = 0) {
  const n = Number.parseInt(valor, 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(100, paginas > 0 ? Math.round((n / paginas) * 100) : n);
}

export function avanceDoc({ uid, name = '', username = '', libro, valor, at = Date.now() } = {}) {
  if (!uid) return null;
  const paginas = libro?.pages || 0;
  const n = Math.max(0, Number.parseInt(valor, 10) || 0);
  return {
    uid,
    name: String(name ?? '').slice(0, 60),
    username: String(username ?? '').slice(0, 20),
    libro: claveLibro(libro),
    pct: aPorcentaje(n, paginas),
    page: paginas ? Math.min(n, paginas) : null,
    at,
  };
}

export function mensajeDoc({ uid, name = '', username = '', texto, libro, pct = 0, at = Date.now() } = {}) {
  const v = validarComentario(texto);
  if (!v.ok) return v;
  if (!uid) return { ok: false, error: 'Necesitas iniciar sesión.' };
  return {
    ok: true,
    mensaje: {
      uid,
      name: String(name ?? '').slice(0, 60),
      username: String(username ?? '').slice(0, 20),
      texto: v.texto,
      libro: claveLibro(libro),
      pct,
      at,
    },
  };
}

/** Los avances de ESTE libro. Los del anterior no cuentan. */
export const avancesDe = (libro, avances = []) =>
  avances.filter((a) => a.libro === claveLibro(libro));

export const miPct = (libro, avances, yo) =>
  avancesDe(libro, avances).find((a) => a.uid === yo)?.pct || 0;

/**
 * ¿Le estropea la historia a quien lo lee?
 *
 * Solo si habla de este libro y lo escribió alguien que iba más
 * adelante. Lo mío nunca se tapa, y a quien ya terminó, nada.
 */
export const tapado = (m, { libro, pct = 0, yo } = {}) =>
  m.uid !== yo && m.libro === claveLibro(libro) && (m.pct || 0) > pct;

/** Quién es cada quien: el avance trae nombre; sin avance, va el perfil. */
export function filasDePersonas({ grupo, avances = [], perfiles = [], yo, ocultos = [] } = {}) {
  const suyos = avancesDe(grupo.libro, avances);
  return grupo.miembros
    .filter((u) => u === yo || !ocultos.includes(u))
    .map((u) => {
      const a = suyos.find((x) => x.uid === u);
      const p = perfiles.find((x) => x.uid === u);
      return {
        uid: u,
        name: p?.name || a?.name || p?.username || a?.username || 'Alguien',
        username: p?.username || a?.username || '',
        pct: a?.pct || 0,
        at: a?.at || 0,
        mio: u === yo,
        lleva: u === grupo.duena,
      };
    })
    .sort((a, b) => Number(b.mio) - Number(a.mio) || b.pct - a.pct || a.name.localeCompare(b.name));
}

/** Los días que faltan para la fecha, o null si no hay. */
export function diasPara(meta, hoy = new Date()) {
  if (!meta) return null;
  const [a, m, d] = meta.split('-').map(Number);
  const desde = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((Date.UTC(a, m - 1, d) - desde) / 86400000);
}

/** «Para el 31 de enero. Te quedan 120 páginas, unas 4 al día.» */
export function ritmoTexto({ libro, meta, pct = 0 } = {}, hoy = new Date()) {
  const dias = diasPara(meta, hoy);
  if (dias === null) return '';
  const [a, m, d] = meta.split('-').map(Number);
  const cuando = new Date(a, m - 1, d).toLocaleDateString('es', { day: 'numeric', month: 'long' });
  if (pct >= 100) return `La fecha era el ${cuando}. ¡Ya lo terminaste!`;
  if (dias < 0) return `La fecha era el ${cuando}. Sigan a su ritmo.`;
  const quedan = libro?.pages ? Math.ceil(libro.pages * (1 - pct / 100)) : 0;
  const resto = quedan
    ? ` Te quedan ${quedan} páginas, unas ${Math.ceil(quedan / Math.max(1, dias))} al día.` : '';
  return `La idea es terminarlo el ${cuando}.${resto}`;
}

export const personasTexto = (n) => (n === 1 ? '1 persona' : `${n} personas`);

/** Buscar entre los abiertos por el nombre del grupo, el libro o quien lo escribió. */
export function buscarGrupos(grupos = [], texto = '') {
  const q = limpiar(texto).toLowerCase();
  if (!q) return grupos;
  return grupos.filter((g) => [g.nombre, g.libro?.title, g.libro?.author]
    .some((x) => String(x || '').toLowerCase().includes(q)));
}

/** A quién le queda el grupo cuando se va quien lo llevaba: a quien más tiempo lleva. */
export const siguienteDuena = (grupo, seVa) =>
  (grupo.duena === seVa ? grupo.miembros.find((u) => u !== seVa) : grupo.duena);
