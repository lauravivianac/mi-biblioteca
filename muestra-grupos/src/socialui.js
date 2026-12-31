/* ─────────────────────────────────────────────────────────────
   ENCONTRAR Y SEGUIR · las pantallas  ·  historias #46 y #47

   Tres cosas: buscar personas, el botón de seguir dentro de un perfil,
   y la bandeja de avisos.

   EL BOTÓN DE SEGUIR SE PINTA ANTES DE QUE EL SERVIDOR CONTESTE. Es
   deliberado: tocar «Seguir» y que no pase nada durante un segundo se
   siente roto, y la gente lo toca otra vez. Si el servidor dice que no,
   el botón vuelve atrás y se dice por qué — que es lo que hace honesto
   al truco.
   ───────────────────────────────────────────────────────────── */

import {
  follow, unfollow, isFollowing, isFollowedBy, followCounts,
  followersOf, followingOf, profilesOf, searchPeople, suggestedPeople,
  myNotices, markNoticesRead,
  haySolicitud, pedirSeguir, cancelarSolicitud,
  misSolicitudes, aceptarSolicitud, rechazarSolicitud, quitarSeguidora,
} from './social.js';
import { uid as myUid, allBooks, statusOf, settings } from './store.js';
import {
  followButton, followButtonPrivado, followBadge, seguidorasTexto, unread, noticeText,
} from './follows-core.js';
import { buscable, porQue } from './search-core.js';
import { inicial } from './profile-core.js';
/* openProfile se llama desde los onclick del marcado, o sea por window,
   así que no se importa: profileui ya importa de aquí y hacerlo en los
   dos sentidos es un círculo que no hace falta. */
import { $, esc, toast, closeSheet, openSheet } from './ui.js';
import { ico } from './icons.js';

let turnoBusqueda = 0;
let debounce = null;
let relacion = { uid: null, sigo: false, meSigue: false, cuentas: null };

/* ── EL BOTÓN DENTRO DE UN PERFIL  ·  #46 ────────────────────── */

/**
 * Cargar la relación con alguien y pintarla en el hueco del perfil.
 *
 * Se llama desde profileui cuando ya hay perfil en pantalla, así que
 * el perfil nunca espera a esto: si tarda, el hueco se queda vacío un
 * momento en vez de retrasar todo lo demás.
 */
export async function loadRelation(otherUid, privada = false) {
  relacion = { uid: otherUid, sigo: false, meSigue: false, cuentas: null, privada, pedido: false };
  if (!otherUid) return;
  const [sigo, meSigue, cuentas, pedido] = await Promise.all([
    isFollowing(otherUid), isFollowedBy(otherUid), followCounts(otherUid),
    privada ? haySolicitud(otherUid) : Promise.resolve(false),
  ]);
  if (relacion.uid !== otherUid) return;      // se cambió de perfil mientras tanto
  relacion = { uid: otherUid, sigo, meSigue, cuentas, privada, pedido };
  pintarRelacion();
}

/* ── EL HUECO SE PINTA SOLO, Y ESO ERA EL FALLO ──────────────
   «Lo encuentra pero no lo agrega; si cierro la pantalla no aparece en
    mis amigos luego.»

   Y no era que no lo agregara: es que MUCHAS VECES NO HABÍA BOTÓN QUE
   TOCAR. `relationSlot()` devolvía un div VACÍO, y quien lo llenaba era
   `pintarRelacion()` cuando volvían las tres consultas de la relación.
   Pero abrir un perfil repinta el cuerpo entero MÁS DE UNA VEZ:

     1. pintar()                      ← el hueco nace vacío
     2. loadRelation() … llena el hueco
     3. llegan las reseñas → pintar() ← EL CUERPO SE REESCRIBE ENTERO
                                        y el botón desaparece

   Quien ganara la carrera decidía si había botón. Y las reseñas son UNA
   lectura mientras la relación son TRES —dos de ellas consultas
   enteras a `follows`—, así que casi siempre ganaban las reseñas: el
   perfil se quedaba sin «Seguir» y sin contadores. Es exactamente lo
   que se veía en su captura.

   El arreglo es que el hueco YA VENGA PINTADO: `relationSlot()`
   devuelve el marcado de la relación que hay ahora mismo, con el mismo
   constructor que usa `pintarRelacion()`. Así un repintado no puede
   perder nada — vuelve a producir lo mismo — y `pintarRelacion()` solo
   hace falta para el momento en que los datos llegan.

   Lleva el uid a propósito: si el cuerpo se repinta para OTRA persona
   mientras la relación de la anterior sigue en memoria, pintar sus
   contadores en el perfil equivocado sería peor que no pintar nada. */
