/* ─────────────────────────────────────────────────────────────
   LAS REGLAS DE VERDAD, CONTRA FIRESTORE DE VERDAD

   Para ejecutarlo:
     npm run test:rules

   Eso levanta el emulador oficial de Firestore, le da
   `firestore.rules` tal cual está en el repo, y hace contra él las
   MISMAS lecturas y escrituras que hace la app. No hay dobles: es el
   motor de reglas de Google.

   POR QUÉ EXISTE ESTE FICHERO. Todo lo social de esta app se había
   comprobado contra un doble de Firestore escrito a mano, y ese doble
   mintió tres veces: aceptó una ruta imposible, concedió una lectura
   que la regla deniega, y devolvió menos de lo que devuelve el
   original. La primera vez que se pasaron estas mismas rutas por el
   emulador aparecieron tres fallos que llevaban meses ahí:

   1. NO SE PODÍA SEGUIR A NADIE. La función `esPrivada` leía
      `.data.privada`, y en el motor de reglas leer un campo que no
      está no da «falso»: da un error de evaluación, y una regla que
      revienta deniega. Cualquier perfil sin ese campo era imposible de
      seguir.
   2. EL FEED NO EXISTÍA. La colección `activity` no tenía regla
      ninguna, así que la denegaba el «todo lo demás, cerrado» del
      final. Ni una entrada llegó a guardarse nunca.
   3. NO LLEGABA NINGÚN AVISO DE COMENTARIO. La regla de `notifs` solo
      casaba con `follow_…` y la app escribía `comment_…`.

   Ninguno de los tres se veía leyendo el fichero. Por eso esto se
   ejecuta y no se lee.

   Va aparte de `npm test` a propósito: necesita Java y descargar el
   emulador, y el resto de la batería tiene que poder correr sin nada.
   ───────────────────────────────────────────────────────────── */

import {
  initializeTestEnvironment, assertSucceeds, assertFails,
} from '@firebase/rules-unit-testing';
import {
  doc, getDoc, setDoc, deleteDoc, updateDoc, collection, getDocs,
  query, where, limit, addDoc, arrayUnion, arrayRemove, collectionGroup,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

const env = await initializeTestEnvironment({
  projectId: process.env.GCLOUD_PROJECT || 'demo-biblioteca',
  firestore: { rules: readFileSync(join(raiz, 'firestore.rules'), 'utf8') },
});

/* El emulador guarda la base entre pasadas. Sin esto, la segunda
   ejecución falla por lo que escribió la primera y no por las reglas
   — que es exactamente la clase de mentira que este fichero existe
   para evitar. */
await env.clearFirestore();

const ANA = 'ana';
const BEA = 'bea';
const CRIS = 'cris';

const ctx = (uid, extra = {}) => env.authenticatedContext(uid, { email_verified: true, ...extra });
const anon = () => env.unauthenticatedContext();
const seed = (fn) => env.withSecurityRulesDisabled((c) => fn(c.firestore()));

let pasan = 0;
const fallos = [];

/** Esto la app lo hace y tiene que poder hacerlo. */
async function ok(nombre, fn) {
  try { await assertSucceeds(fn()); pasan++; } catch {
    fallos.push({ nombre, esperado: 'PERMITIDO', real: 'DENEGADO' });
  }
}
/** Esto no lo puede hacer nadie, y da igual lo que diga el cliente. */
async function no(nombre, fn) {
  try { await assertFails(fn()); pasan++; } catch {
    fallos.push({ nombre, esperado: 'DENEGADO', real: 'PERMITIDO' });
  }
}

/* ═══ LO PRIVADO SIGUE SIENDO PRIVADO ═════════════════════════ */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  await ok('users · escribo lo mío', () => setDoc(doc(a, 'users', ANA), { goal: 24 }));
  await ok('users · mis libros', () => setDoc(doc(a, 'users', ANA, 'books', 'b1'), { status: 'read' }));
  await no('users · nadie lee mi biblioteca', () => getDoc(doc(b, 'users', ANA)));
}

/* ═══ EL @USUARIO  ·  #44 ═════════════════════════════════════ */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  await ok('@usuario · reclamo el mío', () => setDoc(doc(a, 'usernames', 'laura'), { uid: ANA, at: 1 }));
  await no('@usuario · no piso el de otra', () => setDoc(doc(b, 'usernames', 'laura'), { uid: BEA, at: 1 }));
  await ok('@usuario · se lee sin sesión (link #48)',
    () => getDoc(doc(anon().firestore(), 'usernames', 'laura')));
  await no('@usuario · mayúsculas fuera', () => setDoc(doc(a, 'usernames', 'Laura2'), { uid: ANA }));
  await no('@usuario · reservados fuera', () => setDoc(doc(a, 'usernames', 'soporte'), { uid: ANA }));
  await ok('@usuario · lo suelto', () => deleteDoc(doc(a, 'usernames', 'laura')));
}

/* ═══ EL PERFIL PÚBLICO  ·  #45 #48 #52 ═══════════════════════ */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  await ok('perfil · publico el mío', () => setDoc(doc(a, 'profiles', ANA), { uid: ANA, username: 'ana' }));
  await no('perfil · no publico uno ajeno', () => setDoc(doc(b, 'profiles', ANA), { uid: ANA }));
  await ok('perfil · se lee sin sesión (#48)', () => getDoc(doc(anon().firestore(), 'profiles', ANA)));
  await ok('perfil · escribo mi parte reservada', () => setDoc(doc(a, 'profiles', ANA, 'full', 'data'), { bio: 'x' }));
  await no('perfil · sin seguirme no se lee (#52)', () => getDoc(doc(b, 'profiles', ANA, 'full', 'data')));

  await seed((db) => setDoc(doc(db, 'follows', `${BEA}_${ANA}`), { follower: BEA, following: ANA }));
  await ok('perfil · siguiéndome sí (#52)', () => getDoc(doc(b, 'profiles', ANA, 'full', 'data')));
}

/* ═══ LA REPISA PUBLICADA ═════════════════════════════════════ */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  await ok('repisa · publico la mía', () => setDoc(doc(a, 'profiles', ANA, 'repisa', 'mueble'), { uid: ANA, items: [] }));
  await no('repisa · no toco la de otra', () => setDoc(doc(b, 'profiles', ANA, 'repisa', 'mueble'), { uid: ANA }));
  await ok('repisa · cuenta pública: se ve sin sesión', () => getDoc(doc(anon().firestore(), 'profiles', ANA, 'repisa', 'mueble')));
  await seed((db) => setDoc(doc(db, 'profiles', 'gala'), { uid: 'gala', privada: true }));
  await no('repisa · cuenta privada: sin seguirla no', () => getDoc(doc(b, 'profiles', 'gala', 'repisa', 'mueble')));
  await no('repisa · cuenta privada: sin sesión tampoco', () => getDoc(doc(anon().firestore(), 'profiles', 'gala', 'repisa', 'mueble')));
  await seed((db) => setDoc(doc(db, 'follows', `${BEA}_gala`), { follower: BEA, following: 'gala' }));
  await ok('repisa · cuenta privada: siguiéndola sí', () => getDoc(doc(b, 'profiles', 'gala', 'repisa', 'mueble')));
  await ok('repisa · la borro al apagarla', () => deleteDoc(doc(a, 'profiles', ANA, 'repisa', 'mueble')));
  await ok('fotos · guardo las mías', () => setDoc(doc(a, 'users', ANA, 'fotos', 'b1'), { lomo: 'x' }));
  await no('fotos · nadie más las lee', () => getDoc(doc(b, 'users', ANA, 'fotos', 'b1')));
}

