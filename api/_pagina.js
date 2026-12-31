/* La página de una playlist. Un solo HTML con todo dentro: quien llega
   por un link no tiene la app ni tiene por qué cargarla.

   La paleta es la de Ex Libris (src/themes.js) y la portada del libro
   hace de funda: el disco asoma por detrás y gira mientras suena. */

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

const SITIO = 'https://libros.lauracaceres.com';

const busqueda = ({ t, a }) => encodeURIComponent(`${t.replace(/\s*[([].*$/, '') || t} ${a}`);
const enlaces = (c) => ({
  spotify: `https://open.spotify.com/search/${busqueda(c)}`,
  apple: `https://music.apple.com/song/${c.id}`,
  youtube: c.yt ? `https://music.youtube.com/watch?v=${c.yt}` : `https://music.youtube.com/search?q=${busqueda(c)}`,
});

const CSS = `
:root{--noche:#12100E;--tapa:#1C1917;--papel:#F2E9D5;--texto:#EDE6DA;--laton:#C9A24A;--vino:#7B2C36;--gris:#A89F92;--filo:rgb(217 199 168/.16)}
*{box-sizing:border-box;margin:0}
body{background:radial-gradient(ellipse 90% 420px at 50% -60px,rgb(201 162 74/.14),transparent 70%) var(--noche);
  color:var(--texto);font:400 16px/1.55 Literata,Georgia,serif;-webkit-text-size-adjust:100%;min-height:100vh}
main{max-width:560px;margin:0 auto;padding:36px 22px calc(40px + env(safe-area-inset-bottom))}
a{color:inherit}
:focus-visible{outline:2px solid var(--laton);outline-offset:3px;border-radius:3px}
.disco{position:relative;width:min(58vw,232px);aspect-ratio:2/3;margin:0 auto 30px;transform:translateX(-15%)}
.vinilo{position:absolute;top:50%;left:32%;width:112%;aspect-ratio:1;translate:0 -50%;border-radius:50%;
  background:radial-gradient(circle,var(--noche) 0 2.2%,var(--laton) 2.6% 3%,var(--vino) 3.4% 17%,#0b0a09 17.4% 19%,transparent 19.2%),
    conic-gradient(from 20deg,transparent 0 8%,rgb(255 255 255/.13) 13%,transparent 19% 58%,rgb(255 255 255/.1) 64%,transparent 70%),
    repeating-radial-gradient(circle,#171412 0 1.5px,#0d0b0a 1.5px 3.5px);
  box-shadow:0 14px 34px rgb(0 0 0/.55);animation:salir .9s cubic-bezier(.2,.8,.2,1) both}
.sonando .vinilo{animation:girar 3.4s linear infinite}
@keyframes salir{from{transform:translateX(-32%) rotate(-70deg)}}
@keyframes girar{to{transform:rotate(1turn)}}
.funda{position:relative;width:100%;height:100%;border-radius:3px;overflow:hidden;box-shadow:0 1px 0 rgb(255 255 255/.12) inset,0 18px 40px rgb(0 0 0/.6)}
.funda img{width:100%;height:100%;object-fit:cover;display:block}
.tela{height:100%;background:linear-gradient(90deg,rgb(0 0 0/.34) 0 5%,rgb(255 255 255/.06) 12%,transparent 40%),#4a2027;color:#E8D2A0;
  padding:24px 18px;display:flex;align-items:center;justify-content:center;text-align:center;font:600 21px/1.2 Fraunces,Georgia,serif;
  box-shadow:0 0 0 1px #E8D2A0 inset;outline:1px solid #E8D2A0;outline-offset:-12px;overflow-wrap:anywhere}
h1{font:600 clamp(29px,8.4vw,42px)/1.08 Fraunces,Georgia,serif;font-variation-settings:"SOFT" 40,"WONK" 1;text-wrap:balance;color:var(--papel)}
h1 span{display:block;font:italic 400 17px/1.4 Literata,Georgia,serif;color:var(--laton);margin-bottom:6px}
.autor{color:var(--gris);margin-top:8px}
.nota{margin:16px 0 26px;text-wrap:pretty}
.boton{display:block;width:100%;padding:15px 18px;border:1px solid var(--laton);border-radius:4px;background:var(--laton);color:#1a1408;
  font:600 16px/1.3 Literata,Georgia,serif;text-align:center;text-decoration:none;cursor:pointer}
.boton.hueco{background:none;color:var(--laton)}
.pie{font-size:14px;color:var(--gris);margin-top:9px}
.video{aspect-ratio:16/9;border-radius:4px;overflow:hidden;background:#000}
.video iframe{width:100%;height:100%;border:0;display:block}
h2{font:600 20px/1.25 Fraunces,Georgia,serif;margin:36px 0 12px;color:var(--papel)}
.donde{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--filo);border-radius:4px;overflow:hidden}
.donde button{padding:13px 4px;min-height:48px;border:0;border-left:1px solid var(--filo);background:none;color:var(--gris);font:500 14px/1.2 Literata,Georgia,serif;cursor:pointer}
.donde button:first-child{border-left:0}
.donde button[aria-pressed=true]{background:var(--papel);color:#1a1408}
.donde button:focus-visible{outline-offset:-4px}
ol{list-style:none;padding:0;margin-top:14px;counter-reset:n}
li{counter-increment:n;border-bottom:1px solid var(--filo)}
li a{display:grid;grid-template-columns:26px 1fr 20px;gap:10px;align-items:center;padding:13px 2px;text-decoration:none;min-height:62px}
li a::before{content:counter(n);color:var(--laton);font:400 17px/1 Fraunces,Georgia,serif}
li b{display:block;font-weight:600;line-height:1.3}
li i{font-style:normal;font-size:14px;color:var(--gris)}
li svg{width:18px;stroke:var(--gris);fill:none;stroke-width:1.6}
li a:active b,li a:hover b{color:var(--laton)}
.fin{margin-top:30px}
.casa{margin-top:30px;text-align:center;font-size:14px;color:var(--gris)}
@media (prefers-reduced-motion:reduce){.vinilo,.sonando .vinilo{animation:none}}
`;

