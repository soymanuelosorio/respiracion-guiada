# PRD — Ondaliento

- **Producto:** Ondaliento, micro-app web de respiración guiada. El repositorio y el enlace siguen siendo `respiracion-guiada`
- **Nombre y marca:** «Ondaliento» lo escogió Manuel el 1 de enero de 2027 (antes «Respiración Fibonacci»). «Fibonacci» es el nombre de la escalera de 65 segundos, no de la app. Detalle en la sección «Marca» de [DESIGN.md](DESIGN.md)
- **Versión del documento:** 1.1 (1 de enero de 2027: Manuel pidió implementar todas las respiraciones; ver la sección 12)
- **Fecha:** 1 de enero de 2027
- **Para:** Manuel Alejandro Osorio
- **Estado:** prototipo funcional construido y probado; listo para publicar
- **Quien tome la asignación:** leer primero la sección 0 y la 10.

---

## 0. Cómo leer este documento

Esto no es una presentación. Es el documento con el que se construye.

- **La sección 2 (la técnica), la 3 (alcance) y las reglas de la sección 11 están cerradas.** No se cambian sin hablarlo con Manuel.
- **La sección 5 (stack), la 6 (distribución) y la 8 (métricas) son propuesta**, no decisión de mercado. Los umbrales de la sección 8 son criterio propio y están marcados como tal.
- Los datos de mercado vienen de la investigación del 1 de enero de 2027. Las tiendas cambian precios, planes y calificaciones: si se cita un dato de una app, hay que volver a verificarlo.
- El prototipo que acompaña este documento es la referencia funcional de la v1. Si el PRD y el prototipo se contradicen en algo visual, manda el prototipo; si se contradicen en alcance, manda el PRD.

---

## 1. Resumen

### Qué es

Una página web que guía una respiración de **65 segundos**. La escalera sube en Fibonacci: **1, 2, 3, 5, 8 y 13 segundos inhalando y lo mismo exhalando**. Una onda con un punto que viaja marca el compás, la palabra de la fase dice «Inhala» o «Exhala», y un contador grande muestra el segundo. Al terminar te dice **hasta qué nivel llegaste** y te da una **tarjeta vertical** para compartir.

No hay cuenta, no hay correo, no hay app que instalar y no hay nada que salga del teléfono.

### Para quién

Para quien vio el video de la respiración de Fibonacci y quiere practicarla sin contar en la cabeza. Llega desde TikTok o desde un link que le pasó alguien, la abre en el navegador, hace 65 segundos y se va. No está buscando un programa de bienestar de ocho semanas: está buscando hacer la respiración del video, bien.

### Por qué puede ganar

El hueco no está en el catálogo de técnicas. Está en la combinación:

1. **La escalera ascendente con niveles.** Las apps que existen ofrecen patrones sueltos o una rueda de patrones. Ninguna convierte la escalera de Fibonacci en un progreso con nombre: «llegué al nivel 4».
2. **En español**, y no como traducción de una app inglesa.
3. **Gratis**, sin suscripción y sin anuncios.
4. **La guía visual limpia**: onda con punto que viaja, un tick por segundo, estela de color detrás y gris adelante. Sin bola que crece, sin anillo, sin medidor de coherencia.
5. **La tarjeta compartible** con el nivel, que es lo que hace que el que la recibe pregunte cómo se hace.

Lo más parecido que se encontró en las tiendas es una app con un patrón de Fibonacci entre sus patrones, pero va en orden descendente (empieza en el nivel largo y baja), es de pago y no está en español. La comparación completa está en la investigación de mercado enlazada al final.

### La línea que no se cruza

**No se prometen efectos de salud.** Nada de «cura la ansiedad», «baja el cortisol», «regula tu sistema nervioso», «mejora tu sueño». Se dice qué es y cómo se hace. El aviso del pie lo deja claro: es una guía visual de respiración, no un tratamiento ni consejo médico.

---

## 2. La técnica, segundo por segundo

La sesión dura **65 segundos**:

| Nivel | Inhala | Exhala | Acumulado |
|------:|-------:|-------:|----------:|
| 1 | 1 s | 1 s | 2 s |
| 2 | 2 s | 2 s | 6 s |
| 3 | 3 s | 3 s | 12 s |
| 5 | 5 s | 5 s | 22 s |
| 8 | 8 s | 8 s | 38 s |
| 13 | 13 s | 13 s | 64 s |

