import { quienSoy } from './personas.js';
const persona = () => {
  const p = quienSoy();
  return { uid: p.uid, displayName: p.nombre, email: `${p.uid}@ejemplo.invalid`, emailVerified: true, providerData: [], getIdToken: async () => 'demo' };
};
const auth = { currentUser: persona() };
const oyentes = new Set();
const nada = async () => null;
export const getAuth = () => auth;
export const onAuthStateChanged = (a, f) => { oyentes.add(f); setTimeout(() => f(auth.currentUser)); return () => oyentes.delete(f); };
/* Cambiar de persona sin recargar: la app pasa por lo mismo que cuando
   alguien entra con otra cuenta en el mismo teléfono. */
export const cambiar = () => { auth.currentUser = persona(); return Promise.all([...oyentes].map((f) => f(auth.currentUser))); };
export const browserLocalPersistence = {};
export class GoogleAuthProvider {}
export class OAuthProvider {}
export const EmailAuthProvider = {};
export const setPersistence = nada; export const getRedirectResult = nada; export const linkWithCredential = nada;
export const sendEmailVerification = nada; export const createUserWithEmailAndPassword = nada;
export const signInWithPopup = nada; export const signInWithRedirect = nada; export const signOut = nada;
export const signInWithEmailAndPassword = nada; export const sendPasswordResetEmail = nada;
export const updateProfile = nada; export const deleteUser = nada;
