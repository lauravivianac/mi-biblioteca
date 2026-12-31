import { quienSoy } from './personas.js';
const p = quienSoy();
const user = { uid: p.uid, displayName: p.nombre, email: `${p.uid}@ejemplo.invalid`, emailVerified: true, providerData: [], getIdToken: async () => 'demo' };
const auth = { currentUser: user };
const nada = async () => null;
export const getAuth = () => auth;
export const onAuthStateChanged = (a, f) => { setTimeout(() => f(user)); return () => {}; };
export const browserLocalPersistence = {};
export class GoogleAuthProvider {}
export class OAuthProvider {}
export const EmailAuthProvider = {};
export const setPersistence = nada; export const getRedirectResult = nada; export const linkWithCredential = nada;
export const sendEmailVerification = nada; export const createUserWithEmailAndPassword = nada;
export const signInWithPopup = nada; export const signInWithRedirect = nada; export const signOut = nada;
export const signInWithEmailAndPassword = nada; export const sendPasswordResetEmail = nada;
export const updateProfile = nada; export const deleteUser = nada;