La escalera suma **64 segundos**. Para llegar a 65 hay **1 segundo de «Prepárate»** al inicio, con la onda quieta y el contador en 1. Ese segundo es una decisión de aritmética, no de diseño: si se prefiere otra forma de cuadrar los 65 (por ejemplo, un segundo de cierre al final), es un cambio de una línea.

### Definiciones que hay que respetar

- **Nivel alcanzado = el último nivel que se completó.** No el nivel que corría cuando la persona salió. Así el resultado siempre tiene algo que contar, incluso si abandona en el nivel 5: llegó al 4.
- **El nivel se gana completo**: inhalar y exhalar la fase entera. Salir a mitad del nivel 6 deja el nivel 5.
- **Nivel cómodo** (agregado el 1 de enero de 2027): al terminar se pregunta «¿Hasta qué nivel respiraste cómodo?». Si la persona responde, ese es el nivel que se muestra, se guarda y se comparte; si no responde, queda el último completado.
- **El récord es el nivel más alto de la historia en ese navegador**, guardado en `localStorage`. No hay cuenta, así que el récord vive en el teléfono y se pierde si se borran los datos del navegador. Eso es aceptable y hay que decirlo en voz alta cuando se hable de «tu récord».
- **El aviso de mareo aparece en el nivel de 13**, no antes. Ahí es donde la fase se hace larga y donde la gente se marea. Va con un botón de salida propio.

---

## 3. Alcance de la v1

### Entra

1. **La sesión completa** de 65 segundos con la guía visual (onda, punto, tick, palabra de fase, contador).
2. **El nivel al terminar**: número grande, nombre del nivel, tiempo guiado y récord.
3. **La tarjeta vertical** de 1080 x 1920 generada en el navegador, con descarga en PNG y compartir nativo.
4. **El récord** en almacenamiento local.
5. **El historial simple**: las últimas sesiones con fecha y nivel (en el prototipo solo está el récord; esta pantalla es lo primero que falta, ver sección 10).
6. **El aviso de seguridad** del nivel de 13 con salida clara.
7. **PWA instalable y offline**: manifest, íconos, service worker, pantalla completa.

### No entra

1. **Cuentas, login o correo.** Ni opcional.
2. **Backend, base de datos o API.** Todo en el navegador.
3. ~~**Catálogo de métodos**: Wim Hof, pranayama, coherencia cardiaca, Buteyko, 4-7-8. Nada. Solo si la v1 demuestra retención.~~ **Cambiado el 1 de enero de 2027** por decisión de Manuel: la biblioteca entra (sección 12).
4. **Voz o audio guiado.** La guía es visual, como el video. **Cambiado el 1 de enero de 2027 a pedido de Manu:** guía sonora opcional para practicar con los ojos cerrados (aire al inhalar y exhalar durante toda la fase, tono quieto al retener, voz que nombra la fase y cuenta los segundos) y música de fondo opcional (cuencos tibetanos, handpan o lluvia) y un final suave en las respiraciones para dormir, cada una con su volumen. Todo sintetizado en el teléfono (ver SONIDOS.md) y apagado hasta que la persona lo encienda.
5. **Notificaciones o recordatorios.** Sin permiso de notificaciones en la v1. **Agregado el 1 de enero de 2027:** un recordatorio semanal que la persona añade a su propio calendario (archivo .ics) y una racha de semanas guardada en el teléfono.
6. **Pagos, anuncios o suscripción.** El producto es gratis y sin interrupciones.
7. **App de tienda (Play Store / App Store).** Web primero.
8. **Traducciones.** Español de Colombia.

Si alguien propone meter cualquiera de la segunda lista en la v1, la respuesta es no, y el motivo está en la sección 11.

---

## 4. Las pantallas

