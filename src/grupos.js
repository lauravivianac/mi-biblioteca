/* ─────────────────────────────────────────────────────────────
   GRUPOS DE LECTURA · Firestore

   QUIÉN PUEDE ENTRAR LO DECIDEN LAS REGLAS, no este fichero: ver
   `grupos` en firestore.rules. Aquí no se comprueba dos veces lo mismo;
   se pide, y si el servidor dice que no, se cuenta con palabras.
   ───────────────────────────────────────────────────────────── */

import {
  doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, addDoc,
  query, where, orderBy, limit, writeBatch, arrayUnion, arrayRemove,
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import { db } from './firebase.js';
import { uid as myUid, myUsername, displayName } from './store.js';
import {
  grupoDoc, datosDeGrupo, avanceDoc, mensajeDoc, invitacionId, permisoId, siguienteDuena,
} from './grupos-core.js';

const TOPE = 60;
const grupoRef = (id) => doc(db, 'grupos', id);
const avanceRef = (id, u) => doc(db, 'grupos', id, 'avances', u);
const invitacionRef = (id, u) => doc(db, 'grupoInvitaciones', invitacionId(id, u));
const permisoRef = (id, u) => doc(db, 'grupoPermisos', permisoId(id, u));

const con = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

async function lista(que, ...partes) {
  if (!myUid()) return [];
  try {
    return con(await getDocs(query(collection(db, que), ...partes, limit(TOPE))));
  } catch (e) {
    console.warn(`No se pudo leer ${que}:`, e);
    return [];
  }
}

async function intenta(que, fn) {
  if (!myUid()) return { ok: false, error: 'Necesitas iniciar sesión.' };
  try {
    return { ok: true, ...(await fn()) };
  } catch (e) {
    console.warn(`${que}:`, e);
    return { ok: false, error: `${que}. Inténtalo otra vez.` };
  }
}

/* ── LEER ────────────────────────────────────────────────────── */

export const misGrupos = () => lista('grupos', where('miembros', 'array-contains', myUid()));
export const gruposAbiertos = () => lista('grupos', where('abierto', '==', true));
export const misInvitaciones = () => lista('grupoInvitaciones', where('para', '==', myUid()));

export async function leerGrupo(id) {
  try {
    const s = await getDoc(grupoRef(id));
    return s.exists() ? { id, ...s.data() } : null;
  } catch { return null; }
}

/** Lo de dentro, que solo se abre a quien está dentro. */
export async function leerDentro(id) {
  const [avances, mensajes] = await Promise.all([
    getDocs(collection(db, 'grupos', id, 'avances')).then(con),
    getDocs(query(collection(db, 'grupos', id, 'mensajes'), orderBy('at', 'desc'), limit(200))).then(con),
  ]);
  return { avances, mensajes: mensajes.reverse() };
}

/** Quién me bloqueó, para que dentro de un grupo tampoco nos veamos. */
export const quienMeBloqueo = async () =>
  (await lista('blocks', where('a', '==', myUid()))).map((b) => b.de);

/* ── CREAR, CAMBIAR, ENTRAR Y SALIR ──────────────────────────── */

export async function crearGrupo(datos) {
  const r = grupoDoc({ ...datos, duena: myUid() });
  if (!r.ok) return r;
  return intenta('No se pudo crear el grupo', async () => {
    const ref = await addDoc(collection(db, 'grupos'), r.grupo);
    return { grupo: { id: ref.id, ...r.grupo } };
  });
}

export async function cambiarGrupo(id, datos) {
  const r = datosDeGrupo(datos);
  if (!r.ok) return r;
  return intenta('No se pudo guardar el cambio', async () => {
    await updateDoc(grupoRef(id), r.datos);
    return { datos: r.datos };
  });
}

/** Entrar gasta la invitación o el permiso, si los había. */
export const entrar = (id) => intenta('No se pudo entrar al grupo', async () => {
  const me = myUid();
  await updateDoc(grupoRef(id), { miembros: arrayUnion(me) });
  await Promise.all([invitacionRef(id, me), permisoRef(id, me)]
    .map((r) => deleteDoc(r).catch(() => {})));
});

/** Salir. Lo que escribiste se queda —es la conversación de todas— salvo que lo borres. */
export const salir = (g) => intenta('No se pudo salir del grupo', async () => {
  const me = myUid();
  if (g.miembros.length === 1) { await borrarGrupo(g.id); return; }
  const batch = writeBatch(db);
  batch.delete(avanceRef(g.id, me));
  batch.update(grupoRef(g.id), { miembros: arrayRemove(me), duena: siguienteDuena(g, me) });
  await batch.commit();
});

/* Primero lo de dentro y luego el grupo: las reglas miran el grupo para
   saber si puedes borrar lo de dentro, así que al revés se quedaría ahí
   para siempre. */
async function borrarGrupo(id) {
  const dentro = await Promise.all(['avances', 'mensajes']
    .map((c) => getDocs(collection(db, 'grupos', id, c))));
  await Promise.all(dentro.flatMap((s) => s.docs).map((d) => deleteDoc(d.ref)));
  await deleteDoc(grupoRef(id));
}

/** Sacar a alguien. No puede volver a entrar, tampoco si el grupo es abierto. */
export const sacar = (id, quien) => intenta('No se pudo sacar a esa persona', async () => {
  const batch = writeBatch(db);
  batch.update(grupoRef(id), { miembros: arrayRemove(quien), fuera: arrayUnion(quien) });
  batch.delete(avanceRef(id, quien));
  await batch.commit();
});

/* ── LEER JUNTOS ─────────────────────────────────────────────── */

export function guardarAvance(g, valor) {
  const a = avanceDoc({
    uid: myUid(), name: displayName(), username: myUsername() || '', libro: g.libro, valor,
  });
  return intenta('No se pudo guardar por dónde vas', async () => {
    await setDoc(avanceRef(g.id, myUid()), a);
    return { avance: a };
  });
}

export async function escribir(g, texto, pct) {
  const r = mensajeDoc({
    uid: myUid(), name: displayName(), username: myUsername() || '', texto, libro: g.libro, pct,
  });
  if (!r.ok) return r;
  return intenta('No se pudo publicar', async () => {
    const ref = await addDoc(collection(db, 'grupos', g.id, 'mensajes'), r.mensaje);
    return { mensaje: { id: ref.id, ...r.mensaje } };
  });
}

export const borrarMensaje = (id, mensajeId) => intenta('No se pudo borrar', () =>
  deleteDoc(doc(db, 'grupos', id, 'mensajes', mensajeId)));

/* ── INVITAR ─────────────────────────────────────────────────── */

const avisar = (para, tipo) => setDoc(doc(db, 'notifs', para, 'items', `${tipo}_${myUid()}`), {
  tipo, from: myUid(), fromName: displayName(), fromUsername: myUsername() || '', at: Date.now(), leido: false,
}).catch((e) => console.warn('No se pudo dejar el aviso:', e));

export const invitar = (g, para) => intenta('No se pudo invitar', async () => {
  await setDoc(invitacionRef(g.id, para), {
    grupoId: g.id, grupo: g.nombre, libro: g.libro.title,
    de: myUid(), para, fromName: displayName(), fromUsername: myUsername() || '', at: Date.now(),
  });
  avisar(para, 'grupo');
});

export const invitadasPorMi = async (id) => (await lista('grupoInvitaciones', where('de', '==', myUid())))
  .filter((i) => i.grupoId === id).map((i) => i.para);

export const rechazarInvitacion = (id) => intenta('No se pudo quitar la invitación', () =>
  deleteDoc(invitacionRef(id, myUid())));

/* ── LA CUENTA DE ALGUIEN MENOR ──────────────────────────────── */

/** Quién cuida esta cuenta: null si es de una persona adulta. */
export async function miCuidado() {
  if (!myUid()) return null;
  try {
    const s = await getDoc(doc(db, 'cuidados', myUid()));
    return s.exists() ? s.data() : null;
  } catch { return null; }
}

/** Nombrar a la persona adulta. Se puede hacer una vez; quitarla, solo ella. */
export const ponerAdulto = (adulto, yaHabia) => intenta('No se pudo guardar', async () => {
  const ref = doc(db, 'cuidados', myUid());
  if (yaHabia) await updateDoc(ref, { adulto });
  else await setDoc(ref, { menor: myUid(), adulto, at: Date.now() });
});

export const cuentasQueCuido = () => lista('cuidados', where('adulto', '==', myUid()));
export const yaDecideSola = (menor) => intenta('No se pudo guardar', () => deleteDoc(doc(db, 'cuidados', menor)));
export const noSoySuAdulto = (menor) => intenta('No se pudo guardar', () =>
  updateDoc(doc(db, 'cuidados', menor), { adulto: '' }));

export const misPermisos = () => lista('grupoPermisos', where('menor', '==', myUid()));
export const permisosQueMePiden = async () =>
  (await lista('grupoPermisos', where('adulto', '==', myUid()))).filter((p) => p.estado === 'pedido');

export const pedirPermiso = (g, adulto) => intenta('No se pudo pedir el permiso', async () => {
  await setDoc(permisoRef(g.id, myUid()), {
    grupoId: g.id, grupo: g.nombre, menor: myUid(), adulto, estado: 'pedido', at: Date.now(),
  });
  avisar(adulto, 'permiso');
});
export const darPermiso = (p) => intenta('No se pudo dar el permiso', () =>
  updateDoc(doc(db, 'grupoPermisos', p.id), { estado: 'si' }));
export const negarPermiso = (p) => intenta('No se pudo guardar', () =>
  deleteDoc(doc(db, 'grupoPermisos', p.id)));

/* ── AL BORRAR LA CUENTA ─────────────────────────────────────── */

/** Lo mío en los grupos vive fuera de users/{uid}: hay que ir a buscarlo. */
export async function olvidarGrupos() {
  const me = myUid();
  if (!me) return;
  for (const g of await misGrupos()) {
    const mios = await getDocs(query(collection(db, 'grupos', g.id, 'mensajes'), where('uid', '==', me)))
      .catch(() => ({ docs: [] }));
    await Promise.all(mios.docs.map((d) => deleteDoc(d.ref).catch(() => {})));
    await salir(g);
  }
  const sueltos = [
    ...(await misInvitaciones()).map((i) => doc(db, 'grupoInvitaciones', i.id)),
    ...(await lista('grupoInvitaciones', where('de', '==', me))).map((i) => doc(db, 'grupoInvitaciones', i.id)),
    ...(await misPermisos()).map((p) => doc(db, 'grupoPermisos', p.id)),
  ];
  /* Si cuidaba la cuenta de alguien, esa cuenta tiene que poder nombrar
     a otra persona adulta; si no, se quedaría sin nadie a quien pedir. */
  await Promise.all((await cuentasQueCuido()).map((c) => noSoySuAdulto(c.menor)));
  await Promise.all(sueltos.map((r) => deleteDoc(r).catch(() => {})));
}
