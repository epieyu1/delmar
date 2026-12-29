import fs from "node:fs";
import path from "node:path";

const baseUrl = String(
  process.argv[2] ||
    process.env.VERIFY_URL ||
    process.env.PUBLIC_SITE_URL ||
    "https://delmar-eta.vercel.app",
)
  .trim()
  .replace(/\/+$/, "");

const expectedBuildId = String(process.env.EXPECTED_BUILD_ID || "").trim();
const outPath = process.env.POST_DEPLOY_OUT || "";
const isHttpsTarget = baseUrl.startsWith("https://");

const checks = [];
const errors = [];

function record(name, ok, detail = "") {
  checks.push({ name, ok: Boolean(ok), detail });
  if (!ok) {
    errors.push({ name, detail });
    console.error(`[FAIL] ${name}: ${detail}`);
  }
}

async function request(pathname, options = {}) {
  const target = baseUrl + pathname;
  const res = await fetch(target, {
    redirect: "follow",
    ...options,
    signal: AbortSignal.timeout(20000),
  });
  const buf = Buffer.from(await res.arrayBuffer());
  return {
    status: res.status,
    headers: Object.fromEntries(res.headers.entries()),
    text: () => buf.toString("utf8"),
    bytes: buf,
  };
}

// 1. Portada disponible, metadatos SEO, JSON-LD, catálogo embebido y cabeceras HTTP
const home = await request("/");
const homeHtml = home.text();
record("1. Portada HTTP 200", home.status === 200, `status=${home.status}`);
record(
  "2. Identidad y canonical en portada",
  homeHtml.includes("Del Mar Artesanías") &&
    homeHtml.includes(`<link rel="canonical" href="`),
  "Falta identidad o enlace canonical en /",
);

if (isHttpsTarget) {
  for (const header of [
    "strict-transport-security",
    "x-content-type-options",
    "x-frame-options",
    "referrer-policy",
    "permissions-policy",
    "cross-origin-opener-policy",
    "content-security-policy",
  ]) {
    record(
      `Cabecera de seguridad ${header}`,
      Boolean(home.headers[header]),
      home.headers[header] || "ausente",
    );
  }
}

let embeddedItems = [];
let analyticsCfg = null;
try {
  const itemsMatch = /<script type="application\/json" id="items">([\s\S]*?)<\/script>/.exec(homeHtml);
  embeddedItems = JSON.parse(itemsMatch?.[1] || "[]");
  const cfgMatch = /<script type="application\/json" id="analytics-cfg">([\s\S]*?)<\/script>/.exec(homeHtml);
  analyticsCfg = JSON.parse(cfgMatch?.[1] || "null");
} catch (err) {
  record("JSON embebido válido en portada", false, String(err));
}

record(
  "3. Información esencial del catálogo presente",
  Array.isArray(embeddedItems) &&
    embeddedItems.length >= 1 &&
    embeddedItems.every((it) => it.id && it.title && Number(it.effective_price ?? it.price) >= 1000),
  `piezas=${embeddedItems.length}`,
);

record(
  "4. Sin secretos ni rutas admin en HTML público",
  !homeHtml.includes("sb_secret_") &&
    !homeHtml.includes("SUPABASE_SERVICE_ROLE_KEY") &&
    !homeHtml.includes("/#/admin") &&
    Boolean(analyticsCfg?.url?.includes("supabase.co")),
  "Verificación de aislamiento de credenciales públicas",
);

// 2. Catálogo disponible
const catalog = await request("/catalogo/");
const catalogHtml = catalog.text();
record(
  "5. Catálogo /catalogo/ HTTP 200",
  catalog.status === 200 && catalogHtml.includes("CollectionPage"),
  `status=${catalog.status}`,
);

for (const catPath of ["/catalogo/mochilas/", "/catalogo/bolsos/"]) {
  const catPage = await request(catPath);
  const catHtml = catPage.text();
  record(
    `5b. Categoría ${catPath} HTTP 200`,
    catPage.status === 200 &&
      catHtml.includes("CollectionPage") &&
      catHtml.includes("BreadcrumbList"),
    `status=${catPage.status}`,
  );
}

