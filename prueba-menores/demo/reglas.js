/* Intérprete pequeño del lenguaje de reglas de Firestore.
   Solo para la DEMO y para probar sin el emulador: lee firestore.rules
   tal cual y decide. No es el motor de Google. */

const PUNT = ['&&', '||', '==', '!=', '<=', '>=', '=>', '<', '>', '!', '+', '-', '*', '/', '%', '?', ':', ',', '.', '(', ')', '[', ']', '{', '}', ';', '='];

function tokens(src) {
  const t = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (src.startsWith('/*', i)) { i = src.indexOf('*/', i) + 2; continue; }
    if (c === "'" || c === '"') {
      let j = i + 1; let s = '';
      while (src[j] !== c) { if (src[j] === '\\') { j++; } s += src[j++]; }
      t.push({ k: 'str', v: s, a: i, b: j + 1 }); i = j + 1; continue;
    }
    if (/\d/.test(c)) { const m = /^\d+(\.\d+)?/.exec(src.slice(i))[0]; t.push({ k: 'num', v: Number(m), a: i, b: i + m.length }); i += m.length; continue; }
    if (/[A-Za-z_]/.test(c)) { const m = /^\w+/.exec(src.slice(i))[0]; t.push({ k: 'id', v: m, a: i, b: i + m.length }); i += m.length; continue; }
    if (c === '$') { t.push({ k: 'p', v: '$', a: i, b: i + 1 }); i++; continue; }
    const p = PUNT.find((x) => src.startsWith(x, i));
    if (!p) throw new Error(`carácter raro «${c}» en ${i}`);
    t.push({ k: 'p', v: p, a: i, b: i + p.length }); i += p.length;
  }
  t.push({ k: 'fin' });
  return t;
}

class Lector {
  constructor(src) { this.t = tokens(src); this.i = 0; }
  get c() { return this.t[this.i]; }
  es(v) { return this.c.v === v && this.c.k !== 'str'; }
  come(v) { if (this.es(v)) { this.i++; return true; } return false; }
  pide(v) { if (!this.come(v)) throw new Error(`esperaba «${v}» y hay «${this.c.v}» (${this.c.a})`); }
  id() { const x = this.c; if (x.k !== 'id') throw new Error(`esperaba nombre y hay «${x.v}» (${x.a})`); this.i++; return x.v; }

  fichero() {
    while (!this.es('service')) this.i++;
    this.i++; while (!this.es('{')) this.i++;
    return this.bloque();
  }
  bloque() {
    this.pide('{');
    const b = { fns: {}, allows: [], matches: [] };
    while (!this.come('}')) {
      const q = this.id();
      if (q === 'match') { const ruta = this.patron(); const h = this.bloque(); h.ruta = ruta; b.matches.push(h); }
      else if (q === 'function') {
        const n = this.id(); this.pide('('); const ps = [];
        while (!this.come(')')) { ps.push(this.id()); this.come(','); }
        this.pide('{'); const lets = [];
        while (this.come('let')) { const ln = this.id(); this.pide('='); lets.push([ln, this.expr()]); this.pide(';'); }
        this.pide('return'); const e = this.expr(); this.come(';'); this.pide('}');
        b.fns[n] = { ps, lets, e };
      } else if (q === 'allow') {
        const ops = [this.id()]; while (this.come(',')) ops.push(this.id());
        let e = { t: 'lit', v: true };
        if (this.come(':')) { this.pide('if'); e = this.expr(); }
        this.come(';'); b.allows.push({ ops, e });
      } else throw new Error(`no conozco «${q}»`);
    }
    return b;
  }
  patron() {
    const s = [];
    while (this.come('/')) {
      if (this.come('{')) { const n = this.id(); let todo = false; if (this.come('=')) { this.pide('*'); this.pide('*'); todo = true; } this.pide('}'); s.push({ v: n, todo }); }
      else s.push({ lit: this.id() });
    }
    return s;
  }
  expr() {
    const a = this.o();
    if (this.come('?')) { const b = this.expr(); this.pide(':'); return { t: '?', a, b, c: this.expr() }; }
    return a;
  }
  o() { let a = this.y(); while (this.come('||')) a = { t: '||', a, b: this.y() }; return a; }
  y() { let a = this.cmp(); while (this.come('&&')) a = { t: '&&', a, b: this.cmp() }; return a; }
  cmp() {
    let a = this.sum();
    for (;;) {
      const v = this.c.k === 'str' ? null : this.c.v;
      if (['==', '!=', '<', '>', '<=', '>=', 'in', 'is'].includes(v)) {
        this.i++;
        a = v === 'is' ? { t: 'is', a, tipo: this.id() } : { t: 'op', op: v, a, b: this.sum() };
      } else return a;
    }
  }
  sum() { let a = this.un(); while (this.es('+') || this.es('-')) { const op = this.c.v; this.i++; a = { t: 'op', op, a, b: this.un() }; } return a; }
  un() { if (this.come('!')) return { t: '!', a: this.un() }; if (this.come('-')) return { t: 'neg', a: this.un() }; return this.post(); }
  post() {
    let a = this.prim();
    for (;;) {
      if (this.come('.')) { const n = this.id(); if (this.come('(')) a = { t: 'met', a, n, args: this.args(')') }; else a = { t: 'campo', a, n }; }
      else if (this.come('[')) { const i = this.expr(); if (this.come(':')) { const j = this.expr(); this.pide(']'); a = { t: 'corte', a, i, j }; } else { this.pide(']'); a = { t: 'idx', a, i }; } }
      else return a;
    }
  }
  args(fin) { const r = []; while (!this.come(fin)) { r.push(this.expr()); if (!this.es(fin)) this.pide(','); } return r; }
  prim() {
    const x = this.c;
    if (x.k === 'str' || x.k === 'num') { this.i++; return { t: 'lit', v: x.v }; }
    if (this.come('(')) { const e = this.expr(); this.pide(')'); return e; }
    if (this.come('[')) return { t: 'lista', xs: this.args(']') };
    if (this.come('{')) { const kv = []; while (!this.come('}')) { const k = this.c.v; this.i++; this.pide(':'); kv.push([k, this.expr()]); this.come(','); } return { t: 'mapa', kv }; }
    if (this.es('/')) {
      const segs = [];
      while (this.come('/')) { if (this.come('$')) { this.pide('('); segs.push(this.expr()); this.pide(')'); } else segs.push({ t: 'lit', v: this.id() }); }
      return { t: 'ruta', segs };
    }
    const n = this.id();
    if (n === 'true' || n === 'false') return { t: 'lit', v: n === 'true' };
    if (n === 'null') return { t: 'lit', v: null };
    if (this.come('(')) return { t: 'fn', n, args: this.args(')') };
    return { t: 'var', n };
  }
}

