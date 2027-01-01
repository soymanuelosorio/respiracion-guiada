# respiracion-guiada

App web de respiración guiada por Fibonacci: **una sola técnica, 65 segundos, sin cuenta, sin backend y a costo cero**.

La persona abre la página, respira siguiendo una onda con un punto que viaja, termina la escalera de 1, 2, 3, 5, 8 y 13 segundos, y al final recibe su nivel y una tarjeta vertical para compartir. El gancho es el nivel.

- Documento de producto completo: [PRD.md](PRD.md)
- Prototipo funcional, tal como se construyó y se probó: [respiracion-fibonacci.html](respiracion-fibonacci.html)

## Estado

**v1 construida, falta publicarla.** La app está en [`docs/`](docs/) y todavía no tiene URL pública.

| Semana 1 del PRD | Estado |
|---|---|
| 1. Publicar en una URL y abrirla en un teléfono real | **No hecho.** El PRD decía Cloudflare Pages, pero la asignación pidió no tocar Cloudflare. Falta escoger dónde publicar (ver abajo). |
| 2. PWA instalable y sin conexión | Construido. **No verificado** en Android ni iPhone, porque necesita la URL. |
| 3. Historial de las últimas 20 sesiones | Hecho. |
| 4. Medición mínima | Código listo y **apagado**: falta el token de PostHog en `docs/config.js`. Cloudflare Web Analytics no se hizo (Cloudflare está fuera). |
| 5. Revisión de textos sin promesas de salud | Hecho: la app y la tarjeta no prometen efectos. |

## Qué hace la app

- Sesión de 65 segundos (1 de «Prepárate» más 1, 2, 3, 5, 8 y 13 s inhalando y exhalando), con la onda y el punto del prototipo.
- Si sales a la mitad, cuenta el último nivel completo. Antes del nivel 1 vuelve al inicio sin guardar nada.
- Historial de 20 sesiones y récord, guardados en el teléfono, con borrado que pide confirmación.
- Tarjeta de 1080 x 1920 con el nivel alcanzado, para descargar o compartir.
- Pausa al salir de la pantalla, pantalla encendida donde el navegador lo permite y aviso de mareo en el nivel de 13.
- Instalable (manifest, íconos, service worker).

## Estructura

```
docs/                       El sitio que se publica (no necesita compilar)
  index.html                La app completa
  config.js                 Token de la medición (vacío = no envía nada)
  manifest.webmanifest      Instalación en la pantalla de inicio
  sw.js                     Funcionamiento sin conexión
  icons/
netlify.toml                Le dice a Netlify que publique docs/
respiracion-fibonacci.html  Prototipo original, referencia visual (sin cambios)
PRD.md                      Documento de producto
```

Ramas: `main` es producción, `staging` para cambios grandes, `dev` para construir.

## Publicar

Cualquiera de las dos sirve con el repositorio tal como está:

- **Netlify (recomendada).** El repositorio sigue privado. Se crea la cuenta entrando con GitHub, se importa solo este repositorio, rama `main`. El plan gratis trae 300 créditos al mes (15 por publicación, 20 por GB servido) y, si se acaban, pausa el sitio hasta el mes siguiente sin cobrar.
- **GitHub Pages.** Sin cuenta nueva, pero en el plan gratis el repositorio tiene que ser **público** (quedan visibles el PRD y el historial). Settings → Pages → Deploy from a branch → `main` y `/docs`.

Vercel Hobby no sirve: sus términos son solo para uso no comercial.

## Medición

1. En PostHog, copiar el *Project token* (empieza por `phc_`) y pegarlo en `docs/config.js`. Si el proyecto está en Europa, cambiar también el host.
2. En los ajustes del proyecto, activar *Discard client IP data*.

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

Lectura de los umbrales de la sección 8: terminan = `fib_termino` / `fib_empezo`; vuelven = `fib_volvio` / `fib_visita` con `nuevo`; comparten = `fib_compartio` / `fib_termino`; instalan = `fib_instalo` / `fib_visita` con `nuevo`.

## Pendiente de decidir sobre el PRD

- **El umbral «llegan al nivel 6» siempre se cumple** si «terminan» significa completar la sesión, porque completarla es llegar al nivel 6. Una lectura útil: nivel 6 sobre todas las sesiones que lograron al menos un nivel.
- La sección 4.3 pone como ejemplo «Nivel 4 · 8 segundos», pero en la escalera el nivel 4 es de 5 segundos. La app usa la escalera.

## Cómo probarlo

Con la URL publicada: abrirla en el celular, hacer la sesión completa, agregarla a la pantalla de inicio y abrirla en modo avión. Las pruebas hechas hasta ahora corren la app en un navegador simulado, no en una pantalla real.

## Reglas del proyecto

Estas no se negocian sin hablarlo con Manuel:

- **Una sola técnica**: la respiración de Fibonacci. Nada de catálogo de métodos en la v1.
- **Sin promesas de salud**: no se dice «cura la ansiedad», «baja el cortisol» ni nada parecido. Se dice qué es y cómo se hace.
- **Sin cuenta y sin backend**: todo en el navegador. Nada personal sale del teléfono; si la medición está encendida, solo salen eventos anónimos y la app lo dice en el inicio.
- **Costo cero**: solo planes gratis. Sin tarjeta, sin dominio comprado, sin suscripciones.
- **Web antes que app de tienda.**
- **El aviso de mareo se queda.**

## Fuentes

- Brief de producto que originó esta construcción: https://files.instinct.com/9gxvnstf31c4-asi-construiria-la-app-de-respiracion
- Investigación de mercado (nueve apps de las dos tiendas): https://files.instinct.com/xbtuy0j00a6w-ninguna-app-hace-el-fibonacci-en
