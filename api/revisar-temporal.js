/* TEMPORAL: repaso de que todas las canciones de los datos existen. No va a main. */
import { PLAYLISTS } from '../src/playlists-datos.js';
import { buscar, limpio } from './_musica.js';
export const config = { maxDuration: 120 };
export default async function (req, res) {
  const u = new URL(req.url, 'http://x').searchParams;
  const de = Number(u.get('de')); const n = Number(u.get('n') || 18);
  const unicas = [{"t": "Flyday Chinatown", "a": "Yasuha"}, {"t": "Rydeen", "a": "Yellow Magic Orchestra"}, {"t": "Carrying You", "a": "Joe Hisaishi"}, {"t": "Una mattina", "a": "Ludovico Einaudi"}, {"t": "I Giorni", "a": "Ludovico Einaudi"}, {"t": "Four Seasons Winter", "a": "Itzhak Perlman"}, {"t": "Youth", "a": "Daughter"}, {"t": "Enta Omri", "a": "Oum Kalthoum"}, {"t": "A Night in Tunisia", "a": "Dizzy Gillespie"}, {"t": "Four Seasons Spring", "a": "Itzhak Perlman"}, {"t": "Hymne à l’amour", "a": "Édith Piaf"}, {"t": "Fantasia on Greensleeves", "a": "Vaughan Williams"}, {"t": "Book of Days", "a": "Enya"}, {"t": "Fairytale", "a": "Enya"}, {"t": "Com’è triste Venezia", "a": "Charles Aznavour"}, {"t": "Totentanz", "a": "Liszt"}, {"t": "Highway to Hell", "a": "AC/DC"}, {"t": "Double Trouble", "a": "John Williams"}, {"t": "Los guaduales", "a": "Garzón y Collazos"}, {"t": "To Build a Home", "a": "The Cinematic Orchestra"}, {"t": "Yolanda", "a": "Pablo Milanés"}, {"t": "Take On Me", "a": "a-ha"}, {"t": "Ruslan and Lyudmila Overture", "a": "Glinka"}, {"t": "Misirlou", "a": "Dick Dale"}, {"t": "La chanson de Prévert", "a": "Serge Gainsbourg"}];
  const ids = []; const ojo = [];
  for (const c of unicas.slice(de, de + n)) {
    try {
      const r = await buscar(c);
      ids.push(r ? r.id : 'x');
      if (!r) ojo.push(`NO ${c.t} ~ ${c.a}`);
      else if (!limpio(c.a).split(' ').some((p) => p.length > 2 && limpio(r.a).split(' ').includes(p))) ojo.push(`${r.t.slice(0, 50)} · ${r.a.slice(0, 30)}`);
    } catch { ids.push('!'); }
    await new Promise((s) => setTimeout(s, 2300));
  }
  res.setHeader('content-type', 'text/plain; charset=utf-8');
  res.end(`${de}/${unicas.length}: ${ids.join(',')} || ${ojo.join(' ; ')}`);
}
