/* Si el navegador no deja guardar, la demo guarda en la propia pestaña. */
export const caja = (() => {
  try { localStorage.setItem('demo-ok', '1'); return localStorage; } catch {
    let d = {}; try { d = JSON.parse(window.name || '{}'); } catch { d = {}; }
    const ya = () => { window.name = JSON.stringify(d); };
    return { getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = v; ya(); }, clear: () => { d = {}; ya(); } };
  }
})();
/* DEMO · cuatro personas inventadas. */
export const PERSONAS = [
  { uid: 'carolina', nombre: 'Carolina', que: 'adulta' },
  { uid: 'luna', nombre: 'Luna', que: '11 años' },
  { uid: 'abril', nombre: 'Abril', que: 'amiga de Luna' },
  { uid: 'mateo', nombre: 'Mateo', que: 'alguien más' },
];
export const quienSoy = () => PERSONAS.find((p) => p.uid === caja.getItem('demo-quien')) || PERSONAS[1];
