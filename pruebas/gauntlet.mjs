import p from "puppeteer-core";
import sharp from "sharp";
import { HtmlValidate } from "html-validate";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { serve } from "../herramientas/serve.mjs";
import {
  products,
  domain,
  money,
  phone,
  slides,
} from "../src/catalogo.mjs";
const build = fs.readFileSync("dist/build.txt", "utf8");
const dir = process.argv[2] || "evidencia/" + build;
fs.mkdirSync(dir, { recursive: true });
const { url, server } = await serve();
const b = await p.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: process.env.CI ? ["--no-sandbox", "--disable-setuid-sandbox"] : [],
});
const errors = [],
  tests = [],
  layouts = [],
  contrasts = [],
  spacing = [],
  axe = [];
const check = (name, value, info = "") => {
  tests.push({ name, ok: !!value });
  if (!value) {
    console.error(name, info);
    errors.push({ name, info });
  }
};
const widths = [
  320, 360, 375, 390, 414, 480, 568, 600, 719, 767, 768, 820, 912, 960, 1008,
  1024, 1152, 1280, 1366, 1440, 1536, 1920, 2560,
];
const page = await b.newPage();
const rest = (ms) => new Promise((r) => setTimeout(r, ms));
const go = async (path) => {
  await page.goto(url + path, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
};
const size = (
  width,
  height = width < 700 ? 844 : 1024,
  touch = width < 1000,
  scale = 1,
) =>
  page.setViewport({
    width,
    height,
    hasTouch: touch,
    isMobile: touch,
    deviceScaleFactor: scale,
  });
const shot = async (name) =>
  page.screenshot({ path: dir + "/" + name + ".jpg", quality: 90 });
const get = async (s) => page.$eval(s, (e) => e.textContent.trim());
const active = async (s) =>
  page.evaluate((s) => document.activeElement.matches(s), s);
let deliberate = false;
page.on("pageerror", (e) => check("excepción", false, String(e)));
page.on("console", (m) => {
  if (["warning", "error"].includes(m.type()) && !deliberate)
    check("consola", false, m.text());
});
const validate = new HtmlValidate({ extends: ["html-validate:recommended"] });
async function audit(label) {
  if (!(await page.evaluate(() => !!window.axe)))
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const result = await page.evaluate(async () => {
    const report = await window.axe.run(document, {
      runOnly: {
        type: "tag",
        values: [
          "wcag2a",
          "wcag2aa",
          "wcag21a",
          "wcag21aa",
          "wcag22aa",
          "best-practice",
        ],
      },
    });
    return {
      passes: report.passes.length,
      manual: report.incomplete.map((r) => r.id),
      errors: report.violations.map((v) => [
        v.id,
        v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
      ]),
    };
  });
  axe.push({ label, ...result });
  check("axe " + label, !result.errors.length, result.errors);
}
async function layout(label, width, scale = 100) {
  // El cambio de media query se notifica en el siguiente ciclo de renderizado.
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  const info = await page.evaluate(() => {
    const issues = [];
    const box = (e) => e.getBoundingClientRect();
    const shown = (e) => e && e.getClientRects().length;
    const overlap = (a, b) =>
      Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
    const ww = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > ww + 1)
      issues.push("ancho " + document.documentElement.scrollWidth);
    for (const el of document.querySelectorAll(
      "h1,h2,h3,.price,button,a,p,summary,input",
    )) {
      if (el.inert || !shown(el) || el.matches('.frame:not([data-pos="0"])')) continue;
      const r = box(el);
      const selector =
        el.tagName + "." + el.className + " " + el.innerText?.slice(0, 20);
      if (r.right > ww + 1 || r.left < -1) issues.push("fuera " + selector);
      if (
        el.scrollWidth > el.clientWidth + 2 &&
        el.clientWidth &&
        el.tagName !== "INPUT"
      )
        issues.push("contenido " + selector);
      if (el.matches("button,a,summary") && (r.width < 43.9 || r.height < 43.9))
        issues.push("tacto " + selector + ": " + r.width + " x " + r.height);
    }
    const title = document.querySelector(".hero h1");
    if (title && ww <= 710) {
      const node = title.firstChild;
      const range = document.createRange();
      range.setStart(node, 0);
      range.setEnd(node, "Artesanías".length);
      const fragments = [...range.getClientRects()];
      if (
        fragments.length !== 1 ||
        fragments.some((r) => r.left < 5 || r.right > ww - 5)
      )
        issues.push("titular dividido o pegado al borde");
    }
    for (const [x, y] of [
      [".switch", ".spot"],
      [".switch", ".explore"],
      [".spot", ".copy"],
      [".bar .logo", ".tools"],
      [".bar .logo", ".mobile"],
      [".bar .logo", "nav"],
      [".tools", "nav"],
      [".order a", ".save"],
    ]) {
      const a = document.querySelector(x),
        c = document.querySelector(y);
      if (shown(a) && shown(c) && overlap(box(a), box(c)))
        issues.push(x + " sobre " + y);
    }
    return {
      issues,
      ww,
      hero: document.querySelector(".frame img")?.currentSrc.split("/").at(-1),
    };
  });
  layouts.push({ label, width, scale, ...info });
  check(
    "adaptación " + label + " " + width + " al " + scale + "%",
    info.issues.length === 0,
    info.issues.slice(0, 6),
  );
}
const lum = (r, g, b) =>
  [r, g, b].reduce(
    (s, x, i) =>
      s +
      [0.2126, 0.7152, 0.0722][i] *
        (x <= 10 ? x / 3294.6 : ((x / 255 + 0.055) / 1.055) ** 2.4),
    0,
  );
