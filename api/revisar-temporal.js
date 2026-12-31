/* TEMPORAL: repaso de que todas las canciones de los datos existen. No va a main. */
import { PLAYLISTS } from '../src/playlists-datos.js';
import { buscar, limpio } from './_musica.js';
export const config = { maxDuration: 120 };
export default async function (req, res) {
  const u = new URL(req.url, 'http://x').searchParams;
  const de = Number(u.get('de')); const n = Number(u.get('n') || 18);
  const unicas = [...new Map(Object.values(PLAYLISTS).flatMap((p) => p.canciones).map((c) => [`${c.t} ~ ${c.a}`, c])).values()];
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