**Cambiado el 1 de enero de 2027** por decisión de Manuel («Sí, aplica este rediseño»): tres pestañas abajo, **Hoy**, **Respiraciones** y **Progreso**. Sin menú lateral. Los pocos ajustes (sonido, recordatorio, agregar a inicio y borrar historial) viven en Progreso. Mandan las secciones «Inicio» y «Estructura» de [DESIGN.md](DESIGN.md). Antes: «Cinco pantallas, una sola ruta. No hay menú, no hay navegación lateral, no hay ajustes». Todo se toca con el pulgar.

### 4.1 Inicio

**Cambiado el 1 de enero de 2027** por pedido de Manuel: el inicio presenta una app de respiración (todas las respiraciones por momento, con Fibonacci dentro) y usa mecánicas de Octalysis. Manda la sección «Inicio» de [DESIGN.md](DESIGN.md); lo que sigue describe la v1.

**Qué se ve:** el nombre del producto, una línea que explica la escalera (1, 2, 3, 5, 8 y 13), una tarjeta con la onda completa dibujada en pequeño y los seis chips de los niveles, el aviso de mareo, y un botón grande de «Empezar». Al pie: «Sin cuenta · Sin anuncios · Nada sale de tu teléfono» y la línea de que es una guía visual, no un tratamiento.

**Qué se toca:** «Empezar». Nada más. No hay ajustes de duración ni de patrón, porque no existen. El sonido y la música se ajustan en la sesión, plegados bajo «Sonido y música», y en la pestaña Progreso.

**Detalle:** si ya hay un récord guardado, se puede mostrar en pequeño («tu récord: nivel 6»). No es obligatorio en la v1.

### 4.2 Sesión

**Qué se ve:** arriba a la izquierda, «Fibonacci · 65 s»; arriba a la derecha, «Salir». En el centro, la palabra de la fase («Prepárate», «Inhala», «Exhala»), el contador grande del segundo y la onda con el punto viajando: **estela de color detrás del punto, gris adelante**, un tick por segundo. Abajo, la tira de niveles (el que corre encendido, los completados marcados) y el tiempo transcurrido («38 / 65 s»).

**Qué se toca:** «Salir», siempre visible, y «Continuar» cuando la sesión se pausa sola.

**Comportamiento que hay que respetar:**
- El reloj es el de la animación (`requestAnimationFrame` sobre un reloj monótono). Nada de `setTimeout` por fase ni de transiciones CSS por fase: se desincroniza.
- Si la pestaña se oculta o la ventana pierde el foco, **la sesión se pausa** y el reloj también. Al volver, un botón para continuar.
- En el nivel de 13 aparece el recuadro de seguridad: «Si te marea o te falta el aire, sal sin más», con su propio botón «Salir».
- La pantalla no se apaga si el navegador lo permite (Wake Lock API); si no, no pasa nada.

### 4.3 Resultado

**Qué se ve:** el nivel alcanzado en grande, el título («Nivel 6 · 13 segundos» o «Nivel 4 · 8 segundos»), una línea de contexto («Completaste la escalera entera» / «Llegaste al nivel 4»), la onda completa dibujada, y tres datos: tiempo guiado, nivel más alto de la sesión y récord.

**Qué se toca:** «Repetir» y «Compartir tarjeta».

### 4.4 Tarjeta para compartir

**Qué se ve:** una imagen vertical de 1080 x 1920, pensada para historias: fondo oscuro con brillos, el símbolo y el nombre «ondaliento», «FIBONACCI», «NIVEL», el número enorme, «13 s por fase», la onda, la escalera completa y la fecha.

**Qué se toca:** «Descargar» (PNG) y «Compartir» (Web Share API con el archivo; si el teléfono no lo soporta, cae a descarga).

**Regla:** la tarjeta no lleva el nombre de Manuel ni marca personal. Es del producto. **Cambiado el 1 de enero de 2027** por decisión de Manuel: lleva el enlace de la app como texto pequeño y legible (no como código QR), y el mensaje al compartir también lo incluye.

### 4.5 Historial

**Cambiado el 1 de enero de 2027:** ahora está en la pestaña Progreso y reúne las sesiones de todas las respiraciones. Lo que sigue describe la v1.

**Qué se ve:** las últimas sesiones, de la más reciente a la más vieja: fecha corta, nivel alcanzado y si completó la escalera. Arriba, el récord. Si no hay sesiones, un estado vacío que invita a empezar.

