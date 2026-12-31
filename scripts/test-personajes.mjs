/* ─────────────────────────────────────────────────────────────
   PRUEBAS DEL ÁRBOL DE PERSONAJES

   Dos cosas no pueden pasar nunca: contar algo antes de tiempo, y
   enseñar un parentesco que no sale de ninguna fuente.
   ───────────────────────────────────────────────────────────── */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import {
  MAPAS, mapaDe, tiposDeLazo, hastaAqui, lazosDe, conLoMio, anotar, quitarA,
  repartirCaras, ponerFilas, acomodar, RADIO, CELDA,
} from '../src/personajes-core.js';
import { esDelLibro, podar, buscarFuentes } from '../worker/arbol.js';
import worker, { INTENTS, cacheKey } from '../worker/index.js';

let pasaron = 0; let fallaron = 0;
const grupo = (n) => console.log(`\n${n}`);
function ok(nombre, condicion, detalle = '') {
  if (condicion) { pasaron++; console.log(`  ✓ ${nombre}`); }
  else { fallaron++; console.log(`  ✗ ${nombre}${detalle ? ' — ' + detalle : ''}`); }
}
const leer = (id) => JSON.parse(readFileSync(new URL(`../mapas/${id}.json`, import.meta.url)));

grupo('LOS MAPAS REVISADOS A MANO');
ok('cada mapa del índice tiene su archivo, y al revés',
  JSON.stringify(readdirSync(new URL('../mapas', import.meta.url)).sort())
    === JSON.stringify(MAPAS.map((m) => `${m.id}.json`).sort()));
for (const { id } of MAPAS) {
  const m = leer(id);
  const de = new Map(m.gente.map((p) => [p.id, p]));
  const mal = [];
  if (de.size !== m.gente.length) mal.push('id repetido');
  if (mapaDe({ title: m.titulo, author: m.autor }) !== id) mal.push('su propio título no lo encuentra');
  if (!m.fuentes.length || m.fuentes.some((f) => !f.url.startsWith('https://'))) mal.push('sin fuente');
  if (!m.gente.some((p) => p.prota)) mal.push('sin protagonista');
  for (const p of m.gente) {
    if (!(p.desde >= 0 && p.desde <= 100)) mal.push(`${p.id}: desde`);
    if (!['f', 'm', 'x'].includes(p.g)) mal.push(`${p.id}: g`);
    if (!p.quien) mal.push(`${p.id}: sin decir quién es`);
    if (Array.isArray(p.quien) && p.quien.some(([d], i) => d < p.desde && i)) mal.push(`${p.id}: texto antes que la persona`);
  }
  for (const l of m.lazos) {
    const n = `${l.a}–${l.b}`;
    if (!de.has(l.a) || !de.has(l.b) || l.a === l.b) { mal.push(`${n}: no existe`); continue; }
    if (typeof l.tipo === 'string' ? !tiposDeLazo().includes(l.tipo) : !(l.tipo.a && l.tipo.b && l.tipo.clase)) mal.push(`${n}: tipo`);
    if (l.desde < de.get(l.a).desde || l.desde < de.get(l.b).desde) mal.push(`${n}: se cuenta antes que la persona`);
  }
  for (const p of m.gente) {
    if (m.lazos.filter((l) => l.tipo === 'progenitor' && l.b === p.id).length > 2) mal.push(`${p.id}: más de dos padres`);
  }
  for (const c of repartirCaras(m.gente).values()) {
    if (!existsSync(new URL(`../img/arbol/caras/${c}.webp`, import.meta.url))) mal.push(`falta el retrato ${c}`);
  }
  ok(`${m.titulo}: ${m.gente.length} personas, ${m.lazos.length} lazos`, !mal.length, mal.join('; '));
}
ok('el «Frankenstein» de otro autor no trae este mapa', mapaDe({ title: 'Frankenstein', author: 'Dean Koontz' }) === null);
ok('un libro sin mapa da null', mapaDe({ title: 'Momo', author: 'Michael Ende' }) === null);

