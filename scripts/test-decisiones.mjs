/* ─────────────────────────────────────────────────────────────
   LO QUE LE CONTESTAS A LA MASCOTA, ¿SE GUARDA?

     npm run test:decisiones

   POR QUÉ EXISTE:

     «Ya le dije a Rita que lo dejó, pero queda en mi biblioteca. No se
      guarda mi decisión y sigue preguntando lo mismo, y no habilita el
      chat. Como que esas acciones no se están guardando.»

   Y no se guardaban. Dos de las tres respuestas no hacían nada útil, y
   el motivo es una confusión entre dos campos que se parecen:

     · `pinnedMonth` es la CHINCHETA: dice si el generador del plan
       puede mover el libro de mes.
     · `month` / `year` son el MES.

   Quien decide si un libro está atrasado es `stalledBooks`, y mira el
   MES. Así que quitar la chincheta —que es lo único que hacían «más
   adelante» y «traerlo a este mes»— no sacaba el libro de la lista de
   atrasados. Para el plan seguía siendo el libro de agosto, y al día
   siguiente la mascota volvía a preguntar exactamente lo mismo.

   ── Y POR ESO TAMPOCO SE PODÍA HABLAR CON ELLA ──────────────

   Con el ánimo en «rescatando» o «preguntando», tocar a la mascota
   abre la hoja de la pregunta y NUNCA el chat (ver `screens.js`). O
   sea que el mismo fallo cerraba las dos puertas: la mascota se
   quedaba clavada preguntando, y el chat quedaba detrás de una
   pregunta que no había forma de contestar para siempre.

   ── LA PARTE QUE SOLO SE VE RECARGANDO ──────────────────────

   Borrar el mes en memoria no basta. Los libros de la semilla traen su
   mes escrito en el código, así que al recargar la app vuelve solo — y
   con él vuelve la pregunta. Por eso la decisión se guarda como una
   MARCA (`sinPlan`) y se vuelve a aplicar al cargar. Aquí se comprueba
   simulando esa recarga.
   ───────────────────────────────────────────────────────────── */

/* Un DOM y un almacén de mentira, para poder importar la app de verdad
   al final. Igual que en test:seguir. */
const almacen = new Map();
globalThis.localStorage = {
  getItem: (k) => (almacen.has(k) ? almacen.get(k) : null),
  setItem: (k, v) => almacen.set(k, String(v)),
  removeItem: (k) => almacen.delete(k), clear: () => almacen.clear(),
};
globalThis.location = { hostname: 'localhost', href: 'http://localhost/', origin: 'http://localhost' };
globalThis.window = { addEventListener() {}, removeEventListener() {}, location: globalThis.location };
globalThis.document = {
  visibilityState: 'visible', addEventListener() {},
  getElementById: () => null, querySelectorAll: () => [], querySelector: () => null,
};

const { stalledBooks } = await import('../src/plan-core.js');
const { estadoMascota } = await import('../src/pet-core.js');

let pasaron = 0;
let fallaron = 0;
const grupo = (n) => console.log(`\n${n}`);
const ok = (nombre, condicion, detalle = '') => {
  if (condicion) { pasaron += 1; console.log(`  ✓ ${nombre}`); }
  else { fallaron += 1; console.log(`  ✗ ${nombre}${detalle ? ` — ${detalle}` : ''}`); }
};

const HOY = new Date('2026-09-08T12:00:00Z');

/* «Mi Historia», apartado desde agosto: el de la pantalla de Laura. */
const SEMILLA = { id: 'mi-historia', title: 'Mi Historia', year: 2026, month: 'Agosto', pages: '426' };

/**
 * Una app de mentira con un libro y su entrada.
 *
 * `recargar()` es la pieza que importa: rehace el libro DESDE LA
 * SEMILLA —como hace la app al arrancar— y le vuelve a aplicar la
 * entrada guardada. Si una decisión solo vive en memoria, ahí se
 * pierde.
 */