**Qué se toca:** nada, salvo volver al inicio. No se puede editar ni borrar sesión por sesión; un botón de «borrar mi historial» en el pie es suficiente y debe pedir confirmación.

**Estado:** esta pantalla **no está en el prototipo**. Es lo primero que falta construir después de publicar (ver sección 10).

---

## 5. Cómo se construye a $0

La regla es dura: **cero pesos al mes**. Sin tarjeta, sin dominio comprado, sin suscripciones. Todo con planes gratis y sin backend.

### Hosting y despliegue

| Pieza | Para qué | Plan gratis y límite |
|---|---|---|
| **Cloudflare Pages** | Publicar el sitio estático con HTTPS y subdominio `*.pages.dev` | 500 compilaciones al mes, 20.000 archivos por sitio, 25 MiB por archivo, 100 proyectos. Las peticiones a archivos estáticos no se cobran. SSL y subdominio gratis. |
| **GitHub** (este repositorio) | Guardar el código y el historial de versiones | Repositorios privados gratis. Si se usa GitHub Actions para desplegar, hay minutos gratis al mes en repos privados; con un solo HTML no hace falta. |
| **Cloudflare Workers** | Solo si algún día hace falta una función en el borde (por ejemplo, contar compartidos sin analítica de terceros) | 100.000 peticiones al día. En la v1 **no se usa**: no hay backend. |

Límites verificados el 31 de diciembre de 2026 y el 1 de enero de 2027. Si al momento de construir cambiaron, se ajusta la tabla, no la regla de costo cero.

### Lo que corre en el navegador

- **`requestAnimationFrame`** con un reloj monótono para la animación y el contador. Es el corazón de la app.
- **Canvas 2D** para la onda, el punto y la estela; la misma función de dibujo sirve para la onda pequeña del inicio, la de la sesión y la del resultado.
- **`localStorage`** para el récord y el historial. Nada más.
- **Web Share API** para compartir la tarjeta; `canvas.toDataURL('image/png')` y un enlace de descarga como respaldo.
- **Sin dependencias, sin CDN, sin fuentes remotas.** La tipografía va incrustada. Un solo archivo o tres (HTML, manifest, service worker), nada más.

### Estructura recomendada del sitio

```
index.html                  La app completa (o el prototipo tal cual)
manifest.webmanifest        Nombre, íconos, colores, modo standalone
sw.js                       Cachea el shell para que funcione sin conexión
icons/                      192x192, 512x512, maskable, el de iPhone (180) y el favicon SVG
```

### Analítica

Dos opciones, ambas gratis y sin cookies de terceros si se elige bien:

- **Cloudflare Web Analytics**: se activa desde el panel de Pages, no pide cookies ni banner, y da visitas, países y dispositivos.
- **PostHog** (plan gratis): sirve si se quieren embudos (empezó / terminó / compartió). Tiene límite mensual de eventos; revisarlo antes de instalar.

Mínimo indispensable para decidir: **sesiones empezadas, sesiones terminadas, nivel alcanzado y compartidos**. Con eso se toman las decisiones de la sección 9.

### Lo que no se paga y por qué

- **Dominio propio**: no hace falta. `respiracion-guiada.pages.dev` es gratis y suficiente para probar. Si el producto demuestra retención, un dominio se compra después, con decisión de Manuel.
- **Base de datos**: no hay nada que guardar en un servidor.
- **App de tienda**: 25 USD al año en Google Play y 99 USD al año en Apple, más el mantenimiento de dos builds. Eso rompe la regla de costo cero y no hace falta para probar la idea.

---

## 6. Distribución

El orden importa: **el video es el producto, la app es el destino.**

### El video

- Formato vertical, 15 a 30 segundos: la onda con el punto, el contador subiendo por los seis niveles, y el cierre con la tarjeta del nivel.
- Sin cara, sin voz o con voz solo si aporta; el video original que inspiró esto no la necesita.
- El gancho no es «respira mejor»: es **«¿hasta qué nivel llegas?»**. La pregunta invita a probar.
- Se publica en TikTok, y el mismo archivo se reutiliza en Reels y Shorts. En Colombia, el link se mueve primero por **WhatsApp**, que es donde la gente comparte de verdad.

### El destino

