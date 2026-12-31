/* TEMPORAL: repaso de que todas las canciones de los datos existen. No va a main. */
import { PLAYLISTS } from '../src/playlists-datos.js';
import { buscar } from './_musica.js';
export const config = { maxDuration: 300 };
export default async function (req, res) {
  const u = new URL(req.url, 'http://x');
  const de = Number(u.searchParams.get('de') || 0); const n = Number(u.searchParams.get('n') || 70);
  const pausa = Number(u.searchParams.get('p') || 3000);
  const unicas = [...new Map(Object.values(PLAYLISTS).flatMap((p) => p.canciones).map((c) => [`${c.t} ~ ${c.a}`, c])).values()];
  const no = []; const raras = []; let err = 0; let si = 0; const errores = [];
  for (const c of unicas.slice(de, de + n)) {
    try { const r = await buscar(c); if (r) { si += 1; raras.push(`${c.t} ~ ${c.a} => ${r.t} · ${r.a}`); } else no.push(`${c.t} ~ ${c.a}`); }
    catch (e) { err += 1; errores.push(e.message); }
    await new Promise((s) => setTimeout(s, pausa));
  }
  console.log('REVISION ' + JSON.stringify({ de, n, si, no, err, errores: [...new Set(errores)] }));
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ total: unicas.length, si, no, err, errores: [...new Set(errores)], ...(u.searchParams.get('ver') ? { raras } : {}) }));
}
