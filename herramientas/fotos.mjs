import {
  mkdirSync,
  statSync,
  existsSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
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
const activeImages = new Set();

async function prepare(file, name, widths, crop, quality = 84, webp = {}) {
  const cached = previous[name];
  const sizesFor = (width) => [...new Set(widths.map((w) => Math.min(w, width)))];
  const fotosMtime = statSync("herramientas/fotos.mjs").mtimeMs;
  const sourceMtime = Math.max(statSync(file).mtimeMs, fotosMtime);
  if (
    cached &&
    cached.sizes.join(",") === sizesFor(cached.width).join(",") &&
    cached.sizes.every((w) => {
      const fileName = name + "-" + w + ".webp";
      const out = "dist/img/" + fileName;
      return existsSync(out) && statSync(out).mtimeMs > sourceMtime;
    })
  ) {
    metadata[name] = cached;
    for (const w of cached.sizes) activeImages.add(name + "-" + w + ".webp");
    return;
  }
  const sharp = await getSharp();
  const { width, height } = crop || (await sharp(file).metadata());
  const sizes = sizesFor(width);
  metadata[name] = { width, height, sizes };
  for (const w of sizes) {
    const fileName = name + "-" + w + ".webp";
    activeImages.add(fileName);
    const out = "dist/img/" + fileName;
    if (existsSync(out) && statSync(out).mtimeMs > sourceMtime) {
      continue;
    }
    const image = sharp(file);
    if (crop) image.extract(crop);
    await image.resize(w).webp({ quality, ...webp }).toFile(out);
  }
}

for (const { pic } of slides) {
  const costaPath = "originales/costa/" + pic + ".png";
  if (existsSync(costaPath)) {
    await prepare(costaPath, "pieza-" + pic, [240, 400, 520, 660, 800, 900, 1402], null, 83);
  }
}

// Fotografía única de Nuestra historia en alta definición (vertical 9:16 y panorámica 16:9 2K).
await prepare(
  "originales/costa/orilla-historia-vertical.png",
  "historia-movil",
  [540, 720, 1080, 1440],
  null,
  90,
  { smartSubsample: true, effort: 5 },
);
await prepare(
  "originales/costa/orilla-historia-panoramica.png",
  "historia-wide",
  [1024, 1440, 1920, 2560],
  null,
  90,
  { smartSubsample: true, effort: 5 },
);

for (const p of products) {
  for (const [i, file] of p.photoFiles.entries()) {
    // Las tarjetas usan la primera foto de la galería, que puede ser la segunda del archivo.
    const card = i + 1 === p.galleryOrder[0];
    await prepare(
      "originales/" + p.id + "/" + file,
      p.id + "-" + (i + 1),
      card ? [176, 240, 360, 410, 560, 640, 720, 800, 960, 1600]
        : i === 0 ? [176, 240, 410, 720, 960, 1600] : [176, 410, 720, 960, 1600],
    );
  }
  const selfie = "originales/" + p.id + "/selfie.png";
  if (existsSync(selfie) && !p.photoFiles.includes("selfie.png")) {
    await prepare(selfie, "selfie-" + p.id, [410, 720, 960]);
  }
  const selfieWide = "originales/" + p.id + "/selfie-horizontal.png";
  if (existsSync(selfieWide)) {
    await prepare(
      selfieWide,
      "selfie-wide-" + p.id,
      [1024, 1440, 1920, 2560],
      null,
      85,
    );
  }
}

writeFileSync("herramientas/medidas.json", JSON.stringify(metadata));
console.log(Object.keys(metadata).length, "series de imágenes WebP");

const heroPosters = await prepareHeroVideo();
for (const poster of heroPosters) activeImages.add(poster);

for (const existing of readdirSync("dist/img")) {
  if (!activeImages.has(existing)) {
    rmSync("dist/img/" + existing, { recursive: true, force: true });
  }
}
