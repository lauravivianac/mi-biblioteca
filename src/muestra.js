/* SOLO EN LA RAMA DE PRUEBA. No va a main.
   Abre la app sin cuenta, con libros de ejemplo, y todo se queda en este
   teléfono: nada llega a la base de datos. */
import { loadStore, addBook, updateEntry, updateSettings, settings } from './store.js';

const LIBROS = [
  ['La Historia Interminable', 'Michael Ende', 'Fantasía / Juvenil', 496, 'read'],
  ['París era una Fiesta', 'Ernest Hemingway', 'Clásico universal', 240, 'reading'],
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
    for (const [title, author, genre, pages, status] of LIBROS) {
      const b = addBook({ title, author, genre, pages: String(pages), role: '⚓ Ancla', year: null, month: '' });
      updateEntry(b.id, { status, finishedAt: status === 'read' ? Date.now() : null });
      await new Promise((r) => setTimeout(r, 3));      // el id sale de la hora
    }
  }
  const cinta = document.createElement('div');
  cinta.textContent = 'Versión de prueba · lo que hagas se queda en este teléfono';
  cinta.style.cssText = 'background:var(--gold);color:var(--void);text-align:center;font-size:12px;padding:calc(6px + env(safe-area-inset-top,0)) 10px 6px';
  document.querySelector('.app-wrapper').prepend(cinta);
}
