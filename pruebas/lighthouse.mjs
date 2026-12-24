import puppeteer from "puppeteer-core";
import lighthouse from "lighthouse";
import desktop from "lighthouse/core/config/desktop-config.js";
import fs from "node:fs";
import { serve } from "../herramientas/serve.mjs";
import { products } from "../src/catalogo.mjs";
const dir = process.argv[2] || "evidencia/lighthouse";
fs.mkdirSync(dir, { recursive: true });
const { url, server } = await serve();
const build = fs.readFileSync("dist/build.txt", "utf8");
const b = await puppeteer.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: process.env.CI ? ["--no-sandbox", "--disable-setuid-sandbox"] : [],
});
const summary = [];
try {
  for (const [name, path] of [
    ["inicio", "/"],
    ["catalogo", "/catalogo/"],
    ["pieza", products[0].path],
  ]) {
    for (const mode of ["mobile", "desktop"]) {
      const options = {
        port: Number(new URL(b.wsEndpoint()).port),
        logLevel: "error",
        onlyCategories: [
          "performance",
          "seo",
          "accessibility",
          "best-practices",
        ],
        output: "html",
        locale: "es",
      };
      const { lhr, report } = await lighthouse(
        url + path,
        options,
        mode === "desktop" ? desktop : undefined,
      );
      fs.writeFileSync(dir + "/" + name + "-" + mode + ".html", report);
      const scores = Object.fromEntries(
        Object.entries(lhr.categories).map(([k, v]) => [
          k,
          Math.round(v.score * 100),
        ]),
      );
      const metrics = Object.fromEntries(
        [
          "first-contentful-paint",
          "largest-contentful-paint",
          "cumulative-layout-shift",
          "total-blocking-time",
        ].map((k) => [k, lhr.audits[k].displayValue]),
      );
      const issues = Object.values(lhr.categories).flatMap((cat) =>
        cat.auditRefs
          .filter(
            (ref) =>
              ref.weight &&
              lhr.audits[ref.id].score != null &&
              lhr.audits[ref.id].score < 0.9,
          )
          .map((ref) => ref.id),
      );
      const values = {
        lcpMs: lhr.audits["largest-contentful-paint"].numericValue,
        cls: lhr.audits["cumulative-layout-shift"].numericValue,
        tbtMs: lhr.audits["total-blocking-time"].numericValue,
      };
      const row = { name, mode, scores, metrics, values, issues };
      if (
        Object.entries(scores).some(
          ([k, n]) => n < (k === "performance" ? 95 : 100),
        ) ||
        values.lcpMs > 2500 ||
        values.cls > 0.1 ||
        values.tbtMs > 200
      )
        process.exitCode = 1;
      summary.push(row);
      console.log(row);
      fs.writeFileSync(
        dir + "/resumen.json",
        JSON.stringify({ build, summary }, null, 2),
      );
    }
  }
} finally {
  await b.close();
  server.close();
}
