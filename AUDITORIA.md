# Auditoría Gauntlet de Del Mar Artesanías

## 29 de diciembre de 2026 · Posicionamiento SEO local en Dibulla, páginas de categoría, seguridad y rendimiento · APROBADO

- **Compilación:** `ded841b37998`
- **Huella:** `98d79a89b266ff53fb5fe638e80dbaec8d11a2f1c3e0162821f57289033735c8`
- **Ronda:** `evidencia/optimizacion-seo-local-02` (carga multimedia: `evidencia/carga-seo-local-01`)

### Defectos detectados y correcciones aplicadas
1. **Higiene CSS, caché y seguridad frontend (Paso 1):** Se podaron selectores muertos en `src/site.css` (`58.757 -> 55.009 B`) corrigiendo una llave de cierre huérfana (`P2`), se consolidó el versionado `?v=<16-hex>` y la caché inmutable de 1 año en `vercel.json`, se actualizó `<meta name="theme-color">` (`#0b2d39` en portada, `#faf9f5` en interiores), se añadió `rel="noopener noreferrer"` en enlaces externos y se incorporó pausa por `:hover` / `:focus-within` en los carruseles.
2. **Ubicación física en Dibulla y confianza comercial (Paso 2):** Se actualizó `.footer-address` con `Barrio Tierra Baja, Dibulla, La Guajira (PREGUNTA EN PAN DE VIDA)` y el enlace ligero **«Cómo llegar»** a Google Maps (`11.27381, -73.31187`, `rel="noopener noreferrer"`), además de la pregunta frecuente sobre medios de pago oficiales (efectivo en tienda, transferencia bancaria, Nequi y Daviplata) en `#preguntas` y JSON-LD `FAQPage`.
3. **SEO local, páginas estáticas de categoría y buscador (Paso 3):** Se generaron `/catalogo/mochilas/` y `/catalogo/bolsos/` con `CollectionPage`, `BreadcrumbList` y `<h1>` propios, se actualizó `#marca` con `@type: ["Organization", "Store"]`, `GeoCoordinates` y dirección verificada, se completaron metadatos Open Graph (`og:image:width/height/alt`), se acortaron las `meta description` de fichas (`108–157` caracteres) y se enriqueció el buscador interno con sinónimos (`recuerdo`/`souvenir`/`regalo`, `portacelular`, `tarjetero`, `playa`).
4. **Carga diferida en `/catalogo/` (Paso 4):** `pruebas/carga.mjs:129` detectó que `update()` en `src/site.js` forzaba `img.loading = "eager"` en todas las tarjetas visibles al cargar `/catalogo/`. Se corrigió para aplicar `eager` solo cuando `card.getBoundingClientRect().top < innerHeight + 240` y delegar las tarjetas inferiores al `IntersectionObserver` (`prepareNearby` con margen de `240 px`).

### Resultados verificados y límites
- **Chrome (`resultados.json`):** `729/729` controles aprobados (`0` incidencias), `112/112` configuraciones responsive (`320–2560 px`, `100 %` y `200 %`), `5/5` comprobaciones de espaciado, `13/13` estados `axe-core` sin infracciones y `60/60` contrastes WCAG AA.
- **Multi-motor (`motores.json`):** `100 %` en WebKit `27.2` y Firefox `162.0.1` (`18/18` pantallas, `6/6` recorridos, `4/4` perfiles de video y `9/9` encuadres panorámicos por motor).
- **Lighthouse (`lighthouse/resumen.json`):** `100/100/100/100` (Rendimiento, Accesibilidad, Buenas prácticas y SEO) en las 6 vistas (`inicio`, `catalogo`, `pieza` en móvil y escritorio), con LCP máximo `1,80 s` (`1803,81 ms`), CLS `0` y TBT máximo `3 ms`.
- **Carga multimedia (`npm run test:carga`):** código `0` (`21/21` comprobaciones de nitidez de categorías y `3/3` pruebas de transferencia/ahorro de datos, descargando `4` imágenes iniciales en `/catalogo/` móvil y `8` en escritorio).
- **Crítica visual independiente (`visual.json`):** `30/30` (`APROBADO`), con 1 observación menor `P3` sobre el truncamiento visual del placeholder de búsqueda en móvil.
- **Límites reales:** La indexación efectiva y la visibilidad local en buscadores quedan pendientes de alta y seguimiento en Google Search Console y Perfil de Empresa en Google; `npm run contrastar` requiere ejecución con acceso de red a Supabase fuera del sandbox.

## 29 de diciembre de 2026 · Nitidez de categorías y carga de la tienda

En Chrome, con una ventana de 768 × 1024 px y densidad 1, las tres fotos de la franja de categorías ocupaban unos 229 × 240 px cada una. El navegador descargaba archivos de solo 176 px de ancho. La regla de selección de imágenes cambiaba a 710 px, mientras que la cuadrícula conserva las fotos grandes hasta los 60 rem del contenedor (960 px con texto de 16 px).

Se ajustó `sizes` en `src/portada.mjs` para tener en cuenta el ancho de la columna y la proporción del original cuando la foto debe cubrir el alto de la tarjeta. El diseño, los enlaces y los archivos de imagen originales se conservaron. La prueba de `pruebas/carga.mjs` comprueba las dimensiones reales de cada WebP seleccionado con Sharp, el área visible y la densidad de pantalla.

### Selección de imágenes

En 768 × 1024 px a densidad 1, las dos fotos verticales ahora usan archivos de 240 px de ancho. La foto horizontal del sombrero usa uno de 360 px para cubrir el alto sin ampliarse. Las tres fotos suman 46.624 bytes, frente a 21.282 bytes antes del ajuste de nitidez. La diferencia de 25.342 bytes corresponde a la franja completa, una vez que carga.

### Mediciones de la ronda actual