/* ═══ SEGUIR  ·  #46 #52 ══════════════════════════════════════
   El primer caso de abajo es el que estuvo roto: el perfil de Ana
   existe y NO tiene el campo `privada`, que es como lo publica
   cualquiera que no haya tocado ese ajuste. Antes del arreglo,
   seguirla era imposible.

   SOBRE EL «evaluation error» QUE SALE AL DENEGAR. Al denegar el
   seguimiento a una cuenta privada, el motor imprime un «evaluation
   error» en la traza en vez de un «false» limpio. Se acotó con el
   fichero de reglas real, quitando una pieza cada vez:

     reglas tal cual .................. error de evaluación
     sin la rama de «aceptar» ......... error de evaluación
     esPrivada sin get(), constante ... denegado limpio

   O sea: aparece cuando la condición que deniega pasó por un `get()`,
   y desaparece al quitarlo dejando la misma decisión. NO CAMBIA LA
   DECISIÓN — en Firestore una regla que revienta deniega, y denegar es
   justo lo que toca aquí. Lo que sí importa es que ninguna de las
   formas que SÍ deben dejar seguir se vea afectada, y por eso están
   las tres probadas abajo. */
{
  const b = ctx(BEA).firestore();
  const c = ctx(CRIS).firestore();
  await ok('seguir · a una cuenta pública SIN el campo privada', () =>
    setDoc(doc(c, 'follows', `${CRIS}_${ANA}`), { follower: CRIS, following: ANA, at: 1 }));

  /* Las tres formas que puede tener un perfil, porque las tres existen
     ahí fuera y la rota era solo una: sin el campo (perfiles viejos y
     escrituras parciales), con `privada: false` (lo que publica el
     código de hoy) y sin perfil ninguno. Las tres tienen que dejar
     seguir; probar solo una dejaba pasar el fallo. */
  await seed((db) => setDoc(doc(db, 'profiles', 'dana'), { uid: 'dana', privada: false }));
  await ok('seguir · a una cuenta con privada:false', () =>
    setDoc(doc(c, 'follows', `${CRIS}_dana`), { follower: CRIS, following: 'dana', at: 1 }));
  await ok('seguir · a quien no ha publicado perfil', () =>
    setDoc(doc(c, 'follows', `${CRIS}_efe`), { follower: CRIS, following: 'efe', at: 1 }));
  await no('seguir · no fabrico la flecha de otra', () =>
    setDoc(doc(c, 'follows', `${BEA}_${ANA}`), { follower: BEA, following: ANA }));
  await ok('seguir · se leen las flechas', () =>
    getDocs(query(collection(b, 'follows'), where('following', '==', ANA), limit(10))));
  await ok('seguir · dejo de seguir', () => deleteDoc(doc(c, 'follows', `${CRIS}_${ANA}`)));

  await seed((db) => setDoc(doc(db, 'profiles', CRIS), { uid: CRIS, privada: true }));
  await no('privada · no la sigo sin permiso (#52)', () =>
    setDoc(doc(b, 'follows', `${BEA}_${CRIS}`), { follower: BEA, following: CRIS }));
  await ok('privada · pido seguirla', () =>
    setDoc(doc(b, 'followRequests', `${CRIS}_${BEA}`), { de: BEA, a: CRIS, at: 1 }));
  await ok('privada · ella acepta y escribe la flecha', () =>
    setDoc(doc(c, 'follows', `${BEA}_${CRIS}`), { follower: BEA, following: CRIS, at: 1 }));
}

/* ═══ LOS AVISOS  ·  #46 y #50 ════════════════════════════════ */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  await ok('aviso · de seguimiento', () =>
    setDoc(doc(a, 'notifs', BEA, 'items', `follow_${ANA}`), { tipo: 'follow', from: ANA, at: 1, leido: false }));
  await no('aviso · no leo la bandeja ajena', () => getDoc(doc(a, 'notifs', BEA, 'items', `follow_${ANA}`)));
  await ok('aviso · leo la mía', () => getDocs(query(collection(b, 'notifs', BEA, 'items'), limit(10))));
  await ok('aviso · la marco leída', () =>
    updateDoc(doc(b, 'notifs', BEA, 'items', `follow_${ANA}`), { leido: true }));

  await ok('aviso · de COMENTARIO (#50)', () =>
    setDoc(doc(a, 'notifs', BEA, 'items', `comment_${ANA}`), {
      tipo: 'comment', from: ANA, target: `${BEA}_b1`, at: 1, leido: false,
    }));
  await ok('aviso · el segundo comentario refresca el mismo', () =>
    setDoc(doc(a, 'notifs', BEA, 'items', `comment_${ANA}`), {
      tipo: 'comment', from: ANA, target: `${BEA}_b2`, at: 2, leido: false,
    }));
  await no('aviso · no inundo una bandeja con identificadores libres', () =>
    setDoc(doc(a, 'notifs', BEA, 'items', `comment_${ANA}_${BEA}_b3`), { tipo: 'comment', from: ANA, at: 3 }));
  await no('aviso · no lo firmo con el nombre de otra', () =>
    setDoc(doc(a, 'notifs', BEA, 'items', `follow_${CRIS}`), { tipo: 'follow', from: CRIS, at: 1 }));
}

/* ═══ EL FEED  ·  #49 ═════════════════════════════════════════ */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  await ok('feed · publico mi actividad', () =>
    setDoc(doc(a, 'activity', `${ANA}_termino_b1`), {
      uid: ANA, tipo: 'termino', bookId: 'b1', title: 'T', at: 1,
    }));
  await ok('feed · lo leo de a quién sigo', () =>
    getDocs(query(collection(b, 'activity'), where('uid', 'in', [ANA]), limit(10))));
  await no('feed · no publico en nombre de otra', () =>
    setDoc(doc(b, 'activity', `${ANA}_termino_b2`), { uid: ANA, tipo: 'termino', bookId: 'b2', at: 1 }));
  await no('feed · no escribo fuera de mi espacio de nombres', () =>
    setDoc(doc(b, 'activity', `${ANA}_termino_b3`), { uid: BEA, tipo: 'termino', bookId: 'b3', at: 1 }));
  await ok('feed · borro lo mío', () => deleteDoc(doc(a, 'activity', `${ANA}_termino_b1`)));
}

/* ═══ RESEÑAS PÚBLICAS  ·  #28 ════════════════════════════════ */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  await ok('reseña · publico la mía', () =>
    setDoc(doc(a, 'reviews', ANA, 'entries', 'b1'), { uid: ANA, texto: 'buena', rating: 5 }));
  await ok('reseña · leo las de otra', () => getDocs(collection(b, 'reviews', ANA, 'entries')));
  await no('reseña · no escribo en las de otra', () =>
    setDoc(doc(b, 'reviews', ANA, 'entries', 'b2'), { texto: 'x' }));
}

