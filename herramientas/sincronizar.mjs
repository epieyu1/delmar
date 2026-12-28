import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import origin from "./origen.mjs";

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const SAFE_ID = /^[a-z0-9-]+$/;
const SAFE_FILE = /^[a-zA-Z0-9._-]+$/;
const assertSafeId = (id) => {
  if (typeof id !== "string" || !SAFE_ID.test(id)) {
    throw new Error(`Identificador de producto inválido: ${String(id)}`);
  }
  return id;
};
const safeBaseName = (storagePath) => {
  const name = path.basename(String(storagePath || ""));
  if (!name || name === "." || name === ".." || !SAFE_FILE.test(name)) {
    throw new Error(`Nombre de archivo inválido en snapshot: ${String(storagePath)}`);
  }
  return name;
};

async function fetchJson(url, headers = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`HTTP ${r.status} al consultar ${url}`);
      return await r.json();
    } catch (err) {
      lastErr = err;
      if (attempt < 3) await new Promise((res) => setTimeout(res, 600 * attempt));
    }
  }
  throw lastErr;
}

async function fetchBytes(url) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(35000) });
      if (!r.ok) throw new Error(`HTTP ${r.status} al descargar ${url}`);
      return Buffer.from(await r.arrayBuffer());
    } catch (err) {
      lastErr = err;
      if (attempt < 3) await new Promise((res) => setTimeout(res, 600 * attempt));
    }
  }
  throw lastErr;
}

export async function syncFromSnapshot() {
  const rows = await fetchJson(
    `${origin.url}/rest/v1/publish_snapshots?select=id,version_number,payload,created_at&limit=1`,
    { apikey: origin.apikey },
  );
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("No hay ningún snapshot publicado accesible para anon.");
  }

  const snap = rows[0];
  const payload = snap.payload || {};
  const products = (payload.products || []).filter(
    (p) => p.status !== "borrador" && p.status !== "archivado",
  );
  const allImages = payload.product_images || [];
  const siteSettings = payload.site_settings || null;
  const promotions = payload.promotions || [];
  const editorialSlides = payload.editorial_slides || null;

  const imgsByProduct = new Map();
  for (const img of allImages) {
    const arr = imgsByProduct.get(img.product_id) || [];
    arr.push(img);
    imgsByProduct.set(img.product_id, arr);
  }

  const activeIds = new Set(products.map((p) => p.id));
  const reservedDirs = new Set(["costa"]);

  // Limpiar carpetas de piezas archivadas o eliminadas
  for (const entry of readdirSync("originales", { withFileTypes: true })) {
    if (
      entry.isDirectory() &&
      !reservedDirs.has(entry.name) &&
      !activeIds.has(entry.name)
    ) {
      rmSync(path.join("originales", entry.name), {
        recursive: true,
        force: true,
      });
    }
  }

  let downloaded = 0;
  let verified = 0;
  const catalogOut = [];

  products.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  for (const p of products) {
    const safeId = assertSafeId(p.id);
    const dir = path.join("originales", safeId);
    mkdirSync(dir, { recursive: true });

    const pImgs = (imgsByProduct.get(p.id) || []).sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );
    const views = [];
    const photoFiles = [];
    const imageUrls = [];

    for (const img of pImgs) {
      const fileName = safeBaseName(img.storage_path);
      const localPath = path.join(dir, fileName);
      const publicUrl = `${origin.url}/storage/v1/object/public/productos/${img.storage_path}`;

      let needDownload = true;
      if (existsSync(localPath)) {
        const localHash = sha256(readFileSync(localPath));
        if (localHash === img.sha256_hash) {
          needDownload = false;
        }
      }

      if (needDownload) {
        const buf = await fetchBytes(publicUrl);
        const dlHash = sha256(buf);
        if (img.sha256_hash && dlHash !== img.sha256_hash) {
          throw new Error(
            `SHA-256 inválido para ${img.storage_path}: esperado ${img.sha256_hash}, recibido ${dlHash}`,
          );
        }
        writeFileSync(localPath, buf);
        downloaded++;
      }
      verified++;
      views.push(img.caption);
      photoFiles.push(fileName);
      imageUrls.push(publicUrl);
    }

    if (p.editorial_selfie_path) {
      const selfieName = safeBaseName(p.editorial_selfie_path);
      const localSelfie = path.join(dir, selfieName);
      if (!existsSync(localSelfie)) {
        const selfieUrl = `${origin.url}/storage/v1/object/public/productos/${p.editorial_selfie_path}`;
        writeFileSync(localSelfie, await fetchBytes(selfieUrl));
        downloaded++;
      }
    }

    const mainIdx = pImgs.findIndex((i) => i.is_main);
    const mainView = mainIdx >= 0 ? mainIdx + 1 : 1;

    catalogOut.push({
      id: p.id,
      card_name: p.title,
      title: p.title,
      name: p.name,
      price: p.price,
      sale_price: p.sale_price ?? null,
      sale_starts_at: p.sale_starts_at ?? null,
      sale_ends_at: p.sale_ends_at ?? null,
      is_special_offer: Boolean(p.is_special_offer),
      badge: p.badge ?? null,
      images: imageUrls,
      photoFiles,
      views,
      mainView,
      status: p.status,
      lead_time_days: p.lead_time_days ?? null,
      category: p.category,
      short_desc: p.short_desc,
      craft_note: p.craft_note || "",
      details: p.details || [],
      sort_order: p.sort_order ?? 0,
      featured: Boolean(p.featured_best),
      editorial_selfie_path: p.editorial_selfie_path ?? null,
      editorial_label: p.editorial_label ?? null,
    });
  }

  writeFileSync(
    "originales/catalogo.json",
    JSON.stringify(catalogOut, null, 2) + "\n",
  );
  writeFileSync(
    "originales/sitio.json",
    JSON.stringify(
      {
        snapshot_id: snap.id,
        version_number: snap.version_number,
        site_settings: siteSettings,
        promotions,
        editorial_slides: editorialSlides,
      },
      null,
      2,
    ) + "\n",
  );

  return {
    snapshotId: snap.id,
    versionNumber: snap.version_number,
    products: catalogOut.length,
    verifiedImages: verified,
    downloadedImages: downloaded,
  };
}

if (import.meta.url === new URL(process.argv[1], "file://").href) {
  const res = await syncFromSnapshot();
  console.log("Sincronización completa:", res);
}
