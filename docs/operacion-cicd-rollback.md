# Procedimiento Operativo de CI/CD, Publicación y Recuperación (Rollback)

Documento operativo vigente para la tienda pública estática **Del Mar Artesanías** (`epieyu1/delmar` → `https://delmar-eta.vercel.app`) y su integración de solo lectura con **Syncro / Panel Administrativo** (`delmar-admin` → Supabase `tjnzwqwystdsyleqrxcx`).

---

## 1. Separación de Responsabilidades

| Sistema | Responsabilidad | Mecanismo de escritura / lectura |
| :--- | :--- | :--- |
| **Panel Administrativo (`delmar-admin`)** | Autenticación `2FA AAL2`, alta/edición de piezas, precios, ofertas, limpieza EXIF/GPS, bitácora `audit_logs`, creación de `publish_snapshots` y disparo del Deploy Hook de Vercel. | Escritura autenticada en servidor (`RLS aal2` + `SUPABASE_SERVICE_ROLE_KEY`). |
| **Supabase (`tjnzwqwystdsyleqrxcx`)** | Almacenamiento de tablas, bucket público `productos` y política RLS `anon` que expone **únicamente el snapshot activo vigente** (`current_published_snapshot_id()`). | `anon` (`sb_publishable_...`) tiene `0` permisos de escritura en tablas y Storage. |
| **Tienda Pública (`epieyu1/delmar`)** | Sincronización de solo lectura en build-time (`sincronizar.mjs`), generación multimedia determinista (`fotos.mjs`, `video.mjs`), HTML estático + SEO (`build.mjs`), auditoría Gauntlet y entrega CDN en Vercel. | Lectura pura en compilación; beacon `record_intent_event` activo únicamente en el host canónico `delmar-eta.vercel.app`. |

---

## 2. Flujo Estándar para Modificaciones de Código (GitHub + Vercel)

La rama `main` cuenta con **protección obligatoria activa** (`enforce_admins: true`, `strict: true`, check requerido `Validación Estática, Build y Gauntlet E2E`, bloqueo de *force-push* y eliminación).

1. **Crear rama independiente** desde `main` actualizado:
   ```bash
   git checkout main && git pull origin main
   git checkout -b feat/descripcion-cambio
   ```
2. **Validar localmente** con Node 24 LTS (`.nvmrc`):
   ```bash
   npm ci
   npm run lint
   npm run format:check
   npm run gauntlet -- evidencia/ronda-local
   # Tras incorporar dictamen visual independiente visual.json:
   npm run gauntlet:veredicto -- evidencia/ronda-local
   ```
3. **Abrir Pull Request hacia `main`:**
   - GitHub Actions ejecuta automáticamente `.github/workflows/ci.yml` (`npm ci` → `lint` → `build:sync` → caché multimedia → `build` determinista → `contrastar` → `gauntlet` Chrome → `lighthouse` 6 vistas → `motores` WebKit/Firefox).
   - Vercel genera un despliegue **Preview** aislado con cabecera `X-Robots-Tag: noindex`, protección SSO y sin envío de eventos a `intent_events`.
4. **Integración y Verificación Post-Despliegue:**
   - Solo cuando el check obligatorio de GitHub Actions y el Preview de Vercel están en verde (`SUCCESS`), se fusiona el Pull Request en `main`.
   - Vercel compila y publica en `https://delmar-eta.vercel.app`.
   - Al emitir Vercel `deployment_status = success` (`Production`), GitHub Actions ejecuta automáticamente `.github/workflows/post-deploy.yml` (`npm run verify:prod`, 14 controles de solo lectura).

---

## 3. Flujo Estándar para Actualizaciones del Catálogo (Sin Commits en GitHub)

