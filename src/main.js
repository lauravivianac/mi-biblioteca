/* ─────────────────────────────────────────────────────────────
   ARRANQUE
   Une el acceso, los datos por usuaria, el tema y las vistas.
   ───────────────────────────────────────────────────────────── */

import { arrancarMuestra } from './muestra.js';
import {
  loadStore, settings, onSave, flush, setDisplayName, uid,
  onReadingDay, onDeleteUserData,
} from './store.js';
import { sincronizarPush, olvidarPush } from './push.js';
import * as instalar from './instalar.js';
import { applyTheme, localTheme } from './theme-engine.js';
import { seedNewAccount } from './store.js';
import * as views from './views.js';
import * as screens from './screens.js';
import * as addbook from './addbook.js';
import * as quotesui from './quotesui.js';
import * as playlist from './playlist.js';
import * as personajesui from './personajesui.js';
import * as finished from './finished.js';
import * as gapsui from './gapsui.js';
import * as duel from './duel.js';
import * as yearui from './yearui.js';
import * as shareui from './shareui.js';
import * as profileui from './profileui.js';
import * as socialui from './socialui.js';
import * as inviteui from './inviteui.js';
import * as feedui from './feedui.js';
import * as commentsui from './commentsui.js';
import * as swapui from './swapui.js';
import * as exploreui from './exploreui.js';
import * as petchat from './petchat.js';
import * as petask from './petask.js';
import * as chatui from './chatui.js';
import * as lugaresui from './lugaresui.js';
import * as shelvesui from './shelvesui.js';
import * as habitoui from './habitoui.js';
import * as separadoresui from './separadoresui.js';
import * as avisosui from './avisosui.js';
import * as postsui from './postsui.js';
import * as repisaui from './repisaui.js';
import { loadMyBlocks } from './moderation.js';
import { setConsentPrompt } from './agent.js';
import { $, backdropClose, closeSheet } from './ui.js';

/* ── TEMA ────────────────────────────────────────────────────── */
// El tema local ya se pintó en el <head>; aquí se aplica completo.
applyTheme(localTheme(), { persistLocal: false });

/* ── NAVEGACIÓN ──────────────────────────────────────────────── */

function nav(view, el) {
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active'));
  $('view-' + view)?.classList.add('active');
  el?.classList.add('active');
  if (view === 'plan') views.renderPlan();
  if (view === 'biblioteca') views.renderLib();
  if (view === 'tracker') views.renderTracker();
  if (view === 'feed') feedui.renderFeed();
  if (view === 'trueque') exploreui.renderTrueque();
  if (view === 'repisa') repisaui.renderRepisa(); else repisaui.salirDeRepisa();
}

/* ── INDICADOR DE GUARDADO ───────────────────────────────────── */

onSave((state) => {
  const el = $('save-state');
  if (!el) return;
  el.dataset.state = state;
  el.textContent = { saving: 'Guardando…', saved: '', offline: 'Sin conexión · guardado aquí' }[state] || '';
});

const show = (id, on) => $(id)?.classList.toggle('visible', on);

/* ── EXPONER AL DOM ──────────────────────────────────────────── */
// Los onclick del marcado necesitan estas funciones en window,
// porque un <script type="module"> no comparte ámbito global.
/* El agente pregunta antes de mandar nada, y quien pregunta es la
   pantalla de screens.js. Se enchufa aquí para que src/agent.js no
   dependa de la interfaz. */
setConsentPrompt(screens.ensureAgentConsent);

/* Las suscripciones de aviso viven en el Worker, no en Firestore (ver
   src/push.js), así que store.js tiene que poder avisarle de dos
   cosas sin importarlo — lo importa él a su vez y sería una vuelta
   cerrada. Se enchufan aquí, por lo mismo que la línea de arriba. */
onReadingDay(sincronizarPush);
onDeleteUserData(olvidarPush);

Object.assign(window, {
  nav, closeSheet,
  ...addbook, ...quotesui, ...playlist, ...finished, ...gapsui, ...duel, ...yearui, ...shareui,
  ...profileui, ...socialui, ...inviteui, ...feedui, ...commentsui, ...swapui,
  ...exploreui, ...chatui, ...postsui, ...lugaresui, ...shelvesui, ...habitoui, ...avisosui,
  ...separadoresui, ...repisaui,
  ...petchat, ...petask,
  ...instalar,
  ...personajesui,
  closeStore: (e) => backdropClose(e, 'store-overlay'),
  closeRecs: (e) => backdropClose(e, 'recs-overlay'),
  closeSettings: (e) => backdropClose(e, 'settings-overlay'),
  closePlanner: (e) => backdropClose(e, 'planner-overlay'),
  ...views, ...screens,
});
window.deleteBook = views.deleteBook;
/* Para quien está mirando un perfil sin cuenta y decide crearse una. */
window.openAuthScreen = () => {
  closeSheet('profile-overlay');
  show('auth-screen', true);
};
window.closeThemeStore = screens.closeThemeStore;

/* ── CICLO DE VIDA ───────────────────────────────────────────── */

arrancarMuestra().then(() => {
  document.body.classList.add('signed-in');
  applyTheme(settings().themeId || localTheme());
  views.refreshAll();
  $('loading-screen').style.display = 'none';
  nav('biblioteca', document.querySelectorAll('.nav-item')[1]);
});

/* Cambiar de link sin recargar (volver atrás, pegar otro) también abre.
   Y también apunta por quién se entró, si aún no hay cuenta: llegar por
   un link y navegar un poco antes de decidirse es lo normal. */
window.addEventListener('hashchange', () => {
  const quien = profileui.openProfileFromHash();
  if (!quien || uid()) return;
  inviteui.rememberInviter(quien);
  /* Y también aquí se aparta la puerta: pegar un link de perfil
     estando en la pantalla de acceso tiene que enseñar el perfil, no
     dejarlo abierto detrás de un formulario. */
  show('auth-screen', false);
});

/* ── SERVICE WORKER ──────────────────────────────────────────── */

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

window.addEventListener('beforeunload', () => { flush(); });