export function relationSlot(uid = null) {
  return `<div id="rel-slot">${marcaRelacion(uid)}</div>`;
}

function marcaRelacion(paraUid = null) {
  const { uid, sigo, meSigue, cuentas, privada, pedido } = relacion;
  if (!uid) return '';
  if (paraUid && paraUid !== uid) return '';
  /* Sin sesión no se pinta el botón. Quien llega por una invitación
     (#48) puede ver el perfil, pero «Seguir» no tendría a quién
     apuntar: un botón que solo puede fallar es peor que no estar, y la
     invitación a crear la cuenta ya está al final del perfil. */
  const sinSesion = !myUid();
  const esMio = uid === myUid();
  const b = privada ? followButtonPrivado({ sigo, pedido }) : followButton({ sigo });
  const insignia = followBadge({ sigo, meSigue });

  return `
    ${cuentas ? `
      <div class="rel-counts">
        <!-- «Pero él es un amigo, no una amiga.» Los contadores decían
             «seguidoras», y con eso se equivocaban con la mitad de la
             gente. Ahora dicen lo que esa persona HACE —«le siguen»,
             «sigue a»— que no tiene género y además se entiende sin
             pensar. En el perfil propio se dice en primera persona. -->
        <button class="rel-count" onclick="openFollowList('seguidoras','${esc(uid)}')">
          <b>${cuentas.seguidoras}</b><span>${esMio ? 'me siguen' : 'le siguen'}</span>
        </button>
        <button class="rel-count" onclick="openFollowList('siguiendo','${esc(uid)}')">
          <b>${cuentas.siguiendo}</b><span>${esMio ? 'sigo a' : 'sigue a'}</span>
        </button>
      </div>` : ''}
    ${esMio || sinSesion ? '' : `
      <div class="rel-actions">
        <button class="btn-magic full ${b.activo ? 'is-following' : ''}"
                onclick="toggleFollow('${esc(uid)}')">${b.texto}</button>
        ${insignia ? `<span class="rel-badge">${insignia}</span>` : ''}
      </div>`}`;
}

function pintarRelacion() {
  const slot = $('rel-slot');
  if (slot) slot.innerHTML = marcaRelacion();
}

/**
 * Seguir o dejar de seguir.
 *
 * Se pinta primero y se guarda después; si falla, se deshace y se dice.
 * Un botón que miente no es mejor que un botón lento.
 */
export async function toggleFollow(otherUid) {
  /* En una cuenta privada, seguir es PEDIRLO: no hay nada que pintar
     por adelantado porque la respuesta no depende de mí. */
  if (relacion.privada && !relacion.sigo) {
    const r = relacion.pedido
      ? await cancelarSolicitud(otherUid)
      : await pedirSeguir(otherUid);
    if (!r.ok) { toast(r.error || 'No se pudo', 'error'); return; }
    relacion.pedido = !relacion.pedido;
    pintarRelacion();
    toast(relacion.pedido ? 'Solicitud enviada' : 'Solicitud retirada');
    return;
  }

  const antes = relacion.sigo;
  relacion.sigo = !antes;
  if (relacion.cuentas) relacion.cuentas.seguidoras += antes ? -1 : 1;
  pintarRelacion();

  const r = antes ? await unfollow(otherUid) : await follow(otherUid);
  if (!r.ok) {
    relacion.sigo = antes;
    if (relacion.cuentas) relacion.cuentas.seguidoras += antes ? 1 : -1;
    pintarRelacion();
    toast(r.error || 'No se pudo. Inténtalo otra vez.', 'error');
    return;
  }
  /* Dejar de seguir es silencioso también aquí: sin aviso, sin
     celebración. Solo se dice cuando empiezas a seguir. */
  if (!antes) toast('Ya le sigues');
}

