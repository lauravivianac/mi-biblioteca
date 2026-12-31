/* LA REPISA. Para ejecutarlo: npm run test:repisa

   Lo que se comprueba es que se porte como un mueble: que nada se
   atraviese, que nada flote, y que lo que se publica sea solo lo que
   hace falta para dibujarla. */

import {
  ANCHO, ALTO, ADORNOS, MADERAS, CAMPOS_MUEBLE, soltar, asentar, primerHueco, enSuSitio,
  medidasLibro, caraDe, huella, girar, inclinar, idAdorno, adornoDe, adornoDeLogro,
  limpiarPostits, paletaDe, proponerPostits, mueblePublico, leerMueble,
} from '../src/repisa-core.js';
import { readFileSync, existsSync } from 'node:fs';

let malas = 0; let buenas = 0;
const ok = (que, bien) => {
  if (bien) { buenas += 1; console.log('  ✓ ' + que); } else { malas += 1; console.error('  ✗ ' + que); }
};
const grupo = (t) => console.log('\n' + t);
const de = (r, id) => r.find((i) => i.id === id);

/* Nada se atraviesa, nada flota, nada se sale. */
function sana(items) {
  for (const a of items) {
    if (a.x < -0.11 || a.x + a.w > ANCHO + 0.11 || a.y < 0 || a.y + a.h > ALTO + 0.6) return false;
    const suelo = a.y === 0 || items.some((b) => b !== a && b.balda === a.balda
      && Math.abs(b.y + b.h - a.y) < 0.2 && b.x < a.x + a.w && a.x < b.x + b.w);
    if (!suelo) return false;
    for (const b of items) {
      if (a === b || a.balda !== b.balda) continue;
      const enX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const enY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (enX > 1.2 && enY > 0.2) return false;
    }
  }
  return true;
}

grupo('SOLTAR');
const A = { id: 'a', balda: 0, x: 0, y: 0, w: 20, h: 110 };
const B = { id: 'b', balda: 0, x: 20, y: 0, w: 20, h: 110 };
let r = soltar([A, B], { id: 'c', balda: 0, x: 12, y: 0, w: 16, h: 100 });
ok('entra entre dos y los aparta', sana(r) && de(r, 'c').x > de(r, 'a').x && de(r, 'c').x < de(r, 'b').x);
r = soltar([A], { id: 'c', balda: 0, x: 200, y: 60, w: 20, h: 100 });
ok('suelto en el aire, cae a la tabla', de(r, 'c').y === 0);
r = soltar([], { id: 'c', balda: 0, x: 295, y: 0, w: 20, h: 100 });
ok('contra la pared no se sale', de(r, 'c').x + 20 === ANCHO);

const pila = [
  { id: 'p1', balda: 0, x: 50, y: 0, w: 110, h: 20 },
  { id: 'p2', balda: 0, x: 50, y: 20, w: 110, h: 25 },
];
r = soltar(pila, { id: 'c', balda: 0, x: 60, y: 48, w: 110, h: 18 });
ok('acostado encima de una pila, se apila', de(r, 'c').y === 45);
r = soltar(r, { ...de(r, 'p1'), balda: 1, x: 0, y: 0 });
ok('si quitas el de abajo, los demás bajan', de(r, 'p2').y === 0 && de(r, 'c').y === 25 && sana(r));
r = soltar(pila, { id: 'c', balda: 0, x: 60, y: 46, w: 20, h: 115 });
ok('de pie sobre la pila no cabe: va al lado', r && de(r, 'c').y === 0 && sana(r));

const llena = Array.from({ length: 10 }, (_, i) => ({ id: 'l' + i, balda: 0, x: i * 30, y: 0, w: 30, h: 110 }));
ok('en una balda llena dice que no', soltar(llena, { id: 'c', balda: 0, x: 40, y: 0, w: 20, h: 100 }) === null);
ok('y no toca lo que había', llena.every((i, n) => i.x === n * 30));
r = soltar(llena, { id: 'c', balda: 0, x: 40, y: 112, w: 100, h: 20 });
ok('pero acostado encima de todos sí', de(r, 'c').y === 110);

/* Mil movimientos al azar: es la prueba que encuentra lo que no se me
   ocurrió escribir arriba. Azar con semilla, para poder repetirlo. */