/* ═══ COMENTARIOS, REACCIONES Y BLOQUEO  ·  #50 #51 ═══════════ */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  await ok('comentario · comento', () =>
    addDoc(collection(b, 'comments', `${ANA}_b1`, 'items'), {
      uid: BEA, target: `${ANA}_b1`, targetOwner: ANA, texto: 'hola', at: 1,
    }));
  await ok('comentario · se leen', () => getDocs(collection(a, 'comments', `${ANA}_b1`, 'items')));
  await no('comentario · no lo firmo con otro uid', () =>
    addDoc(collection(b, 'comments', `${ANA}_b1`, 'items'), {
      uid: CRIS, target: `${ANA}_b1`, targetOwner: ANA, texto: 'x', at: 1,
    }));
  await no('comentario · vacío no', () =>
    addDoc(collection(b, 'comments', `${ANA}_b1`, 'items'), {
      uid: BEA, target: `${ANA}_b1`, targetOwner: ANA, texto: '', at: 1,
    }));

  await ok('reacción · reacciono', () =>
    setDoc(doc(b, 'reactions', `${ANA}_b1`), { de: { [BEA]: '❤️' } }, { merge: true }));
  await no('reacción · no borro la de otra', () =>
    setDoc(doc(a, 'reactions', `${ANA}_b1`), { de: { [BEA]: null } }));

  /* EL CASO QUE ROMPÍA BLOQUEAR. `block()` manda un lote que borra las
     dos flechas de seguimiento y el aviso, y esos documentos casi nunca
     existen los tres —bloqueas a gente que no te sigue—. Borrar lo que
     no está reventaba la evaluación de la regla, y con una sola
     operación denegada cae el lote entero: bloquear no funcionaba. */
  await ok('bloqueo · borrar una flecha que no existe (lote de block)', () =>
    deleteDoc(doc(a, 'follows', `${ANA}_noExiste`)));
  await ok('bloqueo · borrar un aviso que no existe (lote de block)', () =>
    deleteDoc(doc(a, 'notifs', 'noExiste', 'items', `follow_${ANA}`)));

  await ok('bloqueo · bloqueo', () => setDoc(doc(a, 'blocks', `${ANA}_${BEA}`), { de: ANA, a: BEA, at: 1 }));
  await no('bloqueo · quien me bloqueó ya no me escribe (#51)', () =>
    addDoc(collection(b, 'comments', `${ANA}_b9`, 'items'), {
      uid: BEA, target: `${ANA}_b9`, targetOwner: ANA, texto: 'oye', at: 1,
    }));
  await ok('bloqueo · leo mi lista', () =>
    getDocs(query(collection(a, 'blocks'), where('de', '==', ANA), limit(10))));
  await ok('silencio · silencio', () => setDoc(doc(a, 'mutes', `${ANA}_${CRIS}`), { de: ANA, a: CRIS, at: 1 }));
  await ok('silencio · leo mi lista', () =>
    getDocs(query(collection(a, 'mutes'), where('de', '==', ANA), limit(10))));
}

/* ═══ REPORTES  ·  #51 ════════════════════════════════════════ */
{
  const a = ctx(ANA).firestore();
  await ok('reporte · reporto', () =>
    addDoc(collection(a, 'reports'), {
      de: ANA, sobre: BEA, tipo: 'perfil', motivo: 'acoso', estado: 'pendiente',
    }));
  await no('reporte · no se leen desde la app', () => getDocs(collection(a, 'reports')));
}

/* ═══ INTERCAMBIO  ·  #81 #82 #89 ═════════════════════════════ */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  const sinVerificar = env.authenticatedContext('dana', { email_verified: false }).firestore();
  const base = {
    uid: ANA, bookId: 'b1', title: 'T', author: 'A',
    city: 'Bogotá', cityKey: 'bogota', geohash: 'd2g6xp', activa: true, at: 1,
  };
  await ok('intercambio · publico', () => addDoc(collection(a, 'swaps'), base));
  await no('intercambio · sin correo verificado no (#89)',
    () => addDoc(collection(sinVerificar, 'swaps'), { ...base, uid: 'dana' }));
  await no('intercambio · con lat/lon no (#81)',
    () => addDoc(collection(a, 'swaps'), { ...base, lat: 4.6, lon: -74 }));
  await no('intercambio · con dirección no (#81)',
    () => addDoc(collection(a, 'swaps'), { ...base, address: 'Calle 1' }));
  await no('intercambio · con precio no (#82)',
    () => addDoc(collection(a, 'swaps'), { ...base, precio: 20 }));
  await no('intercambio · geohash largo no (#81)',
    () => addDoc(collection(a, 'swaps'), { ...base, geohash: 'd2g6xpqrst' }));
  await no('intercambio · sin ciudad no', () => addDoc(collection(a, 'swaps'), { ...base, city: '' }));

  await seed((db) => setDoc(doc(db, 'swaps', 's1'), base));
  await ok('intercambio · lo explora cualquiera con sesión (#83)', () =>
    getDocs(query(collection(b, 'swaps'), where('cityKey', '==', 'bogota'), limit(20))));
  await ok('intercambio · retiro el mío', () =>
    setDoc(doc(a, 'swaps', 's1'), { activa: false }, { merge: true }));
  await no('intercambio · no retiro el de otra', () =>
    setDoc(doc(b, 'swaps', 's1'), { activa: false }, { merge: true }));
}

/* ═══ SOLICITUDES DE INTERCAMBIO  ·  #84 ══════════════════════
   La máquina de estados, contra el motor de verdad. Lo que importa no
   es que se pueda pedir, sino que NADIE PUEDA MARCAR COMO ACEPTADA una
   solicitud que la otra persona no aceptó: aceptar es lo que abre el
   chat y lleva a un encuentro en persona. */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  const c = ctx(CRIS).firestore();
  const base = {
    de: BEA, deNombre: 'Bea', deUsuario: 'beita', para: ANA,
    swapId: 's1', bookId: 'b1', title: 'T', author: 'A',
    ofrezco: [], suelto: true, mensaje: 'me interesa', estado: 'pendiente',
    at: 1, actualizado: 1,
  };
  const id = `${BEA}_s1`;

  await ok('solicitud · Bea la manda', () => setDoc(doc(b, 'swapRequests', id), base));
  await no('solicitud · el identificador tiene que ser suyo', () =>
    setDoc(doc(b, 'swapRequests', `${CRIS}_s1`), { ...base, de: CRIS }));
  await no('solicitud · no la firma con el nombre de otra', () =>
    setDoc(doc(c, 'swapRequests', `${CRIS}_s9`), { ...base, de: BEA, swapId: 's9' }));
  await no('solicitud · no se pide a una misma', () =>
    setDoc(doc(b, 'swapRequests', `${BEA}_s2`), { ...base, para: BEA, swapId: 's2' }));
  await no('solicitud · con precio, no (#82)', () =>
    setDoc(doc(b, 'swapRequests', `${BEA}_s3`), { ...base, swapId: 's3', precio: 20 }));
  await no('solicitud · más de tres libros ofrecidos, no', () =>
    setDoc(doc(b, 'swapRequests', `${BEA}_s4`), {
      ...base, swapId: 's4', suelto: false,
      ofrezco: [{ bookId: '1' }, { bookId: '2' }, { bookId: '3' }, { bookId: '4' }],
    }));

  await ok('solicitud · la ven las dos partes', () => getDoc(doc(a, 'swapRequests', id)));
  await ok('solicitud · y quien la mandó', () => getDoc(doc(b, 'swapRequests', id)));
  await no('solicitud · nadie más la ve', () => getDoc(doc(c, 'swapRequests', id)));

  /* Lo que no puede pasar de ninguna manera. */
  await no('solicitud · quien pide NO puede aceptarse a sí misma', () =>
    setDoc(doc(b, 'swapRequests', id), { estado: 'aceptada' }, { merge: true }));
  await no('solicitud · una tercera no la toca', () =>
    setDoc(doc(c, 'swapRequests', id), { estado: 'aceptada' }, { merge: true }));
  await no('solicitud · no se cambia de quién es', () =>
    setDoc(doc(a, 'swapRequests', id), { de: CRIS, estado: 'aceptada' }, { merge: true }));
  await no('solicitud · no se cambia de qué libro habla', () =>
    setDoc(doc(a, 'swapRequests', id), { swapId: 's9', estado: 'aceptada' }, { merge: true }));

  /* El camino bueno: Ana contrapropone, Bea cierra. */
  await ok('solicitud · Ana contrapropone', () =>
    setDoc(doc(a, 'swapRequests', id), {
      estado: 'contrapropuesta', contraoferta: { pido: [], mensaje: '¿y aquel otro?' },
    }, { merge: true }));
  await no('solicitud · Ana no puede cerrar su propia contrapropuesta', () =>
    setDoc(doc(a, 'swapRequests', id), { estado: 'aceptada' }, { merge: true }));
  await ok('solicitud · Bea la acepta', () =>
    setDoc(doc(b, 'swapRequests', id), { estado: 'aceptada' }, { merge: true }));
  await no('solicitud · aceptada, ya no se retoca', () =>
    setDoc(doc(a, 'swapRequests', id), { estado: 'rechazada' }, { merge: true }));

  /* Retirar la propia, mientras siga viva. */
  const id2 = `${BEA}_s5`;
  await ok('solicitud · otra más', () =>
    setDoc(doc(b, 'swapRequests', id2), { ...base, swapId: 's5' }));
  await no('solicitud · Ana no puede retirar la de Bea', () =>
    setDoc(doc(a, 'swapRequests', id2), { estado: 'cancelada' }, { merge: true }));
  await ok('solicitud · Bea la retira', () =>
    setDoc(doc(b, 'swapRequests', id2), { estado: 'cancelada' }, { merge: true }));
  await ok('solicitud · y la puede borrar', () => deleteDoc(doc(b, 'swapRequests', id2)));

  /* Los avisos del intercambio, con el mismo tope que los demás. */
  await ok('aviso · de solicitud (#84)', () =>
    setDoc(doc(b, 'notifs', ANA, 'items', `swapreq_${BEA}`), { tipo: 'swapreq', from: BEA, at: 1 }));
  await ok('aviso · de respuesta (#84)', () =>
    setDoc(doc(a, 'notifs', BEA, 'items', `swapres_${ANA}`), { tipo: 'swapres', from: ANA, at: 1 }));
  await no('aviso · sin identificador libre tampoco aquí', () =>
    setDoc(doc(b, 'notifs', ANA, 'items', `swapreq_${BEA}_s1`), { tipo: 'swapreq', from: BEA, at: 1 }));
}