/* ── LAS LISTAS DE SEGUIDORAS  ·  #46 ────────────────────────── */

export async function openFollowList(cual, userUid) {
  openSheet('follows-overlay');
  /* El título dice de quién es la lista y en qué dirección va, sin
     nombrar a nadie por su género. En el perfil propio, en primera
     persona: leer «Quién le sigue» sobre la lista de una misma suena a
     que la app no sabe con quién habla. */
  const mia = userUid === myUid();
  $('follows-title').textContent = cual === 'seguidoras'
    ? (mia ? 'Quién me sigue' : 'Quién le sigue')
    : (mia ? 'A quién sigo' : 'A quién sigue');
  $('follows-body').innerHTML = '<p class="planner-hint">Cargando…</p>';

  const uids = cual === 'seguidoras' ? await followersOf(userUid) : await followingOf(userUid);
  const perfiles = await profilesOf(uids);

  const misSeguidoras = cual === 'seguidoras' && mia;

  /* ── LA LISTA Y EL NÚMERO TIENEN QUE CUADRAR ──────────────
     El contador cuenta FLECHAS y la lista pinta PERFILES, y no son lo
     mismo: `profilesOf` descarta a quien todavía no ha publicado
     perfil —quien aún no ha elegido @usuario no tiene documento— así
     que el contador podía decir 3 y la lista enseñar 2, sin explicar
     el que falta. Un número que no cuadra con lo que hay debajo hace
     dudar de los dos.

     No se inventa una fila para quien no tiene nada que enseñar: se
     dice cuántos son y por qué. */
  const sinPerfil = uids.length - perfiles.length;
  const nota = sinPerfil > 0
    ? `<p class="set-fineprint">${sinPerfil === 1
      ? 'Alguien más, que todavía no ha elegido su @usuario y por eso aún no tiene perfil.'
      : `${sinPerfil} personas más, que todavía no han elegido su @usuario y por eso aún no tienen perfil.`}</p>`
    : '';

  $('follows-body').innerHTML = perfiles.length
    ? perfiles.map((p) => fila(p, '', misSeguidoras)).join('') + nota
    : `<div class="empty">
         <div class="empty-rune">${ico('fichas', 'ico-lg')}</div>
         <div class="empty-text">${cual === 'seguidoras'
           ? 'Todavía no le sigue nadie'
           : 'Todavía no sigue a nadie'}</div>
       </div>${nota}`;
}

export const closeFollows = (e) => {
  if (e && e.target !== $('follows-overlay')) return;
  closeSheet('follows-overlay');
};

/** Una persona en una lista. Se toca y se abre su perfil. */
function fila(p, motivo = '', conQuitar = false) {
  return `
    <div class="pers-row">
      <div class="pers-avatar" onclick="closeSheet('follows-overlay');closeSheet('people-overlay');openProfile('${esc(p.username)}')">${esc(inicial(p.name || p.username))}</div>
      <div class="pers-txt" onclick="closeSheet('follows-overlay');closeSheet('people-overlay');openProfile('${esc(p.username)}')">
        <div class="pers-name">${esc(p.name || p.username)}</div>
        <div class="pers-handle">@${esc(p.username)}${p.city ? ` · ${esc(p.city)}` : ''}</div>
        ${motivo ? `<div class="pers-why">${esc(motivo)}</div>` : ''}
      </div>
      ${conQuitar ? `<button class="btn-mini" onclick="dropFollower('${esc(p.uid)}')">Quitar</button>` : ''}
    </div>`;
}