- El link va en la bio y en el primer comentario fijado.
- La app abre en menos de dos segundos y se puede usar sin instalar nada. Ese es el punto: entre ver el video y estar respirando no hay fricción.
- Si el teléfono la agrega a la pantalla de inicio, mejor; pero no se le pide a nadie que la instale antes de probarla.

### El bucle

La tarjeta compartida es el motor: quien termina el nivel 6 comparte una imagen con un número. Quien la ve pregunta cómo se hace, y el que compartió manda el link. No hace falta premiar el compartir: el nivel ya es el premio.

**Lo que no se hace:** pedir registro para ver el resultado, poner el link detrás de un formulario, o mandar al usuario a descargar una app en la tienda. Cada uno de esos pasos mata el bucle.

---

## 7. Riesgos y cómo se mitigan

| Riesgo | Qué pasaría | Mitigación |
|---|---|---|
| **Mareos o ansiedad por la fase de 13 segundos** | Alguien se marea, se asusta y culpa al producto (o le pasa algo peor). | Aviso visible en el inicio, aviso específico en el nivel de 13, salida siempre a un toque, pausa real al salir de la pantalla, y ninguna instrucción de aguantar. La salida nunca se esconde. |
| **La tentación de prometer salud** | Un copy que dice «calma la ansiedad» sube el clic y destruye la credibilidad y la posición legal. | Regla escrita (sección 11) y revisión de todo el texto antes de publicar. La app dice qué hace, no qué cura. |
| **Costo de mantenimiento** | Un backend, una base de datos o una app de tienda convierten un experimento en una obligación mensual. | Sin backend, sin base de datos, sin app de tienda, sin dependencias. Un archivo estático no se rompe ni se cobra. |
| **Depende de una sola técnica** | Si la gente se aburre del Fibonacci, no hay segunda razón para volver. | Aceptado a propósito en la v1: primero se prueba si la escalera engancha. El catálogo es la v2, y solo si hay retención. |
| **Copia** | Cualquiera replica una página de un solo archivo. | La ventaja no es el código, es la distribución y el nombre del nivel. Se compite con el video y la tarjeta, no con el HTML. |
| **Privacidad** | Que la gente crea que la app guarda datos de salud. | No hay cuentas, no hay servidor, el historial vive en el navegador y así se dice en el inicio. La analítica, si se instala, no guarda nada personal. |
| **Datos falsos de mercado** | Citar una app con un precio o una calificación vieja. | Todo dato de tienda se verifica el día que se escribe, con enlace y fecha. |

---

## 8. Qué se mide y con qué se decide si sigue o se mata

**Los umbrales de esta sección son criterio propio, no dato de mercado.** Se escriben para tener una decisión tomada antes de mirar los números, no para justificarla después. Se pueden discutir; lo que no se puede es cambiarlos cuando los datos ya llegaron.

Ventana: **14 días** desde la publicación. Se decide con los datos de esa ventana, no con impresiones.

| Qué se mide | Cómo se lee | Umbral para seguir |
|---|---|---|
| **Sesiones terminadas / empezadas** | Si la gente empieza y se va a los 10 segundos, la guía no engancha. | **35 % o más** terminan la sesión completa |
| **Vuelven en 7 días** | Sin cuenta no hay usuario identificado: se mide con una marca local (localStorage) o con visitas recurrentes del mismo dispositivo. | **20 % o más** vuelve al menos una vez |
| **Comparten la tarjeta** | El bucle. Si nadie comparte, no hay crecimiento orgánico. | **5 % o más** de las sesiones terminadas generan un compartir o una descarga |
| **Llegan al nivel 6** | La escalera tiene que ser alcanzable; si casi nadie pasa del 3, la curva está mal contada o el aviso asusta. | **50 % o más** de los que terminan llegan al nivel 6 |
| **Instalan la PWA** | Señal de que quieren volver sin buscar el link. | **3 % o más** de las visitas la agregan a la pantalla de inicio |

**Cómo se decide:** si se cumplen tres de los cinco, la v1 sigue y se abre la v2 (sección 9). Si se cumplen dos o menos, el producto no se mata por vergüenza: se deja publicado, se apaga la inversión de tiempo y se pasa a la siguiente idea. Un producto gratis y estático puede quedarse vivo sin costo.

