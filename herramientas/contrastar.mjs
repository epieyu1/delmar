import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import expected from "../originales/catalogo.json" with { type: "json" };
import origin from "./origen.mjs";

const sha = (buf) => createHash("sha256").update(buf).digest("hex");

async function get(url, options = {}) {
  const r = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw Error(r.status + " " + url);
  return r;
}

const snapshots = await (
  await get(
    `${origin.url}/rest/v1/publish_snapshots?select=id,version_number,payload&limit=1`,
    { headers: { apikey: origin.apikey } },
  )
).json();

if (!Array.isArray(snapshots) || snapshots.length === 0) {
  throw Error("No hay snapshot publicado accesible.");
}

const snap = snapshots[0];
const payload = snap.payload || {};
const remoteProducts = (payload.products || []).filter(
  (p) => p.status !== "borrador" && p.status !== "archivado",
);
const remoteImages = payload.product_images || [];

const results = [];
for (const img of remoteImages) {
  const file = `${img.product_id}/${path.basename(img.storage_path)}`;
  const url = `${origin.url}/storage/v1/object/public/productos/${img.storage_path}`;
  const remoteHash = sha(new Uint8Array(await (await get(url)).arrayBuffer()));
  const localHash = sha(readFileSync(path.join("originales", file)));
  results.push({
    file,
    local: localHash,
    remote: remoteHash,
    ok: remoteHash === localHash && (!img.sha256_hash || remoteHash === img.sha256_hash),
  });
}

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