/* ── BUSCAR PERSONAS  ·  #47 ─────────────────────────────────── */

export function openPeople() {
  openSheet('people-overlay');
  $('people-body').innerHTML = `
    <div class="fg">
      <div class="uname-field">
        <span class="uname-at">@</span>
        <input class="finput uname-input" id="pe-q" autocapitalize="none" autocomplete="off"
               spellcheck="false" placeholder="su nombre o su @usuario"
               oninput="probePeople(this.value)">
      </div>
    </div>
    <div id="pe-results"></div>`;
  $('pe-q')?.focus();
  sugerencias();
}

export const closePeople = (e) => {
  if (e && e.target !== $('people-overlay')) return;
  closeSheet('people-overlay');
};

/**
 * Buscar mientras se escribe, pero no en cada tecla.
 *
 * 350 ms y mínimo dos letras: cada búsqueda son dos consultas, y
 * lanzarlas por cada letra de «laura» son diez consultas para una sola
 * pregunta.
 */
export function probePeople(texto) {
  clearTimeout(debounce);
  if (!buscable(texto)) { sugerencias(); return; }
  const slot = $('pe-results');
  if (slot) slot.innerHTML = '<p class="planner-hint">Buscando…</p>';
  debounce = setTimeout(async () => {
    const mio = ++turnoBusqueda;
    const gente = await searchPeople(texto);
    if (mio !== turnoBusqueda) return;         // llegó tarde: hay otra búsqueda
    const slot2 = $('pe-results');
    if (!slot2) return;
    slot2.innerHTML = gente.length
      ? gente.map((p) => fila(p)).join('')
      : `<div class="empty">
           <div class="empty-rune">🔍</div>
           <div class="empty-text">No hay nadie con ese nombre</div>
         </div>
         <p class="set-fineprint">
           Quizá todavía no ha elegido su @usuario: sin él no aparece en la búsqueda.
         </p>`;
  }, 350);
}

/**
 * Quizá conozcas.
 *
 * Se enseña con la caja vacía, que es cuando alguien no sabe a quién
 * buscar — que es casi siempre al principio.
 */
async function sugerencias() {
  const slot = $('pe-results');
  if (!slot) return;
  const mios = allBooks().filter((b) => statusOf(b.id) === 'read').map((b) => b.id);
  if (!mios.length) {
    slot.innerHTML = `<p class="set-fineprint">
      Busca a alguien por su @usuario. Cuando termines algún libro, aquí
      aparecerá gente que haya leído lo mismo que tú.</p>`;
    return;
  }
  slot.innerHTML = '<p class="planner-hint">Buscando gente que lea lo que tú…</p>';
  const mio = ++turnoBusqueda;
  const gente = await suggestedPeople(mios);
  if (mio !== turnoBusqueda) return;
  const slot2 = $('pe-results');
  if (!slot2) return;

  const miCiudad = settings().city || null;
  slot2.innerHTML = gente.length
    ? `<h4 class="prof-sec-title">Quizá conozcas</h4>
       ${gente.map((p) => fila(p, porQue({
         comunes: p.comunes, ciudad: p.city, miCiudad,
       }))).join('')}`
    : `<p class="set-fineprint">
         Busca a alguien por su @usuario o por su nombre. Para aparecer en
         las sugerencias de otras, enciende «que me encuentren por mis
         libros» en tu perfil.</p>`;
}

/* ── LA BANDEJA DE AVISOS  ·  #46 ────────────────────────────── */

let avisos = [];