**Lo que no se mide:** tiempo en pantalla (no significa nada acá), ni «engagement» en abstracto, ni seguidores. La pregunta es si la gente respira los 65 segundos y vuelve.

---

## 9. Qué sería la v2 y qué no se haría nunca

### La v2, solo si la v1 cumple los umbrales

1. **Historial con racha**: cuántos días seguidos, qué nivel promedio, una línea de progreso. Es la razón más probable para volver.
2. **La tarjeta con contexto**: nivel + racha + fecha, para que la imagen cuente algo distinto cada vez.
3. **Recordatorio suave opcional**, solo si la persona lo pide explícitamente (notificación local, sin servidor).
4. **Una segunda técnica**, elegida con datos: la que la gente pida en los comentarios. Candidatas naturales: coherencia cardiaca (5-5) y 4-7-8. Wim Hof y pranayama solo si hay una razón, no por completar catálogo.
5. **Inglés y portugués**, si el tráfico lo justifica. Traducir es barato; mantener dos productos no.

### Lo que no se haría nunca

- **Prometer salud.** Ni en la app, ni en el video, ni en la tienda de apps. Es la línea del producto.
- **Pedir cuenta para lo básico.** El valor está en que no hay fricción.
- **Anuncios que interrumpan la respiración.** Ni un banner entre fases.
- **Poner la técnica detrás de un pago.** El producto es gratis; si algún día se monetiza, será alrededor (contenido, comunidad, marca), nunca cobrando la respiración.
- **Patrones de diseño oscuros**: cuenta regresiva falsa, culpa por no volver, notificaciones que asustan.
- **Audio automático.** Nada suena sin que la persona lo pida.
- **Guardar datos de salud en un servidor.** No hay servidor y no lo habrá para esto.

---

## 10. Handoff: por dónde seguir

**Desde acá es seguro tomar el control.** El prototipo está terminado y probado; no hay despliegues a medias ni ramas en vuelo. Lo que sigue es una lista corta y en orden.

### Semana 1

1. **Publicar el prototipo tal cual** en Cloudflare Pages (proyecto nuevo, `respiracion-guiada`, sin tocar ningún proyecto existente de la cuenta). Debe quedar en una URL `*.pages.dev` y abrir bien en un teléfono real.
   - **Estado (1 ene 2027): hecho en GitHub Pages**, no en Cloudflare (Manuel pidió no tocarlo): https://soymanuelosorio.github.io/respiracion-guiada/ . Sesión completa probada en un navegador de escritorio. **Falta:** abrirla en un teléfono real.
2. **Volverlo PWA instalable**: `manifest.webmanifest`, íconos de 192 y 512, service worker que cachee el shell. Verificar que abre sin conexión y que se agrega a la pantalla de inicio en Android y en iPhone.
   - **Estado: construido, sin verificar.** Manifest, íconos y service worker publicados. **Falta:** instalarla y abrirla sin conexión en Android y en iPhone.
3. **Historial simple**: guardar las últimas 20 sesiones en `localStorage` (`fib.sessions`), con fecha, nivel y si completó la escalera. Pantalla nueva, estado vacío incluido.
   - **Estado: hecho.** Verificado en la URL publicada.
4. **Medición mínima**: Cloudflare Web Analytics activado, y un evento propio para «terminó» y «compartió» (PostHog o el que se elija). Sin esto la sección 8 no se puede aplicar.
   - **Estado: no hecho.** El código de eventos (PostHog) está listo y apagado: falta pegar el token en `docs/config.js`. Cloudflare Web Analytics queda fuera por la misma razón del punto 1.
5. **Revisión de textos** contra la regla de no prometer salud, en toda la app y en la tarjeta.
   - **Estado: hecho.** La app y la tarjeta no prometen efectos de salud.

### Semana 2

6. **El primer video** y su publicación. El link de la app en la bio y en el comentario fijado.
7. **Revisión a los 14 días** con los números de la sección 8 y decisión escrita: sigue o se deja.

### Lo que no debe hacer quien tome la asignación