/* ═══ EL CHAT Y LAS VALORACIONES  ·  #85, #86, #88 ════════════
   La parte donde dos desconocidas quedan en persona. Lo que se prueba
   aquí no es que funcione, sino que NO se pueda abrir un chat con
   quien no aceptó nada, ni valorar a quien no has visto. */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  const c = ctx(CRIS).firestore();

  /* Ana bloqueó a Bea en la sección de comentarios y ese bloqueo sigue
     puesto. Se quita aquí a propósito: si no, el primer mensaje se
     deniega —correctamente— y la prueba diría que el chat no funciona
     cuando lo que falla es el montaje. */
  await seed((db) => deleteDoc(doc(db, 'blocks', `${ANA}_${BEA}`)));

  // Una solicitud aceptada entre Ana y Bea; y otra sin aceptar.
  await seed(async (db) => {
    await setDoc(doc(db, 'swapRequests', `${BEA}_sX`), {
      de: BEA, para: ANA, swapId: 'sX', estado: 'aceptada', at: 1,
    });
    await setDoc(doc(db, 'swapRequests', `${BEA}_sY`), {
      de: BEA, para: ANA, swapId: 'sY', estado: 'pendiente', at: 1,
    });
  });

  const chat = {
    partes: [ANA, BEA].sort(), solicitudId: `${BEA}_sX`, swapId: 'sX',
    title: 'Dune', dueño: ANA, recibe: BEA,
    confirmadoPor: [], completado: false, cerrado: false, at: 1, ultimoAt: 1,
  };

  await ok('chat · se abre sobre una solicitud aceptada', () =>
    setDoc(doc(b, 'chats', `${BEA}_sX`), chat));
  await no('chat · NO se abre sin haber aceptado', () =>
    setDoc(doc(b, 'chats', `${BEA}_sY`), { ...chat, solicitudId: `${BEA}_sY`, swapId: 'sY' }));
  await no('chat · una tercera no se cuela dentro', () =>
    setDoc(doc(c, 'chats', `${CRIS}_sX`), { ...chat, partes: [CRIS, ANA].sort() }));
  await no('chat · nadie de fuera lo lee', () => getDoc(doc(c, 'chats', `${BEA}_sX`)));
  await ok('chat · lo leen las dos partes', () => getDoc(doc(a, 'chats', `${BEA}_sX`)));
  await no('chat · no se cambia quiénes son las partes', () =>
    setDoc(doc(a, 'chats', `${BEA}_sX`), { partes: [ANA, CRIS].sort() }, { merge: true }));
  await no('chat · no se borra', () => deleteDoc(doc(a, 'chats', `${BEA}_sX`)));

  await ok('mensaje · Bea escribe', () =>
    addDoc(collection(b, 'chats', `${BEA}_sX`, 'mensajes'), { de: BEA, texto: '¿Cómo quedamos?', at: 1 }));
  await ok('mensaje · Ana lo lee', () => getDocs(collection(a, 'chats', `${BEA}_sX`, 'mensajes')));
  await no('mensaje · una tercera no lee la conversación', () =>
    getDocs(collection(c, 'chats', `${BEA}_sX`, 'mensajes')));
  await no('mensaje · no se firma con el nombre de otra', () =>
    addDoc(collection(b, 'chats', `${BEA}_sX`, 'mensajes'), { de: ANA, texto: 'x', at: 1 }));
  await no('mensaje · vacío no', () =>
    addDoc(collection(b, 'chats', `${BEA}_sX`, 'mensajes'), { de: BEA, texto: '', at: 1 }));
  /* Un mensaje YA ESCRITO no se toca. Se siembra con un identificador
     conocido para poder intentar pisarlo: `setDoc` sobre un id nuevo
     sería una creación, no una edición, y no probaría nada. */
  await seed((db) => setDoc(doc(db, 'chats', `${BEA}_sX`, 'mensajes', 'm1'), {
    de: BEA, texto: 'lo que dije', at: 2,
  }));
  await no('mensaje · lo ya escrito no se edita', () =>
    setDoc(doc(b, 'chats', `${BEA}_sX`, 'mensajes', 'm1'), { de: BEA, texto: 'yo no dije eso', at: 2 }));
  await no('mensaje · ni se borra', () =>
    deleteDoc(doc(b, 'chats', `${BEA}_sX`, 'mensajes', 'm1')));
  await no('mensaje · ni lo borra la otra parte', () =>
    deleteDoc(doc(a, 'chats', `${BEA}_sX`, 'mensajes', 'm1')));

  /* Bloquear cierra el chat por los dos lados. */
  await ok('bloqueo · Ana bloquea a Bea', () =>
    setDoc(doc(a, 'blocks', `${ANA}_${BEA}`), { de: ANA, a: BEA, at: 1 }));
  await no('chat · quien fue bloqueada ya no escribe (#85)', () =>
    addDoc(collection(b, 'chats', `${BEA}_sX`, 'mensajes'), { de: BEA, texto: 'hola?', at: 3 }));
  await ok('bloqueo · Ana lo deshace', () => deleteDoc(doc(a, 'blocks', `${ANA}_${BEA}`)));

  /* Valorar: solo tras completar, y solo las dos partes. */
  await no('valorar · NO se puede antes de completar (#86)', () =>
    setDoc(doc(a, 'swapRatings', `${BEA}_sX_${ANA}`), {
      de: ANA, sobre: BEA, chatIdent: `${BEA}_sX`,
      puntualidad: 5, estado: 5, trato: 5, media: 5, comentario: '', at: 1,
    }));

  await seed((db) => setDoc(doc(db, 'chats', `${BEA}_sX`), {
    ...chat, confirmadoPor: [ANA, BEA], completado: true, cerrado: true,
  }));

  await ok('valorar · ya completado, sí', () =>
    setDoc(doc(a, 'swapRatings', `${BEA}_sX_${ANA}`), {
      de: ANA, sobre: BEA, chatIdent: `${BEA}_sX`,
      puntualidad: 5, estado: 4, trato: 5, media: 4.67, comentario: 'Puntual', at: 2,
    }));
  await no('valorar · dos veces el mismo intercambio, no', () =>
    setDoc(doc(a, 'swapRatings', `${BEA}_sX_${ANA}`), {
      de: ANA, sobre: BEA, chatIdent: `${BEA}_sX`,
      puntualidad: 1, estado: 1, trato: 1, media: 1, comentario: '', at: 3,
    }));
  await no('valorar · quien no participó, no (#86)', () =>
    setDoc(doc(c, 'swapRatings', `${BEA}_sX_${CRIS}`), {
      de: CRIS, sobre: BEA, chatIdent: `${BEA}_sX`,
      puntualidad: 1, estado: 1, trato: 1, media: 1, comentario: '', at: 4,
    }));
  await no('valorar · no se valora a una misma', () =>
    setDoc(doc(b, 'swapRatings', `${BEA}_sX_${BEA}`), {
      de: BEA, sobre: BEA, chatIdent: `${BEA}_sX`,
      puntualidad: 5, estado: 5, trato: 5, media: 5, comentario: '', at: 5,
    }));
  await no('valorar · seis estrellas no existen', () =>
    setDoc(doc(b, 'swapRatings', `${BEA}_sX_${BEA}2`), {
      de: BEA, sobre: ANA, chatIdent: `${BEA}_sX`,
      puntualidad: 6, estado: 5, trato: 5, media: 5, comentario: '', at: 6,
    }));
  await ok('valorar · se leen para pintarlas en el perfil', () =>
    getDocs(query(collection(c, 'swapRatings'), where('sobre', '==', BEA), limit(20))));
  await no('valorar · una valoración no se borra ni se cambia', () =>
    deleteDoc(doc(b, 'swapRatings', `${BEA}_sX_${ANA}`)));
}