export async function openNotices() {
  openSheet('notices-overlay');
  $('notices-body').innerHTML = '<p class="planner-hint">Cargando…</p>';
  avisos = await myNotices();

  $('notices-body').innerHTML = avisos.length
    ? avisos.map((a) => `
        <div class="pers-row ${a.leido ? '' : 'nuevo'}"
             onclick="closeSheet('notices-overlay');${['grupo', 'permiso'].includes(a.tipo) ? 'openGrupos()' : `openProfile('${esc(a.fromUsername || '')}')`}">
          <div class="pers-avatar">${esc(inicial(a.fromName || a.fromUsername))}</div>
          <div class="pers-txt">
            <div class="pers-name">${esc(noticeText(a))}</div>
            <div class="pers-handle">${new Date(a.at || 0).toLocaleDateString('es')}</div>
          </div>
        </div>`).join('')
    : `<div class="empty">
         <div class="empty-rune">${ico('fichas', 'ico-lg')}</div>
         <div class="empty-text">Aquí aparecerá quien te siga</div>
       </div>`;

  /* Se marcan al abrir, no al tocarlas: abrir la bandeja ES leerlas. */
  await markNoticesRead(avisos);
  avisos = avisos.map((a) => ({ ...a, leido: true }));
  pintarPunto();
}

export const closeNotices = (e) => {
  if (e && e.target !== $('notices-overlay')) return;
  closeSheet('notices-overlay');
};

/** El punto rojo. Se mira al entrar y al cerrar la bandeja. */
export async function refreshNotices() {
  if (!myUid()) return;
  avisos = await myNotices();
  pintarPunto();
}

function pintarPunto() {
  const n = unread(avisos);
  const el = $('notice-dot');
  if (!el) return;
  el.textContent = n > 9 ? '9+' : String(n);
  el.hidden = n === 0;
}

export { seguidorasTexto };

/* ── SOLICITUDES QUE ME HAN HECHO  ·  #52 ────────────────────── */

let solicitudes = [];

export async function openRequests() {
  openSheet('requests-overlay');
  $('requests-body').innerHTML = '<p class="planner-hint">Cargando…</p>';
  solicitudes = await misSolicitudes();
  pintarSolicitudes();
}

export const closeRequests = (e) => {
  if (e && e.target !== $('requests-overlay')) return;
  closeSheet('requests-overlay');
};

function pintarSolicitudes() {
  const cuerpo = $('requests-body');
  if (!cuerpo) return;
  if (!solicitudes.length) {
    cuerpo.innerHTML = `
      <div class="empty">
        <div class="empty-rune">${ico('fichas', 'ico-lg')}</div>
        <div class="empty-text">No hay solicitudes pendientes</div>
      </div>`;
    return;
  }
  cuerpo.innerHTML = solicitudes.map((s) => `
    <div class="pers-row">
      <div class="pers-avatar">${esc(inicial(s.name || s.username))}</div>
      <div class="pers-txt">
        <div class="pers-name">${esc(s.name || s.username || 'Alguien')}</div>
        <div class="pers-handle">@${esc(s.username || '')}</div>
      </div>
      <button class="btn-mini" onclick="acceptRequest('${esc(s.de)}')">Aceptar</button>
      <button class="btn-mini" onclick="rejectRequest('${esc(s.de)}')">Rechazar</button>
    </div>`).join('');
}

export async function acceptRequest(u) {
  const r = await aceptarSolicitud(u);
  if (!r.ok) { toast(r.error || 'No se pudo', 'error'); return; }
  solicitudes = solicitudes.filter((s) => s.de !== u);
  pintarSolicitudes();
  toast('Ahora te sigue');
}

/** Rechazar no le dice nada a nadie. */
export async function rejectRequest(u) {
  await rechazarSolicitud(u);
  solicitudes = solicitudes.filter((s) => s.de !== u);
  pintarSolicitudes();
}

/** Quitar a una seguidora desde la lista, sin bloquearla. */
export async function dropFollower(u) {
  const r = await quitarSeguidora(u);
  if (!r.ok) { toast('No se pudo', 'error'); return; }
  toast('Ya no te sigue');
  openFollowList('seguidoras', myUid());
}
