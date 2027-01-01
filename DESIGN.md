# Sistema de diseño de Ondaliento

La meta es que se sienta como una app de primera en un iPhone. Me guié por las guías de diseño de Apple, sin usar logos, íconos ni imágenes suyas. Los valores viven como variables al inicio del `<style>` en [`docs/index.html`](docs/index.html): se cambian ahí y aplican a toda la app.

## Marca

- **Nombre:** Ondaliento (onda y aliento). En el logo va en minúscula: «ondaliento». «Fibonacci» nombra la escalera, no la app.
- **Símbolo:** una línea que sube, baja y termina en el punto que viaja de la animación. Degradado de `#7ee0ff` (inhalar) a `#b79bff` (exhalar), puntas redondas, punto con centro blanco. Fondo: degradado radial de `#1b2f55` a `#05060a`.
- **Logo:** símbolo a la izquierda y nombre en Inter semibold. En el inicio va arriba a la izquierda (`.brand`); en la tarjeta para compartir, centrado arriba.
- **Íconos** (`docs/icons/`): `ondaliento.svg` (favicon, esquinas redondas), `ondaliento-192.png`, `ondaliento-512.png`, `ondaliento-maskable-512.png` (símbolo al 80 % para el recorte de Android) y `ondaliento-apple-180.png`. En tamaños pequeños el trazo es más grueso.
- **No hacer:** cambiar los colores del degradado, girar o deformar la línea, quitar el punto, ni poner el logo sobre fondos claros sin una versión de un solo color.
- **Si cambia un ícono:** usar un nombre de archivo nuevo y subir `VERSION` en `docs/sw.js`, porque Android y el navegador guardan el anterior.

## Principios

1. **Una sola acción principal por pantalla.** En el inicio es «Empezar».
2. **La onda es la protagonista.** Todo lo demás es quieto y discreto.
3. **Un toque hasta respirar.** Quien llega desde un video no debe buscar nada.
4. **Se lee en la oscuridad.** Fondo negro y texto claro.

## Color

| Variable | Valor | Para qué | Por qué |
|---|---|---|---|
| `--bg` | `#000` | Fondo | El negro puro es el fondo del modo oscuro de iOS y gasta menos en pantallas OLED. |
| `--surface` | `#1c1c1e` | Tarjetas y listas | Gris de sistema 6 en modo oscuro: separa sin usar bordes. |
| `--surface-2` | `#2c2c2e` | Botón secundario y niveles | Un paso más claro, para lo que va sobre una tarjeta. |
| `--label`, `--label-2`, `--label-3` | blanco a 100, 66 y 50 % | Texto | Tres niveles de importancia. El tercero es más claro que el de iOS para que el texto pequeño se lea. |
| `--inhale` | `#7ee0ff` | Inhalar | El color de la animación que ya te gustó. |
| `--exhale` | `#b79bff` | Exhalar | Igual. |
| `--tint` | degradado entre los dos | Solo el botón principal | Une inhalar y exhalar. Un solo elemento lo usa, para que se sepa qué tocar. |
| `--danger` | `#ff6165` | Borrar | Rojo de sistema. |

## Tipografía

En iPhone y Mac se usa la letra del sistema (San Francisco). En Android y Windows, Inter, que va incrustada.

| Estilo | Tamaño / interlínea | Peso |
|---|---|---|
| Título grande | 34 / 41 | 700 |
| Título 2 | 22 / 28 | 700 |
| Cuerpo | 17 / 22 | 400 |
| Subtítulo | 15 / 20 | 400 |
| Nota | 13 / 18 | 400 |
| Leyenda | 12 / 16 | 400 |

Nada baja de 11 px. Los números grandes van delgados porque a ese tamaño se leen bien.

## Espacio y forma

- Espacios: 4, 8, 12, 16, 24 y 32 px. Margen lateral: 20 px.
- Esquinas: 12 px en piezas pequeñas, 20 px en listas, 24 px en la tarjeta de práctica, píldora en botones.
- Todo lo que se toca mide al menos 44 × 44 px.

## Movimiento