1. La propietaria edita precios, sube piezas o activa ofertas en `delmar-admin` (con `2FA AAL2`).
2. En `/publicar` revisa el diff y pulsa **«Publicar cambios en la tienda»**.
3. El servidor de `delmar-admin` sella un nuevo `publish_snapshot`, actualiza `site_settings.last_published_snapshot_id` y dispara el **Vercel Deploy Hook** (`delmar-admin-publish`) con protección mutex/rate-limit.
4. Vercel ejecuta `npm run build:sync && npm run build` sobre `main`, publica el nuevo `dist/` de forma atómica (si la compilación fallara, la versión anterior sigue activa sin caída) y se dispara automáticamente `post-deploy.yml`.

---

## 4. Gestión de Actualizaciones de Dependabot

- `.github/dependabot.yml` agrupa actualizaciones semanales (`minor` y `patch` de npm en un PR; GitHub Actions en otro PR) para evitar ejecuciones y Previews redundantes.
- Para cambios `major`, revisar notas de lanzamiento, probar compatibilidad combinada en rama y confirmar que `Validación Estática, Build y Gauntlet E2E` (incluyendo Lighthouse) termine en verde antes de fusionar.

---

## 5. Procedimiento Integral de Recuperación (Rollback) ante Incidentes

> **Advertencia crítica:** La rama histórica `legacy-vite-backup` conserva la antigua SPA React/Vite previa al rediseño estático. **Jamás** debe usarse como mecanismo de rollback operativo.

### Escenario A · Incidente de Código o Interfaz en Frontend (Catálogo sano)
*Síntoma:* Un cambio de código recién fusionado en `main` presenta un problema en producción, o `post-deploy.yml` falla tras un merge.
1. **Identificación:** Consultar `/build.txt` actual en `https://delmar-eta.vercel.app/build.txt`, el commit en `main` y el último deployment `READY` con `isRollbackCandidate: true` en Vercel.
2. **Recuperación inmediata sin reconstruir (< 5 segundos, independiente de Supabase):**
   - En Vercel Dashboard (`delmar` → *Deployments*) o CLI:
     ```bash
     vercel rollback <id-deployment-estable-anterior> --scope team_72To1dfQWHrROx4DgxswXWmj
     ```
   - Esto reasigna instantáneamente el dominio `delmar-eta.vercel.app` al artefacto estático validado previo sin ejecutar `build:sync` ni `ffmpeg`.
3. **Normalización posterior:** Revertir el commit defectuoso mediante un nuevo Pull Request (`git revert <sha>`), esperar CI en verde, fusionar y ejecutar `vercel promote` para reactivar la asignación automática de dominios.
4. **Verificación:** Ejecutar `npm run verify:prod` y archivar `evidencia/post-deploy/resultado.json`.

### Escenario B · Incidente de Datos Comerciales (Precio, Foto u Oferta errónea)
*Síntoma:* Se publicó desde el panel un precio o cambio comercial equivocado.
1. **No hacer `git revert` en GitHub** (el código del frontend es correcto; el dato proviene del snapshot activo).
2. En `delmar-admin` → **`/publicar` → Historial de Versiones Publicadas (`publish_snapshots`)**, elegir la última versión estable (`version_number` anterior) y pulsar **«Restaurar esta versión»** confirmando el diálogo doble.
3. El servidor restaura atómicamente tablas + `site_settings.last_published_snapshot_id`, registra `ROLLBACK` en `audit_logs` y dispara el Deploy Hook de Vercel.
4. Confirmar que `post-deploy.yml` (o `npm run verify:prod`) pase los 14 controles en verde.

### Escenario C · Caída Temporal de Supabase o Fallo Multimedia durante un Build
- **Si un build falla en Vercel** (por indisponibilidad temporal de Supabase durante `build:sync` o error de recursos), **Vercel conserva intacto en producción el último deployment `READY`**; los visitantes no sufren caída alguna.
- Si se requiere publicar un hotfix urgente de código mientras Supabase estuviera fuera de línea, el repositorio conserva en Git la última instantánea verificada (`originales/catalogo.json`, `originales/sitio.json` y `originales/<id>/*`), permitiendo compilar localmente con `npm run build` y desplegar con `vercel deploy --prebuilt --prod` una vez validado con `npm run gauntlet`.
