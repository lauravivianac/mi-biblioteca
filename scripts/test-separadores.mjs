/* ─────────────────────────────────────────────────────────────
   PRUEBAS DE LOS SEPARADORES

     npm run test:separadores

   Lo que se prueba es lo que no se ve en la pantalla y se paga en
   papel: que la hoja quepa en Carta y en A4 dejando margen de
   impresora, que cada separador mida lo que se dice, y que el PDF
   escrito a mano sea un PDF bien formado.
   ───────────────────────────────────────────────────────────── */

import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  TEMATICAS, SEPARADORES, PAPELES, ANCHO_MM, ALTO_MM, POR_HOJA,
  findSeparador, deTematica, imagenDe, huecosDe, repartir, hacerPdf,
} from '../src/separadores-core.js';

let pasaron = 0;
let fallaron = 0;
const grupo = (n) => console.log(`\n${n}`);
function ok(nombre, condicion, detalle = '') {
  if (condicion) { pasaron++; console.log(`  ✓ ${nombre}`); }
  else { fallaron++; console.log(`  ✗ ${nombre}${detalle ? ' — ' + detalle : ''}`); }
}
const igual = (nombre, a, b) =>
  ok(nombre, JSON.stringify(a) === JSON.stringify(b), `dio ${JSON.stringify(a)}, se esperaba ${JSON.stringify(b)}`);

grupo('LA COLECCIÓN');
igual('cada id es único', new Set(SEPARADORES.map((s) => s.id)).size, SEPARADORES.length);
ok('cuatro por temática', TEMATICAS.every((t) => deTematica(t.id).length === 4));
const raiz = fileURLToPath(new URL('..', import.meta.url));
const faltan = SEPARADORES.flatMap((s) => [imagenDe(s.id), imagenDe(s.id, { mini: true })]).filter((r) => !existsSync(raiz + r));
igual('todos tienen su lámina, grande y pequeña', faltan, []);
igual('un id que no existe no es un separador', findSeparador('nada-9'), null);
igual('ni la ausencia de uno', findSeparador(undefined), null);

grupo('LA HOJA');
for (const [id, p] of Object.entries(PAPELES)) {
  const h = huecosDe(id);
  igual(`${p.name}: ocho sitios`, h.length, POR_HOJA);
  ok(`${p.name}: 6 mm de margen por los cuatro lados`, h.every((s) =>
    s.x >= 6 && s.y >= 6 && s.x + ANCHO_MM <= p.ancho - 6 && s.y + ALTO_MM <= p.alto - 6));
  ok(`${p.name}: ninguno pisa a otro`, h.every((a, i) => h.every((b, j) => i === j
    || Math.abs(a.x - b.x) >= ANCHO_MM || Math.abs(a.y - b.y) >= ALTO_MM)));
}
igual('sin elegidos no hay hoja', repartir([]), []);
igual('uno solo la llena', repartir(['a']), [Array(8).fill('a')]);
igual('tres se repiten en orden', repartir(['a', 'b', 'c']), [['a', 'b', 'c', 'a', 'b', 'c', 'a', 'b']]);
igual('nueve son dos hojas', repartir([...'abcdefghi']).map((h) => h.length), [8, 8]);

grupo('EL PDF');
const foto = { jpg: Uint8Array.from([0xFF, 0xD8, 0xFF, 0xD9]), ancho: 552, alto: 1512 };
const ids = deTematica('mar');
const pdf = hacerPdf(ids, 'carta', Object.fromEntries(ids.map((i) => [i, foto])));
const txt = Buffer.from(pdf).toString('latin1');
ok('empieza y termina como un PDF', txt.startsWith('%PDF-1.4') && txt.trimEnd().endsWith('%%EOF'));
ok('la página mide Carta: 612 × 792 puntos', txt.includes('/MediaBox [0 0 612 792]'));
ok('y pide que no la encojan', txt.includes('/PrintScaling /None'));
const [, w, h] = /q ([\d.]+) 0 0 ([\d.]+) /.exec(txt);
ok('cada separador mide 46 × 126 mm', Math.abs(w / 72 * 25.4 - ANCHO_MM) < .01 && Math.abs(h / 72 * 25.4 - ALTO_MM) < .01);
igual('ocho láminas puestas', txt.match(/ Do Q/g).length, 8);
const inicio = Number(/startxref\n(\d+)/.exec(txt)[1]);
const filas = [...txt.slice(inicio).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
ok('el índice apunta a cada objeto', txt.startsWith('xref', inicio) && filas.every((d, i) => txt.startsWith(`${i + 1} 0 obj`, d)));

console.log(`\n${pasaron} pasaron, ${fallaron} fallaron\n`);
process.exit(fallaron ? 1 : 0);