- No crear cuentas nuevas ni pedir credenciales que no estén en el baúl.
- No tocar otros proyectos de Cloudflare de Manuel. El proyecto es nuevo y se llama `respiracion-guiada`.
- No comprar dominio, no abrir plan de pago, no publicar en tiendas.
- No cambiar la técnica, la duración ni el alcance de la v1 sin hablarlo.

---

## 11. Reglas del proyecto

Estas son las decisiones cerradas con Manuel. Se respetan tal cual:

1. **Fibonacci es la técnica de la portada**: escalera 1, 2, 3, 5, 8 y 13 segundos. Las demás viven en la biblioteca (sección 12). Antes: «Una sola técnica».
2. **Niveles progresivos**: el gancho es el nivel; al terminar se dice hasta dónde llegó.
3. **Sesión de 65 segundos**: 64 de escalera más 1 de «Prepárate».
4. **Web antes que app de tienda.**
5. **Sin cuenta, sin anuncios, en español.**
6. **Sin backend**: todo en el navegador, historial en almacenamiento local.
7. **Costo cero**: solo planes gratis.
8. **Sin promesas de salud.** Se dice qué es y cómo se hace.
9. **La biblioteca sigue las reglas de la sección 12.** Antes: «Sin catálogo de métodos en la v1».
10. **La animación es el punto que recorre la onda**, con una fase por lado, estela de color detrás y gris adelante, y un tick por segundo.
11. **El aviso de mareo del nivel de 13 se queda**, con salida clara.
12. **Avisos antes de empezar** (agregado el 1 de enero de 2027): sentado o acostado; nunca manejando ni en el agua, tampoco en la ducha; consultar si hay embarazo, problemas de corazón o pulmón, o epilepsia. Cualquier rediseño los conserva.

---

## 12. Biblioteca de respiraciones (incremento del 1 de enero de 2027)

**Pedido de Manuel:** practicar todas las técnicas del [informe de técnicas y evidencia](https://files.instinct.com/wrj7jx5mtmpz-tecnicas-de-respiracion-y-su-evidencia), reconocer en qué momento sirve cada una y usar una animación como apoyo para cada tipo de información.

### Qué entra

- **Las 23 técnicas del informe.** 18 guiadas y 5 solo explicadas (tummo, respiración intensa en grupo, respiración conectada en círculo, la secuencia rítmica de curso y el entrenamiento de músculos inspiratorios). Aparte está «Atención a la respiración», un temporizador sin ritmo, y Fibonacci.
- **Por momento:** acelerado, dormir, calma diaria, antes de algo exigente, empezar el día, meditar y aprender. Cada técnica lleva cuánto respaldo tiene **para ese uso**: «Con ensayos», «Pocos estudios» o «Costumbre o tradición». Ningún uso tiene evidencia sólida.
- **Ficha por técnica:** medidor de evidencia, cómo se hace, qué dicen los estudios (con lo que no encontraron), cuidados y fuentes.

### Reglas

- **Rápidas y de apnea** (fuelle, kapalabhati, rondas con retención y tabla de CO2): el aviso de seguridad se contesta antes de **cada** sesión. No se guarda la respuesta.
- **Sin récords ni metas de retención.** «Respirar ya» siempre visible y tope de 90 segundos.
- **Nombres descriptivos**, no marcas registradas de otros.
- **Sin promesas de salud.** Se dice lo que midió cada estudio.
- La sesión de Fibonacci conserva su onda, su punto y su conteo.

Código: `docs/tecnicas.js` (textos, ritmos y momentos), `docs/biblioteca.js`, `docs/biblioteca.css`, `docs/app.js` y `docs/app.css` (lista, momentos y pestañas).

---

## Fuentes

- **Brief de producto** que originó la construcción: https://files.instinct.com/9gxvnstf31c4-asi-construiria-la-app-de-respiracion
- **Investigación de mercado** (nueve apps de Play Store y App Store, con datos y enlaces, verificada el 1 de enero de 2027): https://files.instinct.com/xbtuy0j00a6w-ninguna-app-hace-el-fibonacci-en
- **Prototipo funcional**: `respiracion-fibonacci.html`, en este repositorio.
- **Catálogo de plataformas con capa gratuita** usado para la sección 5: https://files.instinct.com/6fu7cfq23sfn-plataformas-con-capa-gratuita
