/* ─────────────────────────────────────────────────────────────
   PRUEBAS DE LOS GRUPOS DE LECTURA

     npm run test:grupos

   Lo que más importa es a quién se le tapa qué: si falla, o se le cuenta
   el final a alguien, o nadie puede leer nada. Quién entra y quién no
   está en `npm run test:rules`, que es donde se decide.
   ───────────────────────────────────────────────────────────── */

import {
  grupoDoc, datosDeGrupo, aPorcentaje, avanceDoc, mensajeDoc, avancesDe, miPct, tapado,
  filasDePersonas, diasPara, ritmoTexto, buscarGrupos, siguienteDuena, personasTexto,
} from '../src/grupos-core.js';

let pasaron = 0;
let fallaron = 0;
const seccion = (n) => console.log(`\n${n}`);
function ok(nombre, condicion, detalle = '') {
  if (condicion) { pasaron++; console.log(`  ✓ ${nombre}`); }
  else { fallaron++; console.log(`  ✗ ${nombre}${detalle ? ' — ' + detalle : ''}`); }
}
const igual = (nombre, a, b) =>
  ok(nombre, JSON.stringify(a) === JSON.stringify(b), `dio ${JSON.stringify(a)}, se esperaba ${JSON.stringify(b)}`);

const momo = { title: 'Momo', author: 'Michael Ende', pages: 300, cover: '' };

seccion('CREAR');
{
  const r = grupoDoc({ duena: 'ana', nombre: '  Club   de los jueves ', libro: momo });
  ok('se crea con quien lo crea dentro', r.ok && r.grupo.miembros.join() === 'ana' && r.grupo.duena === 'ana');
  ok('el nombre se limpia', r.grupo.nombre === 'Club de los jueves');
  ok('cerrado mientras no se diga lo contrario', r.grupo.abierto === false);
  ok('un «casi sí» no lo abre', grupoDoc({ duena: 'ana', nombre: 'Club', libro: momo, abierto: 'si' }).grupo.abierto === false);
  ok('sin nombre, no', !grupoDoc({ duena: 'ana', nombre: 'a', libro: momo }).ok);
  ok('sin libro, no', !grupoDoc({ duena: 'ana', nombre: 'Club', libro: { title: ' ' } }).ok);
  ok('sin sesión, no', !grupoDoc({ nombre: 'Club', libro: momo }).ok);
  ok('un insulto en el nombre no pasa', !datosDeGrupo({ nombre: 'Ana idiota', libro: momo }).ok);
  ok('ni en la descripción', !datosDeGrupo({ nombre: 'Club', descripcion: 'Bea es idiota', libro: momo }).ok);
  ok('cambiar el grupo no puede abrirlo', !('abierto' in datosDeGrupo({ nombre: 'Club', libro: momo, abierto: true }).datos));
  ok('una portada que no es https se descarta',
    datosDeGrupo({ nombre: 'Club', libro: { ...momo, cover: 'javascript:alert(1)' } }).datos.libro.cover === '');
  ok('una fecha rara se descarta', datosDeGrupo({ nombre: 'Club', libro: momo, meta: 'mañana' }).datos.meta === '');
}

seccion('POR DÓNDE VOY');
ok('de página a porcentaje', aPorcentaje('150', 300) === 50);
ok('sin páginas, lo escrito es el porcentaje', aPorcentaje('40', 0) === 40);
ok('nunca más de 100', aPorcentaje('900', 300) === 100);
ok('ni menos de 0', aPorcentaje('-5', 300) === 0);
ok('vacío es 0', aPorcentaje('', 300) === 0);
ok('la página se topa en la última', avanceDoc({ uid: 'ana', libro: momo, valor: '999' }).page === 300);

seccion('LO QUE SE TAPA');
{
  const m = { uid: 'bea', libro: 'momo', pct: 60 };
  ok('a quien va más atrás, sí', tapado(m, { libro: momo, pct: 40, yo: 'ana' }));
  ok('a quien va igual, no', !tapado(m, { libro: momo, pct: 60, yo: 'ana' }));
  ok('a quien ya terminó, no', !tapado(m, { libro: momo, pct: 100, yo: 'ana' }));
  ok('lo mío nunca', !tapado(m, { libro: momo, pct: 0, yo: 'bea' }));
  ok('lo del libro anterior, no', !tapado(m, { libro: { title: 'Matilda' }, pct: 0, yo: 'ana' }));
  ok('un insulto no se publica', !mensajeDoc({ uid: 'ana', texto: 'eres idiota', libro: momo }).ok);
  ok('un vacío tampoco', !mensajeDoc({ uid: 'ana', texto: '  ', libro: momo }).ok);
  ok('un mensaje lleva por dónde iba', mensajeDoc({ uid: 'ana', texto: 'qué bueno', libro: momo, pct: 33 }).mensaje.pct === 33);
}

seccion('CÓMO VAMOS');
{
  const grupo = { duena: 'ana', miembros: ['ana', 'bea', 'cris', 'dani'], libro: momo };
  const avances = [
    { uid: 'bea', name: 'Bea', libro: 'momo', pct: 80 },
    { uid: 'cris', name: 'Cris', libro: 'matilda', pct: 100 },
  ];
  ok('los avances del libro anterior no cuentan', avancesDe(momo, avances).length === 1);
  ok('sin avance, voy en 0', miPct(momo, avances, 'ana') === 0);
  const filas = filasDePersonas({ grupo, avances, yo: 'ana', ocultos: ['dani'] });
  igual('yo primero, luego quien va más adelante', filas.map((f) => f.uid), ['ana', 'bea', 'cris']);
  ok('a quien bloqueé no la veo', !filas.some((f) => f.uid === 'dani'));
  ok('de quien no se sabe el nombre, «Alguien»', filas[0].name === 'Alguien');
}

seccion('LA FECHA');
{
  const hoy = new Date(2027, 0, 1, 22, 0);
  ok('faltan 30 días aunque sea de noche', diasPara('2027-01-31', hoy) === 30);
  ok('sin fecha, null', diasPara('', hoy) === null);
  igual('dice cuánto toca al día', ritmoTexto({ libro: momo, meta: '2027-01-31', pct: 50 }, hoy),
    'La idea es terminarlo el 31 de enero. Te quedan 150 páginas, unas 5 al día.');
  ok('si ya pasó, no regaña', ritmoTexto({ libro: momo, meta: '2026-12-01', pct: 50 }, hoy).includes('a su ritmo'));
  ok('el mismo día no divide entre cero', ritmoTexto({ libro: momo, meta: '2027-01-01', pct: 90 }, hoy).includes('30 al día'));
}

seccion('BUSCAR Y HEREDAR');
{
  const gs = [{ nombre: 'Jueves', libro: momo }, { nombre: 'Terror', libro: { title: 'Drácula', author: 'Stoker' } }];
  ok('por autor', buscarGrupos(gs, 'ende').length === 1);
  ok('por nombre', buscarGrupos(gs, 'TERROR').length === 1);
  ok('sin texto, todos', buscarGrupos(gs, ' ').length === 2);
  ok('si se va quien lo lleva, le queda a quien más tiempo lleva',
    siguienteDuena({ duena: 'ana', miembros: ['ana', 'bea', 'cris'] }, 'ana') === 'bea');
  ok('si se va otra, no cambia', siguienteDuena({ duena: 'ana', miembros: ['ana', 'bea'] }, 'bea') === 'ana');
  ok('una sola persona, en singular', personasTexto(1) === '1 persona');
}

console.log(`\n${pasaron} pruebas pasaron, ${fallaron} fallaron.\n`);
process.exit(fallaron ? 1 : 0);
