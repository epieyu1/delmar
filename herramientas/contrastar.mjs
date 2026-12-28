import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import expected from "../originales/catalogo.json" with { type: "json" };
import origin from "./origen.mjs";

const sha = (buf) => createHash("sha256").update(buf).digest("hex");

async function getJson(url, options = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(30000),
      });
      if (!r.ok) throw Error(r.status + " " + url);
      return await r.json();
    } catch (err) {
      lastErr = err;
      if (attempt < 3) await new Promise((res) => setTimeout(res, 600 * attempt));
    }
  }
  throw lastErr;
}

async function getBytes(url, options = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(60000),
      });
      if (!r.ok) throw Error(r.status + " " + url);
      return new Uint8Array(await r.arrayBuffer());
    } catch (err) {
      lastErr = err;
      if (attempt < 3) await new Promise((res) => setTimeout(res, 600 * attempt));
    }
  }
  throw lastErr;
}

const snapshots = await getJson(
  `${origin.url}/rest/v1/publish_snapshots?select=id,version_number,payload&limit=1`,
  { headers: { apikey: origin.apikey } },
);

if (!Array.isArray(snapshots) || snapshots.length === 0) {
  throw Error("No hay snapshot publicado accesible.");
}

const snap = snapshots[0];
const payload = snap.payload || {};
const remoteProducts = (payload.products || []).filter(
  (p) => p.status !== "borrador" && p.status !== "archivado",
);
const activeProductIds = new Set(remoteProducts.map((p) => p.id));
const remoteImages = (payload.product_images || []).filter((img) =>
  activeProductIds.has(img.product_id),
);

const results = Array.from({ length: remoteImages.length });
let cursor = 0;
async function worker() {
  while (cursor < remoteImages.length) {
    const idx = cursor++;
    const img = remoteImages[idx];
    const file = `${img.product_id}/${path.basename(img.storage_path)}`;
    const url = `${origin.url}/storage/v1/object/public/productos/${img.storage_path}`;
    const remoteHash = sha(await getBytes(url));
    const localHash = sha(readFileSync(path.join("originales", file)));
    results[idx] = {
      file,
      local: localHash,
      remote: remoteHash,
      ok:
        remoteHash === localHash &&
        (!img.sha256_hash || remoteHash === img.sha256_hash),
    };
  }
}
await Promise.all(Array.from({ length: 6 }, () => worker()));

const expectedIds = expected.map((p) => p.id).sort();
const remoteIds = remoteProducts.map((p) => p.id).sort();
const parityOk =
  expectedIds.length === remoteIds.length &&
  expectedIds.every((id, i) => id === remoteIds[i]) &&
  expected.every((localProd) => {
    const r = remoteProducts.find((x) => x.id === localProd.id);
    return r && r.price === localProd.price && r.status === localProd.status;
  });

mkdirSync("evidencia", { recursive: true });
writeFileSync(
  "evidencia/catalogo.json",
  JSON.stringify(
    {
      fecha: new Date(),
      snapshot_id: snap.id,
      version_number: snap.version_number,
      ok: parityOk,
      referencias: remoteProducts.length,
      fotos: results,
    },
    null,
    2,
  ),
);

const diff = results.filter((r) => !r.ok);
console.log({
  ok: parityOk,
  snapshot_version: snap.version_number,
  referencias: remoteProducts.length,
  fotos: results.length,
  diferencias: diff.map((r) => r.file),
});

if (!parityOk || diff.length) process.exitCode = 1;
