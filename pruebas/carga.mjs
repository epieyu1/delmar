import assert from "node:assert/strict";
import fs from "node:fs";
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { serve } from "../herramientas/serve.mjs";
import { products, social } from "../src/catalogo.mjs";

const output = process.argv[2] || "evidencia/carga";
const { url, server } = await serve();
const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  args: process.env.CI ? ["--no-sandbox", "--disable-setuid-sandbox"] : [],
});
const results = [];
const categories = [];
try {
  for (const [width, dpr] of [[390, 2], [711, 1], [768, 1], [768, 2], [960, 1], [961, 1], [1440, 2]]) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 1024, deviceScaleFactor: dpr });
    await page.setCacheEnabled(false);
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.goto(url);
    await page.$eval(".cats-grid", (grid) => grid.scrollIntoView({ behavior: "instant" }));
    const images = await page.$$eval(".cat-img img", async (elements) =>
      Promise.all(elements.map(async (img) => {
        await img.decode();
        const rect = img.getBoundingClientRect();
        return { path: new URL(img.currentSrc).pathname, w: rect.width, h: rect.height };
      })),
    );
    assert.equal(images.length, 3);
    for (const { path, w, h } of images) {
      const image = await sharp("dist" + path).metadata();
      assert.ok(w > 0 && h > 0);
      // naturalWidth ya incluye la corrección de densidad del navegador.
      const coverage = Math.min(image.width / w, image.height / h) / dpr;
      categories.push({ width, dpr, path, w, h, pixels: image.width, coverage });
      assert.ok(coverage >= 0.95, `${width}px @${dpr}: resolución insuficiente en ${path}`);
    }
    console.log("Categorías", width, dpr, categories.slice(-3).map((c) => c.pixels));
    await page.close();
  }
  for (const [width, height, dpr, saveData] of [
    [390, 844, 2, false],
    [1440, 900, 1, false],
    [390, 844, 2, true],
  ]) {
    const page = await browser.newPage();
    await page.setViewport({
      width,
      height,
      deviceScaleFactor: dpr,
      isMobile: width < 710,
    });
    await page.setCacheEnabled(false);
    if (saveData)
      await page.evaluateOnNewDocument(() => {
        Object.defineProperty(navigator, "connection", {
          value: { saveData: true },
        });
      });
    const downloads = new Set();
    const errors = [];
    page.on("request", (req) => {
      const { pathname } = new URL(req.url());
      if (/^\/(img|video)\//.test(pathname)) downloads.add(pathname);
    });
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.goto(url);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const files = Array.from(downloads);
    const imageBytes = files
      .filter((p) => p.endsWith(".webp"))
      .reduce((sum, p) => sum + fs.statSync("dist" + p).size, 0);
    const result = { width, height, dpr, saveData, imageBytes, files, errors };
    results.push(result);
    console.log(JSON.stringify(result));
    assert.equal(
      files.filter((p) => p.includes("/pieza-")).length,
      width < 710 ? 1 : 3,
    );
    assert.equal(files.filter((p) => /\/(historia|selfie)-/.test(p)).length, 0);
    assert.equal(
      files.filter((p) => p.startsWith("/video/")).length,
      saveData ? 0 : 1,
    );
    if (saveData) {
      await page.keyboard.press("Tab");
      await page.waitForSelector("video[data-ready]");
    }
    await page.waitForSelector('.frame[data-pos="0"][data-piece="floral"]');
    await page.evaluate(() =>
      document
        .querySelector("#destacado")
        .scrollIntoView({ behavior: "instant" }),
    );
    await page.waitForFunction(
      () =>
        document.querySelector(
          '[data-editorial-slide="1"][data-active="true"] img',
        )?.naturalWidth > 0,
    );
    await page.evaluate(() =>
      document
        .querySelector("#historia")
        .scrollIntoView({ behavior: "instant" }),
    );
    await page.waitForFunction(
      () => document.querySelector(".quote-photo img").naturalWidth > 0,
    );
    for (const [name, href] of Object.entries(social))
      assert.equal(
        await page.$eval('[data-social="' + name + '"]', (link) =>
          link.getAttribute("href"),
        ),
        href,
      );
    downloads.clear();
    await page.goto(url + "/catalogo/");
    await page.waitForFunction(() =>
      [...document.querySelectorAll(".catalog .tile img")].every((img) => {
        const box = img.parentElement.getBoundingClientRect();
        return box.top >= innerHeight || (img.complete && img.naturalWidth > 0);
      }),
    );
    const firstCards = [...downloads].filter((p) => p.endsWith(".webp"));
    assert.ok(firstCards.length > 0 && firstCards.length < products.length);
    result.catalogImages = firstCards.length;
    await page.evaluate(() => document.querySelector(".catalog .card:last-child")
      .scrollIntoView({ behavior: "instant" }));
    await page.waitForFunction(() =>
      document.querySelector(".catalog .card:last-child img").naturalWidth > 0);
    await page.goto(
      url +
        products.find((p) => p.id.includes("bordado-floral")).path +
        "?foto=2",
    );
    await page.click("[data-embroidery]");
    await page.waitForSelector("#zoom[open]");
    assert.equal(
      await page.$eval("#zoom img", (img) => img.src),
      await page.$eval(".photo:not([hidden])", (el) => el.href),
    );
    await page.close();
    assert.deepEqual(errors, []);
  }
} finally {
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(
    output + "/carga.json",
    JSON.stringify(
      { build: fs.readFileSync("dist/build.txt", "utf8"), results, categories },
      null,
      2,
    ),
  );
  await browser.close();
  server.close();
}