- Cambios de pantalla: 0,45 s con `cubic-bezier(.32,.72,0,1)`, que frena suave.
- En el inicio, un punto recorre la onda cada 14 s. Con «reducir movimiento» activado, queda quieta.
- La animación de la sesión de Fibonacci (onda, punto, conteo) no cambia con este sistema.
- Todas las sesiones usan la misma línea con el punto. En las rápidas, retenciones y descansos la línea corre y el punto queda al centro.

## Piezas

- **Botón principal** (`.btn-primary`), **secundario** (`.btn-secondary`), **translúcido** (`.exit`), **de texto** (`.plain`).
- **Barra superior** (`.nav`): volver a la izquierda. En sesión, cerrar (X) a la izquierda y pausar a la derecha.
- **Pestañas** (`#tabs`): Hoy, Respiraciones y Progreso. Solo en esas tres pantallas.
- **Botones fijos abajo** (`.t-dock`): la acción de la ficha y del resultado, siempre a la vista.
- **Tarjeta de práctica** (`.practice`): onda, niveles y «Empezar». Si algún día hay más técnicas, cada una es una tarjeta igual.
- **Lista agrupada** (`.list`, `.u-group` con `.u-row`): datos, respiraciones y sesiones. Cada respiración muestra su ritmo dibujado.
- **Hoja** (`#sheet`): estudios, instalar y confirmaciones. Lo destructivo se confirma ahí, con «Cancelar» grande.

## Fuentes

- https://developer.apple.com/design/human-interface-guidelines/typography
- https://developer.apple.com/design/human-interface-guidelines/color

## Inicio (1 de enero de 2027)

