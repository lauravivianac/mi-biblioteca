/* ─────────────────────────────────────────────────────────────
   GRUPOS DE LECTURA · las pantallas

   Viven en «Amistades», que es donde ya está la gente. Arriba del feed
   sale lo que pide algo de ti —una invitación, un permiso— y tus
   grupos; todo lo demás está a un toque.

   DONDE SE ESCRIBE, SE REPORTA. Cada mensaje lleva su «Reportar» y cada
   persona su menú con bloquear, igual que en los comentarios.
   ───────────────────────────────────────────────────────────── */

import * as g from './grupos.js';
import {
  MAX_NOMBRE, MAX_DESCRIPCION, claveLibro, filasDePersonas, miPct, tapado,
  ritmoTexto, personasTexto, buscarGrupos,
} from './grupos-core.js';
import { MAX } from './comments-core.js';
import { misBloqueos } from './moderation.js';
import { followersOf, profilesOf, searchPeople } from './social.js';
import {
  uid as myUid, allBooks, statusOf, coverOf, progressPct, pagesRead, findBook, publicarLoPendiente,
} from './store.js';
import { pageCount } from './seed.js';
import { setPage } from './views.js';
import { inicial } from './profile-core.js';
import { cuandoTexto } from './feed-core.js';
import { $, esc, toast, openSheet, closeSheet, confirmAction } from './ui.js';
import { ico } from './icons.js';
import { currentUser, mandarConfirmacion } from './auth.js';
import { ponerCuenta, esperaAdulto, yaConfirmo } from './cuenta.js';
import { misPublicaciones, retirar } from './swap.js';
import { WHAT_WE_SEND } from './agent.js';

let datos = null;       // lo de la lista: mis grupos, abiertos, invitaciones, permisos…
let abierto = null;     // el grupo en pantalla, con lo de dentro si soy parte
let destapados = new Set();
let filtro = '';
let turno = 0;

const cerradora = (id) => (e) => {
  if (e && e.target !== $(id)) return;
  closeSheet(id);
};
export const closeGrupos = cerradora('grupos-overlay');
export const closeGrupo = cerradora('grupo-overlay');
export const closeGrupoMas = cerradora('grupomas-overlay');

/* Los dibujos se hicieron en ChatGPT el 31 de diciembre de 2026, los
   cuatro en la misma lámina para que sean de la misma mano. */
const dibujo = (cual, clase) =>
  `<img class="${clase}" src="./img/grupos/${cual}.webp" alt="" loading="lazy">`;

const portada = (libro) => (libro.cover
  ? `<img class="prof-cover" src="${esc(libro.cover)}" alt="" loading="lazy">`
  : `<div class="prof-cover prof-cover-none">${esc(inicial(libro.title))}</div>`);

/** El mismo libro en mi biblioteca, si lo tengo. */
const miLibro = (libro) => allBooks().find((b) => claveLibro(b) === claveLibro(libro));

/** A quién no quiero ver y quién no quiere verme. */
const ocultos = () => {
  const { bloqueados, silenciados } = misBloqueos();
  return [...bloqueados, ...silenciados, ...(datos?.meBloquearon || [])];
};

async function cargar() {
  const [mios, invitaciones, permisosPedidos, cuidadas, cuidado, permisos, meBloquearon] = await Promise.all([
    g.misGrupos(), g.misInvitaciones(), g.permisosQueMePiden(), g.cuentasQueCuido(),
    g.miCuidado(), g.misPermisos(), g.quienMeBloqueo(),
  ]);
  const perfiles = await profilesOf([
    ...cuidadas.map((c) => c.menor), ...permisosPedidos.map((p) => p.menor), cuidado?.adulto,
  ].filter(Boolean));
  datos = {
    abiertos: datos?.abiertos || null, mios, invitaciones, permisosPedidos, cuidadas, cuidado, permisos, meBloquearon, perfiles,
  };
  /* Por si la persona adulta cambió algo con esta app ya abierta. Un
     `null` puede ser que no hubo red, así que eso no cambia nada. */
  if (cuidado) ponerCuenta(myUid(), cuidado, !!currentUser()?.emailVerified);
}

const nombreDe = (u) => {
  const p = datos?.perfiles.find((x) => x.uid === u);
  return p?.name || (p?.username ? `@${p.username}` : 'Alguien');
};

/* ── EN «AMISTADES» ──────────────────────────────────────────── */

export async function renderGrupos() {
  const mio = ++turno;
  if (datos) pintarSlot();
  await cargar();
  if (mio === turno) pintarSlot();
}

function pintarSlot() {
  const slot = $('grupos-slot');
  if (!slot) return;
  const { mios } = datos;
  slot.innerHTML = `
    <div class="gru-caja">
      <div class="gru-cab">
        <h4 class="prof-sec-title">Grupos de lectura</h4>
        ${mios.length ? '<button class="btn-mini" onclick="openGrupos()">Ver todos</button>' : ''}
      </div>
      ${pendientes()}
      ${mios.slice(0, 3).map(filaGrupo).join('')}
      ${mios.length ? '' : `
        ${dibujo('mesa', 'gru-mesa')}
        <p class="planner-hint gru-lede">Lean el mismo libro a la vez y cuéntense qué les va pareciendo, sin contarse el final.</p>
        <button class="btn-magic full" onclick="openGrupos()">Crear o buscar un grupo</button>`}
    </div>`;
}

