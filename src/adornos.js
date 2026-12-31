/* ─────────────────────────────────────────────────────────────
   LOS ADORNOS DE LA REPISA, dibujados

   Con su color, no en línea como los iconos: aquí no son un botón, son
   una cosa puesta en una balda al lado de libros con foto. Cada uno
   llena su caja entera y APOYA ABAJO, que es lo que hace que se vea
   sobre la tabla y no flotando.

   Cuáles hay, cuánto miden y cómo se ganan está en repisa-core.js.
   ───────────────────────────────────────────────────────────── */

import { ADORNOS } from './repisa-core.js';

const DIBUJOS = {
  gato: `
    <path d="M31 42c8 1 9-8 4-11" fill="none" stroke="#d98f4e" stroke-width="4" stroke-linecap="round"/>
    <path d="M8 50c-2-14 2-22 12-22s14 8 12 22z" fill="#e7a562"/>
    <path d="M14 50c-1-9 1-14 6-14s7 5 6 14z" fill="#fbe9d0"/>
    <path d="m8 4 7 6h10l7-6 1 14c0 8-6 12-13 12S7 26 7 18z" fill="#e7a562"/>
    <path d="m10 8 4 4-4 3zM30 8l-4 4 4 3z" fill="#f6c9b0"/>
    <path d="M17 10v4M20 9v5M23 10v4" stroke="#c97c3a" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="15" cy="19" r="1.9" fill="#3a2a20"/><circle cx="25" cy="19" r="1.9" fill="#3a2a20"/>
    <path d="m18.6 22.4 1.4 1.4 1.4-1.4z" fill="#c4615a"/>
    <path d="M20 23.8c0 2-3 2.200-3.600.6M20 23.800c0 2 3 2.200 3.600.6" fill="none" stroke="#3a2a20" stroke-width=".9" stroke-linecap="round"/>`,
  vela: `
    <ellipse cx="15" cy="11" rx="11" ry="11" fill="#ffd27a" opacity=".28"/>
    <path class="adorno-llama" d="M15 2c4 5 5 8 5 11a5 5 0 0 1-10 0c0-3 1-6 5-11z" fill="#ffb03b"/>
    <path class="adorno-llama" d="M15 8c2 2.500 2.400 4 2.400 5.500a2.400 2.400 0 0 1-4.800 0c0-1.500.4-3 2.400-5.500z" fill="#fff3c4"/>
    <path d="M15 17v4" stroke="#4a3527" stroke-width="1.300"/>
    <path d="M7 21h16v35H7z" fill="#f6ead7"/>
    <path d="M7 21h16v5c-1.500 0-1.500 6-3.500 6s-1.500-4-3.500-4-1.500 8-3.700 8-1.300-9-3-9S8 30 7 30z" fill="#fffaf0"/>
    <path d="M19 26h4v30h-4z" fill="#000" opacity=".07"/>
    <path d="M2 56h26l-3 6H5z" fill="#c79a45"/><path d="M8 62h14v4H8z" fill="#a97f33"/>
    <path d="M2 56h26v1.600H2z" fill="#ecc878"/>`,
  planta: `
    <path d="M27 50C26 34 27 24 30 12" fill="none" stroke="#4d7a47" stroke-width="2"/>
    <path d="M27 48C20 40 13 36 7 34M27 46c7-7 13-10 19-11" fill="none" stroke="#4d7a47" stroke-width="2"/>
    <path d="M30 2c8 6 8 15 1 21-7-6-8-14-1-21z" fill="#7bb56a"/>
    <path d="M1 32c3-9 12-10 18-4-3 8-11 10-18 4z" fill="#69a55b"/>
    <path d="M53 32c-3-9-12-10-18-3 3 8 11 9 18 3z" fill="#88c077"/>
    <path d="M10 14c8-2 14 3 15 11-8 2-14-3-15-11z" fill="#8cc67c"/>
    <path d="M48 12c-8-1-13 4-13 12 8 1 13-4 13-12z" fill="#5f9a52"/>
    <path d="M30 4v18M3 32l14-3M51 32l-14-2M12 16l11 8M46 14 37 23" stroke="#3f6a3a" stroke-width=".8" opacity=".6" fill="none"/>
    <path d="M12 50h30l-4 28H16z" fill="#cf7d5b"/><path d="M36 50h6l-4 28h-5z" fill="#000" opacity=".1"/>
    <path d="M9 47h36v8H9z" fill="#dd8f6c"/><path d="M9 53.500h36v1.500H9z" fill="#000" opacity=".12"/>`,
  velita: `
    <ellipse cx="18" cy="8" rx="9" ry="8" fill="#ffd27a" opacity=".28"/>
    <path class="adorno-llama" d="M18 1c3 4 3.600 6 3.600 8a3.600 3.600 0 0 1-7.200 0c0-2 .6-4 3.600-8z" fill="#ffb03b"/>
    <path d="M18 12v5" stroke="#4a3527" stroke-width="1.100"/>
    <path d="M3 13h30v23a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill="#dfe9ea" opacity=".5"/>
    <path d="M5 17h26v18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#e9a9b8"/>
    <path d="M5 17h26v2.500H5z" fill="#f7cbd5"/>
    <path d="M10 23h16v9H10z" fill="#fffaf3"/><path d="M13 26h10M14.500 29h7" stroke="#a4707e" stroke-width="1" stroke-linecap="round"/>
    <path d="M6 15v20" stroke="#fff" stroke-width="1.600" opacity=".7" stroke-linecap="round"/>`,
  taza: `
    <path d="M13 8c0-3 3-3 3-7M21 8c0-3 3-3 3-7" fill="none" stroke="#fff" stroke-width="1.500" opacity=".45" stroke-linecap="round"/>
    <path d="M31 16h3a6 6 0 0 1 0 12h-4" fill="none" stroke="#7d9fb5" stroke-width="3.500"/>
    <path d="M4 11h28v16a9 9 0 0 1-9 9H13a9 9 0 0 1-9-9z" fill="#93b5c9"/>
    <path d="M4 11h28v3H4z" fill="#b9d3e0"/>
    <path d="M18 29c-5-3-7-5.500-7-8a3.500 3.500 0 0 1 7-1 3.500 3.500 0 0 1 7 1c0 2.500-2 5-7 8z" fill="#fdf3ee"/>`,
  flores: `
    <path d="M22 52C21 38 16 28 12 20M23 52c0-16 1-26 1-36M24 52c2-13 6-21 11-26" fill="none" stroke="#5c8a55" stroke-width="1.800"/>
    <path d="M21 42c-6 0-9-3-10-7 5-1 9 2 10 7zM25 40c5-1 8-4 8-8-5 0-8 3-8 8z" fill="#7bb06b"/>
    <g fill="#f2a7bd"><circle cx="24" cy="5" r="4.500"/><circle cx="30" cy="9.500" r="4.500"/><circle cx="28" cy="16" r="4.500"/><circle cx="20" cy="16" r="4.500"/><circle cx="18" cy="9.500" r="4.500"/></g><circle cx="24" cy="11" r="3.600" fill="#f7d56e"/>
    <g fill="#c9b2ea"><circle cx="10" cy="13" r="3.600"/><circle cx="15" cy="17" r="3.600"/><circle cx="13" cy="23" r="3.600"/><circle cx="7" cy="23" r="3.600"/><circle cx="5" cy="17" r="3.600"/></g><circle cx="10" cy="18.500" r="2.900" fill="#fff2c9"/>
    <g fill="#fbe3a4"><circle cx="36" cy="18" r="3.600"/><circle cx="41" cy="22" r="3.600"/><circle cx="39" cy="28" r="3.600"/><circle cx="33" cy="28" r="3.600"/><circle cx="31" cy="22" r="3.600"/></g><circle cx="36" cy="23.500" r="2.900" fill="#e59a5c"/>
    <path d="M15 48h16c-1 6 5 9 5 20 0 11-5 18-13 18S10 79 10 68c0-11 6-14 5-20z" fill="#e8dccb"/>
    <path d="M29 48h2c-1 6 5 9 5 20 0 11-5 18-13 18 9-6 9-26 6-38z" fill="#000" opacity=".08"/>
    <path d="M10.500 65c8 3 17 3 25 0v5c-8 3-17 3-25 0z" fill="#8fb0c4"/>`,
  globo: `
    <path d="M46 8A30 30 0 0 1 16 58" fill="none" stroke="#b98b3c" stroke-width="3" stroke-linecap="round"/>
    <circle cx="27" cy="30" r="23" fill="#7fb4cf"/>
    <path d="M12 16c6-5 14-5 17-1s-3 5-3 9-6 3-8 7-7 1-9-3 0-9 3-12zM34 28c5-3 12-1 14 3 0 6-4 13-9 16-4-2-3-6-5-9s-4-8 0-10z" fill="#9cc48a"/>
    <path d="M18 42c4 0 6 3 5 7-4-1-7-3-5-7z" fill="#9cc48a"/>
    <path d="M43 14a23 23 0 0 1-17 39 23 23 0 0 0 17-39z" fill="#000" opacity=".1"/>
    <path d="M12 19c3-5 8-8 13-8" stroke="#fff" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round"/>
    <path d="M25 58h6v9h-6z" fill="#a97f33"/><path d="M12 67h32l4 9H8z" fill="#7b4c2d"/><path d="M12 67h32v2.500H12z" fill="#99663f"/>`,
  trofeo: `
    <path d="M10 8H3c0 11 3 16 10 17M36 8h7c0 11-3 16-10 17" fill="none" stroke="#c99a35" stroke-width="3.200" stroke-linecap="round"/>
    <path d="M9 2h28c0 20-4 32-14 32S9 22 9 2z" fill="#ecc255"/>
    <path d="M30 2h7c0 20-4 32-14 32 6-5 8-17 7-32z" fill="#000" opacity=".1"/>
    <path d="M14 5c0 11 2 18 5 22" stroke="#fff" stroke-width="2.200" opacity=".6" fill="none" stroke-linecap="round"/>
    <path d="m23 9 2.300 4.700 5.200.7-3.800 3.600.9 5.100-4.600-2.400-4.600 2.400.9-5.100-3.800-3.600 5.200-.7z" fill="#fff6d6"/>
    <path d="M20.500 34h5v9h-5z" fill="#c99a35"/><path d="M13 43h20v5H13z" fill="#ecc255"/>
    <path d="M8 48h30v12H8z" fill="#6d4630"/><path d="M8 48h30v2H8z" fill="#8a5c40"/>`,
};

export function dibujoAdorno(id) {
  const a = ADORNOS.find((x) => x.id === id);
  if (!a) return '';
  return `<svg class="adorno" viewBox="0 0 ${a.w} ${a.h}" aria-hidden="true">${DIBUJOS[id]}</svg>`;
}
