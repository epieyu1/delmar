---
name: gauntlet-delmar
description: Ejecuta la metodología Gauntlet Prompt para verificar y aprobar cualquier cambio público de Del Mar Artesanías, incluidas revisiones, diseños, contenido, funcionalidad y correcciones. Se activa para cada entrega.
---

# Gauntlet Prompt para Del Mar

> **Ámbito exclusivo — Tienda Pública:** Esta habilidad aplica únicamente a la tienda pública estática (`/Users/alexanderrestrepoepieyu/Desktop/delmar`). Si la tarea audita la infraestructura Supabase (`Syncro`) o el Panel Administrativo independiente (`/Users/alexanderrestrepoepieyu/Desktop/delmar-admin`), detente aquí: **no** leas `GAUNTLET.md` ni ejecutes `npm run gauntlet`; usa exclusivamente [gauntlet-admin-delmar](../gauntlet-admin-delmar/SKILL.md).

Lee AGENTS.md, PRODUCT.md, DESIGN.md y GAUNTLET.md antes de evaluar o cambiar la web. Preserva lo aprobado por el propietario. Registra el alcance y la compilación. La identidad Wayúu y familiar, los datos comerciales y las fotos son hechos que se contrastan con sus fuentes.

## Método

1. Verifica la versión actual y los cambios concretos. Lee las capturas como visitante y recorre compra, oficio e historia. Busca motivos observables de confusión, abandono o exclusión.
2. Aplica Impeccable para la crítica visual y web-design-guidelines para revisar UX y código. Pide una evaluación visual independiente con capturas de la compilación y encargo, sin mostrar al auditor la propuesta de corrección, los puntajes técnicos ni los veredictos anteriores. El auditor puntúa seis dimensiones según GAUNTLET.md, documenta defectos y guarda su dictamen. Las pruebas de navegador aportan evidencia técnica por separado.
3. Ejecuta `npm run gauntlet`. Inspecciona los resultados completos. Si el dictamen visual falta, obtén la revisión de las capturas generadas y utiliza `npm run gauntlet:veredicto -- <ronda>`. Atiende cada defecto P0–P2 dentro del alcance sin revertir lo aprobado, y repite las comprobaciones afectadas con el resultado actual. Si la compilación cambia, valida una nueva ronda.
4. Entrega el veredicto emitido por el control de calidad junto con los hallazgos y enlaces a evidencia. Cuando falte una prueba o evaluación independiente, el resultado es pendiente. Ante fallos es «Requiere corrección». «Aprobado» exige superar todos los umbrales, incluyendo la crítica visual. Una puntuación Lighthouse o un promedio por sí solo no autoriza la entrega.

En una revisión solicitada como solo lectura, registra las objeciones sin editar el sitio. No atribuyas significados culturales, disponibilidad o características sin fuente. Inspecciona los enlaces de consulta sin enviar pedidos. Mantén las habilidades de seguridad vigentes.