/** Lo que espera una respuesta mía: invitaciones, permisos y un sí que ya llegó. */
function pendientes() {
  const { invitaciones, permisosPedidos, permisos } = datos;
  return `
    ${permisosPedidos.map((p) => `
      <div class="gru-aviso">
        <div class="gru-aviso-txt"><b>${esc(nombreDe(p.menor))}</b> quiere entrar al grupo abierto «${esc(p.grupo)}».</div>
        <button class="btn-mini" onclick="openGrupo('${esc(p.grupoId)}')">Ver el grupo</button>
        <button class="btn-mini activo" onclick="responderPermiso('${esc(p.id)}',true)">Dar permiso</button>
        <button class="btn-mini" onclick="responderPermiso('${esc(p.id)}',false)">No</button>
      </div>`).join('')}
    ${invitaciones.map((i) => `
      <div class="gru-aviso">
        ${dibujo('sobre', 'gru-sello')}
        <div class="gru-aviso-txt"><b>${esc(i.fromName || `@${i.fromUsername}`)}</b> te invitó a «${esc(i.grupo)}», para leer ${esc(i.libro)}.</div>
        <button class="btn-mini activo" onclick="openGrupo('${esc(i.grupoId)}')">Ver la invitación</button>
        <button class="btn-mini" onclick="rechazarGrupo('${esc(i.grupoId)}')">No, gracias</button>
      </div>`).join('')}
    ${permisos.filter((p) => p.estado === 'si').map((p) => `
      <div class="gru-aviso">
        <div class="gru-aviso-txt">Ya tienes permiso para entrar a «${esc(p.grupo)}».</div>
        <button class="btn-mini activo" onclick="openGrupo('${esc(p.grupoId)}')">Ver el grupo</button>
      </div>`).join('')}`;
}

const filaGrupo = (x) => `
  <button class="gru-fila" onclick="openGrupo('${esc(x.id)}')">
    ${portada(x.libro)}
    <span class="gru-txt">
      <span class="gru-nombre">${esc(x.nombre)}</span>
      <span class="gru-libro">${esc(x.libro.title)}</span>
      <span class="gru-dato">${personasTexto(x.miembros.length)} · ${x.abierto ? 'Abierto' : 'Con invitación'}</span>
    </span>
    <span class="set-chev">›</span>
  </button>`;

/* ── LA LISTA ────────────────────────────────────────────────── */

export async function openGrupos() {
  openSheet('grupos-overlay');
  filtro = '';
  if (!datos) $('grupos-body').innerHTML = '<p class="planner-hint">Cargando…</p>';
  else pintarLista();
  const [, abiertos] = await Promise.all([cargar(), g.gruposAbiertos()]);
  datos.abiertos = abiertos.sort((a, b) => b.at - a.at);
  pintarLista();
  pintarSlot();
}

function pintarLista() {
  const { mios } = datos;
  $('grupos-body').innerHTML = `
    ${dibujo('mesa', 'gru-mesa')}
    ${pendientes()}
    ${mios.length ? `<h4 class="prof-sec-title">Los tuyos</h4>${mios.map(filaGrupo).join('')}` : ''}
    <button class="btn-magic full gru-crear" onclick="openCrearGrupo()">Crear un grupo</button>

    <div class="gru-puerta">
      ${dibujo('puerta', 'gru-sello')}
      <div>
        <h4 class="prof-sec-title">Grupos abiertos</h4>
        <p class="planner-hint">Los encuentra y entra cualquiera que use la app.</p>
      </div>
    </div>
    <input class="finput" placeholder="Buscar por libro, autor o nombre" value="${esc(filtro)}"
           oninput="filtrarGrupos(this.value)" aria-label="Buscar grupos abiertos">
    <div id="gru-abiertos"></div>

    <div class="gru-cuidado">${bloqueCuidado()}</div>`;
  pintarAbiertos();
}

/** Quién cuida esta cuenta y a quién cuida ella. Sale aquí y en Ajustes. */
function bloqueCuidado() {
  const { cuidado, cuidadas } = datos;
  return `
    ${cuidado ? `
      <p class="set-fineprint">${cuidado.adulto
        ? `${esc(nombreDe(cuidado.adulto))} da los permisos de esta cuenta: los grupos abiertos y el asistente.`
        : 'Esta cuenta necesita una persona adulta que dé permiso para los grupos abiertos y el asistente.'}</p>
      ${cuidado.adulto ? '' : '<button class="btn-ghost full" onclick="openElegirAdulto()">Elegir a la persona adulta</button>'}`
    : cuidadas.length ? '' : `
      <button class="btn-ghost full" onclick="openElegirAdulto()">Esta cuenta es de alguien menor de edad</button>`}
    ${cuidadas.map((c) => `
      <div class="pers-row gru-quieta">
        <div class="pers-avatar">${esc(inicial(nombreDe(c.menor)))}</div>
        <div class="pers-txt">
          <div class="pers-name">${esc(nombreDe(c.menor))}</div>
          <div class="pers-handle">Tú das sus permisos · asistente ${c.agente ? 'encendido' : 'apagado'}</div>
        </div>
        <button class="btn-mini" onclick="openCuenta('${esc(c.menor)}')">Cambiar</button>
      </div>`).join('')}`;
}

/* ── MIENTRAS LA PERSONA ADULTA NO CONFIRMA ──────────────────── */

