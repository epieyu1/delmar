import { webkit, firefox } from "playwright";
import { serve } from "../herramientas/serve.mjs";
import { products, phone } from "../src/catalogo.mjs";
import fs from "node:fs";
import { encuadres, inspeccionarEncuadre } from "./encuadre.mjs";
const { server, url } = await serve();
const dir = process.argv[2] || "evidencia/final";
fs.mkdirSync(dir, { recursive: true });
const results = {
  build: fs.readFileSync("dist/build.txt", "utf8"),
  engines: [],
  errors: [],
};
try {
  for (const engine of [webkit, firefox]) {
    const b = await engine.launch({ headless: true });
    const name = engine.name();
    const report = { name, version: b.version(), screens: [], journeys: [], videos: [], encuadres: [] };
    results.engines.push(report);
    try {
      for (const [width, height] of [
        [320, 620],
        [390, 844],
        [844, 390],
        [768, 1024],
        [1024, 768],
        [1440, 900],
      ]) {
        const touch = width < 900;
        const page = await b.newPage({
          viewport: { width, height },
          hasTouch: touch,
          reducedMotion: "reduce",
          locale: "es-CO",
        });
        page.setDefaultTimeout(7000);
        page.on("pageerror", (err) =>
          results.errors.push([name, width, err.message]),
        );
        const act = (selector) =>
          touch ? page.tap(selector) : page.click(selector);
        const inspect = async (label) => {
          await page.evaluate(() => document.fonts.ready);
          const status = await page.evaluate(() => {
            const root = document.documentElement;
            const issues = [];
            if (root.scrollWidth > root.clientWidth + 1)
              issues.push("desborde");
            for (const el of document.querySelectorAll(
              "h1,h2,h3,button,a,input,.price",
            )) {
              const r = el.getBoundingClientRect();
              if (
                !el.inert &&
                !el.matches('.frame:not([data-pos="0"])') &&
                r.width &&
                (r.x < -1 || r.right > root.clientWidth + 1)
              )
                issues.push(el.outerHTML.slice(0, 90));
            }
            return { issues, title: document.querySelector("h1").innerText };
          });
          report.screens.push({ width, height, label, ...status });
          if (status.issues.length)
            results.errors.push([name, width, label, status.issues]);
        };
        await page.goto(url);
        await page.locator(".landscape img").evaluate(async (img) => {
          await img.decode();
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
        });
        await inspect("inicio");
        const portraitReady = await page.locator("[data-story-media] img").evaluate(
          (img) => !img.dataset.retried && img.srcset.includes("historia-wide-2560.webp"),
        );
        if (!portraitReady)
          results.errors.push([name, width, "Se perdieron las resoluciones del retrato"]);
        if ([390, 1440].includes(width))
          await page.screenshot({
            path: dir + "/" + name + "-" + width + ".jpg",
          });
        if (width > 710) await act('.switch [data-dir="1"]');
        else {
          await page.focus('.frame[data-pos="0"]');
          await page.keyboard.press("ArrowRight");
        }
        await page.waitForSelector(".frame:nth-child(2)[data-pos='0']");
        if (touch) {
          await act("button.mobile");
          await page.waitForSelector("#menu[open]");
          await act("#menu [data-close]");
        }
        const askHref = await page.getAttribute(".explore", "href");
        if (!askHref?.includes("wa.me/" + phone))
          results.errors.push([name, width, "pedir-pieza"]);
        if (touch) {
          await act("button.mobile");
          await page.waitForSelector("#menu[open]");
          await act('#menu a[href="/catalogo/"]');
        } else {
          await act('header a[href="/catalogo/"]');
        }
        await page.waitForURL(url + "/catalogo/");
        await inspect("coleccion");
        await act('[data-category="Mochilas"]');
        await page.fill("#filter", "floral");
        if ((await page.locator(".card:visible").count()) !== 1)
          results.errors.push([name, width, "filtro"]);
        await act(".card:not([hidden]) a");
        await page.waitForURL(url + products[2].path);
        await inspect("ficha");
        await act('.stage [data-dir="1"]');
        await act(".photo:not([hidden])");
        await page.waitForSelector("#zoom[open]");
        await act("#zoom [data-close]");
        const order = new URL(await page.getAttribute(".order a", "href"));
        if (
          !order.href.includes(phone) ||
          !order.searchParams.get("text").includes(products[2].views[1])
        )
          results.errors.push([name, width, "pedido"]);
        else report.journeys.push(width);
        await page.close();
      }
      for (const [width, height, format, videoWidth, videoHeight] of [
        [390, 900, "movil", 576, 1024],
        [768, 1024, "tableta", 1024, 1024],
        [1440, 900, "laptop", 1440, 810],
        [1920, 1080, "escritorio", 1920, 1080],
      ]) {
        const page = await b.newPage({
          viewport: { width, height },
          hasTouch: width < 900,
          reducedMotion: "no-preference",
          locale: "es-CO",
        });
        try {
          await page.goto(url);
          await page.waitForFunction(() => {
            const video = document.querySelector(".landscape-video");
            return video.readyState >= 2 && !video.paused && video.currentTime > 0.05;
          }, undefined, { timeout: 12000 });
          const state = await page.locator(".landscape-video").evaluate((video) => ({
            source: video.currentSrc,
            width: video.videoWidth,
            height: video.videoHeight,
            muted: video.muted,
          }));
          await page.screenshot({ path: `${dir}/${name}-video-${format}.jpg` });
          await page.evaluate(() => window.scrollTo({ top: document.querySelector(".hero").offsetHeight + 100, behavior: "instant" }));
          await page.waitForFunction(() => document.querySelector(".landscape-video").paused);
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          await page.waitForFunction(() => !document.querySelector(".landscape-video").paused);
          const ok = new RegExp(`atardecer-${format}\\.(mp4|webm)$`).test(new URL(state.source).pathname) &&
            /[?]v=[a-f0-9]{16}$/.test(state.source) &&
            state.width === videoWidth && state.height === videoHeight && state.muted;
          report.videos.push({ format, ...state, ok });
          if (!ok) results.errors.push([name, width, "video", state]);
        } finally {
          await page.close();
        }
      }
      for (const [width, height, dpr, profile] of encuadres) {
        const page = await b.newPage({
          viewport: { width, height },
          deviceScaleFactor: dpr,
          reducedMotion: "no-preference",
          locale: "es-CO",
        });
        try {
          await page.goto(url);
          await page.waitForFunction(() => {
            const video = document.querySelector(".landscape-video");
            return video.readyState >= 2 && !video.paused && video.currentTime > 0.05;
          }, undefined, { timeout: 12000 });
          await page.mouse.move(width * 0.8, height * 0.3);
          const estado = await page.evaluate(inspeccionarEncuadre, profile);
          report.encuadres.push({ width, height, dpr, profile, ...estado });
          if (!estado.ok) results.errors.push([name, width, height, dpr, estado]);
          await page.screenshot({ path: `${dir}/${name}-encuadre-${width}x${height}-dpr${dpr}.jpg` });
        } finally {
          await page.close();
        }
      }
    } catch (e) {
      results.errors.push([name, e.stack]);
    } finally {
      await b.close();
    }
  }
} finally {
  server.close();
  console.log(
    results.errors,
    results.engines.map((r) => [
      r.name,
      r.version,
      r.screens.length,
      r.journeys,
      r.videos.map((v) => [v.format, v.ok]),
    ]),
  );
  if (
    results.errors.length ||
    results.engines.some((r) => r.journeys.length !== 6 || r.videos.length !== 4 || r.encuadres.length !== encuadres.length) ||
    results.engines.length !== 2
  )
    process.exitCode = 1;
  fs.writeFileSync(dir + "/motores.json", JSON.stringify(results, null, 2));
}