function app(entrada = { status: 'pending' }) {
  const estado = { libro: { ...SEMILLA }, entrada: { ...entrada } };

  /* La misma lógica que `applyPlannedMonths` en store.js. */
  const aplicar = () => {
    const { libro, entrada: e } = estado;
    if (e.sinPlan) { libro.month = ''; libro.year = null; return; }
    if (e.plannedMonth) libro.month = e.plannedMonth;
    if (e.plannedYear) libro.year = e.plannedYear;
  };

  return {
    estado,
    recargar() { estado.libro = { ...SEMILLA }; aplicar(); },

    /* Las tres respuestas, tal y como las escribe petask.js. */
    quitarDelPlan() {
      estado.libro.year = null;
      estado.libro.month = '';
      Object.assign(estado.entrada, {
        plannedYear: null, plannedMonth: null, pinnedMonth: null, sinPlan: true,
      });
    },
    placeInMonth(year, month) {
      estado.libro.year = year;
      estado.libro.month = month;
      Object.assign(estado.entrada, {
        plannedYear: year, plannedMonth: month, pinnedMonth: month, sinPlan: false,
      });
    },
    set(patch) { Object.assign(estado.entrada, patch); },

    /* Y lo que sale por pantalla. */
    mirar() {
      const ctx = {
        books: [estado.libro],
        statusOf: () => estado.entrada.status,
        pagesRead: () => estado.entrada.page || 0,
      };
      const atrasados = stalledBooks(ctx, HOY);
      const e = estadoMascota([{
        id: estado.libro.id,
        title: estado.libro.title,
        total: 426,
        page: estado.entrada.page || 0,
        status: estado.entrada.status,
        pct: 0,
        lastReadAt: estado.entrada.lastReadAt || 0,
        finishedAt: 0,
        mes: estado.libro.month || '',
        atrasadoMeses: atrasados.find((b) => b.id === estado.libro.id)?.monthsLate || 0,
        aplazado: false,
      }], HOY.getTime());
      return { atrasado: atrasados.length > 0, mood: e.mood };
    },
  };
}

/* Con el ánimo así, tocar a la mascota abre la pregunta. Ya NO deja
   sin chat: la hoja tiene su propia puerta —ver el último grupo— pero
   el ánimo sigue decidiendo qué se abre al tocarla. */
const clavada = (mood) => mood === 'rescatando' || mood === 'preguntando';

/* ── DE PARTIDA ──────────────────────────────────────────────── */

grupo('EL LIBRO DE AGOSTO, EN SEPTIEMBRE');

const antes = app().mirar();
ok('está atrasado, y con razón', antes.atrasado);
ok('y la mascota pregunta por él', antes.mood === 'rescatando', antes.mood);
ok('así que tocarla abre la pregunta, no el chat', clavada(antes.mood));

/* ── «MÁS ADELANTE» ──────────────────────────────────────────── */

grupo('«LO DEJO ESPERANDO, SIN FECHA»');

const a = app();
a.quitarDelPlan();
a.set({ status: 'pending' });
const tras = a.mirar();

ok('DEJA DE ESTAR ATRASADO', !tras.atrasado);
ok('y la mascota deja de preguntar por él', tras.mood !== 'rescatando', tras.mood);
ok('con lo que el chat vuelve a abrirse al tocarla', !clavada(tras.mood));
ok('el libro sigue en la biblioteca, que es lo que se prometió',
  a.estado.entrada.status === 'pending');
ok('y sin fecha, como dice el mensaje',
  !a.estado.libro.month && !a.estado.libro.year);

/* LA PARTE QUE SOLO SE VE RECARGANDO. */
a.recargar();
const trasRecargar = a.mirar();
ok('Y AL RECARGAR LA APP SIGUE SIN ESTAR ATRASADO',
  !trasRecargar.atrasado,
  'el mes de los libros de la semilla vive en el código y vuelve solo');
ok('la mascota tampoco vuelve a preguntar', trasRecargar.mood !== 'rescatando');

/* ── «TRAERLO A ESTE MES» ────────────────────────────────────── */

grupo('«TRAERLO A ESTE MES»');

const b = app();
b.placeInMonth(2026, 'Septiembre');
b.set({ status: 'reading', startedAt: HOY.getTime() });
const rescatado = b.mirar();

