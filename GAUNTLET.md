# Gauntlet Prompt · Control de calidad de Del Mar

Se aplica en cada entrega de la tienda pública, revisión o modificación de diseño, contenido y funcionalidad. El propietario determina qué decisiones visuales están aprobadas. Los criterios se fijan antes de la evaluación y deben mantenerse durante la misma ronda.

## Umbrales de aprobación

| Área | Mínimo verificable |
| --- | --- |
| Diseño y experiencia | ≥27/30 (90 %), cada criterio ≥4/5, dictamen independiente con capturas de la compilación actual. |
| Gravedad | Cero hallazgos objetivos P0, P1 o P2 abiertos. |
| Funcionalidad | 100 % de comprobaciones de Gauntlet (517 controles como mínimo en la versión vigente), incluidos datos comerciales, foto seleccionada, bolsa persistente, zoom, gestos, filtros, navegación, enlaces y retorno de foco. |
| Responsive | 112 configuraciones completas en Chrome (320–2560 px, texto ampliado al 200 %), seis tamaños y cuatro perfiles de video (`movil`, `tableta`, `laptop`, `escritorio`) por motor en Firefox y WebKit. En los tres motores se exigen además nueve ventanas panorámicas representativas (hasta 3440×1440, DPR 1–2), con póster y video completos, centrados y sin escala ni desplazamiento; Full HD en Retina según DESIGN.md. Cero desbordamientos, solapamientos, contenido cortado o acciones inaccesibles. Cinco comprobaciones de la composición con el sombrero a 390 px y el mochilón a 768, 1024 y 1440 px con texto al 200 %. |
| Accesibilidad | Cero infracciones de axe en 13 estados o más, contraste mínimo 4,5:1 para texto normal y 3:1 para texto grande en las 60 pruebas de portada, teclado, foco, movimiento reducido, zoom y alternativas a arrastrar en escritorio y laptop (en dispositivos móviles táctiles no se muestran flechas ni iconos sobre el carrusel). Meta del proyecto de 44 × 44 px en controles auditados. |
| Lighthouse | Rendimiento ≥95 y accesibilidad, buenas prácticas y SEO 100 en cada una de las seis combinaciones de portada, colección y ficha en móvil y escritorio. LCP ≤2500 ms, CLS ≤0,1 y TBT ≤200 ms en laboratorio. |
| SEO/GEO y exactitud | HTML inicial válido, título, descripción, canonical, sitemap, robots, datos estructurados y enlaces coherentes con el catálogo. Concordancia de marca, lugar, historia, fotos, precios y consulta. Antes de publicar contrasta también las referencias públicas con `npm run contrastar`. |
| Estructura y activos | Cero archivos duplicados o residuales en raíz y `originales/`; correspondencia 100 % de carpetas de producto con los `id` de `originales/catalogo.json` (BD); todas las imágenes de producto y selfies sin texto (verticales `9:16` para móvil y panorámicas `16:9` de hasta `2560×1440` para laptops y escritorio) compiladas a `.webp` en `dist/img/`; cuatro perfiles de video del hero (`movil` `576×1024`, `tableta` `1024×1024`, `laptop` `1440×810`, `escritorio` `1920×1080`) compilados en doble formato moderno (`.webm` VP9 + `.mp4` H.264) con pósters `.webp` hasta `2560×1440` y nitidez `naturalWidth >= renderedWidth * 0.95` sin estirar activos ni recortar la pieza artesanal en `.band-editorial`. |
| Seguridad | Inspeccionar riesgos en los cambios pertinentes, sin secretos en el resultado público ni operaciones comerciales involuntarias. Aplicar las habilidades de seguridad cuando corresponda. |
| Reproducibilidad | Una sola compilación y una huella de artefactos, fuentes, originales, habilidades, pruebas y criterios para todos los informes. Cualquier cambio invalida el veredicto anterior. |

