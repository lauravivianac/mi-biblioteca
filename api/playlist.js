/* ─────────────────────────────────────────────────────────────
   LA PLAYLIST DE UN LIBRO, PARA CUALQUIERA QUE TENGA EL LINK

     /playlist/paris-era-una-fiesta        la de un libro conocido
     /playlist?t=…&a=…&i=123.456           la que se armó para otro
     …&formato=json                        los datos, para la app

   POR QUÉ UNA PÁGINA PROPIA. Ninguna app de música sirve para las
   otras: un link de Spotify no le dice nada a quien tiene Apple Music.
   Además Apple no deja crear desde fuera una lista que se pueda
   compartir, y Spotify solo se lo permite a empresas verificadas. Aquí
   la lista es una sola y cada quien la abre donde escucha música.

   NO SE GUARDA NADA. Las canciones van en el propio link, así que no
   hace falta cuenta para abrirlo ni hay nada de nadie que proteger.
   ───────────────────────────────────────────────────────────── */

import { PLAYLISTS } from '../src/playlists-datos.js';
import { buscar, porIds, portada, video } from './_musica.js';
import { pagina, noEsta } from './_pagina.js';

const MES = 60 * 60 * 24 * 30;
const MAX = 12;
const corto = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const conVideo = (canciones) => Promise.all(canciones.map(async (c) => {
  const yt = c.yt || await video(c);
  return yt ? { ...c, yt } : c;
}));

/** Comprueba una lista de nombres. `seguro` es si Apple contestó por todas. */
async function comprobar(nombres) {
  let seguro = true;
  const halladas = await Promise.all(nombres.map(async (c) => {
    try {
      const real = await buscar(c);
      return real && { ...real, ...(c.yt ? { yt: c.yt } : {}) };
    } catch {
      seguro = false;
      return null;
    }
  }));
  return { canciones: halladas.filter(Boolean), seguro };
}

export default async function handler(req, res) {
  const url = new URL(req.url, 'https://libros.lauracaceres.com');
  const p = url.searchParams;
  const json = p.get('formato') === 'json';

  const responder = (estado, cuerpo, dura) => {
    res.statusCode = estado;
    res.setHeader('content-type', json ? 'application/json; charset=utf-8' : 'text/html; charset=utf-8');
    res.setHeader('cache-control', `public, max-age=0, s-maxage=${dura}`);
    /* La app también vive en GitHub Pages y pide los datos desde allí. */
    if (json) res.setHeader('access-control-allow-origin', '*');
    res.end(json ? JSON.stringify(cuerpo) : cuerpo);
  };

  /* La app pregunta cuáles de estas canciones existen. */
  if (json) {
    const nombres = p.getAll('c').slice(0, MAX).map((c) => {
      const [t, a] = c.split(' ~ ');
      return { t: corto(t, 120), a: corto(a, 80) };
    }).filter((c) => c.t && c.a);
    const { canciones, seguro } = await comprobar(nombres);
    return responder(200, { canciones, seguro }, seguro ? MES : 30);
  }

  const conocida = PLAYLISTS[p.get('libro')];
  if (conocida) {
    const { canciones, seguro } = await comprobar(conocida.canciones);
    if (!canciones.length) return responder(503, noEsta('Apple no contestó. Prueba otra vez en un minuto.'), 0);
    const img = conocida.genero ? null : await portada(conocida.titulo, conocida.autor);
    return responder(200, pagina({ ...conocida, canciones: await conVideo(canciones), img, url: url.pathname }), seguro ? MES : 60);
  }

  const titulo = corto(p.get('t'), 140);
  const ids = (p.get('i') || '').split('.').map((x) => parseInt(x, 36)).filter(Number.isSafeInteger).slice(0, MAX);
  if (!titulo || !ids.length) return responder(404, noEsta('Este link no lleva a ninguna playlist.'), 60);

  try {
    const autor = corto(p.get('a'), 90);
    const [canciones, img] = await Promise.all([porIds(ids), portada(titulo, autor)]);
    if (!canciones.length) return responder(404, noEsta('Este link no lleva a ninguna playlist.'), 60);
    return responder(200, pagina({ titulo, autor, canciones: await conVideo(canciones), img, url: `${url.pathname}${url.search}` }), MES);
  } catch {
    return responder(503, noEsta('Apple no contestó. Prueba otra vez en un minuto.'), 0);
  }
}