/* ═══ LAS ENTRADAS DEL BLOG  ·  #72 y #73 ═════════════════════
   La historia lo pide con estas palabras: «las reglas de Firestore
   hacen cumplir cada nivel, no solo la interfaz». Esto es esa
   comprobación. */
{
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  const c = ctx(CRIS).firestore();

  const base = {
    uid: ANA, tipo: 'nota', titulo: 'Sobre Rulfo', cuerpo: 'El narrador miente',
    libros: [], pagina: null, ayudaDelAgente: false, at: 1, editado: null,
  };

  await ok('entrada · lo mío en mi cuenta', () =>
    setDoc(doc(a, 'users', ANA, 'posts', 'p1'), { ...base, visibilidad: 'privada' }));
  await no('entrada · nadie más entra en mi cuenta', () =>
    getDoc(doc(b, 'users', ANA, 'posts', 'p1')));

  await ok('entrada · publico una pública', () =>
    setDoc(doc(a, 'posts', 'p2'), { ...base, visibilidad: 'publica' }));
  await ok('entrada · publico una de seguidoras', () =>
    setDoc(doc(a, 'posts', 'p3'), { ...base, visibilidad: 'seguidoras' }));

  /* LO PRIVADO NO PUEDE LLEGAR AQUÍ, ni a mano. */
  await no('entrada · una PRIVADA no se copia fuera (#73)', () =>
    setDoc(doc(a, 'posts', 'p4'), { ...base, visibilidad: 'privada' }));
  await no('entrada · ni con una visibilidad inventada', () =>
    setDoc(doc(a, 'posts', 'p5'), { ...base, visibilidad: 'todoelmundo' }));
  await no('entrada · no publico en nombre de otra', () =>
    setDoc(doc(b, 'posts', 'p6'), { ...base, visibilidad: 'publica' }));

  /* Los tres niveles, aplicados. Cris NO sigue a Ana; Bea sí. */
  await seed((db) => setDoc(doc(db, 'follows', `${BEA}_${ANA}`), { follower: BEA, following: ANA }));

  await ok('nivel · la pública la lee cualquiera con sesión', () => getDoc(doc(c, 'posts', 'p2')));
  await ok('nivel · la de seguidoras la lee quien la sigue', () => getDoc(doc(b, 'posts', 'p3')));
  await no('nivel · la de seguidoras NO la lee quien no la sigue', () =>
    getDoc(doc(c, 'posts', 'p3')));
  await ok('nivel · su autora lee las suyas', () => getDoc(doc(a, 'posts', 'p3')));

  /* Las consultas: pedir solo lo que se puede leer. */
  await ok('consulta · lo público de Ana, sin seguirla', () =>
    getDocs(query(collection(c, 'posts'), where('uid', '==', ANA),
      where('visibilidad', 'in', ['publica']), limit(20))));
  await ok('consulta · siguiéndola, lo suyo menos lo privado', () =>
    getDocs(query(collection(b, 'posts'), where('uid', '==', ANA),
      where('visibilidad', 'in', ['seguidoras', 'publica']), limit(20))));
  await no('consulta · pedir de más deniega la consulta ENTERA', () =>
    getDocs(query(collection(c, 'posts'), where('uid', '==', ANA),
      where('visibilidad', 'in', ['seguidoras', 'publica']), limit(20))));

  await ok('entrada · su autora la despublica', () => deleteDoc(doc(a, 'posts', 'p3')));
  await no('entrada · nadie más la borra', () => deleteDoc(doc(b, 'posts', 'p2')));
}

