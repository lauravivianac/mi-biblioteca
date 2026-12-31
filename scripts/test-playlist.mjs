/* LA PLAYLIST DE UN LIBRO   ·   npm run test:playlist */
import { PLAYLISTS, playlistPara, slugDe } from '../src/playlists-datos.js';
import { SEED, GENRES } from '../src/seed.js';
import { esLaMisma } from '../api/_musica.js';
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
  ok(`${p.slug} tiene título y artista en todas`, p.canciones.every((c) => c.t && c.a && (!c.yt || /^[\w-]{11}$/.test(c.yt))));
}

/* ── SOLO PASA LO QUE EXISTE ── */
const r = (trackName, artistName, collectionName = '') => ({ trackName, artistName, collectionName });
const dj = { t: 'La vie en rose', a: 'Édith Piaf' };
ok('la de verdad pasa', esLaMisma(dj, r('La Vie en rose (Remasterisé)', 'Edith Piaf')));
ok('otra canción de la misma artista no', !esLaMisma(dj, r('Padam padam', 'Édith Piaf', 'Hymne à la môme')));
ok('la misma canción de otra persona no', !esLaMisma(dj, r('La vie en rose', 'Grace Jones')));
ok('un karaoke no', !esLaMisma(dj, r('La vie en rose (Karaoke Édith Piaf)', 'Sing Along')));
ok('en la clásica el compositor puede ir en el álbum', esLaMisma({ t: 'Clair de Lune', a: 'Debussy' }, r('Suite bergamasque: Clair de lune', 'Alice Sara Ott', 'Debussy')));

/* ── LA PÁGINA ── Apple y las portadas, de mentira: aquí no hay red. */
const pedir = async (url) => {
  const sale = { headers: {} };
  await handler({ url }, { setHeader: (k, v) => { sale.headers[k] = v; }, end: (c) => { sale.cuerpo = c; }, set statusCode(v) { sale.estado = v; } });
  return sale;
};
let apple = 200;
globalThis.fetch = async (u) => {
  const url = new URL(u);
  if (url.host !== 'itunes.apple.com') return { ok: true, json: async () => ({}) };
  const uno = (id) => ({ trackId: id, trackName: 'Canción <b>', artistName: 'Quien sea' });
  const term = url.searchParams.get('term') || '';
  const results = url.pathname === '/lookup' ? url.searchParams.get('id').split(',').map((i) => uno(Number(i)))
    : /inventada/.test(term) ? [] : [{ trackId: 7, trackName: term, artistName: term }];
  return { ok: apple === 200, status: apple, json: async () => ({ results }) };
};

const paris = await pedir('/api/playlist?libro=paris-era-una-fiesta');
ok('la página de un libro abre', paris.estado === 200 && paris.cuerpo.includes('París era una Fiesta'));
ok('con las tres apps en cada canción', (paris.cuerpo.match(/data-spotify=/g) || []).length === 8
  && paris.cuerpo.includes('data-apple="https://music.apple.com/song/7"') && paris.cuerpo.includes('data-youtube="https://music.youtube.com/watch?v='));
ok('y suena completa cuando están los videos', paris.cuerpo.includes('id="play"'));
const propia = await pedir(`/api/playlist?t=${encodeURIComponent('<script>alert(1)</script>')}&a=X&i=3f.3g`);
ok('la de otro libro sale del link', propia.estado === 200 && (propia.cuerpo.match(/<li>/g) || []).length === 2);
ok('y nada de lo que trae el link se ejecuta', !propia.cuerpo.includes('<script>alert') && !propia.cuerpo.includes('Canción <b>'));
ok('un link roto lo dice', (await pedir('/api/playlist?i=')).estado === 404);
const datos = JSON.parse((await pedir('/api/playlist?formato=json&c=Una%20~%20Alguien&c=inventada%20~%20Nadie')).cuerpo);
ok('de las que propone el asistente solo vuelven las que existen', datos.canciones.length === 1 && datos.seguro);
apple = 503;
const caida = await pedir('/api/playlist?libro=moby-dick');
ok('si Apple no contesta se dice, y no se guarda', caida.estado === 503 && /s-maxage=0/.test(caida.headers['cache-control']));

console.log(mal.length ? `✗ ${mal.join('\n✗ ')}\n${bien} bien, ${mal.length} mal` : `✓ playlist: ${bien} comprobaciones`);
process.exit(mal.length ? 1 : 0);
