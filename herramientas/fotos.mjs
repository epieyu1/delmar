import { mkdirSync, statSync, existsSync, writeFileSync, readFileSync } from "node:fs";
import { products, slides } from "../src/catalogo.mjs";
import { prepareHeroVideo } from "./video.mjs";

let sharpLib;
const getSharp = async () => (sharpLib ??= (await import("sharp")).default);
let previous = {};
try {
  previous = JSON.parse(readFileSync("herramientas/medidas.json", "utf8"));
} catch {}

mkdirSync("dist/img", { recursive: true });
const metadata = {};

async function prepare(file, name, widths, crop, quality = 84) {
  const cached = previous[name];
  if (
    cached &&
    cached.sizes.every((w) => {
      const out = "dist/img/" + name + "-" + w + ".webp";
      return existsSync(out) && statSync(out).mtimeMs > statSync(file).mtimeMs;
    })
  ) {
    metadata[name] = cached;
    return;
  }
  const sharp = await getSharp();
  const { width, height } = crop || (await sharp(file).metadata());
  const sizes = [...new Set(widths.map((w) => Math.min(w, width)))];
  metadata[name] = { width, height, sizes };
  for (const w of sizes) {
    const out = "dist/img/" + name + "-" + w + ".webp";
    if (
      existsSync(out) &&
      statSync(out).mtimeMs >
        Math.max(
          statSync(file).mtimeMs,
          statSync("herramientas/fotos.mjs").mtimeMs,
        )
    ) {
      continue;
    }
    const image = sharp(file);
    if (crop) image.extract(crop);
    await image.resize(w).webp({ quality }).toFile(out);
  }
}

for (const { pic } of slides) {
  const costaPath = "originales/costa/" + pic + ".png";
  if (existsSync(costaPath)) {
    await prepare(costaPath, "pieza-" + pic, [240, 400, 660, 900], null, 83);
  }
}
for (const name of ["playa", "orilla"]) {
  await prepare("originales/costa/" + name + ".jpeg", name, [340, 540, 860]);
}

for (const p of products) {
  for (const [i, file] of p.photoFiles.entries()) {
    await prepare(
      "originales/" + p.id + "/" + file,
      p.id + "-" + (i + 1),
      [176, 410, 720, 960, 1600],
    );
  }
  const selfie = "originales/" + p.id + "/selfie.png";
  if (existsSync(selfie) && !p.photoFiles.includes("selfie.png")) {
    await prepare(selfie, "selfie-" + p.id, [410, 720, 960]);
  }
}

await prepare("originales/fundadora.jpeg", "fundadora", [440, 740, 1100]);

const floralProd =
  products.find((p) => p.id === "mini-mochila-artesanal-lujo-bordado-floral-perlas") ||
  products[0];
const flowerFile = "originales/" + floralProd.id + "/" + floralProd.photoFiles[0];
if (existsSync(flowerFile)) {
  await prepare(
    flowerFile,
    "bordado",
    [340, 430],
    { left: 75, top: 228, width: 430, height: 473 },
    90,
  );
  await prepare(
    flowerFile,
    "perlas",
    [340, 455],
    { left: 498, top: 465, width: 455, height: 500 },
    90,
  );
  await prepare(
    flowerFile,
    "borlas",
    [440, 780],
    { left: 358, top: 764, width: 780, height: 820 },
    90,
  );
}

writeFileSync("herramientas/medidas.json", JSON.stringify(metadata));
console.log(Object.keys(metadata).length, "series de imágenes WebP");
await prepareHeroVideo();
