# Auditoría Gauntlet de Del Mar Artesanías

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