const espera = () => `
  <div class="gru-espera">
    <h4 class="prof-sec-title">Falta que tu persona adulta confirme</h4>
    <p class="planner-hint">
      Mandamos un correo a <b>${esc(currentUser()?.email || '')}</b>. Al abrir el enlace te autoriza a tener
      perfil, seguir a otras personas, comentar, publicar y leer en grupo. Tu biblioteca ya funciona completa.
    </p>
    <button class="btn-magic full" onclick="revisarConfirmacion()">Ya lo confirmó</button>
    <button class="btn-ghost full" onclick="repetirConfirmacion()">Mandar el correo otra vez</button>
    <p class="set-fineprint">Si no llega, miren en el correo no deseado. Si el correo está mal escrito, borra la cuenta en Ajustes y créala de nuevo.</p>
  </div>`;

/** En «Amistades», en lugar de los grupos y lo que leen otras personas. */
export function pintarEspera() {
  $('grupos-slot').innerHTML = espera();
  $('feed-body').innerHTML = '';
}

export async function repetirConfirmacion() {
  try {
    await mandarConfirmacion();
    toast('Correo enviado');
  } catch (e) {
    toast(e?.code === 'auth/too-many-requests' ? 'Ya se mandó hace poco. Espera un momento.' : 'No se pudo mandar. Inténtalo otra vez.', 'error');
  }
}

export async function revisarConfirmacion() {
  try {
    if (!await yaConfirmo(currentUser())) { toast('Todavía no está confirmado'); return; }
  } catch { toast('No se pudo comprobar. Revisa la conexión.', 'error'); return; }
  closeSheet('grupomas-overlay');
  closeSheet('settings-overlay');
  toast('Listo, ya está confirmada');
  publicarLoPendiente();
  if ($('view-feed').classList.contains('active')) window.nav('feed', document.querySelector('.nav-item.active'));
}

/** Desde Ajustes. */
export async function openMenores() {
  abrirMas('Cuentas de menores de edad', '<p class="planner-hint">Cargando…</p>');
  await cargar();
  $('grupomas-body').innerHTML = esperaAdulto() ? espera() + bloqueCuidado() : `
    <p class="planner-hint">
      En la cuenta de alguien menor, una persona adulta decide los grupos abiertos y el asistente. El trueque queda cerrado.
    </p>
    ${bloqueCuidado()}`;
}

function pintarAbiertos() {
  const hueco = $('gru-abiertos');
  if (!hueco) return;
  if (!datos.abiertos) { hueco.innerHTML = '<p class="planner-hint">Buscando…</p>'; return; }
  const fuera = ocultos();
  const lista = buscarGrupos(datos.abiertos, filtro)
    .filter((x) => !x.miembros.includes(myUid()) && !fuera.includes(x.duena));
  hueco.innerHTML = lista.length
    ? lista.map(filaGrupo).join('')
    : `<p class="set-fineprint">${filtro ? 'Ningún grupo abierto coincide.' : 'Todavía no hay grupos abiertos. El primero puede ser tuyo.'}</p>`;
}

export function filtrarGrupos(texto) {
  filtro = texto;
  pintarAbiertos();
}

/* ── UN GRUPO ────────────────────────────────────────────────── */

export async function openGrupo(id) {
  openSheet('grupo-overlay');
  destapados = new Set();
  abierto = null;
  $('grupo-titulo').textContent = 'Grupo';
  $('grupo-body').innerHTML = '<p class="planner-hint">Cargando…</p>';
  if (!datos) await cargar();
  await recargarGrupo(id);
}

async function recargarGrupo(id) {
  const grupo = await g.leerGrupo(id);
  if (!grupo) {
    $('grupo-body').innerHTML = `
      <div class="empty">
        <div class="empty-rune">${ico('fichas', 'ico-lg')}</div>
        <div class="empty-text">Este grupo ya no está disponible</div>
      </div>`;
    return;
  }
  const soyParte = grupo.miembros.includes(myUid());
  const [perfiles, dentro] = await Promise.all([
    profilesOf(grupo.miembros),
    soyParte ? g.leerDentro(id) : { avances: [], mensajes: [] },
  ]);
  abierto = { grupo, soyParte, perfiles, ...dentro };
  pintarGrupo();
}

function pintarGrupo() {
  if (!abierto) return;
  const { grupo } = abierto;
  $('grupo-titulo').textContent = grupo.nombre;
  $('grupo-body').innerHTML = `
    <div class="prof-book">
      ${portada(grupo.libro)}
      <div class="prof-book-txt">
        <div class="prof-book-title">${esc(grupo.libro.title)}</div>
        <div class="prof-book-author">${esc(grupo.libro.author)}</div>
        <div class="gru-dato">${personasTexto(grupo.miembros.length)} · ${grupo.abierto ? 'Grupo abierto' : 'Con invitación'}</div>
      </div>
    </div>
    ${grupo.descripcion ? `<p class="prof-bio">${esc(grupo.descripcion)}</p>` : ''}
    ${abierto.soyParte ? porDentro() : porFuera()}`;
}

/** Lo que ve quien todavía no ha entrado: quién hay, y la puerta que le toca. */
function porFuera() {
  const { grupo, perfiles } = abierto;
  const { bloqueados } = misBloqueos();
  const conBloqueada = grupo.miembros.some((u) => bloqueados.includes(u));
  return `
    <h4 class="prof-sec-title">Quién está</h4>
    ${perfiles.slice(0, 12).map((p) => `
      <div class="pers-row" onclick="openProfile('${esc(p.username)}')">
        <div class="pers-avatar">${esc(inicial(p.name || p.username))}</div>
        <div class="pers-txt">
          <div class="pers-name">${esc(p.name || p.username)}${p.uid === grupo.duena ? ' · lleva el grupo' : ''}</div>
          <div class="pers-handle">@${esc(p.username)}</div>
        </div>
      </div>`).join('')}
    ${conBloqueada ? '<p class="planner-hint warn gru-antes">En este grupo hay alguien a quien bloqueaste.</p>' : ''}
    <p class="planner-hint gru-antes">Al entrar, el grupo ve tu nombre, por dónde vas y lo que escribas.</p>
    ${puerta(grupo)}
    ${pieDelGrupo(grupo)}`;
}