grupo('NADA ANTES DE TIEMPO');
const cien = leer('cien-anos-de-soledad');
for (const { id } of MAPAS) {
  const m = leer(id);
  const fuga = [0, 10, 25, 50, 75, 99].some((pct) => {
    const v = hastaAqui(m, pct);
    const antes = new Map(m.gente.map((p) => [p.id, p.desde]));
    return v.gente.some((p) => antes.get(p.id) > pct)
      || v.lazos.some((l) => l.desde > pct)
      || v.gente.some((p) => Array.isArray(p.quien));
  });
  ok(`${m.titulo}: a ningún porcentaje se adelanta`, !fuga);
}
const alEmpezar = JSON.stringify(hastaAqui(cien, 5));
ok('al empezar Cien años no se nombra a los de las últimas páginas',
  !alEmpezar.includes('Amaranta Úrsula') && !alEmpezar.includes('Babilonia'));
ok('dice cuántas cosas faltan, en total', hastaAqui(cien, 5).faltan > 10);
ok('al terminar no falta nada', hastaAqui(cien, 100).faltan === 0);

grupo('QUÉ ES CADA QUIEN');
const v100 = hastaAqui(cien, 100);
const dice = (de, otro) => lazosDe(v100, de).find((l) => l.otro.id === otro)?.dice;
ok('Úrsula es la mamá de Aureliano', dice('aureliano', 'ursula') === 'su mamá', dice('aureliano', 'ursula'));
ok('y Aureliano, su hijo', dice('ursula', 'aureliano') === 'su hijo', dice('ursula', 'aureliano'));
ok('los hermanos se deducen de los padres', /herman/.test(dice('aureliano', 'amaranta') || ''), dice('aureliano', 'amaranta'));

grupo('LO QUE CORRIGE QUIEN LEE');
let mio = anotar(null, { nombre: 'Doña Inventada', quien: 'La vecina', g: 'f', parentesco: 'amigo', con: 'ursula' }, 1);
ok('agregar a alguien lo pone en el árbol', conLoMio(cien, mio).gente.some((p) => p.nombre === 'Doña Inventada'));
ok('sin nombre no se guarda', anotar(null, { nombre: '  ' }) === null);
mio = quitarA(mio, 'pilar');
ok('quitar a alguien se lleva sus lazos', !hastaAqui(conLoMio(cien, mio), 100).lazos.some((l) => l.a === 'pilar' || l.b === 'pilar'));
ok('no hay listas dentro de listas: Firestore no las guarda',
  !Object.values(mio).some((x) => Array.isArray(x) && x.some(Array.isArray)));

grupo('LOS RETRATOS');
for (const { id } of MAPAS) {
  const m = leer(id);
  const c = [...repartirCaras(m.gente.filter((p) => p.g !== 'x' && !p.ser)).values()];
  if (new Set(c).size !== c.length) ok(`${m.titulo}: nadie comparte retrato`, false, `${c.length - new Set(c).size} repetidos`);
}
ok('un retrato no cambia al avanzar en el libro: se reparten sobre el árbol completo',
  repartirCaras(cien.gente).get('ursula') === repartirCaras(cien.gente).get('ursula'));

grupo('LAS FILAS DE UN ÁRBOL SIN ACOMODAR');
const suelta = ponerFilas(
  ['nieta', 'hija', 'abuela', 'padre', 'amiga', 'yerno', 'sola'].map((id) => ({ id })),
  [{ a: 'abuela', tipo: 'progenitor', b: 'hija' }, { a: 'hija', tipo: 'progenitor', b: 'nieta' },
    { a: 'padre', tipo: 'progenitor', b: 'nieta' }, { a: 'yerno', tipo: 'pareja', b: 'nieta' },
    { a: 'amiga', tipo: 'amigo', b: 'nieta' }]);
const fila = Object.fromEntries(suelta.map((p) => [p.id, p.fila]));
ok('la abuela, la hija y la nieta bajan una fila cada una', fila.abuela === 0 && fila.hija === 1 && fila.nieta === 2, JSON.stringify(fila));
ok('el papá va con la mamá, y la pareja al lado', fila.padre === 1 && fila.yerno === 2);
ok('quien no tiene lazos queda al final', fila.sola === 3);
const muchos = ponerFilas(Array.from({ length: 12 }, (_, i) => ({ id: `h${i}` })),
  Array.from({ length: 11 }, (_, i) => ({ a: 'h0', tipo: 'hermano', b: `h${i + 1}` })));