Las métricas de laboratorio se apoyan en los objetivos de [Core Web Vitals](https://web.dev/articles/defining-core-web-vitals-thresholds/) y [TBT de Lighthouse](https://developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time/). La verificación en producción y el posicionamiento GEO requieren datos de uso e indexación reales.

## Rúbrica de crítica visual

El evaluador independiente recibe únicamente el encargo, PRODUCT.md, DESIGN.md y las capturas de la ronda. Primero observa las pantallas sin acceder al código ni los resultados técnicos. Evalúa el recorrido como comprador desde móvil y escritorio.

| Clave | Evidencia a exigir |
| --- | --- |
| `identidad` | La interfaz identifica la artesanía Wayúu, el territorio y la historia de Del Mar en los hechos y la composición. |
| `jerarquia` | Titulares, tipografía, tamaño, separación, lectura y acciones claras. |
| `composicion` | Ritmo, encuadres, consistencia, fotografías, elementos sin función y fidelidad a la dirección aprobada. En laptops y escritorio (`1024–2560 px`), el video/póster del hero debe lucir nítido en `16:9` y el banner editorial (`1440-editorial.jpg`, `1920-editorial.jpg`) debe mostrar la pieza artesanal íntegra sin cortarla fuera del encuadre (cualquier pieza cortada u oculta en `.band-editorial` es hallazgo bloqueante P1/P2). |
| `compra` | La persona encuentra el catálogo, la selección exacta, el precio y el siguiente paso de consulta. |
| `responsive` | Legibilidad y composición en los tamaños de entrega y texto ampliado, incluidas fichas y bolsa. |
| `estados` | Controles identificables, estado seleccionado, vacío, resultados, feedback y transiciones comprensibles. |

Cada dimensión usa la escala 0–5. 5 excelente con evidencia; 4 sólido con una imperfección menor; 3 defecto significativo; 2 grave; 1 roto; 0 incumplimiento. Puntuar a partir de observaciones concretas. P0 impide completar una tarea o crea riesgo crítico, P1 provoca abandono o datos engañosos, P2 causa fricción relevante o incumplimiento verificable, P3 oportunidad estética o detalle menor. Las preferencias del auditor se registran sin invalidar decisiones explícitamente aprobadas.

## Ejecución y dictamen

`npm run gauntlet -- evidencia/<ronda>` compila, guarda capturas, ejecuta Chromium, Firefox, WebKit y Lighthouse, y verifica todos los resultados. Usa una carpeta nueva por ronda. El proceso exige también `visual.json`, que el agente auditor independiente entrega tras inspeccionar las capturas. La ejecución sin dictamen termina con código 2 y estado PENDIENTE. La ejecución con defectos o pruebas fallidas termina con código 1 y estado REQUIERE CORRECCIÓN. Código 0 significa APROBADO.

Formato de `visual.json` (los ejemplos de texto son ilustrativos, el auditor debe escribir sus observaciones):

```json
{
  "build": "identificador de build.txt",
  "auditor": "identificador o nombre del revisor independiente",
  "independiente": true,
  "criterios": {
    "identidad": {"puntos": 5, "observacion": "...", "capturas": ["1440-inicio.jpg"]},
    "jerarquia": {"puntos": 4, "observacion": "...", "capturas": ["320-inicio-doble.jpg"]},
    "composicion": {"puntos": 5, "observacion": "...", "capturas": ["1440-pagina.jpg"]},
    "compra": {"puntos": 5, "observacion": "...", "capturas": ["390-ficha.jpg"]},
    "responsive": {"puntos": 5, "observacion": "...", "capturas": ["390-inicio.jpg"]},
    "estados": {"puntos": 4, "observacion": "...", "capturas": ["390-bolsa.jpg"]}
  },
  "hallazgos": [{"gravedad": "P3", "descripcion": "...", "captura": "390-inicio.jpg", "estado": "abierto"}]
}
```

El auditor puede entregar el contenido estructurado al agente coordinador para que este lo guarde sin alterar la evaluación. El coordinador comprueba los estados probados y las objeciones independientes. Si hay cambios en la interfaz, crea otra ronda y obtiene evidencia actual. Ejecuta `npm run gauntlet:veredicto -- evidencia/<ronda>` para volver a evaluar la misma ronda tras incorporar el dictamen. La herramienta valida estructura, puntuaciones, capturas presentes y huellas. La independencia y la calidad de la observación requieren criterio humano o de un agente separado.

Registra defectos, correcciones, resultados y límites en AUDITORIA.md. Si se solicita solo una revisión, informa de hallazgos y posibles correcciones dentro del alcance autorizado.
