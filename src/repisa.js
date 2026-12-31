/* ─────────────────────────────────────────────────────────────
   LA REPISA · atada a los datos de la usuaria

   Dónde vive cada cosa, y por qué ahí:

   · CÓMO ESTÁ ARMADA —madera, baldas, qué hay y dónde— va en los
     ajustes, que ya se sincronizan entre teléfonos y ya funcionan sin
     red. Son números: cien libros ocupan menos que una foto.

   · LAS FOTOS van aparte, un documento por libro en users/{uid}/fotos,
     y se piden solo las de los libros que están puestos. Dentro de la
     ficha del libro, como las portadas, harían que abrir la app bajara
     las de TODA la biblioteca cada vez, y no cabrían en la copia local.
     En el teléfono se guardan en IndexedDB, para verlas sin red.

   · LO QUE SE PUBLICA es otra copia, en profiles/{uid}/repisa, que solo
     existe mientras el interruptor del perfil está encendido.
   ───────────────────────────────────────────────────────────── */

import {
  doc, getDoc, setDoc, collection, getDocs, writeBatch,
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import { db } from './firebase.js';
import {
  uid, settings, updateSettings, entry, updateEntry, findBook, allBooks, coverOf,
  myUsername, publishProfile,
} from './store.js';
import { followingOf, followersOf } from './social.js';
import { achievementStatus } from './achievements.js';
import { seccionVisible, toggleSeccion } from './profile-core.js';
import {
  ADORNOS, MAX_BALDAS, adornoDe, idAdorno, medidasLibro, caraDe, huella, enSuSitio,
  soltar, primerHueco, limpiarPostits, mueblePublico,
} from './repisa-core.js';

/* ── LEERLA ──────────────────────────────────────────────────── */

const cruda = () => ({ madera: 'clara', baldas: 3, items: [], ...(settings().repisa || {}) });

const fotosInfo = (id) => entry(id).fotos || null;
export const postitsDe = (id) => limpiarPostits(entry(id).postits);

/** Una cosa con el tamaño que ocupa tal y como está puesta. */
function conMedidas(it) {
  const a = adornoDe(it.id);
  if (a) return { ...it, w: a.w, h: a.h };
  const m = medidasLibro(findBook(it.id), fotosInfo(it.id));
  return { ...it, ...huella(caraDe(m, it.cara), it.ang) };
}

/**
 * La repisa lista para pintar. Lo que ya no existe —un libro que se
 * quitó de la biblioteca— no sale, y lo que tenía encima baja.
 */
export function repisa() {
  const r = cruda();
  const vivos = new Set(allBooks().map((b) => b.id));
  const items = r.items.filter((i) => adornoDe(i.id) || vivos.has(i.id)).map(conMedidas);
  return { ...r, ...enSuSitio(items, r.baldas) };
}

/* ── CAMBIARLA ───────────────────────────────────────────────── */

function guardar(patch) {
  const r = { ...cruda(), ...patch };
  /* El tamaño no se guarda: sale del libro y de su foto, y guardado
     se quedaría viejo al cambiarla. */
  r.items = r.items.map(({ id, balda, x, y, cara, ang }) => (
    adornoDe(id) ? { id, balda, x, y } : { id, balda, x, y, cara: cara || 'lomo', ang: ang || 0 }));
  updateSettings({ repisa: r });
  publicarLuego();
}

export const ponerMadera = (madera) => guardar({ madera });

/** Dónde quedaría todo si se suelta ahí. No guarda nada. */
export const probar = (cosa) => soltar(repisa().items, cosa);

export function dejar(items) { guardar({ items }); }

/** Darle otra cara u otro giro sin moverlo de sitio. Falso si no cabe. */
export function reponer(id, cambio) {
  const { items } = repisa();
  const it = items.find((i) => i.id === id);
  if (!it) return false;
  const nuevo = conMedidas({ ...it, ...cambio });
  /* Mismo tamaño, mismo sitio: darle la vuelta al de abajo de una pila
     no tiene por qué deshacer la pila. */
  if (nuevo.w === it.w && nuevo.h === it.h) {
    dejar(items.map((i) => (i.id === id ? nuevo : i)));
    return true;
  }
  nuevo.x = it.x + (it.w - nuevo.w) / 2;
  const queda = soltar(items, nuevo);
  if (!queda) return false;
  dejar(queda);
  return true;
}

/** Poner cosas nuevas donde haya hueco, y otra balda si no lo hay. */
export function poner(ids) {
  const r = repisa();
  let { items, baldas } = r;
  let puestas = 0;
  for (const id of ids) {
    if (items.some((i) => i.id === id)) continue;
    const nuevo = conMedidas({ id, cara: 'lomo', ang: 0 });
    let hueco = primerHueco(items, nuevo, baldas);
    if (!hueco && baldas < MAX_BALDAS) {
      baldas += 1;
      hueco = { balda: baldas - 1, x: 0, y: 0 };
    }
    if (!hueco) break;
    items = [...items, { ...nuevo, ...hueco }];
    puestas += 1;
  }
  guardar({ items, baldas });
  return puestas;
}

export function quitar(id) {
  const { items } = repisa();
  if (items.some((i) => i.id === id)) dejar(items.filter((i) => i.id !== id));
}

export function otraBalda() {
  const { baldas } = cruda();
  if (baldas < MAX_BALDAS) guardar({ baldas: baldas + 1 });
}

/** Quita la de abajo, si está vacía. */
export function menosBalda() {
  const r = repisa();
  if (r.baldas < 2 || r.items.some((i) => i.balda === r.baldas - 1)) return false;
  guardar({ baldas: r.baldas - 1 });
  return true;
}

export function guardarPostits(id, lista) {
  updateEntry(id, { postits: limpiarPostits(lista) });
  publicarLuego();
}

/* ── LOS PREMIOS ─────────────────────────────────────────────── */

/** Cada adorno con si ya es tuyo, y si no, qué falta. */
export function misAdornos() {
  const logros = achievementStatus();
  const puestos = new Set(cruda().items.map((i) => i.id));
  return ADORNOS.map((a) => {
    const l = logros.find((x) => x.id === a.logro);
    return {
      ...a,
      itemId: idAdorno(a.id),
      ganado: !a.logro || Boolean(l?.earned),
      puesto: puestos.has(idAdorno(a.id)),
      falta: l?.hint || '',
      pct: l?.pct || 0,
      cuenta: l ? `${l.done}/${l.need}` : '',
    };
  });
}

/**
 * Contar a quién sigues y con quién te sigues mutuamente.
 *
 * Nunca baja: dejar de seguir a alguien no te quita la plantita. Y sin
 * red las dos listas vienen vacías, que no puede leerse como «cero».
 */
export async function revisarGente() {
  if (!uid()) return;
  const antes = settings().gente || { sigo: 0, mutuas: 0 };
  if (antes.mutuas) return;                 // ya ganó las dos: no hay nada que mirar
  const [sigo, meSiguen] = await Promise.all([followingOf(uid()), followersOf(uid())]);
  const ahora = {
    sigo: Math.max(antes.sigo, sigo.length),
    mutuas: Math.max(antes.mutuas, sigo.filter((u) => meSiguen.includes(u)).length),
  };
  if (ahora.sigo !== antes.sigo || ahora.mutuas !== antes.mutuas) updateSettings({ gente: ahora });
}

/* ── LAS FOTOS ───────────────────────────────────────────────── */

let abierta = null;
function almacen() {
  abierta ||= new Promise((si, no) => {
    const p = indexedDB.open('bib-repisa', 1);
    p.onupgradeneeded = () => p.result.createObjectStore('fotos');
    /* Al borrar la cuenta se borra esto también (ver store.js), y no
       puede si esta pestaña lo tiene agarrado. */
    p.onsuccess = () => { p.result.onversionchange = () => { p.result.close(); abierta = null; }; si(p.result); };
    p.onerror = () => no(p.error);
  });
  return abierta;
}
/* Si el teléfono no deja usar IndexedDB —hay modos privados que no—, las
   fotos se piden cada vez, pero la repisa funciona igual. */
async function idb(modo, fn) {
  try {
    const t = (await almacen()).transaction('fotos', modo).objectStore('fotos');
    return await new Promise((si, no) => {
      const p = fn(t);
      p.onsuccess = () => si(p.result);
      p.onerror = () => no(p.error);
    });
  } catch { return undefined; }
}
const llave = (id) => `${uid() || 'anon'}/${id}`;

const memoria = new Map();           // llave → { v, f }
const fotosRef = (id) => doc(db, 'users', uid(), 'fotos', id);

/** Las fotos de un libro: { frente, lomo, atras }, las que haya. */
export async function fotosDe(id) {
  const info = fotosInfo(id);
  if (!info) return {};
  const k = llave(id);
  if (memoria.get(k)?.v === info.v) return memoria.get(k).f;

  const local = await idb('readonly', (t) => t.get(k));
  if (local?.v === info.v) { memoria.set(k, local); return local.f; }
  if (!uid()) return local?.f || {};

  try {
    const nube = (await getDoc(fotosRef(id))).data() || {};
    const f = { ...nube };
    /* Lo que se hizo aquí sin red y todavía no ha subido manda. */
    for (const cara of local?.porSubir || []) f[cara] = local.f[cara];
    const completa = ['frente', 'lomo', 'atras'].every((c) => !info[c] || f[c]);
    if (completa) {
      memoria.set(k, { v: info.v, f });
      await idb('readwrite', (t) => t.put({ v: info.v, f, porSubir: local?.porSubir || [] }, k));
    }
    return f;
  } catch (e) {
    console.warn('No se pudieron traer las fotos de un libro:', e);
    return local?.f || {};
  }
}

/** La foto que ya está en memoria, para pintar sin esperar. */
export const fotoLista = (id, cara) => {
  const m = memoria.get(llave(id));
  return m && m.v === fotosInfo(id)?.v ? m.f[cara] || null : null;
};

/**
 * Guardar la foto de una cara, o quitarla con `dataUrl` a null.
 * `proporcion` es ancho entre alto: con eso el libro toma su forma real.
 */
export async function guardarFoto(id, cara, dataUrl, proporcion) {
  const k = llave(id);
  const f = { ...(await fotosDe(id)), [cara]: dataUrl };
  const v = Date.now();
  const local = await idb('readonly', (t) => t.get(k));
  const porSubir = [...new Set([...(local?.porSubir || []), cara])];
  memoria.set(k, { v, f });
  await idb('readwrite', (t) => t.put({ v, f, porSubir }, k));

  const antes = fotosInfo(id) || {};
  updateEntry(id, {
    fotos: {
      frente: antes.frente || null, lomo: antes.lomo || null, atras: antes.atras || null,
      [cara]: dataUrl ? Math.round(proporcion * 1000) / 1000 : null, v,
    },
  });
  subir(id).catch(() => {});

  /* El libro acaba de cambiar de forma: que los de al lado se aparten.
     Si con su forma nueva ya no cabe ahí, pasa a otro hueco. */
  const r = repisa();
  const it = r.items.find((i) => i.id === id);
  if (it) {
    const queda = soltar(r.items, it);
    if (queda) dejar(queda);
    else { quitar(id); poner([id]); }
  }
}

async function subir(id) {
  if (!uid()) return;
  const k = llave(id);
  const local = await idb('readonly', (t) => t.get(k)) || { ...memoria.get(k), porSubir: ['frente', 'lomo', 'atras'] };
  if (!local.f || !local.porSubir?.length) return;
  const mandadas = local.porSubir;
  await setDoc(fotosRef(id), Object.fromEntries(mandadas.map((c) => [c, local.f[c] ?? null])), { merge: true });
  const ahora = await idb('readonly', (t) => t.get(k));
  /* Entre mandarla y que llegara pudo hacerse otra foto: solo se da por
     subido lo que de verdad se mandó. */
  if (ahora && ahora.v === local.v) await idb('readwrite', (t) => t.put({ ...ahora, porSubir: [] }, k));
}

/** Reintentar lo que se hizo sin red. */
export async function subirPendientes() {
  if (!uid()) return;
  const llaves = await idb('readonly', (t) => t.getAllKeys()) || [];
  for (const k of llaves) {
    const [de, id] = [k.slice(0, k.indexOf('/')), k.slice(k.indexOf('/') + 1)];
    if (de !== uid() || !findBook(id)) continue;
    subir(id).catch(() => {});
  }
}

/* ── PUBLICARLA ──────────────────────────────────────────────── */

const coleccion = () => collection(db, 'profiles', uid(), 'repisa');
const publicada = (quien, que) => doc(db, 'profiles', quien, 'repisa', que);
export const seVe = () => seccionVisible(settings(), 'repisa');

let espera = null;
function publicarLuego() {
  if (!uid() || !seVe()) return;
  clearTimeout(espera);
  espera = setTimeout(() => publicar().catch((e) => {
    console.warn('No se pudo actualizar la repisa del perfil:', e);
  }), 3000);
}

async function publicar() {
  if (!uid() || !seVe()) return;
  const r = repisa();
  const mueble = mueblePublico({
    uid: uid(),
    repisa: r,
    cosas: r.items.map((i) => ({
      ...i, libro: findBook(i.id), fotos: fotosInfo(i.id), cover: coverOf(i.id), postits: postitsDe(i.id),
    })),
  });

  /* Solo se mandan las fotos que cambiaron, comparando con lo que ya
     está publicado: mover un libro no puede costar volver a subirlas. */
  const antes = (await getDoc(publicada(uid(), 'mueble'))).data()?.items || [];
  const tenia = new Map(antes.filter((i) => i.foto).map((i) => [i.id, i.foto]));
  const quiere = new Map(mueble.items.filter((i) => i.foto).map((i) => [i.id, i.foto]));

  for (const [id, marca] of quiere) {
    if (tenia.get(id) === marca) continue;
    const foto = (await fotosDe(id))[marca.split(':')[0]];
    const it = mueble.items.find((i) => i.id === id);
    if (foto) await setDoc(publicada(uid(), id), { foto });
    else it.foto = '';
  }
  /* Se pudo apagar mientras subían: entonces no se escribe nada más. */
  if (!seVe()) { await retirar(); return; }
  const lote = writeBatch(db);
  for (const id of tenia.keys()) if (!quiere.has(id)) lote.delete(publicada(uid(), id));
  lote.set(publicada(uid(), 'mueble'), mueble);
  await lote.commit();
}

async function retirar() {
  const lote = writeBatch(db);
  (await getDocs(coleccion())).forEach((d) => lote.delete(d.ref));
  await lote.commit();
}

/**
 * Encender o apagar que se vea en el perfil.
 *
 * Si al encender no se puede publicar, vuelve a quedar apagada: un
 * interruptor que dice «encendido» y no enseña nada engaña. Y al apagar
 * se borra la copia, que es lo que de verdad la quita de la vista.
 */
export async function mostrarEnPerfil(on) {
  if (on === seVe()) return true;
  if (!uid()) { updateSettings(toggleSeccion(settings(), 'repisa')); return true; }   // muestra
  clearTimeout(espera);
  updateSettings(toggleSeccion(settings(), 'repisa'));
  try {
    if (on) await publicar(); else await retirar();
    await publishProfile();
    return true;
  } catch (e) {
    console.warn('No se pudo cambiar si se ve la repisa:', e);
    updateSettings(toggleSeccion(settings(), 'repisa'));
    return false;
  }
}

/** La repisa de alguien, para pintarla en su perfil. */
export async function repisaDe(quien) {
  if (quien === 'muestra') {
    const r = repisa();
    return mueblePublico({ uid: 'muestra', repisa: r, cosas: r.items.map((i) => ({
      ...i, libro: findBook(i.id), fotos: fotosInfo(i.id), cover: coverOf(i.id), postits: postitsDe(i.id) })) });
  }
  try { return (await getDoc(publicada(quien, 'mueble'))).data() || null; } catch { return null; }
}
export async function fotoPublicada(quien, id) {
  if (quien === 'muestra') return (await fotosDe(id))[repisa().items.find((i) => i.id === id).cara];
  try { return (await getDoc(publicada(quien, id))).data()?.foto || null; } catch { return null; }
}

export const tieneUsuario = () => Boolean(myUsername());