ok('el libro pasa de verdad al mes en curso',
  b.estado.libro.month === 'Septiembre' && b.estado.libro.year === 2026);
ok('YA NO ESTÁ ATRASADO', !rescatado.atrasado,
  'rescatarlo y que siga atrasado es no haberlo rescatado');
ok('y no se vuelve a preguntar por él', rescatado.mood !== 'rescatando', rescatado.mood);

b.recargar();
ok('al recargar sigue en septiembre',
  b.estado.libro.month === 'Septiembre' && !b.mirar().atrasado);

/* ── «LO DEJO» ───────────────────────────────────────────────── */

grupo('«LO DEJO»');

const c = app();
c.quitarDelPlan();
c.set({ status: 'abandoned' });
ok('sale de los atrasados', !c.mirar().atrasado);
ok('y sigue en la biblioteca, como dice el mensaje',
  c.estado.entrada.status === 'abandoned');

/* Y si algún día vuelve, que no vuelva siendo el libro atrasado de
   agosto: eso sería la peor bienvenida posible. */
c.set({ status: 'pending' });
c.recargar();
ok('AL RETOMARLO NO VUELVE ATRASADO DE AGOSTO', !c.mirar().atrasado);

/* ── LO QUE SEPARA LAS DOS COSAS ─────────────────────────────── */

grupo('LA CHINCHETA NO ES EL MES');

/* Esto es exactamente lo que hacía el código roto: quitar solo la
   chincheta. Se deja escrito como prueba para que, si alguien vuelve a
   confundirlas, esta línea explique por qué no vale. */
const d = app();
d.set({ status: 'pending', pinnedMonth: null });
ok('quitar solo la chincheta NO saca al libro de los atrasados',
  d.mirar().atrasado,
  'y por eso «más adelante» no servía de nada');
ok('quitarle el mes, sí', (() => { d.quitarDelPlan(); return !d.mirar().atrasado; })());

/* ── Y AHORA CON LA APP DE VERDAD ────────────────────────────

   Todo lo de arriba usa una COPIA de lo que hace `applyPlannedMonths`
   en store.js, y una copia enseña lo que uno cree que escribió, no lo
   que escribió — ya pasó una vez en este repo con una prueba visual.
   Así que la parte que de verdad importa —que la decisión sobreviva a
   recargar— se comprueba contra el módulo de verdad. */

grupo('CONTRA EL STORE DE VERDAD');

const store = await import('../src/store.js');
const gaps = await import('../src/gaps.js');

/* Una cuenta de las de antes: las nuevas empiezan sin libros. */
localStorage.setItem('bib:uid-prueba:settings', JSON.stringify({ onboarded: true }));
await store.loadStore('uid-prueba');

/* Un libro de la semilla con mes en el pasado, que es el caso. */
const ESTE_ANIO = new Date().getFullYear();
const candidato = store.allBooks().find((b) => b.month && b.year && b.year <= ESTE_ANIO);
ok('hay un libro de la semilla con mes asignado', Boolean(candidato),
  'sin eso no se puede comprobar nada de esto');

if (candidato) {
  const mesOriginal = candidato.month;
  gaps.quitarDelPlan(candidato.id);
  ok('quitarDelPlan le quita el mes al libro',
    !store.findBook(candidato.id).month,
    `sigue en ${store.findBook(candidato.id).month}`);
  ok('y lo deja escrito en la entrada como decisión',
    store.entry(candidato.id).sinPlan === true);

  /* LA RECARGA DE VERDAD: `loadStore` rehace los libros desde la
     semilla y vuelve a aplicar las entradas. */
  await store.loadStore('uid-prueba');
  ok('Y AL RECARGAR NO LE VUELVE EL MES DE LA SEMILLA',
    !store.findBook(candidato.id).month,
    `volvió a ${store.findBook(candidato.id).month} (era ${mesOriginal})`);

  /* Y al revés: darle mes otra vez deshace la decisión. */
  gaps.placeInMonth(candidato.id, ESTE_ANIO, mesOriginal);
  await store.loadStore('uid-prueba');
  ok('darle mes otra vez deshace el «sin fecha»',
    store.findBook(candidato.id).month === mesOriginal,
    store.findBook(candidato.id).month);
}