let s = 42;
const azar = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return (s / 2147483648) * n; };
let cosas = []; let enfermas = 0; let puestas = 0;
for (let n = 0; n < 3000; n += 1) {
  const id = 'z' + Math.floor(azar(34));
  const [w, h] = azar(1) < 0.5 ? [10 + azar(40), 90 + azar(38)] : [90 + azar(38), 10 + azar(40)];
  const sale = soltar(cosas, { id, balda: Math.floor(azar(3)), x: azar(ANCHO), y: azar(ALTO), w: Math.round(w), h: Math.round(h) });
  if (!sale) continue;
  puestas += 1; cosas = sale;
  if (![0, 1, 2].every((b) => sana(cosas.filter((i) => i.balda === b)))) enfermas += 1;
}
ok(`3000 movimientos al azar (${puestas} cupieron) y nada se atraviesa ni flota`, enfermas === 0 && puestas > 300);
ok('no se pierde ni se repite ninguno', new Set(cosas.map((i) => i.id)).size === cosas.length);
ok('asentar dos veces da lo mismo', JSON.stringify(asentar(asentar(pila))) === JSON.stringify(asentar(pila)));

grupo('HUECOS Y MEDIDAS');
ok('el primer hueco es el del principio', primerHueco([], { w: 20 }, 3).x === 0);
ok('salta a la siguiente balda si no cabe', primerHueco(llena, { w: 20 }, 3).balda === 1);
ok('y avisa si no hay ninguno', primerHueco(llena, { w: 20 }, 1) === null);
const gordo = medidasLibro({ id: 'x', pages: '~900' }); const flaco = medidasLibro({ id: 'x', pages: '~90' });
ok('un tomo de 900 es más gordo que uno de 90', gordo.grueso > flaco.grueso * 2);
ok('sin páginas no revienta', medidasLibro({ id: 'x', pages: '—' }).grueso > 0);
ok('con foto manda la foto', medidasLibro({ id: 'x' }, { frente: 0.8 }).ancho > medidasLibro({ id: 'x' }, { frente: 0.6 }).ancho);
let caben = true;
for (let i = 0; i < 300; i += 1) {
  const m = medidasLibro({ id: 'k' + i, pages: String(i * 7) }, i % 2 ? { frente: 1.4, lomo: 0.9 } : null);
  for (const cara of ['lomo', 'frente', 'atras']) {
    for (const ang of [0, 9, -9, 90, 99, 180, 270]) {
      const g = huella(caraDe(m, cara), ang);
      if (g.h > ALTO || g.w > ANCHO) caben = false;
    }
  }
}
ok('cualquier libro cabe en cualquier postura', caben);
ok('cuatro giros y vuelve al principio', girar(girar(girar(girar(0)))) === 0);
ok('recostado, del otro lado y derecho', inclinar(0) === 9 && inclinar(9) === -9 && inclinar(-9) === 0 && inclinar(90) === 99);

const engorda = [{ ...A, w: 32 }, B, { id: 'c', balda: 0, x: 40, y: 0, w: 255, h: 20 }];
const otra = enSuSitio(engorda, 1);
ok('si un libro engorda por fuera, todo se vuelve a acomodar', otra.items.length === 3
  && [0, 1].every((b) => sana(otra.items.filter((i) => i.balda === b))));
ok('y si todo cabía, nada se mueve', JSON.stringify(enSuSitio(pila, 1).items) === JSON.stringify(pila));

grupo('ADORNOS');
const logros = readFileSync(new URL('../src/achievements.js', import.meta.url), 'utf8');
ok('cada premio cuelga de un logro que existe', ADORNOS.every((a) => a.logro === null || logros.includes(`id: '${a.logro}'`)));
const hay = (n) => existsSync(new URL(`../img/repisa/${n}.webp`, import.meta.url));
ok('y cada uno tiene su dibujo', ADORNOS.every((a) => hay(a.id)));
ok('y cada madera el suyo', MADERAS.every((m) => ['hueco', 'cornisa', 'zocalo'].every((p) => hay(`${p}-${m.id}`))));
ok('y cada una de las ocho telas', [1, 2, 3, 4, 5, 6, 7, 8].every((n) => hay(`lomo-${n}`) && hay(`tapa-${n}`)));
ok('la vela se gana con el tomo de 500', adornoDeLogro('tomo-500').id === 'vela');
ok('la plantita, haciendo una amistad', adornoDeLogro('primera-amistad').id === 'planta');
ok('un adorno no se confunde con un libro', adornoDe(idAdorno('vela')).id === 'vela' && adornoDe('seed-3') === null);
ok('están las cuatro maderas', ['rosa', 'azul', 'clara', 'oscura'].every((m) => MADERAS.some((x) => x.id === m)));

