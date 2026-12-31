/* Inicialización de Firebase. Un solo sitio que sabe de la config. */

import { initializeApp } from '../demo/app.js';
import { getFirestore } from '../demo/firestore.js';
import {
  getAuth, setPersistence, browserLocalPersistence,
} from '../demo/auth.js';

const firebaseConfig = {}; // la demo no se conecta a nada

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// La sesión sobrevive a cerrar y reabrir la app (criterio de #14)
setPersistence(auth, browserLocalPersistence).catch(() => {});
