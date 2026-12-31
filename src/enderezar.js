/* ─────────────────────────────────────────────────────────────
   ENDEREZAR LA FOTO DE UN LIBRO

   Un lomo mide dos dedos de ancho: en una foto normal lo que más se ve
   es la mesa. Y el libro casi nunca sale recto. Así que se marcan sus
   cuatro esquinas y de ahí sale el libro solo, plano y con su
   proporción de verdad, como si se hubiera escaneado.

   Hay otra razón, y pesa: LO DE ALREDEDOR NO SE GUARDA. Son fotos
   hechas en casa, y lo que hay detrás del libro no es asunto de nadie.

   Todo pasa en el teléfono.
   ───────────────────────────────────────────────────────────── */

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Abre la foto y la baja a un tamaño que el teléfono mueva sin sufrir. */
export async function abrirFoto(archivo, tope = 1600) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    await new Promise((si, no) => { img.onload = si; img.onerror = no; img.src = url; });
    const k = Math.min(1, tope / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally { URL.revokeObjectURL(url); }
}

/** Un cuarto de vuelta: el lomo fotografiado con el libro acostado. */
export function girarFoto(c) {
  const g = document.createElement('canvas');
  g.width = c.height; g.height = c.width;
  const x = g.getContext('2d');
  x.translate(g.width, 0); x.rotate(Math.PI / 2); x.drawImage(c, 0, 0);
  return g;
}

/* La transformación que lleva el cuadrado unidad a las cuatro esquinas
   (arriba-izquierda, arriba-derecha, abajo-derecha, abajo-izquierda). */
export function perspectiva([a, b, c, d]) {
  const sx = a.x - b.x + c.x - d.x; const sy = a.y - b.y + c.y - d.y;
  const dx1 = b.x - c.x; const dx2 = d.x - c.x;
  const dy1 = b.y - c.y; const dy2 = d.y - c.y;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = den ? (sx * dy2 - dx2 * sy) / den : 0;
  const h = den ? (dx1 * sy - sx * dy1) / den : 0;
  return (u, v) => {
    const w = g * u + h * v + 1;
    return {
      x: ((b.x - a.x + g * b.x) * u + (d.x - a.x + h * d.x) * v + a.x) / w,
      y: ((b.y - a.y + g * b.y) * u + (d.y - a.y + h * d.y) * v + a.y) / w,
    };
  };
}

/** El libro recortado y plano. Devuelve el JPEG y su ancho entre alto. */
export function enderezar(foto, esquinas, alto = 640) {
  const [a, b, c, d] = esquinas;
  const proporcion = (dist(a, b) + dist(d, c)) / (dist(a, d) + dist(b, c));
  const W = Math.max(24, Math.min(alto, Math.round(alto * proporcion))); const H = alto;
  const de = foto.getContext('2d').getImageData(0, 0, foto.width, foto.height);
  const sale = document.createElement('canvas');
  sale.width = W; sale.height = H;
  const ctx = sale.getContext('2d');
  const a2 = ctx.createImageData(W, H);
  const en = perspectiva(esquinas);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const p = en((x + 0.5) / W, (y + 0.5) / H);
      const px = Math.max(0, Math.min(foto.width - 1.001, p.x));
      const py = Math.max(0, Math.min(foto.height - 1.001, p.y));
      const x0 = Math.floor(px); const y0 = Math.floor(py);
      const fx = px - x0; const fy = py - y0;
      const x1 = Math.min(foto.width - 1, x0 + 1); const y1 = Math.min(foto.height - 1, y0 + 1);
      const i = (y0 * foto.width + x0) * 4; const j = (y0 * foto.width + x1) * 4;
      const k = (y1 * foto.width + x0) * 4; const l = (y1 * foto.width + x1) * 4;
      const o = (y * W + x) * 4;
      for (let n = 0; n < 3; n += 1) {
        a2.data[o + n] = (de.data[i + n] * (1 - fx) + de.data[j + n] * fx) * (1 - fy)
          + (de.data[k + n] * (1 - fx) + de.data[l + n] * fx) * fy;
      }
      a2.data[o + 3] = 255;
    }
  }
  ctx.putImageData(a2, 0, 0);
  return { dataUrl: sale.toDataURL('image/jpeg', 0.8), proporcion: W / H };
}
