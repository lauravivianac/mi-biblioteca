/* ─────────────────────────────────────────────────────────────
   DE QUIÉN ES ESTA CUENTA

   Una cuenta es de alguien menor si existe `cuidados/{uid}`. Aquí se
   lee una vez al entrar y se guarda lo que el resto de la app necesita
   preguntar sin esperar a la red.

   QUIEN DECIDE SON LAS REGLAS (firestore.rules), no este fichero: esto
   solo sirve para no enseñar un botón que el servidor va a rechazar, y
   para decir por qué.
   ───────────────────────────────────────────────────────────── */

import { doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import { db } from './firebase.js';

/* A las cuentas creadas antes de esto no se les pregunta de quién son:
   ya estaban, y siguen exactamente igual. */
export const PREGUNTA_DESDE = Date.UTC(2026, 11, 31, 20, 30);

export const ESPERA = 'Falta que tu persona adulta confirme la cuenta desde su correo.';
export const TRUEQUE_CERRADO = 'El trueque es entre personas adultas. Esta cuenta es de alguien menor de edad.';

const ALTA = 'bib:alta';
const NADIE = { menor: false, espera: false, agente: false };
let yo = NADIE;

export const soyMenor = () => yo.menor;
/** Creada con el correo de su adulta, que todavía no lo confirma. */
export const esperaAdulto = () => yo.espera;
/** El asistente de una cuenta menor lo enciende su persona adulta. */
export const asistentePermitido = () => !yo.menor || yo.agente;

const clave = (uid) => `bib:${uid}:cuenta`;
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* modo privado */ } };
const quitar = (k) => { try { localStorage.removeItem(k); } catch { /* modo privado */ } };

export function ponerCuenta(uid, cuidado, confirmada) {
  yo = cuidado ? {
    menor: true,
    espera: cuidado.via === 'registro' && !confirmada,
    agente: cuidado.agente === true,
  } : NADIE;
  if (uid) guardar(clave(uid), yo);
  globalThis.document?.body?.classList.toggle('cuenta-menor', yo.menor);
}

/* ── AL CREARLA ──────────────────────────────────────────────
   Se apunta ANTES de crear la cuenta y se guarda en cuanto hay sesión.
   Si la app se cierra justo en medio, la marca no se pierde: se pone la
   próxima vez que se abra.

   Se compara también la hora de creación porque el correo es el de la
   persona adulta, que puede tener su propia cuenta: entrar con ella
   después no puede convertirla en la de una niña. */
export const apuntarAlta = (para, correo) =>
  guardar(ALTA, { para, correo: correo.trim().toLowerCase(), at: Date.now() });
export const olvidarAlta = () => quitar(ALTA);

const creada = (user) => Date.parse(user.metadata?.creationTime || '') || 0;

export function altaDe(user) {
  const a = leer(ALTA);
  return a && a.correo === String(user.email || '').toLowerCase()
    && creada(user) >= a.at - 5 * 60000 ? a.para : null;
}

/** ¿Hay que preguntarle de quién es? Solo a cuentas nuevas que no lo dijeron. */
export const faltaPreguntar = (user) => creada(user) >= PREGUNTA_DESDE && !yo.menor && !altaDe(user);

/** Al entrar. Sin red, vale lo último que se supo en este dispositivo. */
export async function cargarCuenta(user) {
  yo = leer(clave(user.uid)) || NADIE;
  const ref = doc(db, 'cuidados', user.uid);
  try {
    let cuidado = (await getDoc(ref)).data() || null;
    if (!cuidado && altaDe(user) === 'menor') {
      const nuevo = { menor: user.uid, adulto: '', at: Date.now(), via: 'registro' };
      ponerCuenta(user.uid, nuevo, user.emailVerified);
      await setDoc(ref, nuevo);
      cuidado = nuevo;
    }
    ponerCuenta(user.uid, cuidado, user.emailVerified);
    if (cuidado?.via === 'registro') await ponerAlDia(user);
  } catch (e) {
    console.warn('No se pudo comprobar de quién es la cuenta:', e);
    globalThis.document?.body?.classList.toggle('cuenta-menor', yo.menor);
  }
}

/* Las reglas miran el pase de la sesión, que dura una hora y no se
   entera de que el correo ya se confirmó hasta que se renueva. */
async function ponerAlDia(user) {
  if (!user.emailVerified) return;
  const { claims } = await user.getIdTokenResult();
  if (!claims.email_verified) await user.getIdToken(true);
}

/** «Ya lo confirmó»: volver a mirar. Devuelve si ya está. */
export async function yaConfirmo(user) {
  await user.reload();
  if (!user.emailVerified) return false;
  await ponerAlDia(user);
  yo = { ...yo, espera: false };
  guardar(clave(user.uid), yo);
  return true;
}

export const olvidarCuenta = (uid) => { yo = NADIE; quitar(clave(uid)); quitar(ALTA); };