function puerta(grupo) {
  const { cuidado, permisos, permisosPedidos } = datos;
  const pedido = permisosPedidos.find((p) => p.grupoId === grupo.id);
  if (pedido) {
    return `
      <button class="btn-magic full" onclick="responderPermiso('${esc(pedido.id)}',true)">Dar permiso a ${esc(nombreDe(pedido.menor))}</button>
      <button class="btn-ghost full" onclick="responderPermiso('${esc(pedido.id)}',false)">No por ahora</button>`;
  }
  const entrar = `<button class="btn-magic full" onclick="entrarAlGrupo()">Entrar al grupo</button>`;
  if (!grupo.abierto || !cuidado) return entrar;
  const mio = permisos.find((p) => p.grupoId === grupo.id);
  if (mio?.estado === 'si') return entrar;
  if (mio) return `<p class="planner-hint">Ya le pediste permiso a ${esc(nombreDe(cuidado.adulto))}. Cuando diga que sí, podrás entrar.</p>`;
  if (!cuidado.adulto) return '<button class="btn-magic full" onclick="openElegirAdulto()">Elegir a la persona adulta</button>';
  return `<button class="btn-magic full" onclick="pedirPermisoGrupo()">Pedirle permiso a ${esc(nombreDe(cuidado.adulto))}</button>`;
}

const pieDelGrupo = (grupo) => `
  <div class="feed-pie">
    ${abierto.soyParte ? '<button class="btn-mini" onclick="salirDelGrupo()">Salir del grupo</button>' : ''}
    ${grupo.duena === myUid() ? '' : `
      <button class="btn-mini" onclick="openReport('grupo','${esc(grupo.id)}','${esc(grupo.duena)}')">Reportar el grupo</button>`}
  </div>`;

function porDentro() {
  const { grupo, avances, perfiles, mensajes } = abierto;
  const yo = myUid();
  const pct = miPct(grupo.libro, avances, yo);
  const filas = filasDePersonas({ grupo, avances, perfiles, yo, ocultos: ocultos() });
  const ritmo = ritmoTexto({ libro: grupo.libro, meta: grupo.meta, pct });
  const visibles = mensajes.filter((m) => !ocultos().includes(m.uid));
  const sola = grupo.miembros.length === 1;

  return `
    ${ritmo ? `<p class="planner-hint gru-antes">${esc(ritmo)}</p>` : ''}
    ${grupo.duena === yo ? `
      <div class="gru-lleva">
        <button class="${sola ? 'btn-magic' : 'btn-ghost'}" onclick="openInvitar()">Invitar</button>
        <button class="btn-ghost" onclick="openCambiarGrupo()">Cambiar libro o fecha</button>
      </div>` : ''}

    <h4 class="prof-sec-title">Por dónde vamos</h4>
    ${miAvance(grupo.libro, pct)}
    ${filas.map(filaPersona).join('')}

    <h4 class="prof-sec-title gru-charla">Qué nos va pareciendo</h4>
    ${visibles.length ? visibles.map((m) => mensaje(m, pct)).join('')
      : '<p class="set-fineprint">Todavía no ha escrito nadie. Puedes empezar tú.</p>'}
    <div class="cmt-write">
      <textarea class="review-txt" id="gru-texto" maxlength="${MAX}" placeholder="¿Qué te está pareciendo?"></textarea>
      <p class="set-fineprint">Quien vaya más atrás que tú lo verá tapado, para no contarle lo que pasa.</p>
      <button class="btn-magic full gru-antes" onclick="escribirEnGrupo()">Publicar en el grupo</button>
    </div>
    ${pieDelGrupo(grupo)}`;
}

/* La casilla viene con lo que ya dice mi biblioteca: apuntar la misma
   página en dos sitios es lo que hace que nadie apunte ninguna. */
function miAvance(libro, pct) {
  const mio = miLibro(libro);
  const enCasa = mio ? progressPct(mio.id) : 0;
  const van = Math.max(pct, enCasa);
  const valor = libro.pages ? Math.round((van / 100) * libro.pages) : van;
  return `
    <div class="progress-row">
      <label class="progress-of" for="gru-voy">${libro.pages ? 'Voy en la página' : 'Llevo el'}</label>
      <input class="page-input" id="gru-voy" type="number" inputmode="numeric" min="0" max="${libro.pages || 100}" value="${valor || ''}" placeholder="0">
      <span class="progress-of">${libro.pages ? `de ${libro.pages}` : '%'}</span>
      <button class="btn-mini activo" onclick="guardarMiAvance()">Guardar</button>
    </div>`;
}

const filaPersona = (p) => `
  <div class="pers-row gru-quieta">
    <div class="pers-avatar">${esc(inicial(p.name))}</div>
    <div class="pers-txt">
      <div class="gru-linea">
        <span class="pers-name">${p.mio ? 'Tú' : esc(p.name)}</span>
        <span class="progress-pct">${p.pct >= 100 ? 'Terminó' : `${p.pct} %`}</span>
      </div>
      <div class="mini-bar"><div class="mini-bar-fill" style="width:${p.pct}%"></div></div>
      ${p.lleva ? '<div class="pers-handle">Lleva el grupo</div>' : ''}
    </div>
    ${p.mio ? '' : `<button class="btn-mini" onclick="openPersonaGrupo('${esc(p.uid)}')" aria-label="Opciones sobre ${esc(p.name)}">⋯</button>`}
  </div>`;

