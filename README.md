# Del Mar Artesanías

Sitio estático independiente para Dibulla, La Guajira. El proyecto anterior se conserva en la carpeta vecina `../pagina web/delmar`. Aquí se construyeron desde cero la interfaz, el emblema, el generador de páginas, el JavaScript y la auditoría. No se efectuaron cambios en la tienda publicada, en el panel ni en Supabase.

## Ver y compilar

Con Node 24, npm y FFmpeg con el codificador libx264, ejecutar `npm ci` y `npm run dev`. Para abrir la última compilación sin regenerarla, usar `npm run preview` y visitar [la portada](http://127.0.0.1:4173/). Los enlaces usan rutas desde la raíz del dominio y requieren un servidor HTTP. El servidor de desarrollo solo escucha en la interfaz local.

`npm run build` prepara las variantes WebP, los tres encuadres MP4 y sus imágenes de portada, y genera `dist/`. El original del video está en `originales/costa/atardecer.mp4`; sus encuadres y compresión se definen en `herramientas/video.mjs`. El ZIP de entrega contiene los archivos públicos de esa carpeta. Las fuentes Bricolage Grotesque y Plus Jakarta Sans viajan con sus licencias. No se necesitan bibliotecas externas en el navegador. Para servir el sitio se requieren índices de directorio, redirección a barra final, soporte de rangos de bytes para MP4 y `404.html` para las rutas ausentes.

## Contenido y mantenimiento

- `src/catalogo.mjs` registra el dominio, el teléfono, los textos de las piezas y las vistas de cada galería. Los identificadores determinan las rutas. `src/ui.mjs` compone las páginas y `src/portada.mjs` genera la experiencia de inicio. `src/site.js` controla la interacción y `src/site.css` la presentación.
- `originales/catalogo.json` es la instantánea pública contrastada el 18 de diciembre de 2026. `originales/<id>/<n>.jpeg` corresponde a la foto n de la referencia. `npm run contrastar` comprueba en modo lectura las filas y las huellas SHA-256 contra Supabase y devuelve error si encuentra un cambio. La configuración solo contiene la clave publicable. El sitio no incluye esa clave.
- La compilación es estática. Tras cambiar precios, fichas o visibilidad en el catálogo público, actualizar la instantánea, las fotos y los textos que procedan y recompilar antes de publicar. Si se retiran referencias, preparar un directorio de salida limpio para no conservar rutas antiguas. No se han migrado las operaciones administrativas del proyecto original.
- Las fichas conservan los JPEG de origen como derivados completos WebP. El bolso de aros dorados muestra además dos recreaciones publicitarias con ImageGen, guardadas como PNG junto a su fotografía original e identificadas en sus pies de imagen. La portada combina el video suministrado con las cinco recreaciones de piezas de [la campaña original](docs/arte.md). El pedido lleva el modelo, la vista elegida y el enlace a la ficha en el dominio documentado de Del Mar. Antes de estrenar la web, confirmar que ese dominio será el público. El botón de compartir usa ese mismo dominio.
- La bolsa guarda la pieza y su foto elegida en el navegador. Admite las selecciones de la versión anterior. No se envía un mensaje automáticamente. La tienda recibe la consulta solo cuando la persona la envía desde WhatsApp.

## Revisión y entrega

Consulta [GAUNTLET.md](GAUNTLET.md) para los umbrales y la estructura del dictamen visual. La revisión usa Impeccable, Web Design Guidelines de Vercel y Gauntlet Del Mar, enlazadas en [AGENTS.md](AGENTS.md).

- `npm run gauntlet -- evidencia/nueva-ronda` compila, captura, ejecuta las pruebas de Chrome, los recorridos de WebKit/Firefox y Lighthouse. La carpeta debe ser nueva. Chrome debe estar instalado en Aplicaciones o indicado en `CHROME_PATH`.
- El auditor independiente revisa las capturas y guarda el dictamen `visual.json` en la ronda. `npm run gauntlet:veredicto -- evidencia/nueva-ronda` genera `veredicto.json` y devuelve éxito solo si todos los controles y la puntuación visual pasan.
- `npm run gauntlet:tecnica -- evidencia/prueba` permite ejecutar únicamente los controles Chrome para diagnosticar cambios. Lighthouse y motores tienen comandos individuales.
- Si faltan motores locales, `PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install webkit firefox`. Antes de publicar ejecuta `npm run contrastar`. Comprueba que el ZIP reproduce la compilación aprobada.

[Informe de auditoría](AUDITORIA.md) · [Investigación y habilidades](docs/investigacion.md) · [Dirección visual](DESIGN.md) · [Instrucciones de las imágenes](docs/arte.md)
