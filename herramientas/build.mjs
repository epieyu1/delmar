import fs from "node:fs";
import { createHash } from "node:crypto";
import {
  escape,
  home,
  header,
  footer,
  piece,
  collection,
  mark,
  maxSrc,
} from "../src/ui.mjs";
import { domain, products, phone, money, faq, effectivePrice } from "../src/catalogo.mjs";
import origin from "./origen.mjs";
import { asset } from "./activos.mjs";
fs.mkdirSync("dist", { recursive: true });
for (const entry of fs.readdirSync("dist")) {
  if (entry !== "img" && entry !== "video") {
    fs.rmSync("dist/" + entry, { recursive: true, force: true });
  }
}
const prodHost = new URL(domain).hostname;
const write = (path, content) => {
  const target = "dist" + path;
  fs.mkdirSync(target.slice(0, target.lastIndexOf("/")), { recursive: true });
  fs.writeFileSync(target, content);
};
const hash = createHash("sha256");
for (const file of ["site.css", "site.js"]) {
  const content = fs.readFileSync("src/" + file);
  hash.update(content);
  write("/" + file, content);
}
for (const [pkg, file, name] of [
  ["@fontsource-variable/inter", "inter-latin-wght-normal", "inter"],
]) {
  const dir = "node_modules/" + pkg;
  write(
    "/" + name + ".woff2",
    fs.readFileSync(dir + "/files/" + file + ".woff2"),
  );
  write("/" + name + "-LICENSE.txt", fs.readFileSync(dir + "/LICENSE"));
}
write("/sol.svg", mark.replace("currentColor", "#003f57"));
const pages = ["/", "/catalogo/", ...products.map((p) => p.path)];
const brand = "Del Mar Artesanías";
const org = {
  "@type": "Organization",
  "@id": domain + "/#marca",
  name: brand,
  url: domain + "/",
  telephone: "+" + phone,
  logo: domain + "/sol.svg",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Dibulla",
    addressRegion: "La Guajira",
    addressCountry: "CO",
  },
};
const all = products.map((p) => {
  const eff = effectivePrice(p);
  return {
    title: p.title,
    category: p.category,
    price: p.price,
    effective_price: eff.currentPrice,
    active_offer: eff.activeOffer,
    status: p.status,
    lead_time_days: p.lead_time_days,
    id: p.id,
    desc: p.desc,
    views: p.views,
    thumbnails: p.views.map((_, i) => asset(`/img/${p.id}-${i + 1}-176.webp`)),
    galleryOrder: p.galleryOrder,
    path: p.path,
    name: p.name,
  };
});
function page(
  path,
  title,
  desc,
  body,
  entities,
  photo = products[0].id + "-1",
  index = true,
) {
  const canonical = domain + path;
  const image = domain + maxSrc(photo);
  const data = {
    "@context": "https://schema.org",
    "@graph": [org, ...entities],
  };
  const markup = `<!DOCTYPE html>
<html lang="es-CO"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(desc)}">
${index ? `<link rel="canonical" href="${canonical}">` : '<meta name="robots" content="noindex">'}
<link rel="icon" href="/sol.svg" type="image/svg+xml">
<meta name="theme-color" content="#d8f1f4">
<meta property="og:type" content="website"><meta property="og:locale" content="es_CO">
<meta property="og:site_name" content="${brand}"><meta property="og:title" content="${escape(title)}">
<meta property="og:url" content="${canonical}"><meta property="og:description" content="${escape(desc)}">
<meta property="og:image" content="${image}"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset("/site.css")}">
<noscript><style>.js,.stage .control{display:none!important}</style></noscript>
<script type="application/ld+json">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>
<script type="application/json" id="items">${JSON.stringify(all).replaceAll("<", "\\u003c")}</script>
<script type="application/json" id="analytics-cfg">${JSON.stringify({ url: origin.url, apikey: origin.apikey, host: prodHost }).replaceAll("<", "\\u003c")}</script>
<script src="${asset("/site.js")}" defer></script></head>
<body id="inicio" class="${path === "/" ? "portada" : "interior"}">${header(path)}<main id="principal">${body}</main>${footer(path)}</body></html>`;
  hash.update(markup);
  write(path === "/404.html" ? path : path + "index.html", markup);
}
const list = (items) => ({
  "@type": "ItemList",
  itemListElement: items.map(({ path, title }, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: domain + path,
    name: title,
  })),
});
page(
  "/",
  "Del Mar Artesanías | Tejidos Wayúu de Dibulla, La Guajira",
  "Conoce la historia de Del Mar en Dibulla y descubre mochilas, bolsos y accesorios Wayúu hechos a mano en La Guajira. Consulta precios y pedidos por WhatsApp.",
  home(),
  [
    {
      "@type": "WebSite",
      url: domain + "/",
      name: brand,
      inLanguage: "es-CO",
      publisher: { "@id": org["@id"] },
    },
    {
      "@type": "FAQPage",
      mainEntity: faq.map(([name, text]) => ({
        "@type": "Question",
        name,
        acceptedAnswer: { "@type": "Answer", text },
      })),
    },
  ],
);
page(
  "/catalogo/",
  "Colección de artesanías Wayúu | " + brand,
  "Explora mochilas, bolsos, llaveros y sombreros artesanales de La Guajira. Compara sus precios en pesos colombianos y consulta cada pieza por WhatsApp.",
  collection(),
  [
    {
      "@type": "CollectionPage",
      url: domain + "/catalogo/",
      name: "La colección",
      mainEntity: list(products),
    },
  ],
);
for (const p of products) {
  const url = domain + p.path;
  const eff = effectivePrice(p);
  const availability =
    p.status === "agotado"
      ? "https://schema.org/OutOfStock"
      : p.status === "por_encargo"
        ? "https://schema.org/MadeToOrder"
        : p.status === "ultima_unidad"
          ? "https://schema.org/LimitedAvailability"
          : "https://schema.org/InStock";
  const offerSchema = {
    "@type": "Offer",
    url,
    priceCurrency: "COP",
    price: eff.currentPrice,
    availability,
    seller: { "@id": org["@id"] },
  };
  if (eff.activeOffer && p.sale_ends_at) {
    offerSchema.priceValidUntil = p.sale_ends_at.slice(0, 10);
  }
  page(
    p.path,
    p.title + " | " + brand,
    p.desc + " " + money(eff.currentPrice) + ". Consulta en Dibulla, La Guajira.",
    piece(p),
    [
      {
        "@type": "Product",
        name: p.title,
        alternateName: p.name,
        sku: p.id,
        description: p.desc,
        image: p.galleryOrder.map((n) => domain + maxSrc(p.id + "-" + n)),
        category: p.category,
        brand: { "@id": org["@id"] },
        offers: offerSchema,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          ["Inicio", "/"],
          ["Colección", "/catalogo/"],
          [p.title, p.path],
        ].map(([name, path], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: domain + path,
        })),
      },
    ],
    p.id + "-" + p.galleryOrder[0],
  );
}
page(
  "/404.html",
  "Página no encontrada | " + brand,
  "Vuelve a la colección de Del Mar.",
  '<div class="wrap catalog"><h1>No encontramos esta página</h1><a class="pill" href="/catalogo/">Ir a la colección</a></div>',
  [],
  products[0].id + "-1",
  false,
);
write(
  "/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => "\n<url><loc>" + escape(domain + p) + "</loc></url>").join("")}\n</urlset>`,
);
write(
  "/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + domain + "/sitemap.xml\n",
);
write(
  "/llms.txt",
  `# ${brand}\n\n> Artesanías Wayúu de Dibulla, La Guajira, Colombia. Pedidos por WhatsApp al +${phone}. Medidas, existencias y envíos se confirman con la tienda.\n\n- [Nuestra historia](${domain}/#historia)\n- [Colección](${domain}/catalogo/)\n${products.map((p) => "- [" + p.title + "](" + domain + p.path + ")").join("\n")}\n`,
);
for (const directory of ["dist/img", "dist/video"])
  for (const path of fs.readdirSync(directory).sort())
    hash.update(fs.readFileSync(directory + "/" + path));
const id = hash.digest("hex").slice(0, 12);
write("/build.txt", id);
console.log("Del Mar", id, pages.length, "páginas y 404");