const igual = (a, b) => {
  if (a === b) return true;
  if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((x) => b.has(x));
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => igual(x, b[i]));
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const k = Object.keys(a); return k.length === Object.keys(b).length && k.every((x) => x in b && igual(a[x], b[x]));
  }
  return false;
};
const falla = (m) => { throw new Error(m); };
const bool = (v) => (typeof v === 'boolean' ? v : falla('no es booleano'));
const lista = (v) => (v instanceof Set ? [...v] : Array.isArray(v) ? v : falla('no es lista'));

const METODOS = {
  size: (a) => (typeof a === 'string' || Array.isArray(a) ? a.length : a instanceof Set ? a.size : a && typeof a === 'object' ? Object.keys(a).length : falla('size')),
  matches: (a, r) => new RegExp(`^(?:${r})$`).test(a),
  get: (a, k, d) => { let v = a; for (const p of Array.isArray(k) ? k : [k]) { if (v && typeof v === 'object' && p in v) v = v[p]; else return d; } return v; },
  keys: (a) => new Set(Object.keys(a)),
  hasOnly: (a, b) => lista(a).every((x) => lista(b).some((y) => igual(x, y))),
  hasAll: (a, b) => lista(b).every((x) => lista(a).some((y) => igual(x, y))),
  hasAny: (a, b) => lista(b).some((x) => lista(a).some((y) => igual(x, y))),
  concat: (a, b) => [...a, ...b],
  removeAll: (a, b) => lista(a).filter((x) => !b.some((y) => igual(x, y))),
  toSet: (a) => new Set(a),
  diff: (a, b) => {
    const ks = new Set([...Object.keys(a), ...Object.keys(b)]);
    return { __cambios: new Set([...ks].filter((k) => !(k in a) || !(k in b) || !igual(a[k], b[k]))) };
  },
  affectedKeys: (d) => d.__cambios ?? falla('affectedKeys'),
};