async function measure(width, index, record = true) {
  await page.evaluate(async () => {
    const im = document.querySelector(".frame[data-pos='0'] img");
    im.loading = "eager";
    await Promise.all([
      im.decode(),
      document.querySelector(".landscape img").decode(),
    ]);
  });
  const rects = await page.evaluate(() => {
    const r = [];
    for (const sel of ["header nav", "h1", ".lead", ".spot"]) {
      const e = document.querySelector(sel);
      if (!e.getClientRects().length) continue;
      const iterator = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = iterator.nextNode())) {
        if (!node.nodeValue.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const { x, y, width, height } of range.getClientRects())
          r.push({
            sel,
            x,
            y,
            width,
            height,
            rgb: getComputedStyle(node.parentElement)
              .color.match(/\d+/g)
              .map(Number),
          });
      }
    }
    return r;
  });
  const style = await page.addStyleTag({
    content:
      "header nav a,.hero h1,.lead,.lead-accent,.spot,.spot strong,.spot span{transition:none!important;color:transparent!important;text-shadow:none!important}",
  });
  const { data, info } = await sharp(await page.screenshot())
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  // Recupera los colores sin activar transiciones entre mediciones consecutivas.
  await style.evaluate((s) => {
    s.textContent = "header nav a,.hero h1,.lead,.spot,.spot strong,.spot span{transition:none!important}";
  });
  await page.evaluate(() => new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  ));
  await style.evaluate((s) => s.remove());
  const values = {};
  for (const { sel, x, y, width: w, height: h, rgb } of rects) {
    let min = 21;
    const foreground = lum(...rgb);
    if (y + h > info.height || x + w > info.width)
      throw new Error(
        "Contraste fuera de captura en " + sel + " para " + width,
      );
    for (let a = Math.ceil(y); a < Math.min(y + h, info.height); a++)
      for (let c = Math.ceil(x); c < x + w; c++) {
        const off = (a * info.width + c) * 3;
        const background = lum(data[off], data[off + 1], data[off + 2]);
        const ratio = (Math.max(foreground, background) + 0.05) /
          (Math.min(foreground, background) + 0.05);
        min = Math.min(min, ratio);
      }
    values[sel] = Math.min(
      values[sel] ?? 21,
      Math.floor(min * 100) / 100,
    );
  }
  if (record) contrasts.push({ width, index, values });
  for (const [k, v] of Object.entries(values))
    check(
      "contraste " + width + " " + index + " " + k,
      v >= (k === "h1" ? 3 : 4.5),
      v,
    );
}
try {
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  const map = await (await fetch(url + "/sitemap.xml")).text();
  const all = ["/", "/catalogo/", ...products.map((p) => p.path)];
  check(
    "mapa",
    all.every((path) => map.includes("<loc>" + domain + path + "</loc>")),
  );
  check(
    "robots",
    (await (await fetch(url + "/robots.txt")).text()).includes(
      domain + "/sitemap.xml",
    ),
  );
  check("404", (await fetch(url + "/inexistente")).status === 404);
  const story = (html) =>
    html.includes("Del Mar Artesanías") &&
    html.includes("cuentan") &&
    html.includes("historias") &&
    html.includes("Dibulla") &&
    html.includes("La Guajira") &&
    html.includes("a mano") &&
    html.includes(phone);
  for (const path of [...all, "/404.html"]) {
    const html = await (await fetch(url + path)).text();
    const result = await validate.validateString(html);
    check(
      "HTML " + path,
      result.valid,
      result.results[0]?.messages.slice(0, 3).map((m) => m.message),
    );
    if (path === "/404.html") continue;
    check(
      "metadatos " + path,
      html.includes('href="' + domain + path + '"') &&
        html.includes('name="description"') &&
        html.match(/<h1>/g)?.length === 1,
    );
    const graph = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1],
    )["@graph"];
    check(
      "organización " + path,
      graph[0].telephone === "+" + phone &&
        graph[0].address.addressLocality === "Dibulla",
    );
    if (path === "/") {
      check(
        "historia",
        story(html) &&
          !story(html.replaceAll("cuentan", "")),
      );
      check(
        "preguntas",
        graph
          .at(-1)
          .mainEntity.every(
            (a) =>
              html.includes(a.name) && html.includes(a.acceptedAnswer.text),
          ),
      );
    } else if (path === "/catalogo/")
      check(
        "listado",
        products.every(
          (p) => html.includes(p.path) && html.includes(money(p.price)),
        ) && graph[1].mainEntity.itemListElement.length === products.length,
      );
    else {
      const item = products.find((i) => i.path === path),
        data = graph[1];
      check(
        "ficha inicial " + path,
        html.includes(money(item.price)) &&
          data.offers.price === item.price &&
          data.offers.priceCurrency === "COP" &&
          data.offers.url === domain + path &&
          data.name === item.title &&
          data.image.length === item.views.length &&
          data.image[0].includes(item.id + "-" + item.galleryOrder[0] + "-"),
      );
    }
  }
  await size(390);
  for (const [label, path] of [
    ["inicio", "/"],
    ["coleccion", "/catalogo/"],
    ["producto", products[0].path],
    ["monedero", products[4].path],
  ]) {
    for (const touch of [true, false]) {
      await size(touch ? 390 : 1440);
      await go(path);
      for (const width of widths.filter((w) => w < 1000 === touch)) {
        await size(width);
        await layout(label, width);
      }
      await audit(label + " " + (touch ? "táctil" : "escritorio"));
      for (const width of touch ? [320, 390, 768] : [1024, 1440]) {
        await size(width);
        await page.evaluate(
          () => (document.documentElement.style.fontSize = "200%"),
        );
        await layout(label, width, 200);
        if (label === "inicio" || width === 320)
          await shot(width + "-" + label + "-doble");
      }
    }
  }
  for (const width of [
    320, 390, 600, 768, 820, 912, 1024, 1152, 1280, 1440, 1920, 2560,
  ]) {
    await size(width, width >= 1920 ? 1400 : 1100);
    await go("/");
    for (let n = 1; n <= slides.length; n++) {
      await measure(width, n);
      if (n !== 1 && [390, 768, 1440].includes(width))
        await shot(width + "-portada-" + n);
      if (width > 710) await page.click('.switch [data-dir="1"]');
      else {
        await page.focus('.frame[data-pos="0"]');
        await page.keyboard.press("ArrowRight");
      }
    }
  }
  for (const [width, height] of [[320, 900], [390, 900], [768, 1024]]) {
    await size(width, height);
    await go("/");
    await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    await measure(width, "texto-ampliado", false);
  }
  // Medimos el rectángulo dibujado por object-fit, no el espacio reservado al carrusel.
  // Estas vistas reproducen las observaciones de composición en móvil y texto ampliado.
  for (const [width, height, scale, piece, maxGap] of [
    [390, 844, 100, "sombrero", 155],
    [390, 1100, 100, "sombrero", 155],
    [768, 1024, 200, "kanaas", 115],
    [1024, 1024, 200, "kanaas", 130],
    [1440, 1024, 200, "kanaas", 115],
  ]) {
    await size(width, height);
    await go("/?prueba=espacio-" + width + "-" + height);
    await page.evaluate(
      (value) => (document.documentElement.style.fontSize = value + "%"),
      scale,
    );
    if (piece === "sombrero") {
      if (width > 710) {
        await page.click('.switch [data-dir="1"]');
        await page.click('.switch [data-dir="1"]');
      } else {
        await page.focus('.frame[data-pos="0"]');
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("ArrowRight");
      }
    }
    const result = await page.evaluate(async () => {
      const frame = document.querySelector('.frame[data-pos="0"]');
      const img = frame.querySelector("img");
      await img.decode();
      await document.fonts.ready;
      const rect = img.getBoundingClientRect();
      const ratio = Math.min(
        rect.width / img.naturalWidth,
        rect.height / img.naturalHeight,
      );
      const drawnHeight = img.naturalHeight * ratio;
      const position =
        parseFloat(getComputedStyle(img).objectPosition.split(" ")[1]) / 100;
      const top = rect.top + (rect.height - drawnHeight) * position;
      return {
        piece: frame.dataset.piece,
        gap: Math.round(
          top - document.querySelector(".lead").getBoundingClientRect().bottom,
        ),
        cta: Math.ceil(
          document.querySelector(".explore").getBoundingClientRect().bottom,
        ),
        viewport: innerHeight,
      };
    });
    const name = "espaciado " + width + "x" + height + " " + scale + "%";
    spacing.push({ name, ...result, maxGap });
    check(
      name,
      result.piece === piece &&
        result.gap >= 16 &&
        result.gap <= maxGap &&
        result.cta <= result.viewport,
      result,
    );
    await shot("espaciado-" + width + "-" + height + "-" + scale);
  }
  console.log("Matriz completada", layouts.length, "vistas");
  for (const width of [390, 1440]) {
    const touch = width === 390;
    await size(width, 900, touch, touch ? 2 : 1);
    await go("/");
    const act = async (s) => {
      await (touch ? page.tap(s) : page.click(s));
      await rest(90);
    };
    if (touch) {
      await act(".mobile");
      await audit("menú");
      await shot("menu");
      await act('#menu [href="/#historia"]');
      await rest(80);
      check(
        "menú táctil",
        page.url().endsWith("#historia") && !(await page.$("dialog[open]")),
      );
    } else {
      await page.keyboard.press("Tab");
      check("saltar al contenido", await active(".skip"));
      await page.keyboard.press("Enter");
      await page.focus('.switch [data-dir="1"]');
      await page.keyboard.press("ArrowRight");
      await rest(60);
      check(
        "carrusel teclado",
        (await get(".spot strong")) === products[2].title,
      );
      await page.click('header [href="/#historia"]');
    }
    await page.waitForSelector("#historia");
    await shot(width + "-historia");
    await Promise.all([
      page.waitForNavigation(),
      act(".editorial-btn"),
    ]);
    check(
      "editorial a pieza destacada " + width,
      page.url().endsWith(products[5].path),
    );
    check(
      "sin lupa en header " + width,
      !(await page.$('[data-dialog="buscar"]')),
    );
    await go("/");
    const expectedCats = ["Mochilas", "Bolsos", "Sombreros"];
    const catHrefs = await page.$$eval(".cat-card", (a) =>
      a.map((el) => new URL(el.href).searchParams.get("tipo")),
    );
    check(
      "categorías portada " + width,
      catHrefs.length === 3 &&
        expectedCats.every((c, k) => catHrefs[k] === c),
    );
    check(
      "pilares portada " + width,
      (await page.$$(".pillar")).length === 3,
    );
    check(
      "lo mejor de Del Mar " + width,
      (await page.$$(".band-best .card")).length === 4,
    );
    await shot(width + "-hilo");
    await Promise.all([
      page.waitForNavigation(),
      act(".cat-card"),
    ]);
    check(
      "desde categoría a mochilas " + width,
      page.url().includes("tipo=Mochilas") &&
        (await page.$$(".card:not([hidden])")).length > 0,
    );
    await go("/");
    check(
      "botón pedir pieza a WhatsApp " + width,
      (await page.$eval(".explore", (a) => a.href)).includes("wa.me/" + phone),
    );
    if (touch) {
      await act("button.mobile");
      await page.waitForSelector("#menu[open]");
      await Promise.all([
        page.waitForNavigation(),
        act('#menu a[href="/catalogo/"]'),
      ]);
    } else {
      await Promise.all([
        page.waitForNavigation(),
        act('header a[href="/catalogo/"]'),
      ]);
    }
    await act('[data-category="Mochilas"]');
    await page.type("#filter", "floral");
    check(
      "filtro con búsqueda",
      (await page.$$eval(".card:not([hidden])", (a) => a.length)) === 1,
    );
    await page.type("#filter", "xyz");
    check(
      "sin resultados",
      await page.$$eval(".card:not([hidden])", (a) => !a.length),
    );
    await act(".reset");
    check(
      "restablecer",
      (await page.$$eval(".card:not([hidden])", (a) => a.length)) === 12,
    );
    await act(".card .save");
    await page.reload();
    await act('[data-dialog="bolsa"]');
    check("persistencia bolsa", !!(await page.$("#bolsa .list [data-save]")));
    await audit("bolsa " + width);
    await act("#bolsa .list [data-save]");
    check("retirar de bolsa", !(await page.$("#bolsa .list [data-save]")));
    await page.keyboard.press("Escape");
    await rest(110);
    await Promise.all([page.waitForNavigation(), act(".card a")]);
    await act(".thumbs a:nth-child(2)");
    check("variante", page.url().endsWith("?foto=2"));
    await act(".photo:not([hidden])");
    await audit("zoom " + width);
    await act("#zoom .zoom-scroll button");
    check("ampliar", !!(await page.$("#zoom [aria-pressed=true]")));
    await page.keyboard.press("ArrowRight");
    await rest(60);
    await page.keyboard.press("Escape");
    await rest(110);
    check(
      "retorno a foto activa",
      (await active(".photo:not([hidden])")) && page.url().endsWith("?foto=3"),
    );
    await page.reload();
    check(
      "enlace directo",
      await get(".caption").then((t) => t.includes(products[0].views[2])),
    );
    await shot(width + "-foto3");
    await page.evaluate(() => localStorage.clear());
  }
  // La bolsa debe abrir la misma vista que se guardó; admite datos antiguos.
  await size(390, 900);
  await go(products[0].path + "?foto=2");
  await page.evaluate((id) => {
    localStorage.removeItem("delmar.bolsa");
    localStorage.setItem("delmar.favoritos", JSON.stringify([id]));
  }, products[0].id);
  await page.reload();
  await page.tap('[data-dialog="bolsa"]');
  check(
    "migración favoritos a bolsa",
    (await page.$eval("#bolsa .list a", (a) => a.pathname)) ===
      products[0].path,
  );
  await page.tap("#bolsa [data-close]");
  await page.tap(".order [data-save]");
  await page.reload();
  await page.tap('[data-dialog="bolsa"]');
  check(
    "bolsa conserva diseño",
    (await page.$eval("#bolsa .list a", (a) => a.pathname + a.search)) ===
      products[0].path + "?foto=2",
  );
  check(
    "bolsa conserva foto",
    (await page.$eval("#bolsa .list img", (img) => img.src)).includes(
      products[0].id + "-2-176.webp",
    ),
  );
  await rest(500);
  await shot("390-bolsa");
  await Promise.all([page.waitForNavigation(), page.tap("#bolsa .list a")]);
  check(
    "bolsa abre selección correcta",
    (await get(".choice-label strong")) === products[0].views[1],
  );
  check(
    "bolsa prepara consulta correcta",
    new URL(await page.$eval(".order a", (a) => a.href)).searchParams
      .get("text")
      .includes("Foto 2"),
  );
  await page.evaluate(() => localStorage.clear());
  // Con movimiento habilitado, el gesto no debe abrir una ficha por error.
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "no-preference" },
  ]);
  for (const [width, height, format, dimensions] of [
    [390, 900, "movil", [576, 1024]],
    [768, 1024, "tableta", [768, 768]],
    [1440, 900, "escritorio", [1152, 648]],
  ]) {
    await size(width, height);
    await go("/");
    await page.waitForFunction(() => {
      const video = document.querySelector(".landscape-video");
      return video.readyState >= 2 && !video.paused && video.currentTime > 0.05;
    }, { timeout: 10000 });
    const film = await page.$eval(".landscape-video", (video) => ({
      path: video.currentSrc,
      width: video.videoWidth,
      height: video.videoHeight,
      muted: video.muted,
      loop: video.loop,
    }));
    check(
      "video de portada " + format,
      film.path.endsWith("atardecer-" + format + ".mp4") &&
        film.width === dimensions[0] && film.height === dimensions[1] &&
        film.muted && film.loop,
      film,
    );
    await shot(width + "-hero-video");
    for (const seconds of [2, 8, 14]) {
      await page.$eval(".landscape-video", (video, time) => new Promise((resolve) => {
        video.addEventListener("seeked", resolve, { once: true });
        video.currentTime = time;
      }), seconds);
      await measure(width, `video-${seconds}s`, false);
    }
    await page.evaluate(() => window.scrollTo({ top: document.querySelector(".hero").offsetHeight + 100, behavior: "instant" }));
    await page.waitForFunction(() => document.querySelector(".landscape-video").paused);
    check("video en pausa fuera de pantalla " + format, true);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForFunction(() => !document.querySelector(".landscape-video").paused);
    check("video vuelve al hero " + format, true);
    await page.evaluate(() => {
      const el = document.querySelector("#historia");
      if (el) window.scrollTo({ top: el.offsetTop, behavior: "instant" });
    });
    await rest(120);
    await shot(width + "-historia-texto");
    const storyInitial = await page.evaluate(() => ({
      copy: Number(getComputedStyle(document.querySelector("[data-story-copy]")).opacity),
      media: Number(getComputedStyle(document.querySelector("[data-story-media]")).opacity),
    }));
    check(
      "historia texto inicial " + format,
      storyInitial.copy >= 0.85 && storyInitial.media <= 0.15,
      storyInitial,
    );
    await page.evaluate(() => {
      const el = document.querySelector("#historia");
      if (el) window.scrollTo({ top: el.offsetTop + Math.max(0, el.offsetHeight - window.innerHeight) * 0.9, behavior: "instant" });
    });
    await rest(120);
    await shot(width + "-historia-scroll");
    const storyScrolled = await page.evaluate(() => ({
      copy: Number(getComputedStyle(document.querySelector("[data-story-copy]")).opacity),
      media: Number(getComputedStyle(document.querySelector("[data-story-media]")).opacity),
    }));
    check(
      "historia scroll fundadora " + format,
      storyScrolled.copy <= 0.15 && storyScrolled.media >= 0.85,
      storyScrolled,
    );
  }
  const range = await fetch(url + "/video/atardecer-movil.mp4", { headers: { Range: "bytes=0-1" } });
  check(
    "servidor entrega rangos de video",
    range.status === 206 && range.headers.get("content-type") === "video/mp4" &&
      (await range.arrayBuffer()).byteLength === 2,
  );
  const depth = () => page.$eval(".landscape", (el) => {
    const [x, y] = getComputedStyle(el).translate.split(" ");
    return { x: parseFloat(x) || 0, y: parseFloat(y) || 0 };
  });
  await size(1440, 900, false);
  await go("/");
  const heroHeight = await page.$eval(".hero", (el) => el.offsetHeight);
  await page.mouse.move(200, 250);
  await rest(650);
  const leftDepth = await depth();
  await page.mouse.move(1240, 250);
  await rest(650);
  const rightDepth = await depth();
  check(
    "profundidad de portada con cursor",
    leftDepth.x > 4 && rightDepth.x < -4 &&
      Math.abs(leftDepth.x) <= 10.1 && Math.abs(rightDepth.x) <= 10.1 &&
      (await page.$eval(".hero", (el) => el.offsetHeight)) === heroHeight,
    { leftDepth, rightDepth },
  );
  await shot("1440-hero-movimiento");
  await page.mouse.move(1, 1);
  await rest(650);
  check("portada vuelve a reposo", Math.abs((await depth()).x) < 0.5);
  await size(390, 900, true);
  await go("/");
  const mobileHeroHeight = await page.$eval(".hero", (el) => el.offsetHeight);
  await page.evaluate(() => window.scrollTo({ top: 120, behavior: "instant" }));
  await rest(650);
  const mobileDepth = await depth();
  check(
    "profundidad de portada con desplazamiento móvil",
    mobileDepth.y >= 4 && mobileDepth.y <= 14.1 &&
      (await page.$eval(".hero", (el) => el.offsetHeight)) === mobileHeroHeight,
    mobileDepth,
  );
  await shot("390-hero-movimiento");
  for (const width of [390, 1440]) {
    await size(width, 900);
    await go("/");
    const firstTitle = await get(".spot strong");
    const firstIndex = slides.findIndex((s) => s.product.title === firstTitle);
    check("selección inicial válida " + width, firstIndex >= 0);
    const next = (steps) =>
      slides[(firstIndex + steps) % slides.length].product;
    const { x, y } = await page.$eval(".scene", (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    if (width === 390) {
      await page.touchscreen.touchStart(x + 45, y);
      await page.touchscreen.touchMove(x - 25, y);
      await page.touchscreen.touchMove(x - 80, y);
      await rest(120);
      check("profundidad táctil durante el gesto", (await depth()).x < -1);
      await page.touchscreen.touchEnd();
    } else {
      await page.mouse.move(x + 45, y);
      await page.mouse.down();
      await page.mouse.move(x - 80, y, { steps: 10 });
      await page.mouse.up();
    }
    await rest(750);
    check(
      "deslizar " + width,
      page.url() === url + "/" && (await get(".spot strong")) === next(1).title,
    );
    if (width === 1440) {
      await page.click('.frame[data-pos="1"]');
      await rest(720);
      check("centrar lateral", (await get(".spot strong")) === next(2).title);
    }
    const target = next(width === 390 ? 1 : 2);
    await Promise.all([
      page.waitForNavigation(),
      page.click('.frame[data-pos="0"]'),
    ]);
    check("abrir desde el paisaje " + width, page.url() === url + target.path);
    await page.goBack();
    check(
      "regresar a la selección " + width,
      (await get(".spot strong")) === target.title,
    );
  }
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await size(1440, 900, false);
  await go("/");
  await page.mouse.move(1240, 250);
  await page.evaluate(() => window.scrollTo({ top: 120, behavior: "instant" }));
  await rest(150);
  check(
    "portada respeta movimiento reducido",
    await page.$eval(".landscape", (el) => {
      const style = getComputedStyle(el);
      return style.translate === "none" && style.animationName === "none";
    }),
  );
  check(
    "video respeta movimiento reducido y conserva imagen fija",
    await page.$eval(".landscape-video", (video) => video.paused && !video.getAttribute("src")),
  );
  await size(390);
  for (const item of products) {
    await go(item.path);
    for (const [i, n] of item.galleryOrder.entries()) {
      const view = item.views[n - 1];
      if (i) await page.click('.stage [data-dir="1"]');
      const target = new URL(await page.$eval(".order a", (a) => a.href));
      const msg = target.searchParams.get("text");
      const img = await page.$eval(".photo:not([hidden]) img", async (el) => {
        el.loading = "eager";
        await el.decode();
        return el.currentSrc;
      });
      check(
        "pedido " + item.id + " " + i,
        target.origin + target.pathname === "https://wa.me/" + phone &&
          [
            view,
            item.title,
            item.name,
            money(item.price),
            domain + item.path,
            "medidas",
            "disponibilidad",
            "envío",
          ].every((t) => msg.includes(t)) &&
          (!(await page.$(".choice-label")) ||
            (await get(".choice-label strong")) === view) &&
          img.includes(item.id + "-" + n + "-"),
      );
    }
  }
  const bucket = products.find((item) =>
    item.id.startsWith("bolso-bucket-artesanal-dorado-"),
  );
  await go("/catalogo/");
  const bucketCard = `.card[data-id="${bucket.id}"]`;
  check(
    "bucket dorado portada publicitaria en el catálogo",
    (await page.$eval(bucketCard + " .tile img", async (img) => {
      img.loading = "eager";
      await img.decode();
      return img.currentSrc;
    })).includes(bucket.id + "-2-"),
  );
  await page.click(bucketCard + " .save");
  await page.click('[data-dialog="bolsa"]');
  check(
    "bucket dorado usa la portada al guardar desde el catálogo",
    (await page.$eval("#bolsa .list a", (a) => a.pathname + a.search)) ===
      bucket.path &&
      (await page.$eval("#bolsa .list img", (img) => img.src)).includes(
        bucket.id + "-2-176.webp",
      ),
  );
  await page.evaluate((id) => {
    localStorage.setItem("delmar.bolsa", JSON.stringify([[id, 1]]));
  }, bucket.id);
  await go(bucket.path);
  check(
    "bucket dorado muestra tres imágenes y portada principal",
    (await page.$$eval(".thumbs a", (links) => links.length)) === 3 &&
      (await get(".caption")).includes(bucket.views[1]) &&
      (await page.$eval(".photo:not([hidden]) img", (img) => img.src)).includes(
        bucket.id + "-2-",
      ),
  );
  await page.click('[data-dialog="bolsa"]');
  check(
    "bucket dorado conserva la foto original guardada anteriormente",
    (await page.$eval("#bolsa .list a", (a) => a.pathname + a.search)) ===
      bucket.path + "?foto=1" &&
      (await page.$eval("#bolsa .list img", (img) => img.src)).includes(
        bucket.id + "-1-176.webp",
      ),
  );
  await Promise.all([page.waitForNavigation(), page.click("#bolsa .list a")]);
  check(
    "bucket dorado abre la foto original guardada",
    (await get(".caption")).includes(bucket.views[0]) &&
      page.url().endsWith("?foto=1"),
  );
  await page.click(".thumbs a:nth-child(1)");
  check(
    "bucket dorado regresa a la portada principal",
    (await get(".caption")).includes(bucket.views[1]) &&
      page.url() === url + bucket.path,
  );
  await page.click(".thumbs a:nth-child(2)");
  check(
    "bucket dorado fotografía original en segunda posición",
    (await get(".caption")).includes(bucket.views[0]) &&
      page.url().endsWith("?foto=1"),
  );
  await page.click(".photo:not([hidden])");
  await page.keyboard.press("ArrowRight");
  check(
    "bucket dorado selfie en ampliación",
    (await page.$eval("#zoom img", (img) => img.alt)) === bucket.views[2],
  );
  await page.keyboard.press("Escape");
  await page.reload();
  check(
    "bucket dorado selfie por enlace directo",
    (await get(".caption")).includes(bucket.views[2]) &&
      page.url().endsWith("?foto=3"),
  );
  await page.click(".order [data-save]");
  await page.reload();
  await page.click('[data-dialog="bolsa"]');
  check(
    "bucket dorado conserva la imagen publicitaria en la bolsa",
    (await page.$eval("#bolsa .list a", (a) => a.pathname + a.search)) ===
      bucket.path + "?foto=3" &&
      (await page.$eval("#bolsa .list img", (img) => img.src)).includes(
        bucket.id + "-3-176.webp",
      ),
  );
  await page.evaluate(() => localStorage.clear());
  for (const id of [0, 2, 1, 11]) {
    const item = products[id];
    await go(item.path);
    const msg = new URL(
      await page.$eval(".order a", (a) => a.href),
    ).searchParams.get("text");
    check(
      "capítulo a consulta " + id,
      msg.includes(item.name) && msg.includes(money(item.price)),
    );
  }
  const residuals = [
    "node_modules 2",
    "Pinterest_1119566788653414793_ORIGINAL_576x1024.mp4",
    "originales/kanaas.png",
    "originales/oliva.png",
    "originales/sombrero.png",
  ];
  const structureOk =
    residuals.every((p) => !fs.existsSync(p)) &&
    products.every(
      (p) =>
        fs.existsSync("originales/" + p.id) &&
        p.photoFiles.every((_, i) =>
          fs.existsSync("dist/img/" + p.id + "-" + (i + 1) + "-410.webp"),
        ),
    ) &&
    [5, 8, 1, 2].every(
      (id) =>
        fs.existsSync("originales/" + products[id].id + "/selfie.png") &&
        fs.existsSync("dist/img/selfie-" + products[id].id + "-720.webp"),
    );
  check("estructura de carpetas y activos WebP", structureOk);

  // D1: origen.json apunta a tjnzwqwystdsyleqrxcx y 0 referencias a pklqdjixkhpkmtrhtzsm
  const origenRaw = fs.readFileSync("herramientas/origen.json", "utf8");
  const catJsonRaw = fs.readFileSync("originales/catalogo.json", "utf8");
  check(
    "D1 origen tjnzwqwystdsyleqrxcx",
    origenRaw.includes("tjnzwqwystdsyleqrxcx.supabase.co") &&
      !origenRaw.includes("pklqdjixkhpkmtrhtzsm") &&
      !catJsonRaw.includes("pklqdjixkhpkmtrhtzsm"),
  );

  // D5: 0 rutas /admin, /#/admin o llaves secretas en dist/
  const distFiles = [
    "dist/index.html",
    "dist/catalogo/index.html",
    "dist/site.js",
    ...products.map((pr) => "dist" + pr.path + "index.html"),
  ];
  const forbiddenDist = [
    "/#/admin",
    "/admin/",
    "SUPABASE_SERVICE_ROLE_KEY",
    "sb_secret_",
    "service_role",
    "VERCEL_DEPLOY_HOOK_URL",
    "CRON_SECRET",
  ];
  const distHits = [];
  for (const df of distFiles) {
    const content = fs.readFileSync(df, "utf8");
    for (const tok of forbiddenDist) {
      if (content.includes(tok)) distHits.push({ df, tok });
    }
  }
  check("D5 cero rastro admin y secretos en dist", distHits.length === 0, distHits);

  // D4: Aislamiento de analítica (solo host canónico de producción; Preview/Local nunca escriben en intent_events)
  const indexHtmlRaw = fs.readFileSync("dist/index.html", "utf8");
  const siteJsRaw = fs.readFileSync("dist/site.js", "utf8");
  const expectedProdHost = new URL(domain).hostname;
  const staleFontsPresent = ["bricolage.woff2", "jakarta.woff2", "fraunces.woff2", "figtree.woff2"].some((f) =>
    fs.existsSync("dist/" + f),
  );
  check(
    "D4 aislamiento host analítica y poda de activos obsoletos en dist",
    indexHtmlRaw.includes(`"host":"${expectedProdHost}"`) &&
      siteJsRaw.includes("location.hostname !== analyticsCfg.host") &&
      !staleFontsPresent,
  );

  // D2 + D3: Compilación dinámica N != 12 (N = 5) con oferta vigente y estado por_encargo
  let dynamicOk = false;
  try {
    const parsedCat = JSON.parse(catJsonRaw);
    const subset = parsedCat.slice(0, 5).map((item, idx) => {
      if (idx === 0) {
        return {
          ...item,
          sale_price: Math.round(item.price * 0.8),
          sale_ends_at: "2027-12-31T04:59:59.000Z",
          badge: "oferta",
        };
      }
      if (idx === 1) {
        return { ...item, status: "por_encargo", lead_time_days: 12 };
      }
      return item;
    });
    fs.writeFileSync("originales/catalogo.json", JSON.stringify(subset, null, 2));
    execFileSync("node", ["herramientas/build.mjs"], { stdio: "pipe" });
    const dynCatHtml = fs.readFileSync("dist/catalogo/index.html", "utf8");
    const dynOfferHtml = fs.readFileSync("dist" + products[0].path + "index.html", "utf8");
    const dynEncargoHtml = fs.readFileSync("dist" + products[1].path + "index.html", "utf8");
    dynamicOk =
      dynCatHtml.includes('data-category="Ofertas"') &&
      dynOfferHtml.includes("priceValidUntil") &&
      dynEncargoHtml.includes("MadeToOrder") &&
      dynEncargoHtml.includes("Por encargo");
  } finally {
    fs.writeFileSync("originales/catalogo.json", catJsonRaw);
    execFileSync("node", ["herramientas/build.mjs"], { stdio: "pipe" });
  }
  check("D2/D3 compilación N!=12, ofertas y estados", dynamicOk);
  await page.setJavaScriptEnabled(false);
  await go(products[2].path);
  check(
    "pedido sin JS",
    (await page.$eval(".order a", (a) => a.href)).includes("wa.me/" + phone),
  );
  await page.setJavaScriptEnabled(true);
  deliberate = true;
  await page.setCacheEnabled(false);
  await page.setRequestInterception(true);
  page.on("request", (r) =>
    /kanaas-1-(410|720|960|1200)\.webp/.test(r.url())
      ? r.abort()
      : r.continue(),
  );
  await go(products[0].path);
  await rest(500);
  const fallback = await page.$eval(".photo img", (el) => [
    el.dataset.retried,
    el.naturalWidth,
    el.currentSrc,
  ]);
  check(
    "foto alternativa",
    fallback[0] === "true" && fallback[1] > 0,
    fallback,
  );
  check(
    "matriz completa",
    layouts.length === 4 * (widths.length + 5) &&
      contrasts.length === 12 * slides.length &&
      axe.length === 13,
  );
} catch (err) {
  check("recorrido interrumpido", false, err.stack);
} finally {
  const output = {
    build,
    chrome: await b.version(),
    errors,
    layouts,
    contrasts,
    spacing,
    axe,
    tests,
  };
  fs.writeFileSync(dir + "/resultados.json", JSON.stringify(output, null, 2));
  console.log(build, tests.length, "controles", errors.length, "incidencias");
  await b.close();
  server.close();
  if (errors.length) process.exitCode = 1;
}
