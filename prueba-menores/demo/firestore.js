import { crearBase } from './almacen.js';
import reglas from './reglas-texto.js';
import { token } from './auth.js';
export * from './almacen.js';
export const base = crearBase(reglas); window.BASE = base;
const g = localStorage.getItem('p-base'); if (g) for (const [k, v] of JSON.parse(g)) base.docs.set(k, v);
const db = base.mirar(token); db.oir(() => localStorage.setItem('p-base', JSON.stringify([...base.docs])));
export const getFirestore = () => db;