grupo('POST-ITS');
const pinta = (...cs) => cs.flatMap(([r1, g1, b1, n]) => Array.from({ length: n }, () => [r1, g1, b1, 255]).flat());
const esAzul = (hex) => parseInt(hex.slice(5, 7), 16) > parseInt(hex.slice(1, 3), 16);
const azul = paletaDe(pinta([20, 40, 140, 100]));
ok('portada azul, post-its azules', azul.length === 5 && azul.slice(0, 3).every(esAzul));
ok('y no salen repetidos aunque solo haya un tono', new Set(proponerPostits(azul).map((p) => p.color)).size === 3);
const dos = paletaDe(pinta([200, 30, 60, 100], [30, 160, 90, 80]));
ok('con dos tonos, salen los dos', !esAzul(dos[0]) && dos[0] !== dos[1]);
ok('en blanco y negro también propone', paletaDe(pinta([0, 0, 0, 50], [255, 255, 255, 50])).length >= 3);
ok('sin píxeles no revienta', paletaDe([]).length >= 3);
ok('empieza con frases, momentos y descripciones', proponerPostits(azul).map((p) => p.uso).join() === 'Frases,Momentos especiales,Descripciones');
ok('un color que no es color no pasa', limpiarPostits([{ color: 'red;background:url(x)', uso: 'a' }, { color: '#AABBCC', uso: 'b' }]).length === 1);
ok('y lo que no es lista, tampoco', limpiarPostits(undefined).length === 0 && limpiarPostits('x').length === 0);

grupo('LO QUE SE PUBLICA');
const doc = mueblePublico({
  uid: 'u1', repisa: { madera: 'rosa', baldas: 4, secreto: 1 }, at: 1,
  cosas: [
    { id: 'b1', balda: 0, x: 1, y: 0, cara: 'lomo', libro: { id: 'b1', title: 'T', author: 'A', review: 'privada', pages: '100' },
      fotos: { lomo: 0.2, frente: 0.7, v: 9 }, cover: 'data:image/jpeg;base64,AAAA', status: 'read', postits: [{ color: '#aabbcc', uso: 'Frases' }] },
    { id: 'b2', balda: 0, x: 40, y: 0, cara: 'atras', libro: { id: 'b2', title: 'U', author: 'B' }, fotos: { frente: 0.7, v: 9 }, cover: 'https://covers.openlibrary.org/b/id/1-M.jpg' },
    { id: idAdorno('vela'), balda: 1, x: 0, y: 0 },
  ],
});
ok('solo los campos declarados', Object.keys(doc).every((k) => CAMPOS_MUEBLE.includes(k)));
ok('ni reseñas ni estado', !JSON.stringify(doc).includes('privada') && !JSON.stringify(doc).includes('"read"'));
ok('una foto guardada como portada no sale', !JSON.stringify(doc).includes('data:image'));
ok('dice qué foto se ve, y solo si la cara que se ve tiene foto', doc.items[0].foto === 'lomo:9' && doc.items[1].foto === '');
ok('los post-its van con su libro', doc.items[0].postits[0].uso === 'Frases');
ok('sin cuenta no hay nada que publicar', mueblePublico({}) === null);

grupo('LEER LA DE OTRA PERSONA');
const vuelta = leerMueble(JSON.parse(JSON.stringify(doc)));
ok('lo publicado se lee igual', vuelta.items.length === 3 && vuelta.madera === 'rosa' && vuelta.items[0].title === 'T');
ok('y con el tamaño que tenía', vuelta.items[0].h === medidasLibro({ id: 'b1' }).alto);
const mala = leerMueble({
  madera: '"><script>', baldas: 1e9,
  items: [null, { id: 'x', tela: '1);background:url(//malo)', cara: '"><img', cover: 'javascript:alert(1)', x: 'NaN', ang: 'x', postits: 'no' }],
});
ok('lo que no tiene la forma buena no pasa', mala.madera === 'clara' && mala.baldas === 12 && mala.items.length === 1
  && mala.items[0].tela === 1 && mala.items[0].cara === 'lomo' && mala.items[0].cover === '' && mala.items[0].ang === 0);
ok('sin documento no revienta', leerMueble(null) === null && leerMueble({}) === null);

console.log(`\n${buenas} bien, ${malas} mal`);
process.exit(malas ? 1 : 0);