/* ═══ GRUPOS DE LECTURA ═══════════════════════════════════════
   Ana lleva los grupos, Bea la sigue, Cris no. Dani tiene una cuenta de
   alguien menor y la cuida Bea. */
{
  const DANI = 'dani';
  const a = ctx(ANA).firestore();
  const b = ctx(BEA).firestore();
  const c = ctx(CRIS).firestore();
  const d = ctx(DANI).firestore();
  const grupo = (duena, abierto, mas = {}) => ({
    nombre: 'Club de prueba', descripcion: '', abierto, duena, miembros: [duena], fuera: [],
    libro: { title: 'Momo', author: 'Michael Ende', cover: '', pages: 300 }, meta: '', at: 1, ...mas,
  });
  const inv = (grupoId, para, mas = {}) => ({
    grupoId, grupo: 'Club de prueba', libro: 'Momo', de: ANA, para, fromName: 'Ana', fromUsername: 'ana', at: 1, ...mas,
  });
  const permiso = (grupoId, adulto, mas = {}) => ({
    grupoId, grupo: 'Club de prueba', menor: DANI, adulto, estado: 'pedido', at: 1, ...mas,
  });
  const entra = (db, id, uid) => updateDoc(doc(db, 'grupos', id), { miembros: arrayUnion(uid) });
  await seed(async (s) => {
    for (const x of [[BEA, ANA], [DANI, ANA]]) await setDoc(doc(s, 'follows', x.join('_')), { follower: x[0], following: x[1] });
    await deleteDoc(doc(s, 'follows', `${CRIS}_${ANA}`));
    for (const x of [`${ANA}_${BEA}`, `${BEA}_${ANA}`, `${ANA}_${CRIS}`, `${CRIS}_${ANA}`]) await deleteDoc(doc(s, 'blocks', x));
  });

  await ok('grupo · creo uno cerrado', () => setDoc(doc(a, 'grupos', 'cerrado'), grupo(ANA, false)));
  await ok('grupo · creo uno abierto', () => setDoc(doc(a, 'grupos', 'abierto'), grupo(ANA, true)));
  await no('grupo · no a nombre de otra', () => setDoc(doc(b, 'grupos', 'x1'), grupo(ANA, false)));
  await no('grupo · no con gente metida a la fuerza', () =>
    setDoc(doc(a, 'grupos', 'x2'), grupo(ANA, false, { miembros: [ANA, BEA] })));
  await no('grupo · sin cuenta, nada', () => getDoc(doc(anon().firestore(), 'grupos', 'abierto')));

  // Con invitación
  await no('cerrado · desde fuera no se ve', () => getDoc(doc(b, 'grupos', 'cerrado')));
  await no('cerrado · sin invitación no se entra', () => entra(b, 'cerrado', BEA));
  await ok('invitar · a quien me sigue', () => setDoc(doc(a, 'grupoInvitaciones', `cerrado_${BEA}`), inv('cerrado', BEA)));
  await no('invitar · a quien NO me sigue, no', () => setDoc(doc(a, 'grupoInvitaciones', `cerrado_${CRIS}`), inv('cerrado', CRIS)));
  await no('invitar · solo quien lleva el grupo', () =>
    setDoc(doc(c, 'grupoInvitaciones', `cerrado_${DANI}`), inv('cerrado', DANI, { de: CRIS })));
  await no('invitar · no cabe un mensaje escrito', () =>
    setDoc(doc(a, 'grupoInvitaciones', `cerrado_${DANI}`), inv('cerrado', DANI, { mensaje: 'hola' })));
  await ok('cerrado · con invitación se ve', () => getDoc(doc(b, 'grupos', 'cerrado')));
  await no('cerrado · con invitación, todavía no la conversación', () => getDocs(collection(b, 'grupos', 'cerrado', 'mensajes')));
  await no('entrar · no puedo meter a otra', () => entra(b, 'cerrado', CRIS));
  await no('entrar · ni cambiarle el nombre de paso', () =>
    updateDoc(doc(b, 'grupos', 'cerrado'), { miembros: arrayUnion(BEA), nombre: 'Mío' }));
  await ok('entrar · con invitación sí', () => entra(b, 'cerrado', BEA));
  await no('cerrado · la lista de abiertos no lo enseña por otra puerta', () => getDocs(query(collection(c, 'grupos'), limit(60))));
  await ok('lista · los abiertos', () => getDocs(query(collection(c, 'grupos'), where('abierto', '==', true), limit(60))));
  await ok('lista · los míos', () => getDocs(query(collection(b, 'grupos'), where('miembros', 'array-contains', BEA), limit(60))));

  // Lo de dentro
  const msj = (uid, mas = {}) => ({ uid, name: 'x', username: 'x', texto: 'me gusta', libro: 'momo', pct: 10, at: 1, ...mas });
  const avance = (uid) => ({ uid, name: 'x', username: 'x', libro: 'momo', pct: 10, page: 30, at: 1 });
  await ok('dentro · escribo', () => setDoc(doc(b, 'grupos', 'cerrado', 'mensajes', 'm1'), msj(BEA)));
  await no('dentro · no firmando como otra', () => setDoc(doc(b, 'grupos', 'cerrado', 'mensajes', 'm2'), msj(ANA)));
  await no('dentro · ni 501 letras', () => setDoc(doc(b, 'grupos', 'cerrado', 'mensajes', 'm2'), msj(BEA, { texto: 'x'.repeat(501) })));
  await no('dentro · no se edita', () => updateDoc(doc(b, 'grupos', 'cerrado', 'mensajes', 'm1'), { texto: 'otra cosa' }));
  await ok('dentro · digo por dónde voy', () => setDoc(doc(b, 'grupos', 'cerrado', 'avances', BEA), avance(BEA)));
  await no('dentro · no por dónde va otra', () => setDoc(doc(b, 'grupos', 'cerrado', 'avances', ANA), avance(ANA)));
  await no('fuera · no se lee la conversación', () => getDocs(collection(c, 'grupos', 'cerrado', 'mensajes')));
  await no('fuera · ni la de un grupo abierto', () => getDocs(collection(c, 'grupos', 'abierto', 'mensajes')));
  await no('fuera · ni se escribe', () => setDoc(doc(c, 'grupos', 'abierto', 'mensajes', 'm1'), msj(CRIS)));

  // Quien lo lleva
  await no('llevar · no puedo volver abierto uno cerrado', () => updateDoc(doc(a, 'grupos', 'cerrado'), { abierto: true }));
  await no('llevar · ni meter gente', () => entra(a, 'cerrado', CRIS));
  await no('llevar · quien no lo lleva no lo cambia', () => updateDoc(doc(b, 'grupos', 'cerrado'), { nombre: 'Otro nombre' }));
  await ok('llevar · cambio la fecha', () => updateDoc(doc(a, 'grupos', 'cerrado'), { meta: '2027-01-31' }));
  await ok('llevar · borro lo que escribió otra', () => deleteDoc(doc(a, 'grupos', 'cerrado', 'mensajes', 'm1')));
  await no('llevar · no lo borro con gente dentro', () => deleteDoc(doc(a, 'grupos', 'cerrado')));

  // Abierto
  await ok('abierto · entra cualquiera con cuenta', () => entra(c, 'abierto', CRIS));
  await no('sacar · otra persona no puede', () =>
    updateDoc(doc(c, 'grupos', 'abierto'), { miembros: [CRIS] }));
  await ok('sacar · quien lo lleva sí', () =>
    updateDoc(doc(a, 'grupos', 'abierto'), { miembros: arrayRemove(CRIS), fuera: arrayUnion(CRIS) }));
  await no('sacar · y no vuelve a entrar', () => entra(c, 'abierto', CRIS));
  await seed((s) => setDoc(doc(s, 'blocks', `${ANA}_${BEA}`), { de: ANA, a: BEA }));
  await no('abierto · a quien bloqueé no entra', () => entra(b, 'abierto', BEA));
  await seed((s) => deleteDoc(doc(s, 'blocks', `${ANA}_${BEA}`)));

  // La cuenta de alguien menor
  await no('cuidado · nadie marca la cuenta de otra', () => setDoc(doc(b, 'cuidados', DANI), { menor: DANI, adulto: BEA, at: 1 }));
  await no('cuidado · no se cuida sola', () => setDoc(doc(d, 'cuidados', DANI), { menor: DANI, adulto: DANI, at: 1 }));
  await ok('cuidado · la marca su cuenta', () => setDoc(doc(d, 'cuidados', DANI), { menor: DANI, adulto: BEA, at: 1 }));
  await no('cuidado · y no la puede quitar', () => deleteDoc(doc(d, 'cuidados', DANI)));
  await no('cuidado · ni cambiar de persona adulta', () => updateDoc(doc(d, 'cuidados', DANI), { adulto: CRIS }));
  await no('cuidado · nadie más sabe que es de alguien menor', () => getDoc(doc(c, 'cuidados', DANI)));
  await ok('cuidado · quien la cuida lo ve', () => getDocs(query(collection(b, 'cuidados'), where('adulto', '==', BEA), limit(60))));
  await no('menor · no entra a un grupo abierto', () => entra(d, 'abierto', DANI));
  await no('menor · no crea uno abierto', () => setDoc(doc(d, 'grupos', 'x3'), grupo(DANI, true)));
  await ok('menor · uno con invitación sí', () => setDoc(doc(d, 'grupos', 'dedani'), grupo(DANI, false)));
  await no('permiso · no se lo da sola', () =>
    setDoc(doc(d, 'grupoPermisos', `abierto_${DANI}`), permiso('abierto', BEA, { estado: 'si' })));
  await no('permiso · no se lo pide a otra', () => setDoc(doc(d, 'grupoPermisos', `abierto_${DANI}`), permiso('abierto', CRIS)));
  await ok('permiso · lo pide', () => setDoc(doc(d, 'grupoPermisos', `abierto_${DANI}`), permiso('abierto', BEA)));
  await no('permiso · pedido no es dado', () => entra(d, 'abierto', DANI));
  await no('permiso · ella no lo aprueba', () => updateDoc(doc(d, 'grupoPermisos', `abierto_${DANI}`), { estado: 'si' }));
  await no('permiso · otra persona tampoco', () => updateDoc(doc(c, 'grupoPermisos', `abierto_${DANI}`), { estado: 'si' }));
  await ok('permiso · su persona adulta sí', () => updateDoc(doc(b, 'grupoPermisos', `abierto_${DANI}`), { estado: 'si' }));
  await ok('menor · con permiso entra', () => entra(d, 'abierto', DANI));
  await ok('cuidado · «no soy yo»', () => updateDoc(doc(b, 'cuidados', DANI), { adulto: '' }));
  await ok('cuidado · y entonces elige a otra', () => updateDoc(doc(d, 'cuidados', DANI), { adulto: CRIS }));
  await ok('cuidado · quien la cuida la suelta', () => deleteDoc(doc(c, 'cuidados', DANI)));

  // Salir
  await ok('salir · siempre se puede', () => updateDoc(doc(b, 'grupos', 'cerrado'), { miembros: arrayRemove(BEA) }));
  await no('salir · quien lo lleva deja a alguien del grupo, no a cualquiera', () =>
    updateDoc(doc(a, 'grupos', 'abierto'), { miembros: arrayRemove(ANA), duena: CRIS }));
  await ok('salir · y se lo deja a quien está', () =>
    updateDoc(doc(a, 'grupos', 'abierto'), { miembros: arrayRemove(ANA), duena: DANI }));
  await ok('borrar · la última persona', () => deleteDoc(doc(a, 'grupos', 'cerrado')));

  await ok('aviso · de invitación a un grupo', () =>
    setDoc(doc(a, 'notifs', CRIS, 'items', `grupo_${ANA}`), { tipo: 'grupo', from: ANA, at: 1, leido: false }));
}

