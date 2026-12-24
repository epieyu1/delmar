# Del Mar Artesanías

Tienda pública estática de generación determinista para Dibulla, La Guajira, Colombia (`https://delmar-eta.vercel.app`). El panel administrativo y la gestión del catálogo operan en una aplicación completamente separada (`delmar-admin` / Syncro) y se comunican con esta tienda únicamente a través de instantáneas inmutables publicadas (`publish_snapshots` en Supabase). El sitio público no incluye rutas administrativas ni llaves secretas.

## Requisitos, desarrollo y compilación

Con **Node.js 24 LTS** (definido en [.nvmrc](.nvmrc) y `engines` de [package.json](package.json)) y `npm`, ejecuta `npm ci` para instalar dependencias de forma reproducible.

- `npm run lint`: valida sintaxis de todos los módulos (`lint:syntax`) y ejecuta análisis estático con Oxlint (`lint:static`).
- `npm run build:sync`: sincroniza en modo solo lectura el único snapshot activo aprobado en Syncro/Supabase (`herramientas/sincronizar.mjs`), verificando huellas `SHA-256` de las fotografías y limpiando activos de referencias retiradas.
- `npm run build`: procesa variantes WebP responsivas con `sharp` (`herramientas/fotos.mjs`), genera los tres encuadres MP4 deterministas y sus portadas con `ffmpeg-static` (`herramientas/video.mjs`), poda archivos obsoletos en `dist/` y construye las páginas HTML, JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt` y la huella `dist/build.txt` (`herramientas/build.mjs`).
- `npm run contrastar`: comprueba en modo solo lectura la paridad del catálogo local y las huellas `SHA-256` contra el snapshot activo en Supabase.
- `npm run preview`: sirve la última compilación local en `http://127.0.0.1:4173/`.
- `npm run verify:prod`: ejecuta los 14 controles de humo post-despliegue en modo solo lectura sobre producción (`pruebas/post-deploy.mjs`).

La tipografía oficial **Inter** (`@fontsource-variable/inter`) viaja autoalojada con su licencia en `dist/inter.woff2`, sin dependencias externas en el navegador.

## Contenido, analítica privada y aislamiento

- `src/catalogo.mjs` construye dinámicamente el catálogo (`1..N` referencias, ofertas programadas, etiquetas y estados artesanales como *Por encargo* o *Agotado*) a partir de `originales/catalogo.json` y `originales/sitio.json`.
- `src/ui.mjs` y `src/portada.mjs` componen el HTML estático inicial; `src/site.css` define la presentación fluida con `clamp()` según [DESIGN.md](DESIGN.md); `src/site.js` gestiona interacción, galería, bolsa en `localStorage` y conteo ligero de intención sin cookies (`record_intent_event`), restringido estrictamente al dominio canónico de producción para que entornos locales, CI y Previews de Vercel sean 100 % de solo lectura.
- La consulta comercial solo se envía cuando la persona decide abrir WhatsApp.

## Control de calidad Gauntlet, CI/CD y recuperación

Consulta [GAUNTLET.md](GAUNTLET.md) para los umbrales obligatorios y [Operación CI/CD y Rollback](docs/operacion-cicd-rollback.md) para el flujo de ramas, Pull Requests, sincronización desde Syncro y procedimientos de recuperación ante incidentes.

- `npm run gauntlet -- evidencia/nueva-ronda`: compila, toma capturas y ejecuta la suite completa de Chrome (`≥ 570` controles, `112` layouts responsive y `axe-core`), WebKit, Firefox y Lighthouse (`6` vistas mobile/desktop).
- `npm run gauntlet:veredicto -- evidencia/nueva-ronda`: valida todas las pruebas junto con el dictamen visual independiente (`visual.json`) y emite `veredicto.json` (`APROBADO` = código `0`).
- En GitHub Actions, [ci.yml](.github/workflows/ci.yml) bloquea cualquier Pull Request hacia `main` si falla sintaxis, análisis estático, sincronización, contraste `SHA-256`, Gauntlet Chrome, Lighthouse o validación multi-motor; y [post-deploy.yml](.github/workflows/post-deploy.yml) verifica automáticamente cada despliegue de producción en Vercel.

*Nota documental:* Los archivos dentro de `docs/historial/` y la rama `legacy-vite-backup` se conservan exclusivamente como registro histórico de etapas previas y no forman parte de la arquitectura vigente.

[Operación CI/CD y Rollback](docs/operacion-cicd-rollback.md) · [Informe de auditoría](AUDITORIA.md) · [Dirección visual](DESIGN.md) · [Identidad y producto](PRODUCT.md) · [Origen artístico](docs/arte.md)
