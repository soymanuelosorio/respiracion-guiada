# Sistema de diseño

La meta es que se sienta como una app de primera en un iPhone. Me guié por las guías de diseño de Apple, sin usar logos, íconos ni imágenes suyas. Los valores viven como variables al inicio del `<style>` en [`docs/index.html`](docs/index.html): se cambian ahí y aplican a toda la app.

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
- La animación de la sesión (onda, punto, conteo) no cambia con este sistema.

## Piezas

- **Botón principal** (`.btn-primary`), **secundario** (`.btn-secondary`), **translúcido** (`.exit`), **de texto** (`.plain`).
- **Barra superior** (`.nav`): acción a la derecha, volver a la izquierda.
- **Tarjeta de práctica** (`.practice`): onda, niveles y «Empezar». Si algún día hay más técnicas, cada una es una tarjeta igual.
- **Lista agrupada** (`.list`): datos del resultado e historial.
- **Hoja de confirmación** (`#confirm`): lo destructivo se confirma abajo, con «Cancelar» grande.

## Fuentes

- https://developer.apple.com/design/human-interface-guidelines/typography
- https://developer.apple.com/design/human-interface-guidelines/color
