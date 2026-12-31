/* DEMO · cuatro personas inventadas. */
export const PERSONAS = [
  { uid: 'carolina', nombre: 'Carolina', que: 'adulta' },
  { uid: 'luna', nombre: 'Luna', que: '11 años' },
  { uid: 'abril', nombre: 'Abril', que: 'amiga de Luna' },
  { uid: 'mateo', nombre: 'Mateo', que: 'alguien más' },
];
export const quienSoy = () => PERSONAS.find((p) => p.uid === localStorage.getItem('demo-quien')) || PERSONAS[1];