function mensaje(m, pct) {
  const { grupo, perfiles } = abierto;
  const yo = myUid();
  const p = perfiles.find((x) => x.uid === m.uid);
  const deQuien = p?.name || m.name || m.username || 'Alguien';
  const nombre = m.uid === yo ? 'Tú' : deQuien;
  const cubierto = tapado(m, { libro: grupo.libro, pct, yo }) && !destapados.has(m.id);
  return `
    <div class="cmt">
      <div class="pers-avatar cmt-avatar">${esc(inicial(deQuien))}</div>
      <div class="cmt-cuerpo">
        <div class="cmt-cab">
          <span class="cmt-quien">${esc(nombre)}</span>
          <span class="cmt-cuando">${esc(cuandoTexto(m.at))}</span>
        </div>
        ${cubierto
          ? `<button class="cmt-spoiler-tapa" onclick="destaparEnGrupo('${esc(m.id)}')">Lo escribió al ${m.pct} % del libro y tú vas en el ${pct} %. Toca si quieres leerlo ya.</button>`
          : `<p class="cmt-texto">${esc(m.texto)}</p>`}
        <div class="cmt-acciones">
          ${m.uid === yo || grupo.duena === yo ? `<button class="btn-mini" onclick="borrarDelGrupo('${esc(m.id)}')">Borrar</button>` : ''}
          ${m.uid === yo ? '' : `<button class="btn-mini" onclick="reportarMensaje('${esc(m.id)}')">Reportar</button>`}
        </div>
      </div>
    </div>`;
}

export function destaparEnGrupo(id) {
  destapados.add(id);
  pintarGrupo();
}

/* Repintar borraría lo que se estaba escribiendo. */
function repintarSinPerder() {
  const texto = $('gru-texto')?.value || '';
  pintarGrupo();
  if ($('gru-texto')) $('gru-texto').value = texto;
}

export async function guardarMiAvance() {
  const { grupo } = abierto;
  const r = await g.guardarAvance(grupo, $('gru-voy').value);
  if (!r.ok) { toast(r.error, 'error'); return; }
  abierto.avances = [...abierto.avances.filter((a) => a.uid !== myUid()), r.avance];
  repintarSinPerder();
  toast(r.avance.pct >= 100 ? '¡Lo terminaste!' : 'El grupo ya ve por dónde vas');
  /* Y a mi biblioteca, si el libro está y esto es un avance. */
  const mio = miLibro(grupo.libro);
  const total = mio && pageCount(findBook(mio.id).pages);
  const pagina = total ? Math.round((r.avance.pct / 100) * total) : 0;
  if (pagina > (mio ? pagesRead(mio.id) : 0)) setPage(mio.id, pagina);
}

export async function escribirEnGrupo() {
  const { grupo, avances } = abierto;
  const r = await g.escribir(grupo, $('gru-texto').value, miPct(grupo.libro, avances, myUid()));
  if (!r.ok) { toast(r.error, 'error'); return; }
  abierto.mensajes = [...abierto.mensajes, r.mensaje];
  pintarGrupo();
  toast('Publicado');
}

export async function borrarDelGrupo(id) {
  const r = await g.borrarMensaje(abierto.grupo.id, id);
  if (!r.ok) { toast(r.error, 'error'); return; }
  abierto.mensajes = abierto.mensajes.filter((m) => m.id !== id);
  repintarSinPerder();
}

/* El texto va por aquí y no dentro del `onclick`: es lo que escribió
   otra persona, y dentro del atributo una comilla suya cerraría la
   cadena y lo que siguiera se ejecutaría. */
export function reportarMensaje(id) {
  const m = abierto.mensajes.find((x) => x.id === id);
  if (m) window.openReport('comentario', `grupos/${abierto.grupo.id}/mensajes/${id}`, m.uid, m.texto);
}

/* ── ENTRAR Y SALIR ──────────────────────────────────────────── */

export async function entrarAlGrupo() {
  const { grupo } = abierto;
  /* Se pregunta al entrar a uno abierto y no se guarda la respuesta: la
     edad de quien lee no hace falta para nada más. */
  if (grupo.abierto && !datos.cuidado) {
    const adulta = await confirmAction({
      title: '¿Tienes 18 años o más?',
      body: 'En un grupo abierto puede entrar gente que no conoces. Si esta cuenta es de alguien menor de edad, cancela y elige a la persona adulta que da el permiso.',
      confirmLabel: 'Sí, entrar',
    });
    if (!adulta) return;
  }
  const r = await g.entrar(grupo.id);
  if (!r.ok) { toast(r.error, 'error'); return; }
  toast('Ya estás en el grupo');
  await refrescar(grupo.id);
}

export async function rechazarGrupo(id) {
  const r = await g.rechazarInvitacion(id);
  if (!r.ok) { toast(r.error, 'error'); return; }
  await refrescar();
}

