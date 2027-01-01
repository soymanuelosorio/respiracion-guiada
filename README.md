# Ondaliento

Repositorio `respiracion-guiada`.

App web de respiración guiada: **Fibonacci en 65 segundos en la portada y una biblioteca de respiraciones por momento. Sin cuenta, sin backend y a costo cero**.

La persona abre la página, respira siguiendo una onda con un punto que viaja, termina la escalera de 1, 2, 3, 5, 8 y 13 segundos, y al final recibe su nivel y una tarjeta vertical para compartir. El gancho es el nivel.

- Documento de producto completo: [PRD.md](PRD.md)
- Sistema de diseño: [DESIGN.md](DESIGN.md)
- Prototipo funcional, tal como se construyó y se probó: [respiracion-fibonacci.html](respiracion-fibonacci.html)

## Estado

**v1 publicada:** https://soymanuelosorio.github.io/respiracion-guiada/

El detalle de la semana 1 está marcado en la sección 10 del [PRD.md](PRD.md). Queda pendiente probarla en un teléfono real (instalación y sin conexión incluidas) y encender la medición.

## Qué hace la app

- Tres pestañas: Hoy, Respiraciones y Progreso, más una bienvenida la primera vez. Detalle en DESIGN.md.
- Hoy: un orbe que respira, «Respirar ahora», los 7 momentos, Fibonacci, tu práctica (semana y mapa de suaves), un descubrimiento del día y compartir.
- Sesión de 65 segundos (1 de «Prepárate» más 1, 2, 3, 5, 8 y 13 s inhalando y exhalando), con la onda y el punto del prototipo.
- Si sales a la mitad, cuenta el último nivel completo. Antes del nivel 1 vuelve al inicio sin guardar nada.
- Historial de 20 sesiones y récord, guardados en el teléfono, con borrado que pide confirmación.
- Tarjeta de 1080 x 1920 con el nivel alcanzado, para descargar o compartir.
- Pausa al salir de la pantalla, pantalla encendida donde el navegador lo permite y aviso de mareo en el nivel de 13.
- Un punto por segundo sobre la curva, con el conteo 1 a n del tramo en curso (a la izquierda al inhalar, a la derecha al exhalar).
- Biblioteca: las 23 técnicas del informe (18 guiadas y 5 explicadas), agrupadas por momento, con ficha, animación y fuentes. Las rápidas y de apnea piden contestar un aviso cada vez. Detalle en la sección 12 del PRD.
- Instalable (manifest, íconos, service worker). Al publicar un cambio, subir `VERSION` en `docs/sw.js`; con conexión, la copia instalada lo muestra al abrirla.

## Estructura

```
docs/                       El sitio que se publica (no necesita compilar)
  index.html                La app completa
  config.js                 Token de la medición (vacío = no envía nada)
  home.js, home.css         Pantalla de inicio
  app.js, app.css           Pestañas, bienvenida, momento, lista y progreso
  audio.js, extras.js       Guía sonora y música; racha y recordatorio
  sonido.js, sonido.css     Controles de sonido y música
  tecnicas.js               Biblioteca: textos, ritmos y momentos
  biblioteca.js             Biblioteca: pantallas, animaciones y sesiones
  biblioteca.css
  manifest.webmanifest      Instalación en la pantalla de inicio
  sw.js                     Funcionamiento sin conexión
  icons/
respiracion-fibonacci.html  Prototipo original, referencia visual (sin cambios)
PRD.md                      Documento de producto
```

Ramas: `main` es producción, `staging` para cambios grandes, `dev` para construir.

## Publicar

Se publica con **GitHub Pages**, decidido el 1 de enero de 2027. En el plan gratis el repositorio tiene que ser público.

1. Settings → General → Danger Zone → *Change repository visibility* → público.
2. Settings → Pages → *Deploy from a branch* → rama `main`, carpeta `/docs` → Save.

Vercel Hobby no sirve: sus términos son solo para uso no comercial.