const JS = `
(function(){
  var NOMBRES={spotify:'Spotify',apple:'Apple Music',youtube:'YouTube Music'};
  var AYUDA={spotify:'Toca una canción y Spotify la busca.',apple:'Toca una canción y se abre en Apple Music.',youtube:YT?'Toca una canción y se abre en YouTube Music.':'Toca una canción y YouTube Music la busca.'};
  var botones=document.querySelectorAll('.donde button');
  function poner(cual){
    botones.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.app===cual))});
    document.querySelectorAll('li a').forEach(function(a){a.href=a.dataset[cual]});
    document.getElementById('ayuda').textContent=AYUDA[cual];
  }
  botones.forEach(function(b){b.addEventListener('click',function(){
    poner(b.dataset.app);try{localStorage.setItem('donde_escucho',b.dataset.app)}catch(e){}
  })});
  var antes=null;try{antes=localStorage.getItem('donde_escucho')}catch(e){}
  poner(NOMBRES[antes]?antes:'spotify');

  var play=document.getElementById('play');
  if(play)play.addEventListener('click',function(){
    var ids=play.dataset.ids.split(',');
    var caja=document.createElement('div');caja.className='video';
    var f=document.createElement('iframe');
    f.src='https://www.youtube-nocookie.com/embed/'+ids[0]+'?autoplay=1&playsinline=1&rel=0&playlist='+ids.slice(1).join(',');
    f.title='La playlist, en YouTube';f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;
    f.referrerPolicy='strict-origin-when-cross-origin';
    caja.appendChild(f);play.replaceWith(caja);document.body.classList.add('sonando');
  });

  var pasar=document.getElementById('pasar');
  pasar.addEventListener('click',function(){
    var d={title:document.title,url:location.href.split('#')[0]};
    if(navigator.share){navigator.share(d).catch(function(){});return}
    navigator.clipboard.writeText(d.url).then(function(){pasar.textContent='Link copiado'});
  });
})();
`;

const cabeza = (titulo, extra = '') => `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#12100E"><title>${esc(titulo)}</title>${extra}
<link rel="icon" href="/icon-192.png"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,400..700,40,1&family=Literata:ital,opsz,wght@0,7..72,400..600;1,7..72,400&display=swap" rel="stylesheet">
<style>${CSS}</style></head>`;

export function pagina({ titulo, autor, genero, nota, canciones, img, url }) {
  const nombre = genero ? `Música para leer ${genero}` : `La playlist de ${titulo}`;
  const resumen = nota || `${canciones.length} canciones para leer ${titulo}.`;
  const yts = canciones.map((c) => c.yt).filter(Boolean);
  const todas = yts.length === canciones.length;

  return `${cabeza(nombre, `
<meta name="description" content="${esc(resumen)}">
<meta property="og:type" content="music.playlist"><meta property="og:site_name" content="Library">
<meta property="og:title" content="${esc(nombre)}"><meta property="og:description" content="${esc(resumen)}">
<meta property="og:url" content="${esc(SITIO + url)}"><meta property="og:image" content="${esc(img || `${SITIO}/icon-512.png`)}">
<meta name="robots" content="noindex">`)}
<body><main>
<div class="disco" aria-hidden="true"><div class="vinilo"></div><div class="funda">${
  img ? `<img src="${esc(img)}" alt="">` : `<div class="tela">${esc(titulo)}</div>`}</div></div>
<h1><span>${genero ? 'Música para leer' : 'La playlist de'}</span>${esc(titulo)}</h1>
${autor ? `<p class="autor">${esc(autor)}</p>` : ''}
<p class="nota">${esc(resumen)}</p>
${yts.length ? `<button class="boton" id="play" data-ids="${yts.join(',')}">Escucharla aquí</button>
<p class="pie">Suena completa, una canción tras otra, sin cuenta. La pone YouTube.</p>` : ''}
<h2>¿Dónde escuchas música?</h2>
<div class="donde" role="group" aria-label="Tu app de música">
<button data-app="spotify">Spotify</button><button data-app="apple">Apple Music</button><button data-app="youtube">YouTube Music</button></div>
<p class="pie" id="ayuda"></p>
<ol>${canciones.map((c) => {
    const e = enlaces(c);
    return `
<li><a href="${e.apple}" target="_blank" rel="noopener" data-spotify="${esc(e.spotify)}" data-apple="${esc(e.apple)}" data-youtube="${esc(e.youtube)}"><span><b>${esc(c.t)}</b><i>${esc(c.a)}</i></span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4.5 13 10l-6 5.5"/></svg></a></li>`;
  }).join('')}
</ol>
<div class="fin"><button class="boton hueco" id="pasar">Compartir esta playlist</button></div>
<p class="casa">Hecha en <a href="/">Library</a>, una app para llevar tus lecturas.</p>
</main><script>var YT=${todas};${JS}</script></body></html>`;
}

export const noEsta = (motivo) => `${cabeza('Playlist')}
<body><main style="text-align:center;padding-top:26vh"><h1>No encontramos la música</h1>
<p class="nota">${esc(motivo)}</p><a class="boton" href="/">Ir a Library</a></main></body></html>`;