/** `leer(ruta)` da los datos o undefined; `despues` lo mismo tras el lote. */
export function motor(src) {
  const raiz = new Lector(src).fichero();

  function ev(n, amb) {
    switch (n.t) {
      case 'lit': return n.v;
      case 'lista': return n.xs.map((x) => ev(x, amb));
      case 'mapa': return Object.fromEntries(n.kv.map(([k, x]) => [k, ev(x, amb)]));
      case 'ruta': return n.segs.map((s) => String(ev(s, amb))).slice(3).join('/');
      case 'var': { for (let a = amb; a; a = a.padre) if (n.n in a.v) return a.v[n.n]; return falla(`sin variable ${n.n}`); }
      case '!': return !bool(ev(n.a, amb));
      case 'neg': return -ev(n.a, amb);
      case '&&': case '||': {
        const corta = n.t === '||';
        let e1; let x;
        try { x = bool(ev(n.a, amb)); if (x === corta) return corta; } catch (e) { e1 = e; }
        const y = bool(ev(n.b, amb));
        if (y === corta) return corta;
        if (e1) throw e1;
        return !corta;
      }
      case '?': return bool(ev(n.a, amb)) ? ev(n.b, amb) : ev(n.c, amb);
      case 'is': { const v = ev(n.a, amb); return { string: typeof v === 'string', bool: typeof v === 'boolean', int: Number.isInteger(v), number: typeof v === 'number', list: Array.isArray(v), map: !!v && typeof v === 'object' && !Array.isArray(v) }[n.tipo] ?? falla(n.tipo); }
      case 'op': {
        const a = ev(n.a, amb); const b = ev(n.b, amb);
        if (n.op === '==') return igual(a, b);
        if (n.op === '!=') return !igual(a, b);
        if (n.op === 'in') { if (a === undefined) falla('in'); if (Array.isArray(b) || b instanceof Set) return lista(b).some((x) => igual(x, a)); if (b && typeof b === 'object') return a in b; return falla('in'); }
        if (typeof a !== typeof b || !['number', 'string'].includes(typeof a)) falla(`tipos en ${n.op}`);
        return { '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b, '+': typeof a === 'string' ? a + b : a + b, '-': a - b }[n.op];
      }
      case 'campo': { const a = ev(n.a, amb); if (a === null || typeof a !== 'object' || !(n.n in a)) falla(`sin campo ${n.n}`); return a[n.n]; }
      case 'idx': { const a = ev(n.a, amb); const i = ev(n.i, amb); if (a == null || !(i in a)) falla('índice'); return a[i]; }
      case 'corte': { const a = ev(n.a, amb); const i = ev(n.i, amb); const j = ev(n.j, amb); if (j > a.length) falla('corte'); return a.slice(i, j); }
      case 'met': { const m = METODOS[n.n] ?? falla(`método ${n.n}`); const a = ev(n.a, amb); if (a === null || a === undefined) falla('nulo'); return m(a, ...n.args.map((x) => ev(x, amb))); }
      case 'fn': {
        const as = n.args.map((x) => ev(x, amb));
        const io = amb.io;
        if (n.n === 'exists') return io.leer(as[0]) !== undefined;
        if (n.n === 'existsAfter') return io.despues(as[0]) !== undefined;
        if (n.n === 'get' || n.n === 'getAfter') { const d = (n.n === 'get' ? io.leer : io.despues)(as[0]); return d === undefined ? falla('get de nada') : { data: d, id: as[0].split('/').pop() }; }
        for (let a = amb; a; a = a.padre) {
          const f = a.fns?.[n.n];
          if (f) { const h = { v: Object.fromEntries(f.ps.map((p, i) => [p, as[i]])), padre: a, io }; for (const [ln, le] of f.lets) h.v[ln] = ev(le, h); return ev(f.e, h); }
        }
        return falla(`función ${n.n}`);
      }
      default: return falla(n.t);
    }
  }

  function* aplica(b, segs, amb) {
    for (const m of b.matches) {
      /* `{x=**}` con algo detrás: se prueba con cualquier número de tramos. */
      const t = m.ruta.findIndex((s) => s.todo);
      if (t >= 0 && t < m.ruta.length - 1) {
        const tras = m.ruta.slice(t + 1);
        for (let k = t; k + tras.length <= segs.length; k++) {
          if (k + tras.length !== segs.length) continue;
          if (!tras.every((s, n) => !s.lit || s.lit === segs[k + n])) continue;
          const v = { [m.ruta[t].v]: segs.slice(t, k).join('/') };
          tras.forEach((s, n) => { if (s.v) v[s.v] = segs[k + n]; });
          const a = { v, fns: m.fns, padre: amb, io: amb.io };
          for (const al of m.allows) yield [al, a, true];
        }
        continue;
      }
      const v = {}; let i = 0; let vale = true;
      for (const s of m.ruta) {
        if (s.todo) { if (i >= segs.length) vale = false; v[s.v] = segs.slice(i).join('/'); i = segs.length; break; }
        if (i >= segs.length || (s.lit && s.lit !== segs[i])) { vale = false; break; }
        if (s.v) v[s.v] = segs[i];
        i++;
      }
      if (!vale) continue;
      const a = { v, fns: m.fns, padre: amb, io: amb.io };
      if (i === segs.length) for (const al of m.allows) yield [al, a];
      if (i < segs.length) yield* aplica(m, segs.slice(i), a);
    }
  }

  const CUBRE = { get: ['get', 'read'], list: ['list', 'read'], create: ['create', 'write'], update: ['update', 'write'], delete: ['delete', 'write'] };

  return function permite({ op, ruta, auth, antes, nuevo, io, grupo }) {
    const request = { auth, method: op };
    if (nuevo !== undefined) request.resource = { data: nuevo };
    const resource = antes === undefined ? null : { data: antes, id: ruta.split('/').pop() };
    const amb = { v: { request, resource }, fns: raiz.fns, io };
    for (const [al, a, comodin] of aplica(raiz, ['databases', '(default)', 'documents', ...ruta.split('/')], amb)) {
      /* Buscar en todas a la vez solo lo permite una regla con comodín. */
      if (grupo && !comodin) continue;
      if (!al.ops.some((o) => CUBRE[op].includes(o))) continue;
      try { if (ev(al.e, a) === true) return true; } catch { /* reventar es denegar */ }
    }
    return false;
  };
}
