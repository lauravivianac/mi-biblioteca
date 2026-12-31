/* DEMO · Firestore de mentira, en este navegador, con las reglas de verdad. */
import { crearBase } from './almacen.js';
import { sembrar } from './semilla.js';
import { quienSoy, caja } from './personas.js';
import reglas from './reglas-texto.js';
export * from './almacen.js';

const LLAVE = 'demo-grupos-v1';
const base = crearBase(reglas);
const guardado = caja.getItem(LLAVE);
if (guardado) for (const [k, v] of JSON.parse(guardado)) base.docs.set(k, v);
else await sembrar(base.docs);
const guardar = () => caja.setItem(LLAVE, JSON.stringify([...base.docs]));
guardar();
const db = base.mirar(() => ({ uid: quienSoy().uid, token: { email_verified: true } }));
db.oir(guardar);
export const reiniciar = async () => { base.docs.clear(); await sembrar(base.docs); guardar(); };
export const getFirestore = () => db;
