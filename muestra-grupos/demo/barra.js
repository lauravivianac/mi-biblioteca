/* DEMO · cambiar de persona y volver a empezar. */
import { PERSONAS, quienSoy, caja } from './personas.js';
import { cambiar } from './auth.js';
import { reiniciar } from './firestore.js';
const b = document.createElement('div');
b.className = 'demo-barra';
b.innerHTML = `<label>Demo · eres <select aria-label="Persona de la demo">${PERSONAS.map((p) => `<option value="${p.uid}" ${p === quienSoy() ? 'selected' : ''}>${p.nombre} (${p.que})</option>`).join('')}</select></label><button>Empezar de nuevo</button>`;
document.body.append(b);
const amistades = () => window.nav('feed', document.querySelectorAll('.nav-item')[3]);
const cambia = async () => {
  document.querySelectorAll('.overlay.open').forEach((o) => window.closeSheet(o.id));
  await cambiar();
  amistades();
  window.scrollTo(0, 0);
};
const quien = b.querySelector('select');
quien.onchange = () => { caja.setItem('demo-quien', quien.value); cambia(); };
b.querySelector('button').onclick = async () => { await reiniciar(); cambia(); };
const ir = setInterval(() => {
  if (!document.body.classList.contains('signed-in') || !document.getElementById('loading-screen') || document.getElementById('loading-screen').style.display !== 'none') return;
  clearInterval(ir);
  amistades();
}, 100);