**Convivencia con otros sitios de la cuenta.** Todos los sitios de Pages de una cuenta comparten el mismo origen en el navegador. Por eso las claves guardadas empiezan por `fib.`, la caché por `fib-`, el service worker solo cubre la carpeta de esta app y el manifest no fija un `id` en la raíz. No lo cambies al agregar cosas.

## Medición

1. En PostHog, copiar el *Project token* (empieza por `phc_`) y pegarlo en `docs/config.js`. Si el proyecto está en Europa, cambiar también el host.
2. En los ajustes del proyecto, activar *Discard client IP data*. Ojo: ese ajuste aplica a todo el proyecto de PostHog, así que revisa antes que no lo use otro producto.

Se envían un identificador aleatorio y estos eventos, sin cookies:

| Evento | Cuándo |
|---|---|
| `fib_visita` (`nuevo`) | Se abre la app |
| `fib_empezo` (`primera`) | Empieza una sesión |
| `fib_termino` | Completa la escalera |
| `fib_salio` (`nivel`) | Sale antes del final |
| `fib_compartio` (`via`) | Comparte o descarga, una vez por resultado |
| `fib_volvio` (`dias`) | Vuelve otro día dentro de los 7 siguientes, una vez |
| `fib_instalo` | La agrega a la pantalla de inicio (en iPhone, al abrirla desde el ícono) |
| `lib_abrio` | Abre la biblioteca |
| `lib_ficha`, `lib_empezo`, `lib_termino` (`tecnica`) | Abre una ficha, empieza o termina una sesión de la biblioteca |

Lectura de los umbrales de la sección 8: terminan = `fib_termino` / `fib_empezo`; vuelven = `fib_volvio` / `fib_visita` con `nuevo`; comparten = `fib_compartio` / `fib_termino`; instalan = `fib_instalo` / `fib_visita` con `nuevo`.

## Pendiente de decidir sobre el PRD

- **El umbral «llegan al nivel 6» siempre se cumple** si «terminan» significa completar la sesión, porque completarla es llegar al nivel 6. Una lectura útil: nivel 6 sobre todas las sesiones que lograron al menos un nivel.
- La sección 4.3 pone como ejemplo «Nivel 4 · 8 segundos», pero en la escalera el nivel 4 es de 5 segundos. La app usa la escalera.

## Cómo probarlo

Abrir la URL en el celular, hacer la sesión completa, agregarla a la pantalla de inicio y abrirla en modo avión. Lo probado hasta ahora es en un navegador de escritorio.

Diferencias con la sección 4 del PRD, pedidas con la pantalla de inicio (1 ene 2027): el inicio es también la pantalla de bienvenida (no hay una sexta pantalla, para que siga a un toque de respirar), y el resultado tiene un botón «Inicio» además de «Repetir» y «Compartir tarjeta».

## Reglas del proyecto

Estas no se negocian sin hablarlo con Manuel:

- **Fibonacci es la técnica de la portada.** La biblioteca (pedida el 1 de enero de 2027) sigue las reglas de la sección 12 del PRD.
- **Sin promesas de salud**: no se dice «cura la ansiedad», «baja el cortisol» ni nada parecido. Se dice qué es y cómo se hace.
- **Sin cuenta y sin backend**: todo en el navegador. Nada personal sale del teléfono; si la medición está encendida, solo salen eventos anónimos y la app lo dice en el inicio.
- **Costo cero**: solo planes gratis. Sin tarjeta, sin dominio comprado, sin suscripciones.
- **Web antes que app de tienda.**
- **El aviso de mareo se queda.**

## Fuentes

- Brief de producto que originó esta construcción: https://files.instinct.com/9gxvnstf31c4-asi-construiria-la-app-de-respiracion
- Investigación de mercado (nueve apps de las dos tiendas): https://files.instinct.com/xbtuy0j00a6w-ninguna-app-hace-el-fibonacci-en