export async function salirDelGrupo() {
  const { grupo } = abierto;
  const sola = grupo.miembros.length === 1;
  const si = await confirmAction({
    title: sola ? '¿Salir y borrar el grupo?' : '¿Salir del grupo?',
    body: sola
      ? 'Eres la única persona, así que el grupo y lo que hay escrito se borran.'
      : 'Dejas de ver la conversación. Lo que escribiste se queda; si no quieres, bórralo antes.',
    confirmLabel: 'Salir',
    danger: true,
  });
  if (!si) return;
  const r = await g.salir(grupo);
  if (!r.ok) { toast(r.error, 'error'); return; }
  closeSheet('grupo-overlay');
  toast('Saliste del grupo');
  await refrescar();
}

/** Volver a leer y pintar lo que esté a la vista. */
async function refrescar(grupoId = null) {
  await cargar();
  if (datos.abiertos) datos.abiertos = (await g.gruposAbiertos()).sort((a, b) => b.at - a.at);
  pintarSlot();
  if ($('grupos-overlay').classList.contains('open')) pintarLista();
  if (grupoId) await recargarGrupo(grupoId);
}

document.addEventListener('bloqueos', () => {
  if (abierto && $('grupo-overlay').classList.contains('open')) repintarSinPerder();
});

/* ── CREAR Y CAMBIAR ─────────────────────────────────────────── */

const abrirMas = (titulo, html) => {
  $('grupomas-titulo').textContent = titulo;
  $('grupomas-body').innerHTML = html;
  openSheet('grupomas-overlay');
};

const ORDEN = { reading: 0, pending: 1, read: 2 };

function formulario(grupo = null) {
  const libros = [...allBooks()].sort((a, b) =>
    ORDEN[statusOf(a.id)] - ORDEN[statusOf(b.id)] || a.title.localeCompare(b.title));
  const elegido = grupo && miLibro(grupo.libro)?.id;
  const otro = grupo ? !elegido : !libros.length;
  const hoy = new Date().toLocaleDateString('sv');
  return `
    <div class="fg">
      <label class="flabel" for="gru-nombre">Cómo se llama el grupo</label>
      <input class="finput" id="gru-nombre" maxlength="${MAX_NOMBRE}" value="${esc(grupo?.nombre || '')}" placeholder="Club de los jueves">
    </div>
    <div class="fg">
      <label class="flabel" for="gru-libro">Qué van a leer</label>
      <select class="fselect" id="gru-libro" onchange="cambiarLibroGrupo(this.value)">
        ${libros.map((b) => `<option value="${esc(b.id)}" ${b.id === elegido ? 'selected' : ''}>${esc(b.title)}</option>`).join('')}
        <option value="" ${otro ? 'selected' : ''}>Otro libro…</option>
      </select>
    </div>
    <div id="gru-otro" ${otro ? '' : 'hidden'}>
      <div class="fg"><input class="finput" id="gru-titulo" maxlength="200" placeholder="Título" aria-label="Título" value="${otro ? esc(grupo?.libro.title || '') : ''}"></div>
      <div class="fg"><input class="finput" id="gru-autor" maxlength="120" placeholder="Autor" aria-label="Autor" value="${otro ? esc(grupo?.libro.author || '') : ''}"></div>
      <div class="fg"><input class="finput" id="gru-paginas" type="number" inputmode="numeric" placeholder="Páginas, si las sabes" aria-label="Páginas" value="${otro ? (grupo?.libro.pages || '') : ''}"></div>
    </div>
    <div class="fg">
      <label class="flabel" for="gru-meta">Para cuándo terminarlo (opcional)</label>
      <input class="finput" id="gru-meta" type="date" min="${hoy}" value="${esc(grupo?.meta || '')}">
    </div>
    <div class="fg">
      <label class="flabel" for="gru-desc">De qué va el grupo (opcional)</label>
      <textarea class="review-txt" id="gru-desc" maxlength="${MAX_DESCRIPCION}">${esc(grupo?.descripcion || '')}</textarea>
    </div>`;
}

export function cambiarLibroGrupo(id) { $('gru-otro').hidden = !!id; }

function leerFormulario() {
  const b = findBook($('gru-libro').value);
  return {
    nombre: $('gru-nombre').value,
    descripcion: $('gru-desc').value,
    meta: $('gru-meta').value,
    libro: b
      ? { title: b.title, author: b.author, pages: pageCount(b.pages), cover: coverOf(b.id) }
      : { title: $('gru-titulo').value, author: $('gru-autor').value, pages: $('gru-paginas').value },
  };
}

export function openCrearGrupo() {
  const menor = !!datos.cuidado;
  abrirMas('Crear un grupo', `
    ${formulario()}
    <div class="fg">
      <span class="flabel">Quién puede entrar</span>
      <label class="gru-tipo">
        <input type="radio" name="gru-tipo" value="cerrado" checked>
        ${dibujo('llave', 'gru-sello')}
        <span><b>Solo con invitación</b><small>Invitas tú, a gente que ya te sigue.</small></span>
      </label>
      <label class="gru-tipo ${menor ? 'gru-no' : ''}">
        <input type="radio" name="gru-tipo" value="abierto" ${menor ? 'disabled' : ''}>
        ${dibujo('puerta', 'gru-sello')}
        <span><b>Abierto</b><small>${menor
          ? 'Una cuenta de alguien menor de edad no puede crear grupos abiertos.'
          : 'Lo encuentra y entra cualquiera que use la app. Es para mayores de edad.'}</small></span>
      </label>
      <p class="set-fineprint">Esto no se puede cambiar después.</p>
    </div>
    <button class="btn-magic full" onclick="crearElGrupo()">Crear el grupo</button>`);
}