/* ── LA PUERTA AL CHAT, DENTRO DE LA HOJA ────────────────────

     «El zorrito sigue sin estar abierto a chatear de libros, sino que
      quiere iterar sobre un libro.»

   Y así era. Con una pregunta pendiente, tocarla abre esta hoja y
   nunca la conversación, así que hasta no decidir algo sobre ESE libro
   no se podía hablar de ningún otro. Quien quería hablar de libros se
   encontraba un formulario sobre Bartleby.

   Arriba se comprueba la salida indirecta —contestar «más adelante»
   libera el ánimo y con él el chat—. Esto comprueba la directa: que la
   hoja tiene su propia puerta y que usarla NO decide nada. */

grupo('DESDE LA PREGUNTA SE PUEDE IR A HABLAR');

/* La hoja necesita dónde pintarse. */
const nodos = new Map();
for (const id of ['petask-overlay', 'petask-body', 'petchat-overlay', 'petchat-body']) {
  const clases = new Set();
  nodos.set(id, {
    id,
    innerHTML: '',
    style: {},
    classList: {
      add: (c) => clases.add(c), remove: (c) => clases.delete(c), contains: (c) => clases.has(c),
    },
  });
}
globalThis.document.getElementById = (id) => nodos.get(id) || null;

const petask = await import('../src/petask.js');
const agente = await import('../src/agent.js');

const libroDePrueba = store.allBooks()[0];

/* CON agente ofrecido. */
agente.setAgentConsent(true);
petask.openPetAsk(libroDePrueba);
const conAgente = nodos.get('petask-body').innerHTML;

ok('la hoja se pinta', conAgente.length > 0);
ok('Y OFRECE IRSE A HABLAR DE LIBROS',
  conAgente.includes('hablemosDeLibros()'),
  'sin esta puerta hay que decidir algo sobre el libro para poder hablar');
ok('y dice que no decide nada sobre este libro',
  /sin decidir nada/i.test(conAgente), conAgente.slice(-240));

/* SIN agente no se ofrece: un botón que promete algo que no hay es
   peor que ninguno, y eso ya está escrito en este repo. */
agente.setAgentConsent(false);
petask.openPetAsk(libroDePrueba);
ok('y si se dijo que no al agente, la puerta no está',
  !nodos.get('petask-body').innerHTML.includes('hablemosDeLibros()'),
  'ofrecería una conversación que no puede contestar');

/* USARLA NO DECIDE NADA. La pregunta sigue viva: no contestar no es lo
   mismo que decir «ahora no». */
agente.setAgentConsent(true);
petask.openPetAsk(libroDePrueba);
const antesDeHablar = JSON.stringify(store.entry(libroDePrueba.id));
petask.hablemosDeLibros();
ok('USARLA NO TOCA EL LIBRO NI EL PLAN',
  JSON.stringify(store.entry(libroDePrueba.id)) === antesDeHablar,
  `antes ${antesDeHablar} · después ${JSON.stringify(store.entry(libroDePrueba.id))}`);
ok('y la hoja de la pregunta se cierra',
  !nodos.get('petask-overlay').classList.contains('open'));

/* ── Y UNA PUERTA QUE SE VE SIN TOCAR NADA ───────────────────

     «Mira si no se puede habilitar una opción que diga chat o algo así
      para hablar solo de libros.»

   Dos cosas distintas, y las dos faltaban:

   1. LLEGAR. El estante de la mascota abre una cosa u otra según su
      ánimo, y eso no se puede leer desde fuera: antes de tocarlo no
      hay forma de saber si hay conversación detrás. Ahora lleva su
      propia ficha, que entra al chat siempre.

   2. QUE SEA DE LIBROS Y NO DE UN LIBRO. Con algo abierto, el chat
      ponía un libro en la cabecera, en el recuadro de escribir, en las
      tres sugerencias y en el contexto que viaja al modelo. Daba igual
      lo abierto que estuviera el modelo: la PANTALLA decía que esto
      iba de ese libro.

   Lo segundo es lo que de verdad se comprueba aquí, y se comprueba por
   las sugerencias: `sugerencias(libro)` se bifurca según haya libro o
   no, así que ver las genéricas es ver que no se eligió ninguno — que
   es exactamente lo que se le manda al agente. */

