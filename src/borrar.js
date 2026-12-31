/* ─────────────────────────────────────────────────────────────
   BORRAR LA CUENTA ES BORRARLO TODO

   Lo privado vive en users/{uid} y lo borra store.js. Aquí va lo que
   esa persona dejó en el resto de la base: comentarios, entradas del
   blog, trueques, conversaciones, valoraciones, avisos, seguimientos y
   grupos.

   SI ALGO FALLA, SE PARA Y SE DICE. Nada de tragarse el error: la
   cuenta sigue ahí y se puede repetir. Al final se vuelve a buscar, y
   si queda algo no se da por borrado.

   Se queda UNA cosa a propósito: los reportes, que solo ve quien modera
   y que son lo que protege a la otra persona.
   ───────────────────────────────────────────────────────────── */

import {
  doc, setDoc, updateDoc, deleteDoc, collection, collectionGroup, getDocs,
  query, where, deleteField, FieldPath,
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import { db } from './firebase.js';
import { uid as myUid } from './store.js';
import { olvidarGrupos } from './grupos.js';

const donde = async (sitio, campo, op, valor) =>
  (await getDocs(query(sitio, where(campo, op, valor)))).docs;

/** De cincuenta en cincuenta, para no lanzar mil escrituras a la vez. */
async function borrarTodos(docs) {
  for (let i = 0; i < docs.length; i += 50) {
    await Promise.all(docs.slice(i, i + 50).map((d) => deleteDoc(d.ref)));
  }
}

/** Todo lo que lleva mi uid y se borra tal cual. */
const LO_MIO = (me) => [
  [collection(db, 'swapRatings'), 'de', '==', me],
  [collection(db, 'swapRatings'), 'sobre', '==', me],
  [collection(db, 'swapRequests'), 'de', '==', me],
  [collection(db, 'swapRequests'), 'para', '==', me],
  [collection(db, 'swaps'), 'uid', '==', me],
  [collection(db, 'posts'), 'uid', '==', me],
  [collection(db, 'usernames'), 'uid', '==', me],
  [collection(db, 'activity'), 'uid', '==', me],
  [collection(db, 'follows'), 'follower', '==', me],
  [collection(db, 'follows'), 'following', '==', me],
  [collection(db, 'followRequests'), 'de', '==', me],
  [collection(db, 'followRequests'), 'a', '==', me],
  [collection(db, 'blocks'), 'de', '==', me],
  [collection(db, 'mutes'), 'de', '==', me],
  [collection(db, 'grupoInvitaciones'), 'de', '==', me],
  [collection(db, 'grupoInvitaciones'), 'para', '==', me],
  [collection(db, 'grupoPermisos'), 'menor', '==', me],
  [collection(db, 'grupoPermisos'), 'adulto', '==', me],
  [collectionGroup(db, 'items'), 'uid', '==', me],      // mis comentarios
  [collectionGroup(db, 'items'), 'from', '==', me],     // los avisos que dejé
  [collectionGroup(db, 'mensajes'), 'uid', '==', me],   // lo que escribí en grupos
];

export async function borrarRastro() {
  const me = myUid();
  if (!me) return;

  /* La señal, lo primero: sin ella las reglas no dejan borrar los
     mensajes de un trueque. No tiene vuelta atrás. */
  await setDoc(doc(db, 'bajas', me), { at: Date.now() });

  /* Las conversaciones enteras: los mensajes antes que el chat, porque
     las reglas miran el chat para saber si soy parte. */
  for (const c of await donde(collection(db, 'chats'), 'partes', 'array-contains', me)) {
    await borrarTodos((await getDocs(collection(db, 'chats', c.id, 'mensajes'))).docs);
    await deleteDoc(c.ref);
  }

  /* Lo que otras personas dejaron en mis publicaciones se va con ellas. */
  for (const a of await donde(collection(db, 'activity'), 'uid', '==', me)) {
    await borrarTodos((await getDocs(collection(db, 'comments', a.id, 'items'))).docs);
    await deleteDoc(doc(db, 'reactions', a.id));
  }
  const miReaccion = new FieldPath('de', me);
  for (const r of await donde(collection(db, 'reactions'), miReaccion, '>', '')) {
    await updateDoc(r.ref, miReaccion, deleteField());
  }

  for (const consulta of LO_MIO(me)) await borrarTodos(await donde(...consulta));
  await borrarTodos((await getDocs(collection(db, 'notifs', me, 'items'))).docs);
  await olvidarGrupos();

  /* Y se comprueba. Con una sola cosa que quede, no se sigue. */
  const quedan = await Promise.all([
    ...LO_MIO(me),
    [collection(db, 'chats'), 'partes', 'array-contains', me],
    [collection(db, 'grupos'), 'miembros', 'array-contains', me],
    [collection(db, 'reactions'), miReaccion, '>', ''],
    [collection(db, 'cuidados'), 'adulto', '==', me],
  ].map((c) => donde(...c)));
  if (quedan.some((d) => d.length)) throw new Error('Quedó algo sin borrar.');

  await deleteDoc(doc(db, 'cuidados', me));
}