export async function crearElGrupo() {
  const abre = document.querySelector('[name="gru-tipo"]:checked').value === 'abierto';
  const r = await g.crearGrupo({ ...leerFormulario(), abierto: abre });
  if (!r.ok) { toast(r.error, 'error'); return; }
  closeSheet('grupomas-overlay');
  openSheet('grupo-overlay');
  destapados = new Set();
  await refrescar(r.grupo.id);
  toast('Grupo creado');
}

export function openCambiarGrupo() {
  abrirMas('Cambiar el grupo', `
    ${formulario(abierto.grupo)}
    <p class="planner-hint">Si cambias de libro, el avance de cada quien empieza de cero.</p>
    <button class="btn-magic full" onclick="guardarCambiosGrupo()">Guardar</button>`);
}

export async function guardarCambiosGrupo() {
  const { id } = abierto.grupo;
  const r = await g.cambiarGrupo(id, leerFormulario());
  if (!r.ok) { toast(r.error, 'error'); return; }
  closeSheet('grupomas-overlay');
  await refrescar(id);
}

/* ── INVITAR ─────────────────────────────────────────────────── */

export async function openInvitar() {
  const { grupo } = abierto;
  abrirMas('Invitar al grupo', '<p class="planner-hint">Buscando quién te sigue…</p>');
  const [siguen, yaInvite] = await Promise.all([followersOf(myUid()), g.invitadasPorMi(grupo.id)]);
  const gente = (await profilesOf(siguen))
    .filter((p) => !grupo.miembros.includes(p.uid) && !ocultos().includes(p.uid));
  $('grupomas-body').innerHTML = `
    <p class="planner-hint">Puedes invitar a quien ya te sigue. Así a nadie le llega una invitación de alguien que no conoce.</p>
    ${gente.map((p) => `
      <div class="pers-row gru-quieta">
        <div class="pers-avatar">${esc(inicial(p.name || p.username))}</div>
        <div class="pers-txt">
          <div class="pers-name">${esc(p.name || p.username)}</div>
          <div class="pers-handle">@${esc(p.username)}</div>
        </div>
        ${yaInvite.includes(p.uid)
          ? '<span class="prof-flag on">Invitación enviada</span>'
          : `<button class="btn-mini activo" onclick="invitarA('${esc(p.uid)}')">Invitar</button>`}
      </div>`).join('') || '<p class="set-fineprint">No queda nadie por invitar entre quienes te siguen.</p>'}
    <p class="set-fineprint">¿Falta alguien? Pásale tu link, y cuando te siga aparecerá aquí.</p>
    <button class="btn-ghost full gru-antes" onclick="openInvite()">Compartir mi link</button>`;
}

export async function invitarA(quien) {
  const r = await g.invitar(abierto.grupo, quien);
  if (!r.ok) { toast(r.error, 'error'); return; }
  toast('Invitación enviada');
  await openInvitar();
}

/* ── UNA PERSONA DEL GRUPO ───────────────────────────────────── */

export function openPersonaGrupo(quien) {
  const { grupo, avances, perfiles } = abierto;
  const p = filasDePersonas({ grupo, avances, perfiles, yo: myUid() }).find((x) => x.uid === quien);
  if (!p) return;
  const fila = (titulo, sub, accion) => `
    <div class="set-row" onclick="closeGrupoMas();${accion}">
      <div><div class="set-row-title">${titulo}</div><div class="set-row-sub">${sub}</div></div>
      <span class="set-chev">›</span>
    </div>`;
  abrirMas(p.name, `
    ${p.username ? fila('Ver su perfil', 'Lo que lee y lo que ha terminado.', `openProfile('${esc(p.username)}')`) : ''}
    ${fila('Bloquear o silenciar', 'Dejas de ver lo que escribe, aquí y en toda la app.', `openBlock('${esc(quien)}')`)}
    ${fila('Reportar', 'Lo mira una persona. No le decimos a nadie que fuiste tú.', `openReport('perfil','${esc(quien)}','${esc(quien)}')`)}
    ${grupo.duena === myUid() ? fila('Sacar del grupo', 'No podrá volver a entrar.', `sacarDelGrupo('${esc(quien)}')`) : ''}`);
}

export async function sacarDelGrupo(quien) {
  const si = await confirmAction({
    title: '¿Sacar a esta persona?', body: 'No podrá volver a entrar a este grupo.', confirmLabel: 'Sacar', danger: true,
  });
  if (!si) return;
  const r = await g.sacar(abierto.grupo.id, quien);
  if (!r.ok) { toast(r.error, 'error'); return; }
  await refrescar(abierto.grupo.id);
}

/* ── LA CUENTA DE ALGUIEN MENOR ──────────────────────────────── */

let candidata = null;

export function openElegirAdulto() {
  candidata = null;
  abrirMas('Quién da el permiso', `
    <p class="planner-hint">
      Una persona adulta da permiso, grupo por grupo, para entrar a los abiertos, y enciende el asistente si quiere.
      Solo ella podrá quitar esto después.
      ${datos.cuidado ? '' : 'Al marcar la cuenta se cierra el trueque, se retiran los libros ofrecidos y se apaga el asistente. No se borra nada.'}
    </p>
    <div class="uname-field">
      <span class="uname-at">@</span>
      <input class="finput uname-input" id="gru-adulto" autocapitalize="none" autocomplete="off" spellcheck="false"
             placeholder="su @usuario en la app" aria-label="El @usuario de la persona adulta">
    </div>
    <button class="btn-ghost full gru-antes" onclick="buscarAdulto()">Buscar</button>
    <div id="gru-adulto-r"></div>`);
}

