/* DEMO · cambiar de persona y volver a empezar. */
import { PERSONAS, quienSoy } from './personas.js';
const b = document.createElement('div');
b.className = 'demo-barra';
b.innerHTML = `<label>Demo · eres <select aria-label="Persona de la demo">${PERSONAS.map((p) => `<option value="${p.uid}" ${p === quienSoy() ? 'selected' : ''}>${p.nombre} (${p.que})</option>`).join('')}</select></label><button>Empezar de nuevo</button>`;
document.body.append(b);
b.querySelector('select').onchange = (e) => { localStorage.setItem('demo-quien', e.target.value); location.reload(); };
b.querySelector('button').onclick = () => { localStorage.clear(); location.reload(); };
const ir = setInterval(() => {
  if (!document.body.classList.contains('signed-in') || !document.getElementById('loading-screen') || document.getElementById('loading-screen').style.display !== 'none') return;
  clearInterval(ir);
  window.nav('feed', document.querySelectorAll('.nav-item')[3]);
}, 100);