ok('doce hermanos se parten en filas que caben',
  Math.max(...[0, 1, 2].map((n) => muchos.filter((p) => p.fila === n).length)) <= 5);

grupo('EL DIBUJO');
for (const { id } of MAPAS) {
  const v = hastaAqui(leer(id), 100);
  const d = acomodar(v, 348);
  const fuera = [...d.sitio.values()].some((s) => s.x < CELDA / 2 - 1 || s.x > d.w - CELDA / 2 + 1 || s.y < RADIO || s.y > d.h);
  ok(`${leer(id).titulo}: todos dentro, ${Math.round(d.w / 88)} de ancho`, !fuera && d.w <= 6 * CELDA && !d.trazos.some((t) => /NaN|undefined/.test(t.d)));
}

grupo('LO QUE ARMA CLAUDE SE COMPRUEBA');
const relleno = ' Es una novela muy leída y comentada en todo el mundo.'.repeat(40);
const texto = 'La casa del faro es una novela de Marta Ríos publicada en 1950. Clara Montes es la madre de Elena Montes. '
  + 'Elena se casa con Tomás Rey al final de la obra. El capitán Bruno Paz es el mejor amigo de Tomás.' + relleno;
const art = { idioma: 'es', titulo: 'La casa del faro', texto };
ok('reconoce el artículo del libro', esDelLibro(art, 'La casa del faro', 'Marta Ríos'));
ok('el de otro autor no', !esDelLibro(art, 'La casa del faro', 'Virginia Woolf'));
ok('el de otro título tampoco', !esDelLibro(art, 'El faro del fin del mundo', 'Marta Ríos'));
ok('sin autor no se arriesga', !esDelLibro(art, 'La casa del faro', ''));
const P = (id, nombre, mas = {}) => ({ id, nombre, g: 'f', edad: 'a', grupo: 0, quien: 'Alguien.', desde: 0, ...mas });
const crudo = {
  grupos: ['Los Montes'],
  gente: [P('p1', 'Clara Montes'), P('p2', 'Elena Montes', { prota: true, desde: 40 }), P('p3', 'Tomás Rey', { g: 'm', desde: 'no sé' }),
    P('p4', 'Bruno Paz', { g: 'm', ser: 'unicornio' }), P('p5', 'Gertrudis Inventada')],
  lazos: [
    { a: 'p1', tipo: 'progenitor', b: 'p2', desde: 0, prueba: 'Clara Montes es la madre de Elena Montes' },
    { a: 'p2', tipo: 'pareja', b: 'p3', desde: 0, prueba: 'Elena se casa con Tomás Rey al final' },
    { a: 'p4', tipo: 'progenitor', b: 'p3', desde: 0, prueba: 'Bruno Paz es el padre secreto de Tomás' },
    { a: 'p4', tipo: 'verdugo', b: 'p1', desde: 0, prueba: 'es el mejor amigo de Tomás' },
    { a: 'p4', tipo: 'amigo', b: 'p3', desde: 25, prueba: 'es el mejor amigo de Tomás' },
    { a: 'p5', tipo: 'hermano', b: 'p1', desde: 0, prueba: 'Clara Montes es la madre de Elena Montes' },
  ],
};
const limpio = podar(crudo, [art]);
const par = (a, b) => limpio.lazos.find((l) => l.a === a && l.b === b);
ok('se cae quien no sale en el artículo', !limpio.gente.some((p) => p.id === 'p5'));
ok('se cae el lazo cuya frase no existe', limpio.lazos.filter((l) => l.a === 'p4').length === 1 && par('p4', 'p3').tipo === 'amigo');
ok('se queda lo que sí está escrito', par('p1', 'p2')?.tipo === 'progenitor');
ok('si no dice cuándo se sabe, se deja para el final', limpio.gente.find((p) => p.id === 'p3').desde === 100);
ok('un lazo nunca se cuenta antes que sus dos personas', par('p2', 'p3').desde === 100);
ok('el protagonista está desde el principio', limpio.gente.find((p) => p.id === 'p2').desde === 0);
ok('un ser que no existe no llega a la app', !limpio.gente.some((p) => p.ser));
ok('dos nombres juntos no prueban un parentesco', !podar({ ...crudo, lazos: [crudo.lazos[0],
  { a: 'p4', tipo: 'hermano', b: 'p3', desde: 0, prueba: 'Bruno Paz es el mejor amigo de Tomás' }] }, [art]).lazos.some((l) => l.a === 'p4'));
{
  /* Como vienen los artículos de verdad: una ficha por personaje, y el
     parentesco dicho en plural. */
  const ficha = { ...art, texto: `Novela de Marta Ríos.\nJo: Es la segunda de las hermanas.\nMeg: La mayor de las hermanas.\n`
    + `Señora March: La madre de las chicas. Cuida la casa.\nTomás: El mejor amigo de Jo.${relleno}` };
  const r = podar({ gente: [P('j', 'Jo', { prota: true }), P('m', 'Meg'), P('s', 'Señora March'), P('t', 'Tomás'), P('a', 'Ana')], lazos: [
    { a: 's', tipo: 'progenitor', b: 'j', desde: 0, prueba: 'La madre de las chicas' },
    { a: 's', tipo: 'progenitor', b: 'm', desde: 0, prueba: 'La madre de las chicas' },
    { a: 'm', tipo: 'hermano', b: 'j', desde: 0, prueba: 'La mayor de las hermanas' },
    { a: 't', tipo: 'amigo', b: 'j', desde: 0, prueba: 'El mejor amigo de Jo' },
    { a: 't', tipo: 'amigo', b: 'm', desde: 0, prueba: 'El mejor amigo de Jo' }] }, [ficha]);
  ok('«la madre de las chicas» vale para cada una', r.lazos.filter((l) => l.a === 's').length === 2, JSON.stringify(r.lazos));
  ok('un nombre de dos letras también cuenta', r.gente.some((p) => p.id === 'j'));
  ok('«Ana» no sale en «hermanas»', !r.gente.some((p) => p.id === 'a'));
  ok('una amistad pide que el párrafo nombre a los dos', r.lazos.filter((l) => l.a === 't').length === 1);
}
ok('la frase de prueba no sale del Worker', !JSON.stringify(limpio).includes('prueba'));
ok('sin gente suficiente, se dice que no se sabe', podar({ gente: crudo.gente.slice(0, 2), lazos: crudo.lazos }, [art]).desconocido === true);
ok('una respuesta sin forma tampoco revienta', podar({}, [art]).desconocido && podar({ gente: 'x', lazos: [null] }, [art]).desconocido);
ok('el árbol que vuelve ya trae sus filas', limpio.gente.every((p) => Number.isInteger(p.fila)));