Guiado por la skill `interface-quality` v1.2.0 (contrato en este archivo, capturas antes y después, revisión por anchos). El enfoque principal son los principios de [Layout de Apple](https://developer.apple.com/design/human-interface-guidelines/layout): lo más importante arriba, alineación, grupos claros y revelar por pasos. Se conservan la marca, los colores y la letra de arriba. No se usan logos ni recursos de Apple.

- **Tarea:** abrir y estar respirando. **Señal de éxito:** una sesión empezada desde el inicio. **Acción principal:** «Respirar ahora» (siempre una lenta y sin retenciones).
- **Si algo falla:** sin almacenamiento, el inicio funciona sin progreso; sin conexión, abre la copia guardada.
- **Ancla visual:** el orbe (4 s entra, 6 s sale). Es lo único que se mueve; con «reducir movimiento» queda quieto.
- **Orden:** orbe y «Respirar ahora», «¿Cómo estás?» con los 7 momentos, Fibonacci, tu práctica, descubre, compartir y avisos.
- **Estilos y lógica:** `docs/home.css` y `docs/home.js`, con las variables de `index.html`.

### Octalysis en el inicio

Los ocho impulsos son de [Yu-kai Chou](https://yukaichou.com/gamification-examples/octalysis-gamification-framework/).

| Impulso | Mecánica |
|---|---|
| 1. Significado | «Respira un momento»: un rato para ti, no una marca que superar. |
| 2. Logro | Los días de la semana que respiraste y las semanas seguidas. |
| 3. Creatividad y respuesta | Eliges cómo estás y cada momento muestra su ritmo. |
| 4. Propiedad | «Tu mapa» de las 12 suaves, que se va llenando, y «Lo último que respiraste». |
| 5. Social | «Respira con alguien»: envía el enlace. No hay cuentas ni cifras de otros. |
| 7. Curiosidad | «Descubre hoy»: una suave que aún no has probado. |

**Fuera a propósito:** 6 (escasez) y 8 (miedo a perder), y cualquier premio por aguantar más, respirar más rápido o subir de nivel, porque puede marear o hacer desmayar. El mapa solo cuenta las suaves y se marca al empezar, para no empujar a terminar.

### Revisión

| Qué | Resultado |
|---|---|
| Anchos 320, 390, 768 y 1440 | Sin desplazamiento horizontal ni controles cortados. Toques de al menos 44 px de alto. |
| Recorridos | Momento, «Respirar ahora», salir, terminar, mapa, Fibonacci, compartir (copia el enlace), borrar historial y dato dañado: sin errores. |
| Teclado y movimiento reducido | El foco empieza en «Respirar ahora»; el orbe queda quieto. |
| Peso (servidor local, sin comprimir) | 171 KB y 6 pedidos antes; 185 KB y 8 después. |
| Sin revisar | Celular real, lector de pantalla y texto al 200 %. |

Para volver atrás: revertir el commit del inicio.

## Estructura (1 de enero de 2027)

Aplicación del rediseño completo, con la misma skill `interface-quality`.

- **Primera vez:** bienvenida con un solo paso, probar Fibonacci o elegir cómo estás. No vuelve a salir.
- **Hoy:** el inicio descrito arriba.
- **Momento:** una respiración recomendada (nunca una que pida aviso), con «Empezar», y las demás debajo.
- **Respiraciones:** buscar, filtrar y la lista con el ritmo de cada una.
- **Ficha:** ritmo, cómo se hace, cuidados y, en una hoja, qué dicen los estudios.
- **Sesión:** la línea, una frase de cómo hacerlo, el dibujo de la cara o el cuerpo y el aviso de seguridad los primeros segundos.
- **Progreso:** semana, récord de Fibonacci, todas las sesiones y ajustes.

Los avisos no cambiaron: el aviso antes de cada rápida o de apnea, los cuidados de cada ficha y la regla 12 del PRD. Además, cada sesión la repite al empezar.

| Qué | Resultado |
|---|---|
| Anchos 320, 390, 768 y 1440 | Sin desplazamiento horizontal. Toques de al menos 44 px. |
| Recorridos | Bienvenida, momento, ficha, sesión, pausa, fin, buscar, filtrar, aviso, rápida, Fibonacci, resultado, tarjeta, progreso, borrar y enlaces directos: sin errores. |
| Actualización | Con la copia anterior guardada, la primera visita ya muestra la nueva y conserva los datos. Abre sin conexión. |
| Sin revisar | Celular real (sonido, vibración, instalar, calendario, compartir), lector de pantalla y texto al 200 %. |

Para volver atrás: revertir el commit de la estructura.

## Controles de sonido y música (1 de enero de 2027)

Pedido de Manu: que su estado se vea, se alcancen con el pulgar y sirvan con los ojos casi cerrados. Contrato según la skill `interface-quality`.

- **Barra** (`.snd`): dos interruptores de 56 px, «Sonido» y «Música», abajo. Encendido es blanco con texto negro, apagado es oscuro con borde, y debajo del nombre se lee el estado o la música que suena. Al lado, ajustes.
- **Dónde:** en la ficha, sobre la duración y «Empezar»; en las dos sesiones, al pie. En Progreso es una fila con el resumen.
- **Encender música** recupera la última que se eligió.
- **Hoja** (no pausa la sesión): guía, voz, final para dormir como interruptores; la música como cuatro botones grandes; dos volúmenes.
- Lo que no aplica se ve atenuado (voz sin guía, volumen sin música).
- El sonido sigue en `docs/audio.js`; los controles solo usan `FibAudio.settings`, `change` y `onChange`. Lógica y estilos: `docs/sonido.js` y `docs/sonido.css`.

### Pasada de acabado

| Qué | Resultado |
|---|---|
| Contraste de texto (390 px, 13 pantallas) | Un caso bajo 4,5:1 (la «s» de los niveles), corregido. |
| Teclado | Con una hoja o la bienvenida abierta, el foco no pasa a lo de atrás; Escape cierra y el foco vuelve. |
| Movimiento | Las hojas entran en 0,32 s; con «reducir movimiento», sin transición. |
| Anchos 320, 390 y 1440 | Sesiones sin desplazamiento vertical con la barra nueva. |
| Sin revisar | Celular real, lector de pantalla y texto al 200 %. |

## Nada se monta (1 de enero de 2027)

- En la sesión el alto se reparte: textos y botones tienen tamaño fijo; la curva y el dibujo se encogen. Si ni así cabe, la pantalla se desplaza. Nunca alturas en `vh` que sumen más que la ventana.
- Ventanas bajas (menos de 560 px de alto): sin dibujo de cara o cuerpo, sin barra de sonido en el pie de la ficha, y el aviso de 13 s toma el sitio de la barra.
- Avisos que aparecen durante la sesión ocupan su propio espacio; no flotan sobre la curva ni los botones.
- El pie fijo de la ficha y del resultado es sólido, con una línea arriba: el texto pasa por debajo, no se mezcla.
- Revisar cada cambio de pantalla en 320×568, 390×664, 390×844, 844×390, 910×433 y 1366×650.
