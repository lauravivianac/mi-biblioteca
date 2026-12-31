/* Una base en memoria que obedece a firestore.rules, con la misma forma
   que el SDK. Cada `db` es una mirada de una persona a la misma base. */
import { motor } from './reglas.js';

const copia = (x) => (x === undefined ? undefined : structuredClone(x));
const APLICA = Symbol('op');
export const arrayUnion = (...v) => ({ [APLICA]: (x) => [...(x || []), ...v.filter((y) => !(x || []).includes(y))] });
export const arrayRemove = (...v) => ({ [APLICA]: (x) => (x || []).filter((y) => !v.includes(y)) });
export class FieldPath { constructor(...p) { this.p = p; } }
const BORRA = { __borra: true };
export const deleteField = () => BORRA;
const resolver = (antes, datos, mezcla) => {
  const base = mezcla ? copia(antes || {}) : {};
  if (datos.__campos) {
    for (const [f, v] of datos.__campos) {
      let o = base; f.p.slice(0, -1).forEach((k) => { o = o[k]; });
      if (v === BORRA) delete o[f.p.at(-1)]; else o[f.p.at(-1)] = v;
    }
    return base;
  }
  for (const [k, v] of Object.entries(datos)) base[k] = v?.[APLICA] ? v[APLICA](antes?.[k]) : copia(v);
  return base;
};

export function crearBase(reglas) {
  const docs = new Map();
  const permite = motor(reglas);
  const oyentes = new Set();
  const denegado = (op, ruta) => Object.assign(new Error(`permission-denied: ${op} ${ruta}`), { code: 'permission-denied' });
  return {
    docs,
    mirar(auth, sinReglas = false) {
      const quien = () => (typeof auth === 'function' ? auth() : auth);
      const db = { __db: true };
      const leer = (r) => docs.get(r);
      const ok = (p) => sinReglas || permite({ auth: quien(), io: { leer, despues: leer }, ...p });
      db.get = async (ruta) => {
        const d = docs.get(ruta);
        if (!ok({ op: 'get', ruta, antes: d })) throw denegado('get', ruta);
        return copia(d);
      };
      db.list = async (col, filtros) => {
        const grupo = col.startsWith('**/') && col.slice(3);
        let xs = grupo ? [...docs].filter(([r]) => r.split('/').at(-2) === grupo)
          : [...docs].filter(([r]) => r.startsWith(`${col}/`) && !r.slice(col.length + 1).includes('/'));
        /* Sin su índice, Firestore rechaza buscar en todas a la vez. */
        if (grupo && globalThis.INDICES && !globalThis.INDICES.includes(`${grupo}.${filtros[0]?.campo}`)) throw Object.assign(new Error('falta índice'), { code: 'failed-precondition' });
        for (const f of filtros) xs = f(xs);
        for (const [r, d] of xs) if (!ok({ op: 'list', ruta: r, antes: d, grupo: !!grupo })) throw denegado('list', r);
        /* Sin resultados, Firestore también evalúa la regla: contra lo que
           la consulta promete. Se imita con un documento que la cumple. */
        const ejemplo = Object.assign({}, ...filtros.map((f) => f.prueba || {}));
        if (!xs.length && !ok({ op: 'list', ruta: grupo ? `a/b/${grupo}/x` : `${col}/x`, antes: ejemplo, grupo: !!grupo })) throw denegado('list', col);
        return xs.map(([r, d]) => [r, copia(d)]);
      };
      db.lote = async (ops) => {
        const tras = new Map(docs);
        for (const o of ops) {
          if (o.t === 'del') tras.delete(o.ruta);
          else tras.set(o.ruta, resolver(tras.get(o.ruta), o.datos, o.mezcla));
        }
        for (const o of ops) {
          const antes = docs.get(o.ruta);
          if (o.t === 'upd' && antes === undefined) throw Object.assign(new Error('not-found'), { code: 'not-found' });
          const op = o.t === 'del' ? 'delete' : antes === undefined ? 'create' : 'update';
          const nuevo = o.t === 'del' ? undefined : tras.get(o.ruta);
          if (!ok({ op, ruta: o.ruta, antes, nuevo, io: { leer, despues: (r) => tras.get(r) } })) throw denegado(op, o.ruta);
        }
        docs.clear(); for (const [k, v] of tras) docs.set(k, v);
        oyentes.forEach((f) => f());
      };
      db.oir = (f) => { oyentes.add(f); return () => oyentes.delete(f); };
      return db;
    },
  };
}

