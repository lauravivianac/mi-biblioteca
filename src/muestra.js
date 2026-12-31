/* SOLO EN LA RAMA DE PRUEBA. No va a main.
   Abre la app sin cuenta, con libros de ejemplo, y todo se queda en este
   teléfono: nada llega a la base de datos. */
import { loadStore, addBook, updateEntry, updateSettings, settings } from './store.js';
import { medidasLibro, caraDe, huella, adornoDe, idAdorno, enSuSitio } from './repisa-core.js';

const LIBROS = [
  ['La Historia Interminable', 'Michael Ende', 'Fantasía / Juvenil', 496, 'read'],
  ['El Conde de Montecristo', 'Alexandre Dumas', 'Clásico universal', 1200, 'read'],
  ['El Gato que Amaba los Libros', 'Sosuke Natsukawa', 'Oriente / Espiritualidad', 240, 'read'],
  ['Canción de Navidad', 'Charles Dickens', 'Clásico universal', 120, 'read'],
  ['Fairy Oak: El secreto de las gemelas', 'Elisabetta Gnone', 'Fantasía / Juvenil', 380, 'read'],
  ['Alicia en el País de las Maravillas', 'Lewis Carroll', 'Clásico universal', 200, 'read'],
  ['El Principito', 'Antoine de Saint-Exupéry', 'Fantasía / Juvenil', 96, 'read'],
  ['Mujercitas', 'Louisa May Alcott', 'Novela contemporánea', 560, 'read'],
  ['Mitología Griega', 'Varios', 'Historia / Mitología', 300, 'read'],
  ['Matilda', 'Roald Dahl', 'Fantasía / Juvenil', 240, 'read'],
  ['Las Hijas de Tara', 'Laura Gallego', 'Fantasía / Juvenil', 400, 'reading'],
  ['Frankenstein', 'Mary Shelley', 'Terror / Misterio', 280, 'pending'],
  ['La Casa de los Espíritus', 'Isabel Allende', 'Latinoamérica', 450, 'pending'],
  ['Moby Dick', 'Herman Melville', 'Clásico universal', 720, 'pending'],
];

export async function arrancarMuestra() {
  await loadStore(null);
  if (!settings().muestra) {
    updateSettings({ muestra: 1, onboarded: true, semillaEnBD: true, gente: { sigo: 1, mutuas: 1 } });
    const l = [];
    for (const [title, author, genre, pages, status] of LIBROS) {
      const b = addBook({ title, author, genre, pages: String(pages), role: '⚓ Ancla', year: null, month: '' });
      updateEntry(b.id, { status, finishedAt: status === 'read' ? Date.now() : null });
      l.push(b);
      await new Promise((r) => setTimeout(r, 3));      // el id sale de la hora
    }
    /* Una repisa ya armada, para que lo primero que se vea sea esto. */
    const items = [];
    const mide = (b, cara, ang) => huella(caraDe(medidasLibro(b), cara), ang);
    const fila = (balda, x, cosas) => {
      for (const c of cosas) {
        const [q, cara = 'lomo', ang = 0] = [].concat(c);
        const id = typeof q === 'string' ? idAdorno(q) : q.id;
        const m = typeof q === 'string' ? adornoDe(id) : mide(q, cara, ang);
        items.push({ id, balda, x, y: 0, cara, ang, w: m.w, h: m.h });
        x += m.w + (typeof q === 'string' ? 4 : 0.4);
      }
      return x;
    };
    fila(0, 4, ['vela', l[0], l[1], l[2], l[3], [l[6], 'frente']]);
    const x = fila(1, 2, [[l[5], 'frente'], 'gato']);
    let y = 0;
    for (const b of [l[4], l[8], l[2 + 8 - 1]]) {
      const m = mide(b, "lomo", 270);
      items.push({ id: b.id, balda: 1, x: x + 4, y, cara: "lomo", ang: 270, w: m.w, h: m.h }); y += m.h;
    }
    items.push({ id: idAdorno('velita'), balda: 1, x: x + 40, y, cara: 'lomo', ang: 0, w: 42, h: 48 });
    fila(2, 4, ['planta', l[7], 'taza', 'globo']);
    const lista = enSuSitio(items, 3);
    updateSettings({ repisa: { madera: 'clara', baldas: lista.baldas, items: lista.items.map(({ w, h, ...i }) => i) } });
  }
  const cinta = document.createElement('div');
  cinta.textContent = 'Versión de prueba · lo que hagas se queda en este teléfono';
  cinta.style.cssText = 'background:var(--gold);color:var(--void);text-align:center;font-size:12px;padding:calc(6px + env(safe-area-inset-top,0)) 10px 6px';
  document.querySelector('.app-wrapper').prepend(cinta);
}
