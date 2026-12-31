# Las ilustraciones de la repisa · `img/repisa/`

Encargadas a ChatGPT el 31 de diciembre de 2026, en una sola conversación para
que todas salieran de la misma mano. Ninguna lleva letras: el título lo escribe
`src/repisa-dibujo.js`.

El estilo que se repite en cada encargo:

```
Ilustración de libro álbum en acuarela con línea de tinta suave, pintada a
mano, grano de papel visible, colores cálidos y ricos, luz de vela. Sin texto,
sin letras, sin números, sin firma, sin marco.
```

| Ficheros | Qué es | Lo que no se puede mover |
|---|---|---|
| `cornisa-` `hueco-` `zocalo-<madera>` | el mueble, en tres piezas | el hueco empata consigo mismo por arriba y por abajo |
| `vela` `planta` `gato`… | un adorno, recortado al ras | apoya abajo; su proporción es la de `ADORNOS` |
| `lomo-1`…`lomo-8` | encuadernación, de frente | motivos solo arriba y abajo; el centro liso |
| `tapa-1`…`tapa-8` | la tapa de ese mismo lomo | motivo abajo; el centro liso |

El mueble se pidió entero, de frente, sin perspectiva y con tres huecos iguales,
y se cortó en piezas: así puede tener las baldas que quiera cada quien. Los
otros tres colores son el mismo dibujo con la madera cambiada.

**Para añadir un adorno:** pedirlo suelto, de frente, base plana y PNG con fondo
transparente; recortarlo al ras; guardarlo como `img/repisa/<id>.webp` de unos
300 px, y una línea en `ADORNOS` (`src/repisa-core.js`) con su proporción.
