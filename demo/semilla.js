/* DEMO · gente, libros y grupos inventados. */
import { PERSONAS } from './personas.js';
const H = 3600e3;
export async function sembrar(docs) {
  const ya = Date.now();
  const cover = (n) => new URL(`./demo/portada-${n}.svg`, location.href).href;
  const L = {
    faro: { title: 'El faro de papel', author: 'Inés Mora', genre: 'Aventura', pages: 240, cover: cover('faro') },
    gato: { title: 'La gata que coleccionaba lunes', author: 'Tomás Arrieta', genre: 'Humor', pages: 180, cover: cover('gato') },
    mar: { title: 'Cartas al fondo del mar', author: 'Olivia Rueda', genre: 'Fantasía', pages: 320, cover: cover('mar') },
  };
  const libro = (k) => { const { genre, ...b } = L[k]; return b; };
  const pone = (r, d) => docs.set(r, d);
  const leyendo = { carolina: ['mar', 80], luna: ['faro', 96], abril: ['faro', 168], mateo: ['mar', 210] };
  for (const { uid, nombre } of PERSONAS) {
    pone(`users/${uid}`, { settings: { onboarded: true, semillaEnBD: true, username: uid, usernameChangedAt: 1, agentConsent: 'no' } });
    Object.keys(L).forEach((k) => pone(`users/${uid}/books/b-${k}`, {
      ...L[k], id: `b-${k}`, custom: true, status: leyendo[uid][0] === k ? 'reading' : 'pending',
      ...(leyendo[uid][0] === k ? { page: leyendo[uid][1], startedAt: ya - 200 * H } : {}),
    }));
    pone(`usernames/${uid}`, { uid, at: 1 });
    pone(`profiles/${uid}`, { uid, username: uid, name: nombre, nameLower: nombre.toLowerCase(), bio: '', secciones: ['leyendo'], leyendo: [{ ...libro(leyendo[uid][0]) }] });
  }
  for (const [a, b] of [['luna', 'abril'], ['abril', 'luna'], ['luna', 'carolina'], ['carolina', 'luna'], ['mateo', 'carolina'], ['carolina', 'mateo']]) {
    pone(`follows/${a}_${b}`, { follower: a, following: b, at: 1 });
  }
  pone('cuidados/luna', { menor: 'luna', adulto: 'carolina', at: 1 });
  const en = (d) => new Date(ya + d * 24 * H).toLocaleDateString('sv');
  const grupo = (id, d) => pone(`grupos/${id}`, { descripcion: '', fuera: [], meta: '', at: ya - 90 * H, ...d });
  const avance = (id, uid, k, page) => pone(`grupos/${id}/avances/${uid}`, {
    uid, name: PERSONAS.find((p) => p.uid === uid).nombre, username: uid, libro: L[k].title.toLowerCase(),
    page, pct: Math.round((page / L[k].pages) * 100), at: ya - 5 * H,
  });
  const dice = (id, n, uid, k, page, hace, texto) => pone(`grupos/${id}/mensajes/m${n}`, {
    uid, name: PERSONAS.find((p) => p.uid === uid).nombre, username: uid, libro: L[k].title.toLowerCase(),
    pct: Math.round((page / L[k].pages) * 100), at: ya - hace * H, texto,
  });
  grupo('faro', { nombre: 'Las del faro', descripcion: 'Leemos un capítulo cada noche.', abierto: false, duena: 'luna', miembros: ['luna', 'abril'], libro: libro('faro'), meta: en(20) });
  avance('faro', 'luna', 'faro', 96); avance('faro', 'abril', 'faro', 168);
  dice('faro', 1, 'abril', 'faro', 40, 50, '¡Me encantó el mapa del principio! ¿Vieron que tiene una puerta escondida?');
  dice('faro', 2, 'luna', 'faro', 60, 30, 'Sí, y creo que ahí vive alguien.');
  dice('faro', 3, 'abril', 'faro', 168, 5, 'Ya sé quién prende el faro. No me lo esperaba para nada.');
  grupo('mar', { nombre: 'Cartas y café', descripcion: 'Un libro al mes, sin prisa.', abierto: true, duena: 'mateo', miembros: ['mateo'], libro: libro('mar'), meta: en(31) });
  avance('mar', 'mateo', 'mar', 210);
  dice('mar', 1, 'mateo', 'mar', 120, 20, 'La tercera carta es la mejor hasta ahora.');
  grupo('gato', { nombre: 'Lunes con la gata', descripcion: 'Dos páginas y una risa antes de dormir.', abierto: false, duena: 'abril', miembros: ['abril'], libro: libro('gato'), at: ya - 3 * H });
  pone('grupoInvitaciones/gato_luna', { grupoId: 'gato', grupo: 'Lunes con la gata', libro: L.gato.title, de: 'abril', para: 'luna', fromName: 'Abril', fromUsername: 'abril', at: ya - 2 * H });
  pone('notifs/luna/items/grupo_abril', { tipo: 'grupo', from: 'abril', fromName: 'Abril', fromUsername: 'abril', at: ya - 2 * H, leido: false });
}