export async function buscarAdulto() {
  const texto = $('gru-adulto').value.trim().replace(/^@/, '').toLowerCase();
  const p = (await searchPeople(texto)).find((x) => x.username === texto);
  candidata = p && p.uid !== myUid() ? p : null;
  $('gru-adulto-r').innerHTML = candidata ? `
    <div class="pers-row gru-quieta">
      <div class="pers-avatar">${esc(inicial(p.name || p.username))}</div>
      <div class="pers-txt"><div class="pers-name">${esc(p.name || p.username)}</div><div class="pers-handle">@${esc(p.username)}</div></div>
    </div>
    <button class="btn-magic full" onclick="guardarAdulto()">Es mi persona adulta</button>`
    : '<p class="planner-hint warn gru-antes">No hay nadie con ese @usuario. Tiene que tener cuenta en la app.</p>';
}

export async function guardarAdulto() {
  /* Los ofrecidos se retiran, que no es borrarlos. Antes de marcar la
     cuenta y no después, para no dejar a medias lo que se prometió. */
  if (!datos.cuidado) await Promise.all((await misPublicaciones()).filter((p) => p.activa).map((p) => retirar(p.id)));
  const r = await g.ponerAdulto(candidata.uid, !!datos.cuidado);
  if (!r.ok) { toast(r.error, 'error'); return; }
  closeSheet('grupomas-overlay');
  toast('Listo. Ahora esa persona da los permisos.');
  const aLaVista = $('grupo-overlay').classList.contains('open') && abierto?.grupo.id;
  await refrescar(aLaVista || null);
}

export async function pedirPermisoGrupo() {
  const r = await g.pedirPermiso(abierto.grupo, datos.cuidado.adulto);
  if (!r.ok) { toast(r.error, 'error'); return; }
  toast('Permiso pedido');
  await refrescar(abierto.grupo.id);
}

export async function responderPermiso(id, si) {
  const p = datos.permisosPedidos.find((x) => x.id === id);
  const r = await (si ? g.darPermiso(p) : g.negarPermiso(p));
  if (!r.ok) { toast(r.error, 'error'); return; }
  closeSheet('grupo-overlay');
  toast(si ? 'Permiso dado' : 'Listo, no entra');
  await refrescar();
}

const conAsistente = (menor) => datos.cuidadas.find((c) => c.menor === menor)?.agente === true;

export async function cambiarAsistente(menor) {
  const encender = !conAsistente(menor);
  if (encender) {
    const si = await confirmAction({
      title: '¿Encender el asistente?',
      body: `Es Claude, una inteligencia artificial de Anthropic, en Estados Unidos. No es una persona y puede equivocarse.
        No recibe el nombre ni el correo de la cuenta, y puedes apagarlo cuando quieras.<br><br>
        Esto es lo que recibe, con las palabras que lee la cuenta que cuidas:
        <div class="notice-list">${WHAT_WE_SEND.map((x) => `
          <div class="notice-row"><div class="notice-what">${esc(x.que)}</div><div class="notice-sends">${esc(x.manda)}</div></div>`).join('')}</div>`,
      confirmLabel: 'Encenderlo',
    });
    if (!si) return;
  }
  const r = await g.ponerAsistente(menor, encender);
  if (!r.ok) { toast(r.error, 'error'); return; }
  toast(encender ? 'Encendido. Lo verá al volver a abrir la app.' : 'Apagado. Se aplica al volver a abrir la app.');
  await refrescar();
  openCuenta(menor);
}

export function openCuenta(menor) {
  abrirMas(nombreDe(menor), `
    <p class="planner-hint">Cuando quiera entrar a un grupo abierto, te llega aquí para que decidas.</p>
    <div class="set-row" onclick="cambiarAsistente('${esc(menor)}')">
      <div><div class="set-row-title">Asistente de inteligencia artificial</div>
        <div class="set-row-sub">${conAsistente(menor) ? 'Encendido. Toca para apagarlo.' : 'Apagado. Toca para ver qué recibe y encenderlo.'}</div></div>
      <span class="prof-flag ${conAsistente(menor) ? 'on' : ''}">${conAsistente(menor) ? 'Encendido' : 'Apagado'}</span>
    </div>
    <div class="set-row" onclick="soltarCuenta('${esc(menor)}',true)">
      <div><div class="set-row-title">Ya puede decidir sin mi permiso</div><div class="set-row-sub">Podrá entrar a los grupos abiertos, usar el trueque y encender el asistente.</div></div>
      <span class="set-chev">›</span>
    </div>
    <div class="set-row" onclick="soltarCuenta('${esc(menor)}',false)">
      <div><div class="set-row-title">No soy su persona adulta</div><div class="set-row-sub">Tendrá que elegir a otra. Mientras tanto no entra a grupos abiertos y el asistente se apaga.</div></div>
      <span class="set-chev">›</span>
    </div>`);
}

export async function soltarCuenta(menor, libre) {
  if (libre) {
    const si = await confirmAction({
      title: '¿Quitar el permiso?', body: 'Podrá entrar a cualquier grupo abierto, usar el trueque y encender el asistente sin preguntarte.', confirmLabel: 'Quitarlo', danger: true,
    });
    if (!si) return;
  }
  const r = await (libre ? g.yaDecideSola(menor) : g.noSoySuAdulto(menor));
  if (!r.ok) { toast(r.error, 'error'); return; }
  closeSheet('grupomas-overlay');
  await refrescar();
}