// 3. Ficha de un producto real + enlace comercial WhatsApp sin enviar mensajes
const sampleProduct = embeddedItems[0];
if (sampleProduct?.path) {
  const prod = await request(sampleProduct.path);
  const prodHtml = prod.text();
  record(
    `6. Ficha de producto ${sampleProduct.path} HTTP 200`,
    prod.status === 200 &&
      prodHtml.includes('"@type":"Product"') &&
      prodHtml.includes('"@type":"Offer"'),
    `status=${prod.status}`,
  );
  record(
    "7. Enlace comercial de consulta WhatsApp válido",
    prodHtml.includes("https://wa.me/57") && prodHtml.includes("COP"),
    "Enlace wa.me verificado en modo solo lectura",
  );
} else {
  record("6. Ficha de producto disponible", false, "Catálogo vacío");
}

// 4. Rutas ausentes y ausencia permanente de /admin -> HTTP 404 con plantilla 404
const missingPage = await request("/ruta-inexistente-smoke-test-404");
record(
  "8. Ruta inexistente devuelve HTTP 404 controlado",
  missingPage.status === 404 &&
    missingPage.text().includes("No encontramos esta página"),
  `status=${missingPage.status}`,
);

const adminRoute = await request("/admin");
record(
  "9. Ruta /admin erradicada (HTTP 404)",
  adminRoute.status === 404,
  `status=${adminRoute.status}`,
);

// 5. Sitemap, robots.txt y build.txt
const sitemap = await request("/sitemap.xml");
const sitemapXml = sitemap.text();
record(
  "10. Sitemap XML válido",
  sitemap.status === 200 &&
    sitemapXml.includes("<urlset") &&
    sitemapXml.includes("/catalogo/"),
  `status=${sitemap.status}`,
);

const robots = await request("/robots.txt");
const robotsTxt = robots.text();
record(
  "11. Robots.txt válido",
  robots.status === 200 &&
    robotsTxt.includes("Allow: /") &&
    robotsTxt.includes("Sitemap:"),
  `status=${robots.status}`,
);

const buildRes = await request("/build.txt");
const buildId = buildRes.text().trim();
record(
  "12. Identificador /build.txt válido",
  buildRes.status === 200 &&
    /^[0-9a-f]{12}$/.test(buildId) &&
    (!expectedBuildId || buildId === expectedBuildId),
  `build=${buildId}${expectedBuildId ? ` expected=${expectedBuildId}` : ""}`,
);

// 6. Recursos CSS, JS, fuente WOFF2, imagen WebP y rango de bytes MP4
const css = await request("/site.css");
const js = await request("/site.js");
const jsText = js.text();
record(
  "13. Recursos /site.css y /site.js disponibles y limpios",
  css.status === 200 &&
    css.bytes.length > 1000 &&
    js.status === 200 &&
    js.bytes.length > 1000 &&
    !jsText.includes("/#/admin") &&
    !jsText.includes("sb_secret_"),
  `css=${css.bytes.length}B js=${js.bytes.length}B`,
);

const font = await request("/inter.woff2");
const heroImg = await request("/img/atardecer-escritorio.webp");
const heroVideo = await request("/video/atardecer-escritorio.mp4", {
  headers: { Range: "bytes=0-1023" },
});
record(
  "14. Fuente WOFF2, portada WebP y streaming parcial MP4 (206/200)",
  font.status === 200 &&
    font.bytes.length > 5000 &&
    heroImg.status === 200 &&
    heroImg.bytes.length > 1000 &&
    (heroVideo.status === 206 || heroVideo.status === 200) &&
    heroVideo.bytes.length >= 1024,
  `font=${font.status} img=${heroImg.status} video=${heroVideo.status} (${heroVideo.bytes.length}B)`,
);

const report = {
  timestamp: new Date().toISOString(),
  target: baseUrl,
  buildId,
  totalChecks: checks.length,
  passed: checks.filter((c) => c.ok).length,
  failed: errors.length,
  ok: errors.length === 0,
  checks,
};

if (outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + "\n");
}

console.log(
  JSON.stringify(
    {
      ok: report.ok,
      target: report.target,
      buildId: report.buildId,
      passed: `${report.passed}/${report.totalChecks}`,
      errors,
    },
    null,
    2,
  ),
);

if (!report.ok) process.exitCode = 1;
