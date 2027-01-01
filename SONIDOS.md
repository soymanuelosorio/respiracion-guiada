# Sonidos de la app

Los sonidos se generan en el teléfono con WebAudio (`docs/audio.js`). La única grabación es la voz guía (`docs/voz-2.mp3`), creada con un modelo de voz abierto. Todo funciona sin conexión.

| Sonido | Cómo se hace | Fuente y licencia |
|---|---|---|
| Inhalar y exhalar | ruido rosa filtrado que dura exactamente la fase | sintetizado, código propio |
| Retener (con y sin aire), campanas, cuenta regresiva | notas senoidales suaves | sintetizado, código propio |
| Zumbido (respiración de la abeja) | onda de sierra filtrada | sintetizado, código propio |
| Música: cuencos tibetanos | armónicos largos con batido; no es un cuenco grabado | sintetizado, código propio |
| Música: handpan | notas cortas en escala menor; no es un handpan grabado | sintetizado, código propio |
| Fondo: lluvia | ruido filtrado y gotas sueltas; no es lluvia grabada | sintetizado, código propio |
| Voz en español (nombre de la fase y cuenta) | frases grabadas de antemano, tocadas con el mismo reloj que los demás sonidos; la voz del teléfono solo si el archivo no carga | voz sintética «ef_dora» de Kokoro-82M, licencia Apache 2.0 (generada con kokoro-onnx, idioma `es-419`) |

La cuenta dice el mismo número que está en pantalla (cuenta hacia atrás): la pantalla avisa con `FibAudio.tick` cada vez que cambia el segundo. Si una frase aún está sonando, ese número se salta, nunca se atrasa.

**Mezcla** (`audio.js`, `airLevel`, `toneLevel`, `musicLevel`): la voz manda. Con voz, el aire suena a un 22 %, las notas a un 50 % y la música a un 60 % de su volumen. Para regrabar o agregar frases: generar de nuevo `voz-N.mp3` con nombre nuevo, actualizar `voz.js` y el `VERSION` de `sw.js`. Cualquier texto nuevo en `say` necesita su frase grabada.

En las cuatro respiraciones de «Me voy a dormir», el final para dormir quita la voz y las campanas, deja una sola nota baja y apaga el fondo en 30 segundos. Viene activado de 7 p. m. a 5 a. m. y se puede cambiar.

Las grabaciones que se agreguen deben ser CC0, de licencia abierta o con permiso explícito, anotando aquí origen y licencia.
