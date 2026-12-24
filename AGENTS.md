# Del Mar Artesanías

Las decisiones del propietario y el encargo actual definen el alcance. Lee PRODUCT.md y DESIGN.md para conservar la identidad, información y cambios aprobados. Una revisión puede señalar o corregir defectos concretos sin convertirlos en un rediseño.

## Habilidades de la tienda pública

- [Impeccable](.agents/skills/impeccable/SKILL.md) dirige el diseño y la crítica visual. Su adaptación usa las referencias originales con las herramientas locales.
- [Web Design Guidelines de Vercel](.agents/skills/web-design-guidelines/SKILL.md) aporta controles de UX, accesibilidad y calidad del código.
- [Gauntlet Del Mar](.agents/skills/gauntlet-delmar/SKILL.md) es obligatorio para revisar, modificar o entregar la web pública, aunque el usuario no lo mencione. [GAUNTLET.md](GAUNTLET.md) fija las pruebas, umbrales y evidencias que determinan el veredicto.

Aplica las habilidades de seguridad pertinentes. Las reglas visuales del proyecto e instrucciones vigentes del propietario tienen prioridad sobre recomendaciones genéricas. Gauntlet decide la aprobación con evidencia técnica y visual independiente de la compilación que se entrega. Ejecuta `npm run gauntlet` con las correcciones finales. Guarda el dictamen independiente y ejecuta `npm run gauntlet:veredicto -- <ronda>`; informa el resultado real. Las guías específicas de otras tecnologías o tiendas se aplican únicamente donde correspondan. Los materiales de docs/historial son registro, fuera de las habilidades activas.

## Auditoría aislada del Panel Administrativo e Infraestructura (Doble Auditoría)

- [Gauntlet Admin Del Mar](.agents/skills/gauntlet-admin-delmar/SKILL.md) audita por separado la infraestructura Supabase (`Syncro` · `tjnzwqwystdsyleqrxcx`) y el panel independiente (`/Users/alexanderrestrepoepieyu/Desktop/delmar-admin`), con los umbrales de los 7 pasos pre-cargados en `.agents/skills/gauntlet-admin-delmar/references/`.
- **Separación estricta y Doble Auditoría:** Cuando el encargo ejecute o audite los Pasos 1–5 o 7A del panel administrativo, usa exclusivamente `gauntlet-admin-delmar` leyendo **solo** la referencia `references/paso-N-...` del paso en curso (**no** apliques `GAUNTLET.md` ni ejecutes `npm run gauntlet` de la tienda pública). El agente ejecutor debe activar obligatoriamente su subagente evaluador independiente para sellar `visual.json` y `veredicto-paso-N.json` (`APROBADO`, código `0`) antes de emitir el informe único al Arquitecto Coordinador (segunda auditoría). Cuando el encargo evalúe la tienda pública (Paso 6 y 7B), usa `gauntlet-delmar` y `GAUNTLET.md`.