/* Wikipedia de mentira: lo que importa es a quién se le cree. */
const red = globalThis.fetch;
const deMentira = (paginas) => async (url) => {
  const q = new URL(url).searchParams;
  const query = q.get('list')
    ? { search: paginas.map((p) => ({ title: p.title })) }
    : { pages: [paginas.find((p) => p.title === q.get('titles')) || {}] };
  return { ok: true, json: async () => ({ query }) };
};
globalThis.fetch = deMentira([{ title: 'La casa del faro (película)', extract: 'Película de Juan Pérez.' + relleno }, { title: 'La casa del faro', extract: texto }]);
ok('entre la película y el libro, escoge el libro',
  (await buscarFuentes('La casa del faro — Marta Ríos'))[0]?.titulo === 'La casa del faro');
globalThis.fetch = deMentira([{ title: 'La casa del faro (película)', extract: 'Película de Juan Pérez.' + relleno }]);
ok('sin artículo del libro no hay fuentes, y no se llama a nadie',
  (await buscarFuentes('La casa del faro — Marta Ríos')).length === 0);
globalThis.fetch = red;

grupo('EL GASTO');
ok('cada persona tiene un tope diario de árboles nuevos', INTENTS.family_tree.porDia === 5);
ok('y entre todos no se comen el mes', INTENTS.family_tree.parteDelMes <= 0.5);
ok('el resumen y el árbol del mismo libro no se pisan en la caché',
  cacheKey('Momo — Ende') !== cacheKey('Momo — Ende', INTENTS.family_tree.cacheable));
const stats = await (await worker.fetch(new Request('https://w.dev/stats'), {})).json();
ok('el Worker dice qué sabe hacer, para que la app no ofrezca de más', stats.encargos?.includes('family_tree'));

console.log(`\n${pasaron} pruebas pasaron, ${fallaron} fallaron.`);
process.exit(fallaron ? 1 : 0);
