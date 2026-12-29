# Del Mar Artesanías · Auditoría de la tienda pública

**29 de diciembre de 2026 · Dibulla, La Guajira**

**Público prioritario confirmado** · Turistas y compradores que buscan artesanías de La Guajira.

**Objetivo** · Que una persona pueda descubrir una pieza, comparar su precio, ubicar el punto de atención y consultar por WhatsApp desde el celular.

## Decisión recomendada

La tienda ya entrega el catálogo y sus precios en HTML. La oportunidad inmediata es convertir una búsqueda local en una visita. La [portada pública](https://delmar-eta.vercel.app/) explica dónde nació la marca y cómo pedir por WhatsApp. Quien ya está en Dibulla necesita saber dónde lo atienden y cuándo puede ir.

| Orden | Acción | Cómo comprobarla |
| --- | --- | --- |
| 1 | Hacer visible el punto de atención y la referencia de llegada. Comprobar los enlaces de contacto en producción. | Desde el celular se puede leer el barrio y abrir el punto correcto sin instalar otra aplicación ni enviar un mensaje. |
| 2 | Obtener acceso de lectura a la propiedad correcta de Search Console y definir la dirección web que se conservará. | Registrar las páginas indexadas y las búsquedas que atraen visitas. |
| 3 | Mejorar el buscador interno y crear páginas útiles para mochilas y bolsos. | Una búsqueda por uso encuentra la pieza correcta. Cada sección tiene su propio contenido y enlaces HTML. |
| 4 | Validar existencias, condiciones de compra, imágenes y controles de sonido. | Precio y disponibilidad coinciden con la operación y el usuario puede detener movimiento y sonido. |
| 5 | Medir rendimiento real, permisos de analítica y contactos. | Comparar ventanas de 28 días con fechas de publicación anotadas. |

## 1. Cómo llegar y qué comunicar

**Atención presencial confirmada** · El propietario indica que atiende al público en Dibulla y pidió usar la ubicación del dispositivo para orientar a sus clientes.

> Cerca de la Carrera 2, Dibulla, La Guajira, Colombia\
> (PREGUNTA EN PAN DE VIDA)\
> [Ver el punto de referencia en Google Maps](https://www.google.com/maps/search/?api=1&query=11.27381%2C-73.31187)

**Barrio por confirmar · Tierra Baja.** La [Alcaldía de Dibulla](https://www.dibulla-laguajira.gov.co/NuestraAlcaldia/PublishingImages/Paginas/Directorio-de-Agremiaciones/PRESIDENTES%20JUNTA%20DE%20ACCI%C3%93N%20COMUNAL%20MUNICIPIO%20DE%20DIBULLA.pdf) identifica el barrio. Un [registro de contratación municipal](https://colombialicita.com/licitacion/3702243) sitúa en él el cruce de la calle 3 con carrera 3. Esa referencia cercana no establece el barrio del local.

Mapas de Apple dio un tramo de la Carrera 2. Quedan pendientes el número de puerta, la coincidencia del punto con la entrada y los horarios. Mantener la referencia de llegada separada del nombre de Del Mar y de la dirección postal.

**Borrador para el pie de página si se confirma el barrio**

> **Visítanos**\
> Barrio Tierra Baja, Dibulla, La Guajira\
> (PREGUNTA EN PAN DE VIDA)

**Texto propuesto para orientar al visitante**

> Artesanías Wayúu en Dibulla, La Guajira\
> Explora mochilas, bolsos y sombreros hechos a mano. Visítanos en Dibulla o consulta una pieza por WhatsApp.

Conservar el relato familiar y la fotografía de la fundadora. Hacer visible «Visítanos» en el recorrido hacia el contacto y usar «Cómo llegar» con un enlace ligero. Una foto real de la entrada y un punto de referencia verificable ayudarían a reconocer el lugar. Evitar un mapa incrustado en la carga inicial.

- Comprobar si Del Mar ya tiene un Perfil de Empresa en Google antes de crear otro. La búsqueda realizada no permitió identificarlo de forma inequívoca. Mantener el nombre comercial real, la categoría que corresponda, el teléfono, la ubicación y los horarios consistentes. Pedir reseñas auténticas sin incentivos.
- En cuanto la identidad y la dirección física estén completas, representar el establecimiento con un tipo específico de `LocalBusiness`, por ejemplo `Store`, ligado a la marca. Mantener un identificador estable y mostrar al público los mismos datos que se envíen al buscador. Evitar duplicar el negocio o añadir horarios sin verificar.
- Reunir indicaciones, horario, contacto y fotografía en una página de visita solo cuando haya contenido suficiente. Conservar un acceso corto desde las fichas y el pie de página. Facilitar que alojamientos y guías locales enlacen esa página cuando recomienden el comercio.

## 2. Qué puede leer un buscador

**Comprobación directa en producción** · Versión `98c068a`, compilación `d7962f9e93dd`. Se consultaron las 14 URL del [mapa del sitio](https://delmar-eta.vercel.app/sitemap.xml), [robots.txt](https://delmar-eta.vercel.app/robots.txt), tres filtros y una ruta inexistente.

| Comprobación | Resultado |
| --- | --- |
| Inicio, catálogo y 12 fichas | Las 14 devolvieron HTTP 200. Hay 14 títulos distintos, 14 descripciones distintas, un encabezado principal por página y 14 direcciones canónicas que apuntan a su propia página. |
| Descubrimiento | El catálogo enlaza las 12 fichas desde el HTML inicial. El archivo de rastreo permite el acceso e indica el mapa. La ruta inexistente respondió 404 con exclusión de indexación. |
| Datos de producto | 12 fichas con producto, oferta, precio en COP y navegación jerárquica. Los 12 precios coinciden con los que ve el comprador. |
| Inventario | Las 12 ofertas declaran `InStock`. La tienda pide consultar existencias. Verificar qué sucede al vender la última unidad, al recibir encargos y al vencer una oferta. |
| Contacto | En las 14 páginas, WhatsApp lleva al número configurado. Instagram y Facebook apuntan a `#contacto` en producción. Los enlaces entregados ya están incorporados en la versión de prueba. Se comprobaron los destinos en el HTML sin abrir perfiles ni enviar pedidos. |
| Indexación real | La sesión abierta en Search Console indicó que carece de acceso a esta propiedad. Quedan sin medir las páginas indexadas, impresiones, posición media, clics y términos reales. |

El dominio observado en Vercel es [delmar-eta.vercel.app](https://delmar-eta.vercel.app/). Si se va a usar un dominio propio, elegirlo antes de imprimir códigos QR o solicitar enlaces externos. Si cambia, preparar redirecciones permanentes página a página y actualizar canónicas, mapa, imágenes compartidas, propiedad de Search Console y dominio permitido para analítica. Mantener la vista previa fuera del índice.

Con acceso, revisar el estado del mapa e inspeccionar la portada, la colección y una ficha en [Search Console](https://search.google.com/search-console/). Comparar la URL canónica declarada con la elegida por Google y revisar motivos de exclusión. Validar páginas representativas en la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results). Como la compra se acuerda por WhatsApp, priorizar los resultados de producto compatibles con este flujo. La lectura correcta del HTML y el marcado no garantizan presencia destacada.

**Dos controles para el catálogo**

- El sistema genera las ofertas al compilar. Probar una promoción que empieza y otra que termina. En ambos casos, comprobar que la ficha, la bolsa, el mensaje de WhatsApp y el precio comunicado al buscador cambian al mismo tiempo.
- Si se ofrece una pieza por encargo, probar el marcado antes de publicarla. La plantilla usa `MadeToOrder`, que figura en [Schema.org](https://schema.org/ItemAvailability). La [lista de Google para resultados de producto](https://developers.google.com/search/docs/appearance/structured-data/product-snippet) no incluye ese valor. Explicar el plazo real de fabricación y evitar presentar una pieza por encargo como disponible de inmediato. Esta diferencia no afecta a las 12 fichas revisadas.

## 3. Búsquedas de turistas y compradores

Estas son **hipótesis de intención** que se deben contrastar con datos de Search Console. No se dispone de volúmenes ni de posiciones verificadas.

| Lo que quiere resolver el visitante | Consulta de ejemplo | Destino y contenido útil |
| --- | --- | --- |
| Visitar hoy | Dónde comprar artesanías en Dibulla | Entrada, horario confirmado y ruta al local. |
| Comparar piezas | Mochilas Wayúu en Dibulla | Cuatro mochilas. Fotos reales, precio y medidas comprobadas. |
| Elegir según el uso | Bolsos tejidos en La Guajira | Seis referencias bajo Bolsos. Mostrar qué cabe, cómo se lleva y los detalles conocidos. |
| Llevar un recuerdo | Recuerdos de La Guajira | Mostrar los llaveros de $10.000 y el monedero de $12.000 COP con sus precios actualizados desde catálogo. |

Los filtros de [Mochilas](https://delmar-eta.vercel.app/catalogo/?tipo=Mochilas), [Bolsos](https://delmar-eta.vercel.app/catalogo/?tipo=Bolsos) y [Sombreros](https://delmar-eta.vercel.app/catalogo/?tipo=Sombreros) comparten el título, el encabezado «La colección», las 12 piezas iniciales y la canónica de [Colección](https://delmar-eta.vercel.app/catalogo/). El navegador filtra después. Esto reúne las variantes en una sola página de búsqueda.

Priorizar `/catalogo/mochilas/` y `/catalogo/bolsos/` con título, descripción, encabezado, introducción y selección propios en HTML. Enlazar desde inicio, catálogo y fichas. Añadir las páginas al mapa, usar canónica propia y mantener operativos los enlaces antiguos. Con un solo sombrero y una referencia de llaveros, empezar por enriquecer esas fichas. Evitar páginas repetidas por municipio o por combinación de filtros.

### Ejemplos de títulos y descripciones

Mantener el contexto local del título actual de inicio. En las fichas, las 12 descripciones sitúan el precio y Dibulla al final. La del Mochilón ocupa 222 caracteres. Conviene adelantar lo que distingue a la pieza y su uso, ya que Google [puede adaptar el fragmento](https://developers.google.com/search/docs/appearance/snippet?hl=es) según la búsqueda y el dispositivo.

| Página | Título propuesto | Descripción propuesta |
| --- | --- | --- |
| Mochilas | Mochilas artesanales en Dibulla, La Guajira · Del Mar | Compara las mini mochilas y el Mochilón Wayúu Kanaas. Consulta precios en pesos colombianos y pregunta por tu pieza en Dibulla. |
| Bolso mariposa | Bolso mariposa para celular · Del Mar Artesanías | Bolso para celular con mariposa naranja y cordón azul. Consulta disponibilidad en Dibulla, La Guajira, por WhatsApp. |

### Prueba del buscador de la tienda

Se reprodujo la función de coincidencia de la versión publicada con los campos de búsqueda de sus 12 piezas. Se comprobó que esos campos coinciden con la copia de prueba. Son resultados del catálogo interno.

| Consulta | Resultado actual | Mejora |
| --- | --- | --- |
| «souvenir» / «recuerdo» | 1 / 0 | Vincular las dos formas a los llaveros. |
| «regalo» | 0 | Ofrecer una selección aprobada y un acceso para quitar filtros. |
| «bolso para celular» / «portacelular» | 1 / 0 | Hacer que ambas encuentren el Bolso mariposa. |
| «mochilas» / «mochilas wayuu» | 4 / 1 | Revisar las etiquetas de cada pieza con la tienda antes de atribuir procedencia o técnica. |

Usar equivalencias controladas, con pruebas para tildes, mayúsculas y filtros combinados. Unificar la descripción de «Bolso porta celulares» en la portada y «Bolso mariposa» en la ficha mediante una frase como «Bolso mariposa para celular». Confirmar si «Mini mochila de mano» debe continuar en Bolsos.

## 4. Carga en toda la tienda

[Comparación de laboratorio del 29 de diciembre](https://github.com/epieyu1/delmar/actions/runs/52531837224) en Chrome con caché vacía. Se comparó la referencia de producción `98c068a` con el código optimizado `ffc78f4`. Las cifras corresponden a las pruebas anteriores a este informe. Las fichas muestran el promedio de doce productos.

| Página | Descarga móvil | Ahorro en móvil | Ahorro en escritorio |
| --- | ---: | ---: | ---: |
| Inicio | 3.706 → 2.540 kB | 31,5 % | 27,6 % |
| Catálogo | 425 → 175 kB | 58,8 % | 39,2 % |
| Fichas | 295 → 174 kB | 40,9 % | 12,4 % |

En la portada móvil optimizada el video transfirió **2.118.474 de 2.540.382 bytes**. Representa el 83,4 %. No interviene en la descarga del catálogo ni de las fichas. En tableta el ahorro fue del 14,1 % y el contenido principal apareció 36 ms más tarde en esa prueba. Hace falta repetir las mediciones para valorar esa variación.

La [evaluación anterior](https://github.com/epieyu1/delmar/actions/runs/52533089544) aprobó la compilación de laboratorio `bac315b1a8c8` con 703 comprobaciones técnicas y 28/30 en revisión visual. Las seis mediciones Lighthouse dieron 100 en las cuatro categorías. El LCP máximo fue 1,88 s y el CLS fue 0. Son resultados de esa versión y de esas condiciones de prueba. Quedan por medir la experiencia de los visitantes y su capacidad de completar una consulta.

**Siguiente prueba recomendada**

1. Medir varias cargas iniciales y repetidas en un Android y un iPhone con datos móviles en Dibulla. Probar inicio, colección y una ficha como páginas de entrada. Medir también desplazamiento, apertura de foto, bolsa y regreso al catálogo.
2. En la versión optimizada, el primer toque o pulsación puede iniciar el video aun con ahorro de datos. Probar conservar la imagen fija hasta que se solicite reproducción en conexiones lentas. Comparar bytes, tiempo hasta ver la pieza, respuesta al toque y consultas. Mantener las fotos nítidas y el encuadre aprobado.
3. Verificar si el video MP4 vuelve a descargarse tras despliegues sin cambios visuales. La ronda previa encontró variaciones de identificador entre compilaciones. Separar este efecto de la demora en una primera visita.
4. Medir en producción el percentil 75 por dispositivo. Usar como objetivos LCP de hasta 2,5 s para el contenido principal, INP de hasta 200 ms para las interacciones y CLS de hasta 0,1 para la estabilidad visual. Si falta volumen de visitas, marcar el resultado como insuficiente.

## 5. Seguridad, confianza y accesibilidad

| Área | Evidencia | Acción propuesta |
| --- | --- | --- |
| Navegador | Las 14 páginas entregan política de seguridad de contenido. Se observaron HTTPS, HSTS, protección contra marcos externos y `nosniff`. La página deniega el acceso a cámara, micrófono y ubicación. | Conservar esas restricciones. El enlace externo al mapa puede funcionar sin pedir ubicación desde la tienda. |
| Estilos y scripts | Los scripts se restringen al propio sitio. La política permite estilos en línea y la interfaz los usa. | Documentar los estilos dinámicos, probar una política más estricta en modo de informe y comprobar menús, carruseles y animaciones antes de aplicarla. |
| Dependencias | `npm audit` informó 0 vulnerabilidades conocidas en las 158 dependencias del árbol comprobado. La consulta de seguridad del proyecto en Vercel devolvió 404. | Conservar la comprobación de dependencias en integración continua. La evaluación del proveedor queda pendiente. |
| Permisos de datos | La analítica usa una clave pública en el navegador. No se observaron indicadores de claves privilegiadas en el HTML revisado. | Aceptar únicamente una clave de publicación válida al compilar. Revisar por separado permisos mínimos, políticas de acceso por fila y límites de registro de eventos. |
| Compra | El sitio anuncia envíos nacionales y asesoría por WhatsApp. El comprador debe consultar disponibilidad, medidas, costos y plazos. | Aclarar métodos de pago, condiciones de entrega, cambios, devoluciones y tratamiento de datos con información aprobada. Explicar qué cubre «Compra segura». |
| Fidelidad visual | La galería identifica recreaciones. El Bolso de aros dorados usa la recreación principal también al compartir y en la primera imagen del producto estructurado. | Priorizar una foto real para comparar colores y acabados antes del pedido. Mantener las recreaciones identificadas. Revisar dos miniaturas con borlas recortadas. |
| Sonido y movimiento | La primera pulsación o toque puede activar el sonido ambiental, incluso al navegar con teclado. Hay soporte de movimiento reducido y reproducción automática de carruseles. | Evaluar controles de sonido y pausa accesibles desde el menú, fuera de la imagen principal. Detener el avance mientras se interactúa con la pieza. Validar con teclado y lector de pantalla. |

El alcance de seguridad fue preventivo y de solo lectura. No se realizaron pruebas intrusivas ni se auditaron las cuentas administrativas, las reglas internas de la base de datos o los pagos.

## 6. Cómo saber si mejoró

| Pregunta | Medición |
| --- | --- |
| ¿Nos encuentran sin escribir la marca? | Consultas sin «Del Mar», impresiones, clics y porcentaje de clics en Search Console, por página y dispositivo. Separar las búsquedas de marca. |
| ¿Pueden llegar? | Clics en «Cómo llegar» y solicitudes de indicaciones del Perfil de Empresa, por separado. Confirmar las visitas reales en el local cuando sea posible. |
| ¿Encuentran una pieza? | Porcentaje de búsquedas internas sin resultados, aperturas de ficha y adiciones a la bolsa. Evitar almacenar consultas libres con datos personales. |
| ¿Hay intención de compra? | Medir por separado los clics de WhatsApp desde portada, menú, pie y ficha. Compararlos con conversaciones y ventas confirmadas por la tienda. |
| ¿Mejora la carga? | Percentil 75 de las tres métricas de experiencia en móvil y escritorio y peso por tipo de página. |

El código actual registra vistas de producto, adiciones a la bolsa y clics en WhatsApp desde la ficha, sujetos a la configuración del dominio. No se comprobó la recepción de eventos en el servidor. Un clic en WhatsApp no acredita un mensaje enviado ni una venta. Comparar 28 días completos con los 28 anteriores, anotando festivos, campañas y temporada turística.

## Referencias de verificación

- [Google · Estructura y enlaces del catálogo](https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure?hl=es) y [datos de producto](https://developers.google.com/search/docs/appearance/structured-data/product?hl=es).
- [Google · Visibilidad local](https://support.google.com/business/answer/7091?hl=es), [representación de la empresa](https://support.google.com/business/answer/3038177?hl=es) y [datos de negocios locales](https://developers.google.com/search/docs/appearance/structured-data/local-business?hl=es).
- [Google · Inspección de URL](https://support.google.com/webmasters/answer/9012289?hl=es) y [traslado de dominio](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes?hl=es).
- [Web.dev · Métricas de experiencia](https://web.dev/articles/vitals), [W3C · Control de sonido](https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html) y [pausa del movimiento](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).
- [OWASP · Política de seguridad de contenido](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html) y [Supabase · Claves y permisos](https://supabase.com/docs/guides/api/api-keys).