/* ── la forma del SDK ── */
const ruta = (x) => x.ruta;
export function doc(a, ...segs) {
  const base = a.__db ? [] : [a.ruta];
  const s = [...base, ...segs].join('/');
  const r = segs.length ? s : `${a.ruta}/${azar()}`;
  if (r.split('/').length % 2) throw new Error(`ruta impar: ${r}`);
  return { db: a.__db ? a : a.db, ruta: r, id: r.split('/').pop() };
}
const azar = () => Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 12);
export const collection = (a, ...segs) => {
  const r = [...(a.__db ? [] : [a.ruta]), ...segs].join('/');
  if (!(r.split('/').length % 2)) throw new Error(`ruta par: ${r}`);
  return { db: a.__db ? a : a.db, ruta: r, filtros: [] };
};
export const collectionGroup = (db, id) => ({ db, ruta: `**/${id}`, filtros: [] });
const foto = (ref, d) => ({ id: ref.id, ref, exists: () => d !== undefined, data: () => copia(d) });
export const getDoc = async (r) => foto(r, await r.db.get(ruta(r)));
export const setDoc = (r, datos, o = {}) => r.db.lote([{ t: 'set', ruta: ruta(r), datos, mezcla: o.merge }]);
export const updateDoc = (r, datos, valor) => r.db.lote([{ t: 'upd', ruta: ruta(r), mezcla: true, datos: datos instanceof FieldPath ? { __campos: [[datos, valor]] } : datos }]);
export const deleteDoc = (r) => r.db.lote([{ t: 'del', ruta: ruta(r) }]);
export const addDoc = async (c, datos) => { const r = doc(c); await setDoc(r, datos); return r; };
export const query = (c, ...fs) => ({ ...c, filtros: [...c.filtros, ...fs] });
export const limit = (n) => (xs) => xs.slice(0, n);
export const orderBy = (k, dir = 'asc') => (xs) => xs.filter(([, d]) => k in d)
  .sort(([, a], [, b]) => (a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0) * (dir === 'desc' ? -1 : 1));
const filtrar = (k, op, v) => (xs) => xs.filter(([, d]) => {
  let x = d;
  for (const p of k instanceof FieldPath ? k.p : [k]) { if (!x || typeof x !== 'object' || !(p in x)) return false; x = x[p]; }
  switch (op) {
    case '==': return x === v;
    case '>=': return x >= v;
    case '<=': return x <= v;
    case '<': return x < v;
    case '>': return x > v;
    case 'in': return v.includes(x);
    case 'array-contains': return Array.isArray(x) && x.includes(v);
    case 'array-contains-any': return Array.isArray(x) && x.some((y) => v.includes(y));
    default: throw new Error(op);
  }
});
export const where = (k, op, v) => Object.assign(filtrar(k, op, v), {
  campo: k,
  prueba: k instanceof FieldPath ? {} : op === 'array-contains' ? { [k]: [v] } : op === 'in' ? { [k]: v[0] } : { [k]: v },
});
export async function getDocs(q) {
  const xs = await q.db.list(q.ruta, q.filtros || []);
  const ds = xs.map(([r, d]) => foto({ db: q.db, ruta: r, id: r.split('/').pop() }, d));
  return { docs: ds, size: ds.length, empty: !ds.length, forEach: (f) => ds.forEach(f) };
}
export function onSnapshot(q, f, err) {
  const tirar = () => (q.id ? getDoc(q) : getDocs(q)).then(f, err || (() => {}));
  tirar();
  return q.db.oir(tirar);
}
export function writeBatch(db) {
  const ops = [];
  return {
    set(r, datos, o = {}) { ops.push({ t: 'set', ruta: ruta(r), datos, mezcla: o.merge }); return this; },
    update(r, datos) { ops.push({ t: 'upd', ruta: ruta(r), datos, mezcla: true }); return this; },
    delete(r) { ops.push({ t: 'del', ruta: ruta(r) }); return this; },
    commit: () => db.lote(ops),
  };
}
export const getDocsFromServer = getDocs;