[Comparación de carga en GitHub Actions](https://github.com/epieyu1/delmar/actions/runs/52531837224/artifacts/18150075529). La referencia fue `98c068a` y la versión optimizada fue `ffc78f4`. En Chrome con caché vacía se midieron la portada, el catálogo y las 12 fichas en móvil y escritorio, además de la portada en tableta. Las 64 visitas, incluidas las entradas a producción, terminaron sin errores de página, respuestas HTTP de error ni imágenes visibles sin cargar. Los resultados comparativos de la tabla corresponden al laboratorio.

| Vista | Descarga anterior y actual | Ahorro | LCP anterior y actual | Primer fotograma anterior y actual |
| --- | ---: | ---: | ---: | ---: |
| Portada móvil | 3.706 → 2.540 kB | 31,5 % | 488 → 380 ms | 2.559 → 774 ms |
| Portada en tableta | 3.190 → 2.739 kB | 14,1 % | 384 → 420 ms | 1.266 → 733 ms |
| Portada de escritorio | 4.489 → 3.250 kB | 27,6 % | 216 → 216 ms | 714 → 347 ms |
| Catálogo móvil | 425 → 175 kB | 58,8 % | 356 → 340 ms | Sin video |
| Catálogo de escritorio | 425 → 258 kB | 39,2 % | 236 → 216 ms | Sin video |
| Fichas en móvil | 295 → 174 kB | 40,9 % | 364 → 358 ms | Sin video |
| Fichas en escritorio | 295 → 258 kB | 12,4 % | 180 → 172 ms | Sin video |

El LCP indica cuándo se mostró el contenido principal. Para las fichas se muestran la media de descarga y la mediana del LCP. Se mantuvo el método del 28 de diciembre. La prueba adicional de tableta usó una ventana de 768 × 1024 px, densidad 1, 8 Mbps y 80 ms de latencia. En esa muestra el LCP de tableta aumentó 36 ms y el video comenzó 533 ms antes. Una muestra por configuración no permite atribuir una variación pequeña a una causa determinada.

### Comprobaciones de Vercel y caché

En la vista previa `87cb996`, anterior al ajuste, se comprobó directamente en Chrome la reproducción de WebM en los cuatro tamaños y de MP4 en tableta y escritorio. Los tres videos que no se habían podido leer por completo mediante la conexión de pruebas se reprodujeron en Chrome. La vista previa de escritorio reprodujo el video de 1920 × 1080 px.

Se cotejaron las direcciones de video de cinco despliegues del mismo código de la tienda, desde `25f4122` hasta `87cb996`. Los cuatro WebM y el MP4 de portátil conservaron sus identificadores de contenido. Los MP4 de móvil, tableta y escritorio cambiaron de identificador entre algunas compilaciones. Esto puede provocar una nueva descarga después de un despliegue en navegadores que usen MP4. No explica por sí solo una demora en las visitas dentro de la misma versión ni en el catálogo o las fichas. Dos repeticiones locales de la codificación móvil con la configuración actual produjeron archivos idénticos. Usar un único hilo cambió los bytes y aumentó el tiempo de compilación. Se conservó la codificación existente.

### Entrega y verificaciones

Se verificó la [vista previa de Vercel](https://delmar-r2or5hy0y-alexander-restrepo-epieyus-projects.vercel.app/) del commit `ffc78f4`, compilación `5e7ad255103a`. Las 14 rutas indexables respondieron con HTTP 200. Se cotejaron el HTML de la tienda, salvo los identificadores de versión y la configuración de analítica, las direcciones canónicas, los datos estructurados y los enlaces de contacto. También se revisaron el documento 404, el mapa del sitio y robots.txt. Las páginas referencian las 326 imágenes WebP y las ocho variantes de video, sin rutas ausentes ni versiones contradictorias. Las comprobaciones de enlaces se limitaron a la tienda y no generaron pedidos.

En la vista previa a 768 px, Chrome mostró las tres fotos corregidas a 229 px y reprodujo el video de tableta de 1024 × 1024 px. El carrusel de escritorio mostró sus cinco piezas. Al avanzar muy rápido hubo imágenes que aún se estaban descargando durante la transición y después se mostraron. En la ficha del bolso dorado a 390 px, las cuatro recomendaciones se cargaron al llegar a «Otras piezas».

Las comprobaciones locales de formato, lint, compilación y referencias de archivos terminaron sin incidencias. El navegador automático local no pudo iniciarse, por lo que se ejecutaron las [pruebas completas en GitHub Actions](https://github.com/epieyu1/delmar/actions/runs/52531837224). Tanto la prueba de carga como la comparación usaron la compilación `bac315b1a8c8` con los mismos archivos multimedia de referencia de la ronda previa.

- Se verificaron 21 selecciones de imagen, tres categorías en siete combinaciones de ancho y densidad. Ninguna quedó por debajo del 95 % de los píxeles necesarios para cubrir la tarjeta. A 768 px de ancho y densidad 2 se descargaron archivos de 560, 560 y 640 px.
- Se completaron 703 controles técnicos sin incidencias, 112 configuraciones de pantalla en Chrome y los recorridos de Firefox y WebKit. Las seis mediciones de Lighthouse dieron 100/100 en rendimiento, accesibilidad, buenas prácticas y SEO. El LCP máximo fue 1,88 s, sin desplazamientos de diseño ni tiempo de bloqueo registrado.
- La evaluación independiente de 16 capturas obtuvo 28/30. Señaló dos detalles P3. En dos miniaturas de la colección quedan recortadas las puntas de las borlas. Se mantuvo el encuadre existente. Los huecos de las recomendaciones en la captura larga correspondían a fotos aún diferidas. La [prueba de desplazamiento](https://github.com/epieyu1/delmar/actions/runs/52533089544) confirmó las 96 imágenes esperadas en las 12 fichas a 390 y 1440 px.
- **APROBADO** con código 0 al ejecutar `npm run gauntlet:veredicto -- evidencia/tienda`. La huella de la ronda fue `52bcdc5fae8185922450577d903b822ddfab995a8c4a244303f1ea93799587f0`. Las [evidencias de la evaluación](https://github.com/epieyu1/delmar/actions/runs/52533089544/artifacts/18148553874) se conservan en GitHub durante 14 días.

El flujo temporal de medición se retiró de la rama de optimización. La versión pública, el panel administrativo, los nombres de productos y el material original siguen sin cambios.

## 28 de diciembre de 2026 · Rendimiento de las 14 páginas de la tienda

La [vista previa comprobada](https://delmar-e744ze0w8-alexander-restrepo-epieyus-projects.vercel.app/) corresponde a `25f4122`, identificador de Vercel `df45fbcf380d`. Los cambios posteriores se limitaron a pruebas, automatización temporal y documentación. La rama de trabajo es `perf/carga-multimedia-20261228`. Producción sigue en `98c068a`, con identificador `d7962f9e93dd`.

**En la comparación controlada, las 14 páginas descargaron menos datos al abrirse.** La mejora de tiempo más clara se observó en el video de la portada. El primer fotograma pasó de 2.425 a 768 ms en móvil y de 708 a 339 ms en escritorio. El catálogo de escritorio descargó un 39,2 % menos y el tiempo hasta mostrar el contenido principal apenas varió, de 232 a 236 ms. En las 12 fichas, la mediana de ese tiempo pasó de 370 a 360 ms en móvil y de 188 a 184 ms en escritorio.

### Tiempos al abrir desde Vercel

En la [primera medición de producción](https://github.com/epieyu1/delmar/actions/runs/52434460853), la portada mostró el contenido principal a los 888 ms en móvil y 3.732 ms en escritorio. El primer fotograma llegó a los 3.077 ms en móvil. En escritorio seguía sin aparecer al terminar la observación, a los 8,35 s. En la [segunda medición](https://github.com/epieyu1/delmar/actions/runs/52436231241), también con la caché del navegador vacía, el contenido apareció a los 416 y 260 ms y el primer fotograma a los 2.511 y 824 ms. En esa segunda medición, volver a entrar con caché redujo el tiempo del contenido principal a 236 y 220 ms.

Las demoras en la versión publicada son variables. La ficha del mini bolso de perlas tardó 1.848 ms en móvil, frente a 392–632 ms en las otras once. No se aisló una causa única que explicara toda la demora en el dispositivo del propietario. El navegador de las pruebas bloqueó las llamadas de analítica para evitar registrar visitas de prueba.

Se decodificaron las 255 imágenes WebP y las ocho versiones del video de producción. En la primera descarga del MP4 de tableta y el WebM de escritorio venció el plazo de 18 s. Se repitieron ambas transferencias completas y FFmpeg las decodificó sin errores. El MP4 publicado usa H.264 y AAC con video a 25 fps. El WebM usa VP9 y Opus a 30 fps. La compilación local generó los dos formatos a 30 fps. Se conservaron resoluciones y encuadres.

### Transferencia inicial en laboratorio

Chrome ejecutó las dos versiones en el mismo equipo, en servidores de prueba independientes y con la caché vacía. En móvil se configuraron 390 × 844 px, densidad 2, 8 Mbps y 80 ms de latencia. En escritorio se configuraron 1440 × 900 px, densidad 1, 25 Mbps y 40 ms de latencia. Se midieron los primeros cinco segundos de la portada, incluido el video. En las demás rutas se esperó a que se decodificaran las imágenes visibles y se observaron otros 420 ms. Se usaron kB decimales y se calcularon los porcentajes antes del redondeo. Se tomó una muestra por página, versión y dispositivo.

| Página | Móvil anterior | Móvil optimizado | Ahorro | Escritorio anterior | Escritorio optimizado | Ahorro |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Portada | 3.706 kB | 2.530 kB | 31,7 % | 4.489 kB | 3.250 kB | 27,6 % |
| Catálogo | 425 kB | 175 kB | 58,8 % | 425 kB | 258 kB | 39,2 % |
| **Media de las 12 fichas** | 295 kB | 174 kB | 40,9 % | 295 kB | 258 kB | 12,4 % |
| Mochilón Wayúu Kanaas | 354 kB | 220 kB | 37,9 % | 354 kB | 310 kB | 12,5 % |
| Bolso verde oliva | 289 kB | 190 kB | 34,1 % | 289 kB | 255 kB | 11,7 % |
| Mini mochila floral | 311 kB | 170 kB | 45,1 % | 311 kB | 269 kB | 13,3 % |
| Llaveros Kasha y pompón | 254 kB | 132 kB | 47,9 % | 254 kB | 227 kB | 10,6 % |
| Monedero bordado | 279 kB | 159 kB | 43,0 % | 279 kB | 248 kB | 11,1 % |
| Bolso mariposa | 282 kB | 178 kB | 36,9 % | 282 kB | 246 kB | 12,8 % |
| Mini mochila de hilo metálico | 324 kB | 185 kB | 42,8 % | 324 kB | 284 kB | 12,4 % |
| Mini mochila de mano | 268 kB | 153 kB | 42,8 % | 268 kB | 235 kB | 12,5 % |
| Mini bolso de perlas | 268 kB | 157 kB | 41,6 % | 268 kB | 234 kB | 12,7 % |
| Bolso de aros dorados | 320 kB | 209 kB | 34,8 % | 320 kB | 279 kB | 12,8 % |
| Mochila Gala mediana | 317 kB | 180 kB | 43,3 % | 317 kB | 275 kB | 13,2 % |
| Sombrero negro y dorado | 270 kB | 155 kB | 42,6 % | 270 kB | 235 kB | 13,2 % |

El video WebM representó el 84 % de la transferencia móvil y el 88 % de la de escritorio en los primeros cinco segundos de la portada optimizada. Cada dispositivo solicitó un solo video. El ahorro provino principalmente de priorizar las imágenes visibles y de servirlas al tamaño requerido.

### Tiempo hasta mostrar el contenido principal por página

El LCP se expresa en milisegundos. Las dos primeras columnas de tiempos registran la primera visita a producción en Vercel. Las flechas comparan la compilación anterior y la optimizada en el mismo laboratorio. Solo los valores a ambos lados de cada flecha se midieron bajo las mismas condiciones. La vista previa protegida de Vercel redirigió a Chrome a la autenticación. Los tiempos optimizados se midieron en el laboratorio. Las variaciones pequeñas no demuestran una mejora o un retroceso sistemáticos.

| Página | Vercel móvil | Vercel escritorio | Laboratorio móvil | Laboratorio escritorio |
| --- | ---: | ---: | ---: | ---: |
| Portada | 888 | 3732 | 396 → 392 | 228 → 212 |
| Catálogo | 432 | 376 | 352 → 328 | 232 → 236 |
| Mochilón Wayúu Kanaas | 488 | 488 | 412 → 400 | 208 → 200 |
| Bolso verde oliva | 632 | 328 | 388 → 372 | 196 → 184 |
| Mini mochila floral | 444 | 280 | 372 → 360 | 200 → 184 |
| Llaveros Kasha y pompón | 392 | 284 | 328 → 304 | 180 → 192 |
| Monedero bordado | 456 | 376 | 348 → 348 | 188 → 172 |
| Bolso mariposa | 528 | 480 | 376 → 360 | 184 → 176 |
| Mini mochila de hilo metálico | 472 | 324 | 380 → 380 | 188 → 180 |
| Mini mochila de mano | 448 | 548 | 348 → 336 | 192 → 180 |
| Mini bolso de perlas | 1848 | 276 | 352 → 340 | 192 → 180 |
| Bolso de aros dorados | 468 | 292 | 400 → 392 | 188 → 192 |
| Mochila Gala mediana | 476 | 456 | 368 → 372 | 184 → 192 |
| Sombrero negro y dorado | 404 | 420 | 344 → 336 | 184 → 188 |

### Cambios y comprobaciones

- Se eliminaron los 300 ms de espera fija del video tras la carga. Si el navegador declara una conexión 3G o inferior o activa el ahorro de datos, la portada conserva el póster hasta la primera interacción. Se respeta la preferencia de movimiento reducido.
- La tienda prepara las tarjetas del catálogo y las recomendaciones al acercarse a ellas. Los anchos adicionales de 360, 560, 640 y 800 px se generan desde la foto principal de cada galería. Las dimensiones completas siguen disponibles al ampliar. Se corrigió la reutilización de listas de tamaños antiguas durante la compilación.
- Se validaron 326 WebP y ocho videos locales. Las 255 imágenes previas y los ocho videos coinciden byte a byte con la referencia local. Las 71 variantes nuevas se sirven según la pantalla. Todas las alternativas suman 55,75 MB. Ninguna página necesita descargarlas todas.
- Se revisaron 533 apariciones de enlaces en 15 documentos, incluida la página 404. Instagram y Facebook usan las URL facilitadas. WhatsApp conserva el número de la tienda, +57 321 836 8605. En esta ronda se cotejaron los destinos de los íconos en el HTML. No se enviaron pedidos.
- En la vista previa respondieron con HTTP 200 las 14 rutas indexables. Se cotejaron las direcciones canónicas, los datos estructurados y el HTML hasta el cierre del documento, dejando fuera los identificadores de versión de los archivos. Vercel revalida el HTML y conserva el CSS y el JavaScript versionados durante un año.
- El ensayo inicial de fotografía de respaldo omitió la variante de 360 px. Se actualizó para interceptar todas las variantes principales salvo la miniatura y exigir que se haya bloqueado una solicitud y se haya cargado la imagen alternativa.
- La captura inicial del bolso dorado dejaba sin confirmar la carga de «Otras piezas». En la [prueba de desplazamiento](https://github.com/epieyu1/delmar/actions/runs/52437510155), Chrome mostró y decodificó las cuatro recomendaciones en las 12 fichas a 390 y 1440 px. Pasaron las 96 comprobaciones. En móvil las cuatro fotos se aplazaron hasta acercarse a esa sección. En escritorio ya estaban cargadas al abrir cada ficha.

### Resultado de la verificación independiente

El entorno local impidió iniciar el servidor de pruebas con `listen EPERM`. En [GitHub Actions](https://github.com/epieyu1/delmar/actions/runs/52436231241) se ejecutó `npm run gauntlet -- evidencia/tienda` sobre la compilación `2e1138ddf613`. La primera evaluación de esta compilación quedó pendiente únicamente del dictamen visual. El [veredicto con el informe independiente](https://github.com/epieyu1/delmar/actions/runs/52437173737) se obtuvo con `npm run gauntlet:veredicto -- evidencia/tienda` y la misma huella `6af21cd0aac7703f87ce0efd9233e6548b4e3351b94b4d320cb7b8de07f2135f`.

- **APROBADO**, código 0. Se completaron 703 controles sin incidencias, 112 configuraciones de pantalla en Chrome, pruebas con Firefox y WebKit, al menos 13 estados de accesibilidad con axe y 60 pruebas de contraste.
- En las seis mediciones de Lighthouse de portada, catálogo y ficha en móvil y escritorio, rendimiento, accesibilidad, buenas prácticas y SEO alcanzaron 100/100. El LCP máximo fue de 1,88 s, el CLS fue 0 y el tiempo total de bloqueo fue de 0 ms.
- La revisión independiente de 16 capturas obtuvo 29/30. No quedaron defectos abiertos de gravedad P0, P1 o P2. La única observación menor (P3) fue la diferencia entre «Bolso porta celulares» en el banner y «Bolso mariposa» en la colección. Se conservaron los textos existentes.

GitHub conserva durante 14 días las [mediciones de red](https://github.com/epieyu1/delmar/actions/runs/52436231241/artifacts/18109266492) y las [capturas, dictamen y pruebas de desplazamiento](https://github.com/epieyu1/delmar/actions/runs/52437510155/artifacts/18110160973). Se retiró el flujo temporal de medición de la rama.

## 28 de diciembre de 2026 · Carga multimedia, enlaces y SEO de la portada

Rama `perf/carga-multimedia-20261228`. El propietario autorizó la rama y la vista previa. Producción y el panel administrativo siguen sin cambios. La [vista previa comprobada](https://delmar-4el40ty5l-alexander-restrepo-epieyus-projects.vercel.app/) corresponde a `4aa8632`, con identificador de Vercel `6602b49b7078`. Se verificaron sus 14 rutas del sitemap con respuesta 200, metadatos, canonical, JSON-LD, enlaces sociales y WhatsApp. Las 12 fichas identifican el producto en los datos estructurados. El archivo robots.txt enlaza el sitemap de producción.

### Mediciones en producción anteriores a los cambios

Prueba de laboratorio del 28 de diciembre en PageSpeed Insights sobre `delmar-eta.vercel.app`, revisión `98c068a`. No se dispone de muestra de usuarios reales de Chrome en el informe. Los valores de LCP representan el tiempo hasta que se muestra el contenido principal de cada vista.

| Página | LCP móvil | LCP escritorio | Rendimiento móvil y escritorio | SEO |
| --- | ---: | ---: | --- | --- |
| [Inicio](https://pagespeed.web.dev/analysis/https-delmar-eta-vercel-app/8g260bkr5yfilcxf42f413?form_factor=mobile) | 1,29 s | 0,36 s | 99 y 100 | 100 |
| [Colección](https://pagespeed.web.dev/analysis/https-delmar-eta-vercel-app-catalogo/v1n6ov2i3r9eufunnenapg?form_factor=mobile) | 1,28 s | 0,30 s | 100 y 100 | 100 |
| [Mochilón Wayúu Kanaas](https://pagespeed.web.dev/analysis/https-delmar-eta-vercel-app-piezas-mochilon-wayuu-gran-capacidad-kanaas/y3orh7pk3a7oli4np54peq?form_factor=mobile) | 1,50 s | 0,35 s | 100 y 100 | 100 |

Google registró 4.631 KiB en la portada móvil y 4.974 KiB en escritorio. El MP4 móvil ocupó unos 2.800 KiB. Se pedían las cuatro fotos editoriales, la fotografía de la historia y siluetas invisibles. La caché de multimedia duraba una hora. El índice de velocidad fue de 3,15 s en móvil y 0,81 s en escritorio. Los seis resultados tuvieron CLS 0 y TBT 0 ms.

### Correcciones y comprobaciones

- `src/site.js` y `src/site.css` priorizan las piezas visibles, preparan la siguiente antes de la transición automática y difieren las fotos de las secciones inferiores. La primera foto editorial se solicita al desplazarse o al entrar en la sección. El sitio mantiene las imágenes nativas con JavaScript desactivado. Con ahorro de datos o red declarada 3G o inferior, el póster permanece hasta la primera interacción. Se respeta la preferencia de movimiento reducido.
- `src/portada.mjs` y `herramientas/fotos.mjs` ajustan los anchos y añaden 22 variantes a partir de los originales. Se decodificaron 277 WebP, con las 255 imágenes previas idénticas byte a byte. FFmpeg decodificó los ocho videos en las cuatro resoluciones previstas a 30 fps. Se verificaron VP9 con Opus y H.264 con AAC, reproducción de 16,2 s y metadatos iniciales en MP4. Se mantuvieron la codificación, los encuadres y las fuentes aprobadas.
- `herramientas/activos.mjs` versiona las URL con la huella del contenido. En la vista previa se comprobó la caché inmutable de un año en CSS, JS y el póster móvil, con revalidación independiente del HTML. Se mantiene la misma URL cuando no cambian los bytes.
- `src/ui.mjs` enlaza los dos perfiles facilitados por el propietario. «Ver detalles del bordado» amplía la foto seleccionada y devuelve el foco al enlace al cerrar. Se retiró de llms.txt la dirección inexistente `/#oficio`. El recorrido estático revisó 533 apariciones de enlaces en las 15 páginas, incluida la 404, sin enviar mensajes. Se confirmó el perfil de Facebook en el navegador. El enlace de Instagram coincide con el recibido, pero la comprobación en el navegador se interrumpió.
- `npm run test:carga` verificó en Chrome sin caché 216.238 bytes de WebP en móvil de 390 × 844 con DPR 2, y 287.446 en escritorio de 1440 × 900 con DPR 1 durante el primer intervalo de 1,2 s tras la carga. Sin scroll se pidieron una y tres siluetas, respectivamente. La prueba de ahorro de datos no pidió video hasta la interacción. Se comprobó el avance de ambos carruseles, la historia y la ampliación de la segunda fotografía floral.

### Comparación controlada de la portada

La [comparación de Lighthouse](https://github.com/epieyu1/delmar/actions/runs/52332759814) ejecutó la portada de referencia y la versión optimizada en el mismo entorno de Chrome. Se usaron los mismos archivos multimedia para los tamaños existentes y las respectivas listas de tamaños. Estas mediciones usan WebM y el servidor de prueba, por lo que no se deben restar de las mediciones externas de Google sobre Vercel.

Se tomaron cuatro pares por dispositivo, incluyendo la medición original y las [tres repeticiones con orden alternado](https://github.com/epieyu1/delmar/actions/runs/52333400342). Las cifras de tiempo son medianas de Lighthouse y el peso total incluye el video. Las cantidades en MB son decimales.

| Métrica | Móvil anterior | Móvil optimizado | Escritorio anterior | Escritorio optimizado |
| --- | ---: | ---: | ---: | ---: |
| Transferencia total | 3,98 MB | 2,42 MB | 4,92 MB | 3,25 MB |
| Imágenes, bytes transferidos | 1.775.771 | 217.353 | 1.958.932 | 289.004 |
| Video, bytes transferidos | 2.118.474 | 2.118.474 | 2.875.827 | 2.875.827 |
| LCP mediano | 1,878 s | 1,654 s | 1,165 s | 0,613 s |
| Índice de velocidad mediano | 0,800 s | 0,789 s | 0,355 s | 0,232 s |

La transferencia total cayó 39,1 % en móvil y 33,9 % en escritorio. El ahorro en imágenes fue de 87,8 % y 85,2 %. La primera comparación de escritorio dio 464 ms frente a 584 ms. En las siguientes tres, el original registró entre 1.105 y 1.226 ms y la rama entre 583 y 644 ms. En móvil, tres de los cuatro pares mejoraron. La variación y el tamaño de la muestra impiden extrapolar una mejora idéntica a cada visitante. El video sigue siendo el archivo más pesado en redes habituales. Los perfiles, tasas de codificación y encuadres se conservaron.

### Evidencia y alcance del veredicto

- La ejecución en el Mac quedó bloqueada al iniciar el servidor local. [GitHub Actions](https://github.com/epieyu1/delmar/actions/runs/52331304799) ejecutó `npm run gauntlet -- evidencia/multimedia` con el código de la vista previa y realizó la prueba de carga. El contraste de 12 referencias y 38 fotografías dio cero diferencias. Chrome superó 703 controles, 112 configuraciones, 13 estados de accesibilidad y 60 comprobaciones de contraste. Firefox y WebKit completaron las verificaciones de recorrido y reproducción. La comparación adicional del primer intento no encontró la fuente de la versión de referencia. Se corrigió el montaje de dependencias y se repitió por separado con éxito.
- La compilación de pruebas `4f07ba4bd101` obtuvo rendimiento 99–100, SEO, accesibilidad y buenas prácticas 100 en las seis vistas. LCP máximo de 2,253 s en ficha móvil, CLS 0 y TBT 0 ms. Los valores corresponden a la compilación de laboratorio. La vista previa protegida de Vercel se compiló por separado. No se divulgó su acceso a PageSpeed.
- La [verificación final](https://github.com/epieyu1/delmar/actions/runs/52333400342) recuperó los mismos archivos y contrastó la huella `0bd8d83756ec2d5ca9fb8ef8696424db7ae01b4fa48d0863e32d59ee1ad6c4cf`. El dictamen visual independiente dio 29/30. Identidad, jerarquía, composición, compra y adaptación a pantallas recibieron 5/5 y estados 4/5. Queda una observación P3 sobre el contraste del logotipo en la captura de página completa de 1440 px, legible en la vista inicial del mismo ancho. Sin hallazgos P0–P2. `npm run gauntlet:veredicto -- evidencia/multimedia` emitió **APROBADO**, código 0. El [archivo de evidencia](https://github.com/epieyu1/delmar/actions/runs/52333400342/artifacts/18066331874) incluye visual.json, veredicto.json, capturas, mediciones y resultados técnicos, con retención de 14 días.
- Facebook respondió 200 con el nombre de la tienda en Dibulla. Instagram redirigió al inicio de sesión y devolvió 429 al verificador. Su URL permanece exactamente como fue entregada, sin confirmación del destino final.
- Solo se autorizó la rama y la vista previa. La tienda pública permanece en la revisión anterior. Los trabajos temporales de medición se retiraron de la rama tras validar la evidencia. La prueba de red se puede repetir con `npm run build` y `npm run test:carga` en un entorno con Chrome y servidor local habilitados.

## 28 de diciembre de 2026 · Depuración de duplicados, retiro de `prueba*` en Syncro y cierre CI/CD · APROBADO

Compilación `ede23e22bbe1`, ronda [limpieza-cicd-02](evidencia/limpieza-cicd-02/veredicto.json). Se verificaron todos los archivos e imágenes del repositorio por huella `SHA-256` (`0` duplicados activos fuera de las copias de compilación `src/ → dist/`), se retiraron los archivos residuales locales (`Del-Mar-Artesanias.zip` y `.DS_Store`) y se podaron de `herramientas/fotos.mjs` y `dist/img/` `12` recortes WebP antiguos sin referencia (`playa-*`, `orilla-340/540/860`, `bordado-*`, `perlas-*` y `borlas-*`), reduciendo las series compiladas de `58` a `53`.

En Supabase (`Syncro` · `tjnzwqwystdsyleqrxcx`) se archivó el registro de ensayo `prueba` (`status = 'archivado'`) y se restauró `site_settings.last_published_snapshot_id` al snapshot oficial `5866b9ea-0c31-4a08-80a6-b7fad0b11dae` (`v1`, `12` piezas reales). Se reforzó además `herramientas/contrastar.mjs` y `herramientas/sincronizar.mjs` con reintentos completos sobre la descarga binaria y verificación concurrente (`6` hilos), confirmando `npm run contrastar` (`ok: true`, `12` referencias, `38/38` fotos y `0` diferencias) y `npm run build:sync` (`downloadedImages: 0`).

- **Gauntlet ([veredicto.json](evidencia/limpieza-cicd-02/veredicto.json)):** **APROBADO** (código `0`), `npm run lint` y `npm run format:check` con `0` errores/advertencias, Chrome `703/703` (`112/112` layouts, `13/13` estados `axe-core`, `60/60` contrastes), Firefox `162.0.1` y WebKit `27.2` al `100 %`, Lighthouse `97–100` en rendimiento y `100/100/100` en accesibilidad, buenas prácticas y SEO, y [dictamen visual independiente](evidencia/limpieza-cicd-02/visual.json) de **30/30** (`0` hallazgos `P0–P2`).

## 28 de diciembre de 2026 · Auditoría de seguridad y preparación CI/CD · APROBADO

Compilación `ad882c319a7b`, ronda [seguridad-cicd-01](evidencia/seguridad-cicd-01/veredicto.json). Se ejecutó auditoría de seguridad sobre dependencias (`npm audit --audit-level=low`: `0` vulnerabilidades), secretos y variables de entorno, cabeceras HTTP, sanitización HTML/XML, validación de rutas y pipeline CI/CD:

- **Endurecimiento aplicado:** Se añadió `Content-Security-Policy` estricta (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `connect-src 'self' https://tjnzwqwystdsyleqrxcx.supabase.co`) y `Cross-Origin-Opener-Policy: same-origin` en `vercel.json` y su verificación en `pruebas/post-deploy.mjs`; se aplicó `escape()` a todas las interpolaciones dinámicas en `src/portada.mjs`, `src/ui.mjs` y `herramientas/build.mjs`; se validaron slugs (`/^[a-z0-9-]+$/`), nombres de archivo y teléfono en `herramientas/sincronizar.mjs` y `src/catalogo.mjs` para prevenir traversal de rutas; y se incorporó `npm audit --audit-level=high` en `.github/workflows/ci.yml`.
- **Verificación local:** `npm run lint` (`0` errores), `npm run format:check` correcto, Chrome `703/703` (`0` incidencias), `112/112` configuraciones responsive, Firefox `162.0.1` y WebKit `27.2` (`18/18` pantallas y `4/4` videos), Lighthouse `99–100` en rendimiento y `100/100/100` en accesibilidad, buenas prácticas y SEO, y dictamen visual independiente de `30/30`. Gauntlet emitió **APROBADO** con código `0`.
- **Hallazgo bloqueante antes de publicar (`Syncro`):** Al ejecutar `npm run contrastar` contra Supabase (`v10`), se detectó un producto de prueba (`id: "prueba"`, `status: "disponible"`) en el snapshot publicado remoto que no forma parte del catálogo aprobado de 12 piezas. Se debe archivar o eliminar ese registro en `Syncro` y publicar un nuevo snapshot antes de disparar el despliegue en CI/CD / Vercel.

## 28 de diciembre de 2026 · Fotografía única en alta definición y transición suave en «Nuestra historia» · APROBADO

Compilación `ad882c319a7b`, ronda [historia-unica-02](evidencia/historia-unica-02/veredicto.json). Se unificó la sección `#historia` con una sola fotografía —la toma familiar de la fundadora con sombrero en la orilla rocosa de Dibulla— eliminando la segunda imagen previa. La sección inicia con una pantalla limpia en el color principal mar profundo (`#0B2D39`) con el antetítulo «Nuestra historia» y el titular «El origen de Del Mar Artesanías». Al desplazarse en móvil, tableta, laptop o escritorio, el título se desvanece suavemente (`smoothstep` con amortiguación por cuadro y asentamiento óptico `1.045 → 1.0`, respetando `prefers-reduced-motion` y el flujo sin JavaScript) y revela la fotografía única acompañada del relato y la firma de la fundadora.

Para eliminar el pixelado observado en laptops y pantallas de escritorio sobre el recorte previo de `960×540`, se restauró y recompuso el maestro panorámico `16:9` en alta definición `2560×1440` (`historia-wide`, compilado en `[1024, 1440, 1920, 2560]` WebP) junto con el maestro vertical `9:16` `1440×2560` (`historia-movil`, compilado en `[540, 720, 1080, 1440]` WebP). En la primera pasada de prueba se detectó un desborde horizontal de `2 px` (`322 px`) a `320 px` con texto ampliado al `200 %`, que se resolvió ajustando la escala fluida de contenedor antes de generar la ronda definitiva.

- [Chrome](evidencia/historia-unica-02/resultados.json) aprobó **703/703** controles (`0` incidencias), **112/112** configuraciones responsive (320–2560 px y texto al 200 %), **13/13** estados de `axe-core` (`0` infracciones), **60/60** contrastes de portada y nitidez `1:1` verificada hasta `2560 px`.
- [WebKit `27.2` y Firefox `162.0.1`](evidencia/historia-unica-02/motores.json) completaron **18/18** pantallas, **6/6** recorridos comerciales, **4/4** perfiles de video y **9/9** encuadres panorámicos cada uno sin errores.
- [Lighthouse](evidencia/historia-unica-02/lighthouse/resumen.json) alcanzó rendimiento **97–100** y **100/100/100** en accesibilidad, buenas prácticas y SEO en las seis vistas (LCP máx. `2,254 s`, CLS `0`, TBT `0 ms`).
- [Dictamen visual independiente](evidencia/historia-unica-02/visual.json) de **30/30** (`5/5` en las seis dimensiones), `0` hallazgos `P0–P2` y una observación estética menor `P3` sobre el reparto en tres líneas del titular inicial a `1920 px`. Gauntlet emitió **APROBADO** con código `0`.

[Pantalla inicial escritorio](evidencia/historia-unica-02/1440-historia-texto.jpg) · [Scroll laptop](evidencia/historia-unica-02/1440-historia-scroll.jpg) · [Scroll Full HD](evidencia/historia-unica-02/1920-historia-scroll.jpg) · [Pantalla inicial móvil](evidencia/historia-unica-02/390-historia-texto.jpg) · [Scroll móvil](evidencia/historia-unica-02/390-historia-scroll.jpg) · [Tableta](evidencia/historia-unica-02/768-historia-scroll.jpg) · [Veredicto](evidencia/historia-unica-02/veredicto.json)

## 27 de diciembre de 2026 · Sustitución del video horizontal por toma del propietario

Compilación `aad9fe45ff8f`, ronda [banner-pixabay-38460-v1](evidencia/banner-pixabay-38460-v1/veredicto.json). El archivo copiado por el propietario corresponde al video Pixabay 38460 (1920×1080). El flujo de imagen coincide con el original local sin audio. Se sustituyó exclusivamente la fuente de laptop y escritorio; la toma horizontal se conserva completa, sin prolongar ni deformar sus laterales. Se regeneraron los pósters. El origen, encuadre, comportamiento y audio ambiental de móvil y tableta permanecen con la configuración existente.

Lint y compilación correctos. Los ocho videos contienen 486 cuadros a 30 fps con las dimensiones esperadas. El FFmpeg del proyecto decodificó los ocho archivos completos. El FFprobe del sistema conserva la advertencia Opus previamente observada en los WebM. Los WebM y pósters de móvil y tableta coinciden byte a byte con la compilación previa; los MP4 se regeneraron y su hash cambió, aunque conservan los mismos filtros, fuente y dimensiones.

Gauntlet emitió **REQUIERE CORRECCIÓN** porque las cuatro etapas de navegador fallaron al iniciar el servidor local (`listen EPERM 127.0.0.1`). Queda pendiente revisar la interfaz en una compilación servida antes de publicación. No se cambió el CSS, JavaScript, catálogo ni lógica comercial en este encargo.

## 27 de diciembre de 2026 · Retrato de la fundadora en «Nuestra historia» · APROBADO

Compilación local `6e1cea7b14df`. Se integraron las cinco versiones WebP del retrato aprobado, de 576 × 768 a 1200 × 1600 px. [La comparación de los archivos](evidencia/historia-fundadora-03/fotos-aprobadas.json) confirma la coincidencia byte por byte de las cinco imágenes y del archivo maestro. La foto conserva el encuadre 3:4. En móvil vertical llega a ambos bordes. En laptop y escritorio queda centrada y llena la altura disponible bajo la cabecera. El espacio restante usa el azul de la tienda. El relato y la firma siguen siendo texto de la página. Si falta espacio, pasan debajo del retrato.

En la [primera ronda](evidencia/historia-fundadora-01/visual.json), el logotipo tapaba el título en móviles sin JavaScript. La cabecera ahora sale de la pantalla al desplazarse en ese modo. La [segunda ronda](evidencia/historia-fundadora-02/veredicto.json) perdió vigencia al incorporarse un video de respaldo a los originales. Una comprobación adicional reveló que WebKit elegía la versión de 576 px incluso en escritorio. Se corrigió la activación prematura de la imagen de respaldo y se incorporaron controles para prevenir ambas regresiones. Las observaciones sobre los iconos de la bolsa en las rondas anteriores quedan fuera del cambio solicitado.

- Las [20 comprobaciones en Chrome](evidencia/historia-fundadora-03/encuadres-estables.json) y las [16 en Firefox y WebKit](evidencia/historia-fundadora-03/encuadres-motores.json) pasaron. Se incluyeron alta densidad, texto al 200 % y navegación sin JavaScript. El contraste mínimo medido sobre la foto en Chrome fue 4,74 a 1. Se verificó la [transición en ambos sentidos](evidencia/historia-fundadora-03/transicion.json) en móvil y laptop.
- [Auditoría visual independiente](evidencia/historia-fundadora-03/visual.json) de 28/30, con mínimo de 4/5 en cada criterio y sin hallazgos P0–P2. Quedan dos P3 fuera de la sección. A 390 px el título editorial cruza el dibujo del bolso de mariposa. A 320 px y texto al 200 % la flecha derecha de la galería cubre parte de una borla del mochilón.
- [Chrome](evidencia/historia-fundadora-03/resultados.json) superó 690 controles, 112 configuraciones, 13 estados de accesibilidad y 60 pruebas de contraste. [Firefox y WebKit](evidencia/historia-fundadora-03/motores.json) completaron 18 pantallas, seis recorridos y cuatro perfiles de video cada uno. Las seis mediciones de [Lighthouse](evidencia/historia-fundadora-03/lighthouse/resumen.json) alcanzaron 99–100 en rendimiento y 100 en accesibilidad, buenas prácticas y SEO. LCP máximo de 2256 ms, CLS de 0 y TBT máximo de 13 ms. Gauntlet terminó con código 0.

[Vista móvil](evidencia/historia-fundadora-03/390-844-100-1-normal-estable.jpg) · [Tableta](evidencia/historia-fundadora-03/768-1024-100-1-normal-estable.jpg) · [Laptop](evidencia/historia-fundadora-03/1440-900-100-1-normal-estable.jpg) · [Escritorio](evidencia/historia-fundadora-03/1920-1080-100-1-normal-estable.jpg) · [Veredicto](evidencia/historia-fundadora-03/veredicto.json)

La validación se hizo en navegadores locales con tamaños de pantalla simulados. La tienda en producción queda fuera de esta entrega.

## 26 de diciembre de 2026 · Banner de atardecer · REQUIERE CORRECCIÓN

Compilación `ae4f4758e6b9`, ronda [atardecer-lateral-v3](evidencia/atardecer-lateral-v3/veredicto.json). Se reemplazó el recorte horizontal de 576×324 por una composición de 768×432 con extensión lateral del mar y transición de 48 px. La primera prueba duplicaba un surfista. La extensión suaviza ahora las figuras del horizonte y recupera textura de la espuma. Puede haber coincidencias entre olas y menor detalle a la izquierda. Se ajustaron el encuadre vertical y la transición del degradado, manteniendo las piezas en su posición. El material original es de 576×1024.

La segunda ronda reveló una retención del último fotograma. Se fijó la salida a 16,2 s. Lint y compilación correctos. Los [ocho videos](evidencia/atardecer-lateral-v3/medios.txt) contienen 486 cuadros a 30 fps. FFmpeg del proyecto decodificó cada archivo completo y obtuvo 777600 muestras estéreo a 48 kHz por WebM. El analizador del sistema emitió `Error parsing Opus packet header` en los cuatro WebM. Falta confirmar la reproducción en navegador.

La apertura del servidor local falló con `listen EPERM 127.0.0.1` en las cuatro etapas. Faltan capturas, Chrome, Firefox, WebKit y Lighthouse. La revisión independiente de fotogramas no permite emitir un dictamen visual de la interfaz. Repetir la ronda en un entorno con servidor local permitido antes de publicar.

## 24 de diciembre de 2026 · Endurecimiento CI/CD, reproducibilidad determinista y aislamiento Syncro · APROBADO

**Compilación 2b2cd9825c4d (snapshot Syncro v1 `5866b9ea-0c31-4a08-80a6-b7fad0b11dae`).** Se auditó y endureció el pipeline CI/CD sobre la arquitectura estática vigente (tipografía oficial autoalojada **Inter**, generación desde snapshot inmutable de Supabase `tjnzwqwystdsyleqrxcx` y panel administrativo separado `delmar-admin`), preservando al 100 % el diseño visual, las 12 referencias y la experiencia de compra aprobada.

- **Reproducibilidad byte a byte (`P02`, `P03`, `9.1`, `9.2`):** Alineación a Node.js `24.x` LTS (`.nvmrc` + `engines`), autorización fijada exclusivamente para `ffmpeg-static@5.3.0` (`allowScripts`), codificación determinista `-threads 1` + flags `bitexact` sobre el binario estático `ffmpeg-static` y poda automática de residuos en `dist/`, comprobando `0` diferencias `SHA-256` en los 266 archivos generados entre compilaciones limpias y compilaciones con caché.
- **Calidad estática, rendimiento en CI, aislamiento y verificación post-despliegue (`P05`–`P10`, `9.3`, `9.6`):** Integración de análisis estático `oxlint` (`0` errores y `0` advertencias tras limpiar dos declaraciones sin uso), incorporación obligatoria de Lighthouse (6 vistas mobile/desktop) en `.github/workflows/ci.yml`, restricción de telemetría `record_intent_event` únicamente al host canónico `delmar-eta.vercel.app`, ajuste de `Cache-Control` (`max-age=3600, s-maxage=31536000, stale-while-revalidate=86400`) en `/img/*` y `/video/*`, smoke test automático `.github/workflows/post-deploy.yml` (`npm run verify:prod`, 19 comprobaciones de solo lectura) y manual operativo [operacion-cicd-rollback.md](docs/operacion-cicd-rollback.md).

[Portada escritorio](evidencia/auditoria-cicd-ronda1/1440-inicio.jpg) · [Portada móvil](evidencia/auditoria-cicd-ronda1/390-inicio.jpg) · [Colección](evidencia/auditoria-cicd-ronda1/1440-catalogo.jpg) · [Bolsa](evidencia/auditoria-cicd-ronda1/390-bolsa.jpg) · [Veredicto](evidencia/auditoria-cicd-ronda1/veredicto.json)

- Chrome aprobó **571/571** controles con `0` incidencias, **112/112** configuraciones responsive (320–2560 px y texto al 200 %), **13/13** estados auditados con `axe-core` (`0` infracciones) y **60/60** contrastes de portada. [Resultados](evidencia/auditoria-cicd-ronda1/resultados.json).
- WebKit `27.2` y Firefox `162.0.1` completaron **18/18** inspecciones y los 3 formatos de video por motor sin errores. [Motores](evidencia/auditoria-cicd-ronda1/motores.json).
- Lighthouse obtuvo rendimiento **98–100** y **100/100/100** en accesibilidad, buenas prácticas y SEO en las 6 vistas (LCP máx. `2,188 s`, CLS `0`, TBT máx. `103 ms`). [Lighthouse](evidencia/auditoria-cicd-ronda1/lighthouse/resumen.json).
- El dictamen visual independiente obtuvo **29/30** (`0` hallazgos `P0–P2`, un único detalle estético `P3` por la proporción apaisada de la tarjeta del sombrero en la cuadrícula de colección). [Dictamen](evidencia/auditoria-cicd-ronda1/visual.json).

*Nota sobre registros históricos:* Las rondas documentadas a continuación pertenecen al historial evolutivo previo del proyecto (incluyendo etapas anteriores a la adopción definitiva de Inter y de la sincronización estática con Syncro) y se conservan íntegramente como trazabilidad documental.

---

## 21 de diciembre de 2026 · Movimiento del hero · APROBADO

**Compilación c00bf570fe46.** Se incorporó profundidad en el paisaje al mover el cursor, desplazarse por la página y arrastrar las piezas del carrusel. La pieza central responde al cursor y el paisaje realiza una entrada breve. El contenido y la altura móvil conservan su composición. El modo de movimiento reducido desactiva la profundidad y la entrada. El nuevo fondo se incorporará cuando el propietario proporcione la imagen.

[Portada móvil](evidencia/hero-movimiento-validado/390-inicio.jpg) · [Respuesta al cursor](evidencia/hero-movimiento-validado/1440-hero-movimiento.jpg) · [Desplazamiento móvil](evidencia/hero-movimiento-validado/390-hero-movimiento.jpg) · [Veredicto](evidencia/hero-movimiento-validado/veredicto.json)

- Chrome aprobó 534/534 controles, incluidas las cinco comprobaciones de profundidad, retorno al reposo y movimiento reducido. Las 112 configuraciones responsive, los 13 estados de axe y los 60 contrastes se completaron sin incidencias. [Resultados](evidencia/hero-movimiento-validado/resultados.json).
- Firefox y WebKit completaron los seis recorridos y 18 inspecciones de cada motor. [Motores](evidencia/hero-movimiento-validado/motores.json).
- Lighthouse obtuvo rendimiento de 99–100 y 100 en las otras tres categorías, con LCP máximo de 2,253 s, CLS de 0 y TBT de 0 ms. [Resultados](evidencia/hero-movimiento-validado/lighthouse/resumen.json).
- El dictamen independiente obtuvo 28/30 y cero hallazgos P0–P2. Registró un detalle P3 debido al solapamiento leve de las flechas con los bordes de las piezas laterales a 768 px con texto ampliado al 200 %. [Dictamen](evidencia/hero-movimiento-validado/visual.json).

La primera ronda detectó una regresión táctil al perder la captura implícita del puntero. Se delimitó el evento de liberación al contenedor del carrusel y se repitió la auditoría completa con la corrección. La vista previa local y el ZIP corresponden a la compilación aprobada.

## 20 de diciembre de 2026 · Imagen principal del bolso dorado · APROBADO

**Compilación 6ccb9c286ba0.** A solicitud del propietario, la recreación con la modelo en vestido de lino es la imagen principal del bolso de aros dorados en el catálogo, la ficha y la vista de enlace compartido. La galería conserva la fotografía original en segunda posición y la selfie en tercera. El orden de presentación es independiente de la identificación de cada imagen, por lo que las selecciones anteriormente guardadas en la bolsa se abren en la vista correspondiente.

[Catálogo](evidencia/bucket-dorado-portada-principal/1440-catalogo.jpg) · [Ficha móvil](evidencia/bucket-dorado-portada-principal/390-bucket-dorado-1.jpg) · [Veredicto](evidencia/bucket-dorado-portada-principal/veredicto.json)

- Chrome aprobó 529/529 controles. Se comprobaron la imagen principal, las tres vistas y la recuperación de las selecciones anteriores. Las 112 configuraciones responsive, los 13 estados con axe y los cinco controles adicionales de espaciado se completaron sin incidencias. [Resultados](evidencia/bucket-dorado-portada-principal/resultados.json).
- Firefox y WebKit completaron seis recorridos por motor y 36 inspecciones en total. [Motores](evidencia/bucket-dorado-portada-principal/motores.json).
- Lighthouse obtuvo rendimiento de 98–100 y 100 en accesibilidad, buenas prácticas y SEO en las seis vistas. El LCP máximo fue de 2,256 s, CLS de 0 y TBT máximo de 103 ms. [Resultados](evidencia/bucket-dorado-portada-principal/lighthouse/resumen.json).
- El dictamen independiente obtuvo 27/30, sin defectos P0–P2. Registró tres observaciones P3 sobre el espacio lateral de la selfie a 768 px, la posición del botón de la portada a 320 px con texto ampliado y la variación de altura de los pies de imagen móviles. [Dictamen](evidencia/bucket-dorado-portada-principal/visual.json).

Durante la compilación se recuperaron las dependencias locales pendientes de descarga con las versiones de package-lock.json. El comando de veredicto confirmó la aprobación tras incorporar el dictamen independiente. El servidor de vista previa presenta la portada del vestido y el ZIP reproduce los 256 archivos de la compilación aprobada.

## 19 de diciembre de 2026 · Galería del bolso dorado · APROBADO

**Compilación ef42e4e4667c.** Se añadieron las dos imágenes publicitarias generadas con ImageGen para el bolso de aros dorados, en el orden portada editorial y selfie. La fotografía de la tienda permanece como primera vista. Los pies identifican las recreaciones con IA. Las imágenes originales del catálogo y sus datos comerciales se conservaron.

[Ficha de escritorio](evidencia/bucket-dorado-galeria-validacion/1440-bucket-dorado-2.jpg) · [Ficha móvil](evidencia/bucket-dorado-galeria-validacion/390-bucket-dorado-3.jpg) · [Veredicto](evidencia/bucket-dorado-galeria-validacion/veredicto.json)

- Chrome aprobó 522/522 controles, incluidas las tres vistas, consultas, ampliación y persistencia de la imagen elegida del bolso. Las 112 configuraciones responsive y los 13 estados con axe terminaron sin incidencias. [Resultados](evidencia/bucket-dorado-galeria-validacion/resultados.json).
- Firefox y WebKit completaron seis recorridos por motor y 36 inspecciones de pantalla en total. [Motores](evidencia/bucket-dorado-galeria-validacion/motores.json).
- Lighthouse obtuvo rendimiento de 99–100 y 100 en accesibilidad, buenas prácticas y SEO en las seis vistas. El LCP máximo fue de 2,254 s, CLS de 0 y TBT máximo de 8 ms. [Resultados](evidencia/bucket-dorado-galeria-validacion/lighthouse/resumen.json).
- El dictamen visual independiente obtuvo 27/30, sin hallazgos P0–P2. Registró tres detalles P3 relativos a los márgenes de la selfie en tableta, al contorno tenue de una miniatura durante el cambio de vista y a la posición de las flechas en la ficha a 320 px con texto ampliado. [Dictamen](evidencia/bucket-dorado-galeria-validacion/visual.json).

La primera ejecución quedó bloqueada por el permiso de escucha local del entorno. La ronda de validación se completó con acceso al servidor local, y el veredicto se volvió a ejecutar tras registrar el dictamen independiente. La vista previa local sirve las tres imágenes y el ZIP contiene los 256 archivos de la compilación, verificados byte por byte. La tienda publicada queda fuera del alcance de esta entrega.

## Auditoría anterior

**19 de diciembre de 2026 · Compilación 2ec4add3680c · APROBADO**

[Veredicto ejecutable](evidencia/entrega-auditada-19/veredicto.json) · [Rúbrica y umbrales](GAUNTLET.md) · [Habilidades](docs/habilidades.md) · [Portada](evidencia/entrega-auditada-19/1440-inicio.jpg) · [Móvil](evidencia/entrega-auditada-19/390-inicio.jpg) · [Bolsa](evidencia/entrega-auditada-19/390-bolsa.jpg)

## Alcance

El propietario aprobó las nuevas fuentes Bricolage Grotesque y Plus Jakarta Sans, el rótulo, la bolsa, la retirada de la lupa en el encabezado y el menú de dos líneas con logo a izquierda en móvil. Se conservaron esas decisiones y la identidad de marca y contenido. La revisión inicial sobre la compilación 4f58910f5d57 pasó 507 controles técnicos, pero la crítica visual independiente obtuvo 23/30. Los siguientes defectos justificaron una corrección localizada.

| Hallazgo | Cambio y evidencia |
| --- | --- |
| P2, Artesanías se partía de forma incorrecta con texto al doble y quedaba muy cerca de los bordes a 320 px. | Se ajustó la escala y el espacio lateral de la portada estrecha. [Antes](evidencia/revision-aprobada-inicial/320-inicio-doble.jpg) · [Corregido](evidencia/entrega-auditada-19/320-inicio-doble.jpg). |
| P2, puntos de ampliación del oficio difíciles de distinguir sobre la fotografía en tableta y escritorio. | Discos opacos con borde y color activo estables, manteniendo el área táctil y los puntos existentes. [Antes](evidencia/revision-aprobada-inicial/1440-pagina.jpg) · [Corregido](evidencia/entrega-auditada-19/1440-oficio.jpg). |
| P2, la bolsa perdía el diseño seleccionado al guardar una pieza desde otra foto. | Guarda el índice de la foto, muestra la descripción y abre la ficha en esa vista. Se mantiene compatibilidad con favoritos y bolsas anteriores. [Bolsa](evidencia/entrega-auditada-19/390-bolsa.jpg) · [Controles de interacción](evidencia/entrega-auditada-19/resultados.json). |

Se revisó la procedencia y correspondencia del catálogo público. Las 12 referencias y las huellas SHA-256 de sus 36 fotografías coinciden con la instantánea. El contraste se hizo en modo lectura. [Evidencia del catálogo](evidencia/catalogo.json).

## Dictamen visual independiente

Un segundo revisor examinó la versión corregida sin recibir el diagnóstico técnico ni la nota del primer revisor. Confirmó el mismo dictamen tras repetir la compilación y revisar las capturas de entrega.

| Dimensión | Nota inicial | Nota final |
| --- | ---: | ---: |
| Identidad y fidelidad | 5 | 5 |
| Jerarquía y tipografía | 3 | 5 |
| Composición y coherencia | 4 | 4 |
| Claridad de compra | 5 | 5 |
| Adaptación | 3 | 4 |
| Estados visibles | 3 | 4 |
| Total | 23/30 | 27/30 |

El dictamen final contiene cero defectos abiertos P0–P2. Registra dos observaciones P3 sobre el espacio vertical del sombrero en la portada móvil y el espacio entre subtítulo y carrusel a 768 px con texto ampliado. Ambas se mantienen como detalles de composición menores. [Dictamen completo](evidencia/entrega-auditada-19/visual.json).

## Verificaciones funcionales y técnicas

| Control | Mínimo | Resultado |
| --- | --- | --- |
| Pruebas Chrome | Todas aprobadas, mínimo 512 | 512/512 |
| Configuraciones responsive | 112 sin errores | 112/112 |
| Estados auditados con axe | ≥13, cero infracciones | 13/13, cero infracciones |
| Portada sobre fotografía | 60 combinaciones, contraste WCAG aplicable | 60/60, 7,01:1 mínimo para nombre/precio |
| WebKit y Firefox | 6 recorridos y 18 inspecciones de pantalla por motor | 12 recorridos y 36 inspecciones, todos correctos |
| Catálogo público | Coincidencia en referencias y fotografías | 12/12 y 36/36 |
| Lighthouse rendimiento | ≥95 en cada página y modo | 99–100 |
| Lighthouse accesibilidad, buenas prácticas y SEO | 100 en cada página y modo | 100 en las tres categorías, seis vistas |
| LCP | ≤2,5 s | 2,254 s máximo |
| CLS | ≤0,1 | 0 |
| TBT | ≤200 ms | 4,5 ms máximo |

[Resultados Chrome](evidencia/entrega-auditada-19/resultados.json) · [Motores adicionales](evidencia/entrega-auditada-19/motores.json) · [Lighthouse](evidencia/entrega-auditada-19/lighthouse/resumen.json).

| Vista | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
| --- | ---: | ---: | ---: | ---: |
| [Portada móvil](evidencia/entrega-auditada-19/lighthouse/inicio-mobile.html) | 99 | 100 | 100 | 100 |
| [Portada escritorio](evidencia/entrega-auditada-19/lighthouse/inicio-desktop.html) | 100 | 100 | 100 | 100 |
| [Colección móvil](evidencia/entrega-auditada-19/lighthouse/catalogo-mobile.html) | 100 | 100 | 100 | 100 |
| [Colección escritorio](evidencia/entrega-auditada-19/lighthouse/catalogo-desktop.html) | 100 | 100 | 100 | 100 |
| [Ficha móvil](evidencia/entrega-auditada-19/lighthouse/pieza-mobile.html) | 99 | 100 | 100 | 100 |
| [Ficha escritorio](evidencia/entrega-auditada-19/lighthouse/pieza-desktop.html) | 100 | 100 | 100 | 100 |

La suite valida HTML semántico de 14 páginas indexables y documento 404, navegación, textos y datos comerciales, canonical, sitemap, robots, datos estructurados, foto seleccionada y enlaces de consulta. La bolsa utiliza almacenamiento local y construye su contenido mediante texto y nodos de DOM. Se inspeccionaron los mensajes de consulta de las 36 vistas. El examen de seguridad se limitó a los cambios de la interfaz pública y sus dependencias de diseño; las pruebas de pedido consistieron en comprobar enlaces.

## Validación del auditor

`npm run gauntlet` ejecuta todos los controles locales y emite uno de tres estados. La huella incluye archivos publicados, fuentes, originales, habilidades y criterios. Se verificó con copias de los informes que cada defecto produce el código de salida esperado.

| Situación ensayada | Veredicto |
| --- | --- |
| Falta evaluación independiente | PENDIENTE, código 2 |
| 26/30 en crítica visual | REQUIERE CORRECCIÓN, código 1 |
| 27/30 con defecto P2 abierto | REQUIERE CORRECCIÓN, código 1 |
| Evidencia con huella anterior | REQUIERE CORRECCIÓN, código 1 |
| Evidencia vigente con todos los mínimos superados | APROBADO, código 0 |

[Prueba de los umbrales](evidencia/entrega-auditada-19/prueba-umbrales.json) · [Ejecución registrada](evidencia/entrega-auditada-19/ejecucion.json).

El procedimiento de activación está en AGENTS.md y las tres habilidades instaladas fueron validadas estructuralmente. Se archivaron las dos habilidades de diseño anteriores, evitando solapamientos. El detalle de procedencia y el alcance documental de Impeccable están en [el inventario de habilidades](docs/habilidades.md).

## Entrega y límites

La vista previa local y el ZIP utilizan la compilación 2ec4add3680c. Se comprobaron sus 247 archivos byte por byte. Los resultados de Lighthouse y axe corresponden a pruebas de laboratorio, que se complementan con revisión visual independiente, navegación por teclado y tacto emulado. La accesibilidad integral y los resultados de SEO/GEO en producción requieren observación adicional tras el despliegue. El informe se refiere a la compilación local.

## Encuadre de portada multiplataforma · 27/12/2026

- Alcance: video panorámico local aprobado, sin modificar los originales ni los perfiles vertical y cuadrado.
- Causa identificada: `cover`, posición no centrada y escala animada 1,06–1,095 del paisaje, junto con la altura del hero, podían ampliar y recortar la imagen.
- Corrección: contención 16:9 centrada y sin transformación para ventanas de relación superior a 6:5; altura mínima adaptada al ancho y a la altura visible; fondo marino de marca en el espacio que no cubra el fotograma. Se conserva la interacción de las piezas. Full HD en pantallas de densidad ≥1,5 dppx desde 1024 px; fuente original máxima 1920×1080, sin reconstrucción.
- Pruebas ampliadas: nueve ventanas representativas con DPR 1, 1,25 y 2 (hasta 3440×1440), comprobación de reproducción, centrado, proporción y ausencia de escala, para Chromium, Firefox y WebKit. La emulación de resolución no constituye una prueba sobre Windows físico ni sobre el Mac concreto del propietario.
- Compilación `09968f630d30` generada correctamente. Lint correcto. El entorno denegó la apertura del servidor local (`listen EPERM 127.0.0.1`); se bloquearon capturas, Chrome, motores y Lighthouse. No se puede emitir aprobación visual independiente sin imágenes de esa compilación. Gauntlet: REQUIERE CORRECCIÓN (código 1 por ejecución incompleta). Pendiente validar en navegador real y plataformas nativas antes del despliegue.
- Evidencia: [ronda banner-encuadre-multiplataforma-01](evidencia/banner-encuadre-multiplataforma-01/veredicto.json).
