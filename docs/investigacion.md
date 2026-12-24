# Del Mar Artesanías · Investigación y decisiones de diseño

## El encargo y la voz de la tienda

La primera propuesta cumplía la auditoría de laboratorio y repetía señales intercambiables de una tienda artesanal. Al retirar el logotipo aún quedaban una foto oscurecida, un titular a la izquierda, una cuadrícula y un retrato en arco. El propietario rechazó esa dirección. La revisión actual evalúa por separado qué se reconoce en el primer vistazo y qué se puede hacer con la pieza.

El folleto familiar cuenta por qué Del Mar alude tanto a la costa como al apellido de las hijas de la fundadora. El nombre público quedó confirmado por el propietario. De ese folleto salen la cita firmada por la fundadora, el teléfono y la idea del sol con olas. El archivo se llama `media_1790858375710.jpg` y está en la carpeta de imágenes del proyecto de origen. No aparece un nombre personal que se pueda atribuir con certeza. Las fotografías familiares se muestran de lado a lado, con el horizonte a la altura del mar en cada toma. El texto se lee fuera de la foto.

## Qué mirar en el territorio y en cada pieza

La Guajira reúne costa caribeña, dunas, sierra y ríos. Dibulla es el origen de la tienda. La ilustración combina dos paisajes del departamento y evita identificar las dunas de la Alta Guajira como si estuvieran frente al negocio. El turquesa y el azul profundo vienen del agua y del horizonte. El amarillo y el ocre recogen la luz de la arena. [Colombia Travel, La Guajira](https://regions.colombia.travel/gran-caribe-colombiano/la-guajira).

La documentación de la Ranchería El Mojan distingue el trabajo de los cordones, la cargadera y los diseños de la base y el cuerpo de la mochila. Describe una comunidad y una práctica concreta. Atribuir a los rombos naranja de Del Mar una interpretación ritual a partir de esa fuente excedería lo que podemos confirmar. El catálogo conserva los nombres suministrados y permite ver el hilo, la forma, el color y los acabados. [Artesanías de Colombia, Ranchería El Mojan](https://artesaniasdecolombia.com.co/PortalAC/C_sector/rancheria-el-mojan_5295) · [La mochila Wayúu](https://artesaniasdecolombia.com.co/PortalAC/C_noticias/la-mochila-wayu-parte-de-la-tradicion-de-colombia_5070).

Para elegir por color hay cinco ovillos y cuatro fotografías por elección. Cada enlace lleva a la referencia y al número de foto. Los acercamientos de la mochila floral muestran el frente real de la pieza terminada. El bordado, las perlas y las borlas pueden verse en la misma toma. La descripción del llavero Kasha conserva la distinción entre el tambor pintado y la borla de hilo. No se atribuyen tiempos, tipos de fibra, significados o testimonios personales sin una fuente. El término orgánico en el encargo orienta la estética y no implica una certificación comercial.

## Evidencia del archivo

En la carpeta de productos de origen se identificaron 41 JPEG. De ellos, 38 son verticales de 1200 × 1600 px, uno de 960 × 1280 y dos apaisados de 1600 × 1200 y 1536 × 1227. La verificación compara las 36 fotos de las 12 referencias públicas por huella SHA-256. Los duplicados y los artículos sin ficha quedan fuera de la oferta. [Comparación de referencias y fotos](../evidencia/catalogo.json).

El proyecto anterior contenía logotipos PNG y tipografías Newsreader y DM Sans en WOFF2. La primera revisión independiente había pasado a Cormorant Garamond y Figtree. La segunda propuesta usaba Fraunces con trazos gruesos y formas blandas para los títulos, Damion para el nombre y Figtree para los controles y textos. Se sirven localmente. Las variantes WebP mantienen la proporción del original. El sombrero horizontal se muestra completo y en ese diseño el corazón se alineaba a la esquina de la foto. [Procedencia de la ilustración y las fotos](arte.md).

## Revisión de habilidades y repositorios

| Recurso | Hallazgo | Decisión |
| --- | --- | --- |
| [Directorio de habilidades](https://skills.sh/) y `find-skills` | Permiten localizar familias de herramientas con ámbitos coincidentes. | Consultar el repositorio mantenido antes de instalar. |
| [Frontend Design de Anthropic](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) y copia local | Las dos advierten del uso automático de crema, terracota y serif de alto contraste. La versión anterior conservó los tres rasgos aun teniendo esa instrucción. | Corregir la aplicación del criterio. La aprobación visual exige comparar la portada nueva con la rechazada. |
| [Impeccable](https://github.com/pbakaus/impeccable) | Distingue la crítica de diseño de la auditoría técnica. | Revisar las capturas sin entregar las métricas a quien hace la primera lectura. Se tomó ese principio de trabajo. No se instaló otra suite de diseño. |
| [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills) y [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines/blob/main/command.md) | Navegación con teclado, foco, historial, movimiento y dimensiones de los recursos. | Aplicar esos criterios en la interfaz HTML y JavaScript. Las guías específicas de React y Tailwind del proyecto anterior no se trasladan a este generador estático. |
| `gauntlet-delmar` y la guía local Gauntlet Prompt | El método pide evidencia por etapas e intentar detectar causas de abandono. La aprobación técnica original no detectó los problemas de identidad señalados por el propietario. | Conservar los umbrales y exigir cuatro dictámenes separados. La guía disponible se denomina Gauntlet Prompt. No se identificó un segundo programa llamado Gauntem Pro. |
| [delmar-diseno (histórico)](historial/habilidades-retiradas/delmar-diseno/SKILL.md) | El proyecto necesitaba instrucciones vigentes sobre esta tienda y sus imágenes. | Habilidad de proyecto validada con `skill-creator` y vinculada desde [AGENTS.md](../AGENTS.md). [PRODUCT.md](../PRODUCT.md) registra los hechos y [DESIGN.md](../DESIGN.md) la dirección visual. |

Las herramientas de publicación, permisos, carga de productos y administración del proyecto vecino tienen otros cometidos. Se dejaron intactas, igual que las habilidades globales. La autoridad para el nombre y el enfoque visual es el encargo actual. Las decisiones antiguas quedan archivadas en `docs/historial` y no se aplican a la tienda vigente.

## Accesibilidad y descubrimiento

Las flechas y el teclado permiten cambiar de pieza sin arrastrar. El carrusel espera a la persona. Cada ovillo tiene un nombre y un estado pulsado. El acercamiento fotográfico dispone de tres botones rotulados y tres puntos equivalentes. [W3C, movimientos de arrastre](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) · [Uso del color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) · [Patrón de carrusel](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/).

La comprobación de SEO y GEO empieza con preguntas que alguien podría hacer al buscar una tienda de La Guajira. El HTML inicial identifica la marca, el lugar, la historia, las piezas, el precio en COP y la forma de consulta. El mapa, los enlaces canónicos y los datos estructurados se comprueban contra cada ficha. Google indica que sus funciones generativas no exigen un marcado especial ni utilizan `llms.txt` como señal específica. Aquí ese archivo es un índice auxiliar. La presencia y las citas en resultados reales solo se podrán observar una vez publicado el sitio. [Guía de Google Search Central](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).



## Actualización tras los cambios aprobados

El propietario aprobó Bricolage Grotesque y Plus Jakarta Sans, el nuevo rótulo, la bolsa, el menú de dos rayas y la retirada de la búsqueda del encabezado. La colección conserva su buscador. [DESIGN.md](../DESIGN.md) documenta la identidad vigente. La bolsa mantiene el diseño guardado y enlaza su foto concreta.

Las decisiones sobre las habilidades, sus versiones y procedencia se registran en [habilidades.md](habilidades.md). [GAUNTLET.md](../GAUNTLET.md) establece el umbral actualizado y el control de entrega. El análisis anterior documenta el proceso de diseño de aquella versión.
