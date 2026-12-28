# Sustitución del video horizontal de portada

Decisión aprobada por el propietario el 27 de diciembre de 2026.

| Uso | Fuente seleccionada | Estado |
| --- | --- | --- |
| Video principal horizontal | [Sunset View from the Island · John Foster Rossi · Pexels](https://www.pexels.com/video/sunset-view-from-the-island-7465721/) | Pendiente de recibir el MP4 original de 1920 × 1080. Chrome bloqueó la descarga desde el proveedor. |
| Video horizontal de respaldo | [Tropical beach sunset · Relaxing_Guru · Pixabay](https://pixabay.com/videos/sunset-beach-sea-palm-tree-ocean-38460/) | Conservado en `originales/costa/atardecer-respaldo-pixabay-38460.mp4`. H.264, 1920 × 1080, 29,97 fps, 48,048 s, sin audio, sin recodificar la imagen. Decodificación completa correcta. |
| Video vertical | `originales/costa/atardecer.mp4` | Conservar sin modificaciones. |

Licencias de referencia: [Pexels](https://www.pexels.com/license/) y [Pixabay](https://pixabay.com/service/license-summary/). La ubicación exacta de las nuevas tomas no está confirmada. No presentarlas como playas específicas de La Guajira.

SHA-256 del respaldo conservado: `6f1c251235a182454dd5d7777737443b549526d77932f70c09a3eca16e8bfc34`.

## Integración pendiente

- Guardar el original de Pexels en `originales/costa/atardecer-principal-pexels-7465721.mp4`, verificar su resolución y decodificación y conservar el video sin audio de origen.
- Generar localmente los perfiles laptop y escritorio en MP4 y WebM y los pósters correspondientes. Mantener el encuadre horizontal natural sin reconstruir laterales. Adaptar el perfil de tableta con un recorte revisado.
- Empaquetar el respaldo también como recurso local optimizado. Cargarlo solo si se agotan los formatos del video principal. Si tampoco se reproduce, conservar el póster. No depender de Pexels o Pixabay en tiempo de ejecución.
- Conservar el video móvil actual y el audio ambiental del proyecto. No cambiar la posición de los productos ni sus controles.
- Verificar la reproducción, el fallo simulado de los recursos, el bucle, la legibilidad y los encuadres con Gauntlet antes de publicar.

La selección y el archivo de respaldo están registrados. La implementación pública no ha cambiado en este encargo.

## Decisión posterior del propietario

El propietario copió `dist/video/38460-418027165_large.mp4` y solicitó utilizar únicamente ese video. Su flujo H.264 coincide por SHA-256 con el original local sin audio. El video de Pixabay pasa a ser la única fuente horizontal de laptop y escritorio, sin dependencia del proveedor y sin incorporar Pexels ni otro video adicional. Los perfiles móvil y tableta siguen usando el original vertical y se conserva el audio ambiental del proyecto. La copia de distribución se regenera desde el original local.