grupo('SE PUEDE ENTRAR A HABLAR DE LIBROS, SIN LIBRO');

const petchat = await import('../src/petchat.js');
const petui = await import('../src/pet.js');

/* Con un libro EN CURSO, que es el caso en el que fallaba. Sin
   ninguno abierto el chat ya era general y no probaría nada. */
store.updateEntry(libroDePrueba.id, { status: 'reading', page: 10, lastReadAt: Date.now() });

agente.setAgentConsent(true);
const estante = petui.renderPet();
ok('EL ESTANTE OFRECE EL CHAT SIN TOCAR NADA',
  estante.includes('chatDeLibros()'),
  'sin esto hay que tocar la mascota y esperar a ver qué abre su ánimo');
ok('y no dispara también lo que haya debajo',
  /stopPropagation\(\)\s*;\s*chatDeLibros\(\)/.test(estante),
  'el estante entero es un botón: sin frenar el toque, abriría las dos cosas');

agente.setAgentConsent(false);
ok('sin agente, la ficha no está',
  !petui.renderPet().includes('chatDeLibros()'),
  'ofrecería una conversación que no puede contestar');

/* Y AHORA LO QUE IMPORTA: entrar por ahí no es entrar a hablar de un
   libro. */
agente.setAgentConsent(true);
petchat.chatDeLibros();
const general = nodos.get('petchat-body').innerHTML;

ok('la conversación se pinta', general.length > 0);
/* El título SÍ aparece —tiene su ficha en la fila, y para eso está—
   así que lo que se mira es la cabecera: es ahí donde el chat decía
   de qué iba esto. */
ok('NO SE ABRE AFIRMANDO QUE SE HABLA DE UN LIBRO',
  !/Está leyendo|Hablando de/.test(general),
  general.match(/class="petchat-sub">([\s\S]{0,120})/)?.[1] || 'sin cabecera');
ok('y lo demuestra ofreciendo preguntas de libros en general',
  general.includes('¿Qué me recomiendas leer?'),
  'si hubiera libro elegido saldrían las tres suyas: eso es lo que viaja al agente');
ok('el recuadro no pide preguntar por «tu libro»',
  !/placeholder="[^"]*tu libro/.test(general),
  general.match(/placeholder="[^"]*"/)?.[0] || 'sin recuadro');
ok('y la ficha «En general» se ve elegida',
  /class="petchat-cual on"[\s\S]{0,200}En general/.test(general),
  'si no se ve cuál está elegida, no se sabe de qué se está hablando');

/* LA VUELTA, Y SE MIRA EN LA PANTALLA, NO EN LA FUNCIÓN. Llamar a
   `hablarDeLibro()` a mano y ver que cambia el contexto no prueba
   nada sobre quien usa la app: con la fila escondida —que es como
   estaba, solo salía con dos libros o más— esa comprobación sigue en
   verde mientras en el móvil no hay por dónde volver. Así que lo que
   se exige es la FICHA, que es lo único que se puede tocar. */
ok('Y CON UN SOLO LIBRO ABIERTO, SU FICHA ESTÁ PARA VOLVER',
  new RegExp(`class="petchat-cual"[\\s\\S]{0,200}${libroDePrueba.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)
    .test(general),
  'sin ficha se entra en general y ya no se puede hablar de lo que se está leyendo');

petchat.hablarDeLibro(libroDePrueba.id);
const conLibro = nodos.get('petchat-body').innerHTML;
ok('y al tocarla la conversación pasa a ese libro',
  conLibro.includes('¿De qué trata sin destriparme nada?'),
  'las sugerencias siguen siendo las generales: no cambió de contexto');

console.log(`\n${pasaron} pruebas pasaron, ${fallaron} fallaron.\n`);
process.exit(fallaron ? 1 : 0);
