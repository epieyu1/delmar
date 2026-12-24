# Habilidades vigentes para Del Mar

Inventario y cambio de configuración del 19 de diciembre de 2026.

| Habilidad | Ámbito | Procedencia |
| --- | --- | --- |
| [Impeccable](../.agents/skills/impeccable/SKILL.md) | Dirección, crítica visual, tipografía, refinamiento, estados y robustez de UI | Adaptación documental de 4.13.16, commit [46fe6de](https://github.com/pbakaus/impeccable/tree/46fe6de8d5e75961bf8c950f2b6126ca9044c7a6/.agents/skills/impeccable) |
| [Web Design Guidelines](../.agents/skills/web-design-guidelines/SKILL.md) | Revisión de código, foco, accesibilidad, rendimiento, interacción y responsive | Versión 1.1.0, commit [18e8440](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/web-design-guidelines) |
| [Gauntlet Del Mar](../.agents/skills/gauntlet-delmar/SKILL.md) | Auditoría obligatoria y veredicto de entrega de la tienda | Adaptación de la guía Gauntlet Prompt y del auditor del proyecto original, con [umbrales ejecutables](../GAUNTLET.md) |

## Selección y compatibilidad

Impeccable y Vercel se contrastaron con sus repositorios oficiales y con [skills.sh](https://skills.sh/). El directorio registraba aproximadamente 499 mil instalaciones de [Impeccable](https://skills.sh/pbakaus/impeccable/impeccable) y un millón de [Web Design Guidelines](https://skills.sh/vercel-labs/agent-skills/web-design-guidelines) al revisar. La primera incluye un motor descargable con valoraciones de seguridad mixtas. Se incorporaron las guías de diseño revisadas, con la licencia y atribución del autor, y una entrada local que utiliza las pruebas Chrome, WebKit, Firefox y Lighthouse ya existentes. El ejecutable y los hooks del proveedor quedaron fuera de esta instalación. La segunda distribuye su referencia fijada a un commit y declara su SHA-256, verificado durante la instalación.

Se retiraron de descubrimiento activo, antes de instalar las nuevas habilidades, [frontend-design](historial/habilidades-retiradas/frontend-design/SKILL.md) de la carpeta global de Codex y [delmar-diseno](historial/habilidades-retiradas/delmar-diseno/SKILL.md) de este proyecto. Sus copias completas quedan en el historial. Impeccable incorpora los criterios generales de diseño. El conocimiento específico de marca se conserva en DESIGN.md y PRODUCT.md, y los criterios de auditoría se incorporan a Gauntlet Del Mar. Los módulos de seguridad, revisión, Supabase, publicación y las habilidades administradas de Vercel siguen disponibles en sus respectivos ámbitos. Las habilidades de React y Tailwind del proyecto vecino corresponden a esa aplicación. Esta tienda utiliza HTML, CSS y JavaScript.

La selección y el comportamiento están enlazados desde AGENTS.md. Las recomendaciones de upstream se aplican según el contexto, el idioma y las decisiones del propietario. Gauntlet exige evidencias independientes, umbrales cuantitativos y comprobaciones de la versión concreta antes de emitir un aprobado.
