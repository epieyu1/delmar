import p from "puppeteer-core";
import { serve } from "../herramientas/serve.mjs";
import fs from "node:fs";
import { products } from "../src/catalogo.mjs";
const dir = process.argv[2] || "evidencia/ronda1";
fs.mkdirSync(dir, { recursive: true });
fs.copyFileSync("dist/build.txt", dir + "/build.txt");
const { server, url } = await serve();
const b = await p.launch({
  executablePath:
    process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: process.env.CI ? ["--no-sandbox", "--disable-setuid-sandbox"] : [],
});
try {
  const page = await b.newPage();
  page.on("pageerror", console.error);
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) console.log(m.text());
  });
  for (const width of [1440, 390, 768, 1024, 320, 1920]) {
    await page.setViewport({ width, height: width >= 1024 ? 920 : 844 });
    await page.goto(url);
    await page.evaluate(async () => {
      document.querySelectorAll("img").forEach((im) => (im.loading = "eager"));
      await document.fonts.ready;
    });
    await new Promise((r) => setTimeout(r, 650));
    const shot = async (name, fullPage = false) =>
      page.screenshot({
        path: dir + "/" + width + "-" + name + ".jpg",
        quality: 89,
        fullPage,
      });
    await shot("inicio");
    if ([1440, 1920].includes(width)) {
      await page.evaluate(() => {
        const el = document.querySelector("#destacado");
        if (el) window.scrollTo({ top: el.offsetTop, behavior: "instant" });
      });
      await new Promise((r) => setTimeout(r, 220));
      await shot("editorial");
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    }
    if ([1440, 390, 768].includes(width)) {
      await shot("pagina", true);
      for (const [path, name] of [
        ["/catalogo/", "catalogo"],
        [products[0].path, "ficha"],
      ]) {
        await page.goto(url + path);
        await page.evaluate(async () => {
          document
            .querySelectorAll("img")
            .forEach((im) => (im.loading = "eager"));
          await document.fonts.ready;
        });
        await new Promise((r) => setTimeout(r, 220));
        await shot(name, true);
      }
      const bucket = products.find((p) =>
        p.id.startsWith("bolso-bucket-artesanal-dorado-"),
      );
      for (const [i, n] of bucket.galleryOrder.entries()) {
        await page.goto(url + bucket.path + (i ? "?foto=" + n : ""));
        await page.evaluate(async () => {
          await document.fonts.ready;
          await document.querySelector(".photo:not([hidden]) img").decode();
          await Promise.all(
            [...document.querySelectorAll(".thumbs img")].map((img) => img.decode()),
          );
        });
        await new Promise((r) => setTimeout(r, 220));
        await shot("bucket-dorado-" + (i + 1), true);
      }
    }
  }
} finally {
  await b.close();
  server.close();
}
