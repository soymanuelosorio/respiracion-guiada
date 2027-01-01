# respiracion-guiada

App web de respiración guiada por Fibonacci: **una sola técnica, 65 segundos, sin cuenta, sin backend y a costo cero**.

La persona abre la página, respira siguiendo una onda con un punto que viaja, termina la escalera de 1, 2, 3, 5, 8 y 13 segundos, y al final recibe su nivel y una tarjeta vertical para compartir. El gancho es el nivel.

- Documento de producto completo: [PRD.md](PRD.md)
- Prototipo funcional, tal como se construyó y se probó: [respiracion-fibonacci.html](respiracion-fibonacci.html)

## Estado

**Prototipo funcional, sin publicar.** Existe un solo archivo HTML autocontenido que se probó de punta a punta en el navegador (sesión completa, pausa, resultado, tarjeta). No hay dominio, no hay despliegue, no hay analítica y no hay repositorio de producción todavía.

## Qué ya funciona

Todo lo de esta lista está en `respiracion-fibonacci.html` y se verificó corriendo la sesión completa:

- **Sesión de 65 segundos**: 1 segundo de «Prepárate» más la escalera 1, 2, 3, 5, 8 y 13 segundos inhalando y exhalando (64 s). El reloj va con `requestAnimationFrame`, no con temporizadores por fase, así que el punto no se desincroniza.
- **Guía visual**: una onda por fase con el punto que la recorre, un tick por segundo, estela de color detrás del punto y gris adelante, la palabra de la fase (Inhala / Exhala) y el contador grande.
- **Niveles visibles**: la tira de niveles marca en cuál va la sesión y cuáles ya pasaron.
- **Pausa real**: si la pestaña pierde el foco o el teléfono se bloquea, la sesión se detiene y se retoma con un botón; el reloj no sigue corriendo por detrás.
- **Salida en cualquier momento**: botón «Salir» siempre visible, más un segundo botón dentro del aviso del nivel de 13.
- **Aviso de mareo** en el nivel de 13 segundos, con salida clara.
- **Resultado**: nivel alcanzado, tiempo guiado, nivel más alto de la sesión y récord guardado en el navegador (`localStorage`, clave `fib.record`).
- **Tarjeta para compartir**: imagen vertical de 1080 x 1920 generada en el mismo navegador, con descarga en PNG y compartir nativo (Web Share API) cuando el teléfono lo permite.
- **Autocontenido**: sin CDN, sin dependencias, con la tipografía incrustada. Funciona sin conexión una vez abierto el archivo.

## Qué no funciona o falta

- **No está publicado** en ningún dominio. No hay URL pública.
- **No es PWA instalable todavía**: no hay `manifest.json` ni service worker, así que no se puede «agregar a la pantalla de inicio» con ícono y sin barra del navegador.
- **No hay historial de sesiones**: solo se guarda el récord (el nivel más alto). No hay lista de sesiones, ni racha, ni gráfico.
- **No hay analítica**: no se mide nada. Cualquier decisión sobre métricas hoy es a ciegas.
- **No hay pruebas automatizadas** ni integración continua.
- **No hay voz ni audio**; la guía es solo visual, a propósito.
- **No hay app de tienda** ni cuenta de usuario, también a propósito.

## Estructura del repositorio

```
README.md                      Este archivo
PRD.md                         Documento de producto completo
respiracion-fibonacci.html     Prototipo funcional (un solo archivo, sin dependencias)
```

## Cómo probarlo

1. Abrir `respiracion-fibonacci.html` en un navegador (doble clic basta; no necesita servidor).
2. En el celular, mejor: servirlo desde una carpeta local o subirlo a cualquier hosting estático y abrirlo en pantalla completa, de pie y con la respiración tranquila.
3. Hacer la sesión completa, que es donde aparecen el resultado y la tarjeta.

Para inspeccionarlo desde la consola, el prototipo expone `window.__fib` (niveles, segmentos, `sample(t)`, estado, `buildCard()`).

## Punto de handoff

**Desde acá es seguro que otro agente (Dot, Duet o quien tome la asignación) tome el control.** El prototipo está terminado y probado, el alcance de la v1 está escrito y las decisiones de producto están cerradas en el PRD. No hay trabajo a medias ni despliegues en curso.

Lo que sigue, en orden, está en la sección 10 del [PRD.md](PRD.md): publicar el prototipo en Cloudflare Pages, volverlo PWA instalable, agregar el historial simple y medir.

## Reglas del proyecto

Estas no se negocian sin hablarlo con Manuel:

- **Una sola técnica**: la respiración de Fibonacci. Nada de catálogo de métodos en la v1.
- **Sin promesas de salud**: no se dice «cura la ansiedad», «baja el cortisol» ni nada parecido. Se dice qué es y cómo se hace.
- **Sin cuenta y sin backend**: todo en el navegador. Nada sale del teléfono.
- **Costo cero**: solo planes gratis. Sin tarjeta, sin dominio comprado, sin suscripciones.
- **Web antes que app de tienda.**
- **El aviso de mareo se queda.**

## Fuentes

- Brief de producto que originó esta construcción: https://files.instinct.com/9gxvnstf31c4-asi-construiria-la-app-de-respiracion
- Investigación de mercado (nueve apps de las dos tiendas): https://files.instinct.com/xbtuy0j00a6w-ninguna-app-hace-el-fibonacci-en
