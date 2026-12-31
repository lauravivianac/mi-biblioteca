/* SOLO EN LA RAMA DE PRUEBA. No va a main.
   Abre la app sin cuenta, con libros de ejemplo, y todo se queda en este
   teléfono: nada llega a la base de datos. */
import { loadStore, addBook, updateEntry, updateSettings, settings, allBooks } from './store.js';
import { ponerFilas } from './personajes-core.js';
import { openMapa, mirarA } from './personajesui.js';
import { applyTheme } from './theme-engine.js';

const LIBROS = [
  ['Cien años de soledad', 'Gabriel García Márquez', 'Latinoamérica', 471, 100],
  ['La Casa de los Espíritus', 'Isabel Allende', 'Latinoamérica', 450, 180],
  ['El Conde de Montecristo', 'Alexandre Dumas', 'Clásico universal', 1200, 60],
  ['Harry Potter y la piedra filosofal', 'J. K. Rowling', 'Fantasía / Juvenil', 256, 130],
  ['La Historia Interminable', 'Michael Ende', 'Fantasía / Juvenil', 496, 150],
  ['Orgullo y prejuicio', 'Jane Austen', 'Clásico universal', 400, 0],
  ['Ana Karenina', 'León Tolstói', 'Clásico universal', 900, 0],
  ['Frankenstein', 'Mary Shelley', 'Terror / Misterio', 280, 0],
  ['Sueño de una noche de verano', 'William Shakespeare', 'Clásico universal', 120, 0],
  ['Notre-Dame de París', 'Victor Hugo', 'Clásico universal', 700, 0],
  ['La importancia de llamarse Ernesto', 'Oscar Wilde', 'Clásico universal', 110, 0],
  ['El dios de las pequeñas cosas', 'Arundhati Roy', 'Oriente / Espiritualidad', 380, 0],
  ['Mujercitas', 'Louisa May Alcott', 'Novela contemporánea', 560, 60],
  ['Fairy Oak: El secreto de las gemelas', 'Elisabetta Gnone', 'Fantasía / Juvenil', 380, 0],
];

export async function arrancarMuestra() {
  await loadStore(null);
  if (!settings().muestraMapa2) {
    updateSettings({ muestraMapa2: 1, onboarded: true, semillaEnBD: true });
    for (const [title, author, genre, pages, page] of LIBROS) {
      const b = addBook({ title, author, genre, pages: String(pages), role: '⚓ Ancla', year: null, month: '' });
      updateEntry(b.id, { status: page ? 'reading' : 'pending', page });
      await new Promise((r) => setTimeout(r, 3));      // el id sale de la hora
    }
  }
}

/* ?libro=cien&pct=30&quien=ursula&tema=pergamino&auto=1 */
export async function abrirMuestra() {
  const muj = allBooks().find((x) => x.title === 'Mujercitas');
  if (muj) updateEntry(muj.id, { arbol: await (await fetch('/src/muj-arbol.json')).json() });
  const q = new URLSearchParams(location.search);
  if (q.get('tema')) applyTheme(q.get('tema'));
  if (!q.get('libro')) return;
  const b = allBooks().find((x) => x.title.toLowerCase().includes(q.get('libro')));
  if (q.has('pct')) {
    const n = +q.get('pct');
    updateEntry(b.id, { status: n >= 100 ? 'read' : 'reading', page: Math.round(parseInt(b.pages, 10) * n / 100) });
  }
  /* El mismo mapa sin sus filas, como lo devolvería Claude. */
  if (q.get('auto')) {
    const red = window.fetch;
    window.fetch = async (u, o) => {
      const r = await red(u, o);
      if (!String(u).includes('/mapas/')) return r;
      const m = await r.json();
      return new Response(JSON.stringify({ ...m, gente: ponerFilas(m.gente.map(({ fila, ...p }) => p), m.lazos) }));
    };
  }
  await openMapa(b.id);
  if (q.get('quien')) mirarA(q.get('quien'));
  if (!q.has('y')) return;
  const y = +q.get('y');
  setTimeout(() => { document.getElementById('mapa-sheet').scrollTop = y; }, 500);
}
