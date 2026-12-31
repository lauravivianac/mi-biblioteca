/* Firebase Auth de mentira: lo justo que usa src/auth.js. */
export const cuentas = new Map(JSON.parse(localStorage.getItem('p-cuentas') || '[]')); export const correos = []; let oyente = null;
const guarda = () => { localStorage.setItem('p-cuentas', JSON.stringify([...cuentas])); localStorage.setItem('p-yo', auth.currentUser?.email || ''); pinta(); };
const cambio = () => { guarda(); oyente?.(auth.currentUser); };
export const auth = { currentUser: null };
const mal = (code) => Object.assign(new Error(code), { code });
export const getAuth = () => auth; export const setPersistence = async () => {}; export const browserLocalPersistence = 1;
const usuario = (c) => ({
  uid: c.uid, email: c.email, displayName: c.name || null, emailVerified: c.verificado,
  metadata: { creationTime: new Date(c.creada).toUTCString() },
  async reload() { this.emailVerified = c.verificado; },
  async getIdToken(nuevo) { if (nuevo) c.pase = c.verificado; return 't'; },
  async getIdTokenResult() { return { claims: { email_verified: c.pase }, authTime: new Date(c.entro).toUTCString() }; },
});
const entra = (c) => { c.entro = Date.now(); c.pase = c.verificado; auth.currentUser = usuario(c); setTimeout(cambio); return { user: auth.currentUser }; };
export const token = () => { const c = cuentas.get(auth.currentUser?.email); return c ? { uid: c.uid, token: { email_verified: c.pase } } : null; };
export async function createUserWithEmailAndPassword(_, email, pass) {
  if (cuentas.has(email)) throw mal('auth/email-already-in-use');
  const c = { uid: `u${cuentas.size}${email.split('@')[0]}`, email, pass, verificado: false, creada: Date.now() }; cuentas.set(email, c); return entra(c);
}
export async function signInWithEmailAndPassword(_, email, pass) { const c = cuentas.get(email); if (!c || c.pass !== pass) throw mal('auth/invalid-credential'); return entra(c); }
export const signOut = async () => { auth.currentUser = null; cambio(); };
export const sendEmailVerification = async (u) => { correos.push(u.email); };
export const updateProfile = async (u, d) => { cuentas.get(u.email).name = d.displayName; u.displayName = d.displayName; };
export const deleteUser = async (u) => { if (!cuentas.has(u.email)) throw mal('auth/no'); cuentas.delete(u.email); auth.currentUser = null; cambio(); };
export const onAuthStateChanged = (_, f) => { oyente = f; const c = cuentas.get(localStorage.getItem('p-yo')); if (c) { auth.currentUser = usuario(c); } setTimeout(() => f(auth.currentUser)); };
export const sendPasswordResetEmail = async () => {}; export const signInWithPopup = async () => { const e = `google${cuentas.size}@ejemplo.test`; const c = { uid: `u${cuentas.size}google`, email: e, name: 'Google', verificado: true, creada: Date.UTC(2027, 0, 5) }; cuentas.set(e, c); return entra(c); }; export const signInWithRedirect = async () => {};
export const getRedirectResult = async () => null; export const linkWithCredential = 0; export const EmailAuthProvider = 0;
export class GoogleAuthProvider { setCustomParameters() {} } export class OAuthProvider {}

const b = document.createElement('div'); b.id = 'p-barra';
b.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;background:#7a1f3d;color:#fff;font:12px system-ui;padding:4px 8px;display:flex;gap:8px;flex-wrap:wrap'; document.body.append(b);
function pinta() { b.innerHTML = 'PRUEBA ' + [...cuentas.values()].map((c) => `<button data-c="${c.email}">confirmar ${c.email}${c.verificado ? ' ✓' : ''}</button><button data-s="${c.email}">ser ${c.email}</button>`).join('') + ' <button data-v>envejecer</button> <button data-f>familia</button>'; }
b.onclick = async (e) => { const s = cuentas.get(e.target.dataset.s); if (s) { entra(s); return; }
  if ('f' in e.target.dataset) {
    const B = window.BASE.docs; const v = { verificado: true, creada: 0 };
    cuentas.set('carolina@ejemplo.test', { uid: 'carolina', email: 'carolina@ejemplo.test', name: 'Carolina', ...v });
    cuentas.set('luna@ejemplo.test', { uid: 'luna', email: 'luna@ejemplo.test', name: 'Luna', ...v, verificado: false });
    for (const u of ['carolina', 'luna']) { const n = u[0].toUpperCase() + u.slice(1);
      B.set(`users/${u}`, { settings: { onboarded: true, semillaEnBD: true, username: u, privacidadRevisada: 1, agentConsent: 'si' } }); B.set(`profiles/${u}`, { uid: u, username: u, name: n }); B.set(`usernames/${u}`, { uid: u });
      B.set(`users/${u}/books/b1`, { title: 'Momo', author: 'Michael Ende', custom: true, pages: 300, status: 'read' }); }
    B.set('swaps/x', { uid: 'luna', bookId: 'b1', title: 'Momo', author: 'M', city: 'bogota', activa: true });
    entra(cuentas.get('luna@ejemplo.test')); return; } const c = cuentas.get(e.target.dataset.c); if (c) c.verificado = true; if ('v' in e.target.dataset) for (const x of cuentas.values()) x.creada = 0; guarda(); };
pinta();