/* ═══ LAS CUENTAS DE ALGUIEN MENOR Y BORRAR LA CUENTA ══════════
   Nadie de aquí existe: NINA se creó con el correo de su adulta sin
   confirmar, VIEJA es una cuenta de antes con el correo sin confirmar,
   y LEO es una de antes que se marcó como de menor. */
{
  const [NINA, VIEJA, LEO, MAMA, OTRA] = ['nina', 'vieja', 'leo', 'mama', 'otra'];
  const sin = { email_verified: false };
  const n = ctx(NINA, sin).firestore();
  const n2 = ctx(NINA).firestore();            // después de confirmar
  const v = ctx(VIEJA, sin).firestore();
  const l = ctx(LEO).firestore();
  const m = ctx(MAMA).firestore();
  const o = ctx(OTRA).firestore();
  const libro = { title: 'Momo' };
  await seed(async (d) => {
    await setDoc(doc(d, 'profiles', OTRA), { uid: OTRA });
    await setDoc(doc(d, 'grupos', 'g'), { nombre: 'Uno', descripcion: '', abierto: true, duena: OTRA, miembros: [OTRA], fuera: [], libro, meta: null, at: 1 });
    await setDoc(doc(d, 'swaps', 's-otra'), { uid: OTRA, city: 'bogota', activa: true });
    await setDoc(doc(d, 'swaps', 's-leo'), { uid: LEO, city: 'bogota', activa: true });
    await setDoc(doc(d, 'swapRequests', `${OTRA}_s-leo`), { de: OTRA, para: LEO, swapId: 's-leo', estado: 'pendiente', mensaje: '', ofrezco: [] });
    await setDoc(doc(d, 'swapRequests', 'vieja-leo'), { de: OTRA, para: LEO, swapId: 'x', estado: 'aceptada' });
    await setDoc(doc(d, 'chats', 'chat-leo'), { partes: [LEO, OTRA], solicitudId: 'vieja-leo', completado: true });
    await setDoc(doc(d, 'chats', 'chat'), { partes: [OTRA, VIEJA], solicitudId: 'z', completado: true });
    await setDoc(doc(d, 'chats', 'chat', 'mensajes', 'm1'), { de: OTRA, texto: 'hola', at: 1 });
    await setDoc(doc(d, 'chats', 'chat', 'mensajes', 'm2'), { de: VIEJA, texto: 'hola', at: 2 });
    await setDoc(doc(d, 'swapRatings', `chat_${OTRA}`), { de: OTRA, sobre: VIEJA, trato: 1 });
    await setDoc(doc(d, 'comments', 'algo', 'items', 'c1'), { uid: VIEJA, target: 'algo', texto: 'hola' });
    await setDoc(doc(d, 'comments', 'algo', 'items', 'c2'), { uid: OTRA, target: 'algo', texto: 'hola' });
  });

  /* Marcarla al crearla */
  const alta = { menor: NINA, adulto: '', at: 1, via: 'registro' };
  await no('menor · no se inventa otra marca', () => setDoc(doc(n, 'cuidados', NINA), { ...alta, via: 'libre' }));
  await no('menor · ni nace con el asistente encendido', () => setDoc(doc(n, 'cuidados', NINA), { ...alta, agente: true }));
  await ok('menor · se marca al crearla', () => setDoc(doc(n, 'cuidados', NINA), alta));
  await no('menor · y no se quita la marca', () => updateDoc(doc(n, 'cuidados', NINA), { via: '' }));
  await no('menor · ni borrándola', () => deleteDoc(doc(n, 'cuidados', NINA)));

  /* Sin confirmar, solo su biblioteca */
  const publico = {
    'su perfil': (d, u) => setDoc(doc(d, 'profiles', u), { uid: u }),
    'la parte de seguidoras': (d, u) => setDoc(doc(d, 'profiles', u, 'full', 'data'), { a: 1 }),
    'su repisa': (d, u) => setDoc(doc(d, 'profiles', u, 'repisa', 'mueble'), { a: 1 }),
    'una reseña': (d, u) => setDoc(doc(d, 'reviews', u, 'entries', 'b1'), { uid: u, review: 'x' }),
    'su @usuario': (d, u) => setDoc(doc(d, 'usernames', `${u}.lee`), { uid: u, at: 1 }),
    'una entrada': (d, u) => setDoc(doc(d, 'posts', `p-${u}`), { uid: u, visibilidad: 'publica', titulo: 'x', cuerpo: 'x' }),
    'la actividad': (d, u) => setDoc(doc(d, 'activity', `${u}_empezo_b1`), { uid: u, tipo: 'empezo', at: 1 }),
    'seguir a alguien': (d, u) => setDoc(doc(d, 'follows', `${u}_${OTRA}`), { follower: u, following: OTRA, at: 1 }),
    'pedir seguir': (d, u) => setDoc(doc(d, 'followRequests', `${OTRA}_${u}`), { de: u, a: OTRA, at: 1 }),
    'un aviso': (d, u) => setDoc(doc(d, 'notifs', OTRA, 'items', `follow_${u}`), { from: u, at: 1, leido: false }),
    'un comentario': (d, u) => setDoc(doc(d, 'comments', 't', 'items', `c-${u}`), { uid: u, target: 't', targetOwner: OTRA, texto: 'hola' }),
    'una reacción': (d, u) => setDoc(doc(d, 'reactions', `t-${u}`), { de: { [u]: '❤️' } }),
    'crear un grupo': (d, u) => setDoc(doc(d, 'grupos', `g-${u}`), { nombre: 'Uno', descripcion: '', abierto: false, duena: u, miembros: [u], fuera: [], libro, meta: null, at: 1 }),
  };
  await ok('sin confirmar · su biblioteca funciona', () => setDoc(doc(n, 'users', NINA, 'books', 'b1'), { status: 'read' }));
  await ok('sin confirmar · sus ajustes', () => setDoc(doc(n, 'users', NINA), { settings: {} }));
  for (const [que, hace] of Object.entries(publico)) {
    await no(`sin confirmar · ${que}`, () => hace(n, NINA));
    await ok(`cuenta de antes sin confirmar · sigue pudiendo: ${que}`, () => hace(v, VIEJA));
  }
  await ok('sin confirmar · puede reportar', () => addDoc(collection(n, 'reports'), { de: NINA, estado: 'pendiente' }));
  for (const [que, hace] of Object.entries(publico)) await ok(`confirmada · ${que}`, () => hace(n2, NINA));

  /* La persona adulta y el asistente */
  await ok('menor · nombra a su adulta', () => updateDoc(doc(n2, 'cuidados', NINA), { adulto: MAMA }));
  await no('asistente · no lo enciende ella', () => updateDoc(doc(n2, 'cuidados', NINA), { agente: true }));
  await no('asistente · ni una desconocida', () => updateDoc(doc(o, 'cuidados', NINA), { agente: true }));
  await ok('asistente · lo enciende su adulta', () => updateDoc(doc(m, 'cuidados', NINA), { agente: true }));
  await no('asistente · no se queda encendido si su adulta se va', () => updateDoc(doc(m, 'cuidados', NINA), { adulto: '' }));
  await no('asistente · ni se la pasa a otra', () => updateDoc(doc(m, 'cuidados', NINA), { adulto: OTRA }));
  await ok('asistente · se va y lo apaga', () => updateDoc(doc(m, 'cuidados', NINA), { adulto: '', agente: false }));
  await ok('una de antes · se marca como hasta ahora', () => setDoc(doc(l, 'cuidados', LEO), { menor: LEO, adulto: MAMA, at: 1 }));
  await no('la adulta no puede ser menor', () => updateDoc(doc(n2, 'cuidados', NINA), { adulto: LEO }));
  const lSin = ctx(LEO, sin).firestore();
  for (const [que, hace] of Object.entries(publico)) {
    if (que === 'crear un grupo' || que === 'su @usuario') continue;
    await ok(`una de antes ya marcada, sin confirmar · sigue pudiendo: ${que}`, () => hace(lSin, LEO));
  }

  /* El trueque */
  const pide = (de, para, id) => ({ de, para, swapId: id, estado: 'pendiente', mensaje: '', ofrezco: [] });
  const ofrece = (u) => ({ uid: u, city: 'bogota', activa: true, geohash: null });
  await no('trueque · una menor no ofrece', () => setDoc(doc(l, 'swaps', 'nuevo'), ofrece(LEO)));
  await ok('trueque · una adulta sí', () => setDoc(doc(o, 'swaps', 'nuevo'), ofrece(OTRA)));
  await no('trueque · una menor no pide', () => setDoc(doc(l, 'swapRequests', `${LEO}_s-otra`), pide(LEO, OTRA, 's-otra')));
  await no('trueque · ni le piden', () => setDoc(doc(m, 'swapRequests', `${MAMA}_s-leo`), pide(MAMA, LEO, 's-leo')));
  await ok('trueque · entre adultas sí', () => setDoc(doc(m, 'swapRequests', `${MAMA}_s-otra`), pide(MAMA, OTRA, 's-otra')));
  await ok('trueque · y se acepta', () => updateDoc(doc(o, 'swapRequests', `${MAMA}_s-otra`), { estado: 'aceptada' }));
  await ok('trueque · y se abre el chat', () => setDoc(doc(o, 'chats', `${MAMA}_s-otra`), { partes: [MAMA, OTRA], solicitudId: `${MAMA}_s-otra`, completado: false }));
  await ok('trueque · y se escribe', () => setDoc(doc(m, 'chats', `${MAMA}_s-otra`, 'mensajes', 'x'), { de: MAMA, texto: 'hola', at: 1 }));
  await no('trueque · una menor no acepta', () => updateDoc(doc(l, 'swapRequests', `${OTRA}_s-leo`), { estado: 'aceptada' }));
  await ok('trueque · pero sí rechaza', () => updateDoc(doc(l, 'swapRequests', `${OTRA}_s-leo`), { estado: 'rechazada' }));
  await no('trueque · no se abre un chat con una menor', () => setDoc(doc(o, 'chats', 'vieja-leo'), { partes: [LEO, OTRA], solicitudId: 'vieja-leo' }));
  await no('trueque · en uno de antes, la menor ya no escribe', () => setDoc(doc(l, 'chats', 'chat-leo', 'mensajes', 'x'), { de: LEO, texto: 'hola', at: 1 }));
  await no('trueque · ni le escriben', () => setDoc(doc(o, 'chats', 'chat-leo', 'mensajes', 'y'), { de: OTRA, texto: 'hola', at: 1 }));
  await no('trueque · una menor no valora', () => setDoc(doc(l, 'swapRatings', `chat-leo_${LEO}`), { de: LEO, sobre: OTRA, chatIdent: 'chat-leo', puntualidad: 5, estado: 5, trato: 5, comentario: '' }));
  await ok('trueque · lo ofrecido se retira', () => updateDoc(doc(l, 'swaps', 's-leo'), { activa: false }));
  await no('trueque · y no se vuelve a ofrecer', () => updateDoc(doc(l, 'swaps', 's-leo'), { activa: true }));

  /* Borrar la cuenta */
  const mios = (d, u) => getDocs(query(collectionGroup(d, 'items'), where('uid', '==', u)));
  const avisos = (d, u) => getDocs(query(collectionGroup(d, 'items'), where('from', '==', u)));
  await ok('buscar · mis comentarios', () => mios(v, VIEJA));
  await no('buscar · los de otra no', () => mios(o, VIEJA));
  await no('buscar · todos no', () => getDocs(collectionGroup(o, 'items')));
  await no('buscar · los avisos que dejé, tampoco', () => avisos(v, VIEJA));
  await no('borrar · un mensaje suelto no se borra', () => deleteDoc(doc(v, 'chats', 'chat', 'mensajes', 'm2')));
  await no('borrar · ni una valoración que no gusta', () => deleteDoc(doc(v, 'swapRatings', `chat_${OTRA}`)));
  await no('baja · nadie da de baja a otra', () => setDoc(doc(o, 'bajas', VIEJA), { at: 1 }));
  await no('baja · solo guarda la fecha', () => setDoc(doc(v, 'bajas', VIEJA), { at: 1, porque: 'x' }));
  await ok('baja · la suya', () => setDoc(doc(v, 'bajas', VIEJA), { at: 1 }));
  await no('baja · no tiene vuelta atrás', () => deleteDoc(doc(v, 'bajas', VIEJA)));
  await no('baja · y ya no escribe en el chat', () => setDoc(doc(v, 'chats', 'chat', 'mensajes', 'z'), { de: VIEJA, texto: 'hola', at: 3 }));
  await ok('baja · busca los avisos que dejó', () => avisos(v, VIEJA));
  await no('baja · no borra el comentario de otra', () => deleteDoc(doc(v, 'comments', 'algo', 'items', 'c2')));
  await no('baja · ni toca un chat ajeno', () => deleteDoc(doc(v, 'chats', 'chat-leo')));
  for (const c of ['m1', 'm2']) await ok(`baja · borra la conversación (${c})`, () => deleteDoc(doc(v, 'chats', 'chat', 'mensajes', c)));
  await ok('baja · y el chat', () => deleteDoc(doc(v, 'chats', 'chat')));
  await ok('baja · y la valoración', () => deleteDoc(doc(v, 'swapRatings', `chat_${OTRA}`)));
  await ok('baja · y su comentario', () => deleteDoc(doc(v, 'comments', 'algo', 'items', 'c1')));
  await no('baja · la marca de otra cuenta no', () => deleteDoc(doc(v, 'cuidados', LEO)));
  await ok('baja · una menor también puede irse', () => setDoc(doc(l, 'bajas', LEO), { at: 1 }));
  await ok('baja · y se lleva su marca', () => deleteDoc(doc(l, 'cuidados', LEO)));
  await no('baja · que no sirve para saltarse el trueque', () => setDoc(doc(l, 'swaps', 'truco'), ofrece(LEO)));
  await no('baja · ni para entrar a un grupo abierto', () => updateDoc(doc(l, 'grupos', 'g'), { miembros: arrayUnion(LEO) }));
}

/* ═══ LO QUE NO TIENE REGLA, SIGUE CERRADO ════════════════════
   El «todo lo demás, cerrado» del final es lo que convirtió la falta
   de una regla para `activity` en un feed vacío. Que siga ahí. */
{
  const a = ctx(ANA).firestore();
  await no('cerrado · una colección inventada', () => setDoc(doc(a, 'loQueSea', 'x'), { a: 1 }));
  await no('cerrado · la biblioteca vieja sin dueña', () => getDoc(doc(a, 'biblioteca', 'datos')));
}

await env.cleanup();

if (!fallos.length) {
  console.log(`\n  ✓ ${pasan} comprobaciones contra Firestore de verdad. Sin fallos.\n`);
  process.exit(0);
}

console.log(`\n  ${pasan} correctas, ${fallos.length} FALLOS:\n`);
for (const f of fallos) console.log(`  ✗ ${f.nombre}\n      esperaba ${f.esperado}, salió ${f.real}`);
console.log('');
process.exit(1);
