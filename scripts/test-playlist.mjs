/* LA PLAYLIST DE UN LIBRO   ·   npm run test:playlist */
import { PLAYLISTS, playlistPara, slugDe } from '../src/playlists-datos.js';
import { SEED, GENRES } from '../src/seed.js';
import handler from '../api/playlist.js';

let bien = 0; const mal = [];
const ok = (que, si) => { if (si) bien += 1; else mal.push(que); };

/* ── TODOS LOS LIBROS TIENEN MÚSICA ── */
for (const b of SEED) ok(`«${b.title}» tiene playlist`, playlistPara(b)?.canciones.length >= 5);
for (const g of GENRES) ok(`el género ${g} tiene la suya`, playlistPara({ title: 'Uno que no está', author: 'Nadie', genre: g }).genero === g);
ok('un género escrito a mano cae en una lista igual', playlistPara({ title: 'x', genre: 'Recetas de mi tía' }).canciones.length >= 5);
ok('mismo título, otro autor: no es el mismo libro', !!playlistPara({ title: 'Poemas', author: 'Mario Benedetti', genre: 'Poesía / Teatro' }).genero);
ok('sin acentos ni mayúsculas da igual', playlistPara({ title: 'PARIS ERA UNA FIESTA', author: 'hemingway' }).slug === 'paris-era-una-fiesta');
ok('ninguna dirección se repite', new Set(Object.keys(PLAYLISTS)).size === Object.values(PLAYLISTS).length);
for (const p of Object.values(PLAYLISTS)) {
  ok(`${p.slug} no repite canción`, new Set(p.canciones.map((c) => slugDe(c.t + c.a))).size === p.canciones.length);
  ok(`${p.slug}: todas con su número de catálogo`, p.canciones.every((c) => c.t && c.a && Number.isSafeInteger(c.id)));
}

/* ── LA PÁGINA ── las portadas, de mentira: aquí no hay red. */
const pedir = async (url) => {
  const sale = { headers: {} };
  await handler({ url }, { setHeader: (k, v) => { sale.headers[k] = v; }, end: (c) => { sale.cuerpo = c; }, set statusCode(v) { sale.estado = v; } });
  return sale;
};
const catalogos = (apple) => async (url) => ({ json: async () => (url.includes('itunes') ? { results: apple } : { docs: [{ cover_i: 5 }] }) });
globalThis.fetch = catalogos([
  { trackName: 'París era una fiesta', artistName: 'Otra Persona', artworkUrl100: 'https://a/no/100x100bb.jpg' },
  { trackName: 'París era una fiesta', artistName: 'Ernest Hemingway', artworkUrl100: 'https://a/si/100x100bb.jpg' }]);

const { existsSync } = await import('node:fs');
const paris = await pedir('/api/playlist?libro=paris-era-una-fiesta');
ok('la página de un libro abre', paris.estado === 200 && paris.cuerpo.includes('París era una Fiesta'));
ok('con su portada, también para WhatsApp', paris.cuerpo.includes('og:image" content="https://a/si/600x900bb.jpg"'));
ok('con las tres apps en cada canción', (paris.cuerpo.match(/data-spotify=/g) || []).length === 8
  && paris.cuerpo.includes('data-apple="https://music.apple.com/song/422627218"') && paris.cuerpo.includes('data-youtube="https://music.youtube.com/search?q='));
ok('los dibujos de los botones existen', (paris.cuerpo.match(/\/img\/playlist\/[\w-]+\.webp/g) || []).length === 7
  && paris.cuerpo.match(/\/img\/playlist\/[\w-]+\.webp/g).every((f) => existsSync(new URL(`..${f}`, import.meta.url))));
ok('la de un género dice para qué es', (await pedir('/api/playlist?libro=leer-romance')).cuerpo.includes('Música para leer Romance'));
for (const malo of ['', 'no-existe', '__proto__', 'constructor']) ok(`«${malo}» no es una playlist`, (await pedir(`/api/playlist?libro=${malo}`)).estado === 404);
globalThis.fetch = catalogos([]);
ok('si Apple no la tiene, la de OpenLibrary', (await pedir('/api/playlist?libro=moby-dick')).cuerpo.includes('covers.openlibrary.org/b/id/5-L.jpg'));
let veces = 0;
const conFallos = (cuantos) => async (url) => { if (url.includes('itunes') && (veces += 1) <= cuantos) throw new Error('429'); return catalogos([{ trackName: 'París era una fiesta', artistName: 'Ernest Hemingway', artworkUrl100: 'https://a/si/100x100bb.jpg' }])(url); };
globalThis.fetch = conFallos(1);
ok('si Apple falla una vez, se le vuelve a pedir', (await pedir('/api/playlist?libro=paris-era-una-fiesta')).cuerpo.includes('https://a/si/600x900bb.jpg'));
veces = 0; globalThis.fetch = conFallos(9);
ok('y si falla del todo, lo del otro catálogo dura poco', (await pedir('/api/playlist?libro=paris-era-una-fiesta')).headers['cache-control'].endsWith('s-maxage=600'));
globalThis.fetch = async () => { throw new Error('sin red'); };
ok('sin portada la página abre igual', (await pedir('/api/playlist?libro=moby-dick')).estado === 200);

console.log(mal.length ? `✗ ${mal.join('\n✗ ')}\n${bien} bien, ${mal.length} mal` : `✓ playlist: ${bien} comprobaciones`);
process.exit(mal.length ? 1 : 0);
