import { cover } from "./portada.mjs";
import { asset } from "../herramientas/activos.mjs";
import { money, products, general, social, chat, domain, effectivePrice } from "./catalogo.mjs";
import sizes from "../herramientas/medidas.json" with { type: "json" };
export const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const paths = {
  arrow: "M3 12h18m-7-7 7 7-7 7",
  next: "M9 5l7 7-7 7",
  close: "M5 5l14 14M5 19 19 5",
  play: "M8 5l11 7-11 7V5Z",
  pause: "M9 5v14m6-14v14",
  up: "M5 19 19 5M5 5h14v14",
  menu: "M3 8.5h18M3 15.5h18",
  search: "M18.3 10.6a7.8 7.8 0 1 1-15.6 0 7.8 7.8 0 1 1 15.6 0Zm-2 5.6 5 5",
  bag: "M6 8h12l1 12H5L6 8Zm3 0V6a3 3 0 0 1 6 0v2",
  plus: "M5 12h14M12 5v14",
  zoom: "M17.8 10.2a7.6 7.6 0 1 1-15.2 0 7.6 7.6 0 1 1 15.2 0Zm-2.1 5.5 5.6 5.6M7 10h6m-3-3v6",
  share: "M12 15V2M7 7l5-5 5 5M5 10H3v11h18V10h-2",
  whatsapp: "M4 17.2A9.6 9.6 0 1 1 7 20.3L2 22l2-4.8Z",
  soundon: "M11 5 6 9H2v6h4l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7m2.8-9.8a9 9 0 0 1 0 12.6",
  soundoff: "M11 5 6 9H2v6h4l5 4V5Zm11 4-6 6m0-6 6 6",
  facebook: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z",
  instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm5 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01",
};
export const icon = (name, cls = "") => {
  if (name === "facebook") {
    return `<svg class="icon ${cls}" aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V7.05c0-1.05.29-1.73 1.76-1.73Z"/></svg>`;
  }
  return `<svg class="icon ${cls}" aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="${name === "instagram" || name === "whatsapp" ? "1.9" : "1.65"}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/>${name === "whatsapp" ? '<path fill="currentColor" stroke="none" d="M8 6.8q.4-.3 1.2-.2c.4 0 .6.4.7.8l.9 2q.1.5-.3.9l-.7.8c-.1.3.4 1.1 1.5 2.1q1.3 1.2 2.2 1.4l1.1-1.3c.2-.2.5-.2.8 0l2.1 1q.5.2.3 1.2c-.3 1.1-1.7 2.3-3.5 1.9-3.7-1-7-4.2-7.6-7.3C6.4 8.5 7.1 7.4 8 6.8Z"/>' : ""}</svg>`;
};
export const mark = `<svg xmlns="http://www.w3.org/2000/svg" class="mark" viewBox="0 0 76 60" width="76" height="60" aria-hidden="true">
<path fill="#ffae22" d="M19 32C17 10 55 3 56 31Q47 28 38 32T19 32Z"/>
<path fill="none" stroke="#ec8d05" stroke-width="2.8" stroke-linecap="round" d="M37 2l.5 6M25 5l2 5M14 12l5 5M8 24l7 1M49 5l-2 5M60 12l-5 5M67 22l-7 3"/>
<path fill="#0097a4" d="M2 37Q15 28 29 34C41 39 44 26 58 29Q69 30 74 39C59 28 52 49 34 41Q14 32 2 37Z"/>
<path fill="currentColor" d="M1 44C22 34 26 52 45 44Q64 34 75 42C63 39 52 56 33 50Q11 42 1 44ZM12 51C26 48 33 61 58 51Q41 64 25 55Z"/>
</svg>`;
const weave = `<svg class="weave" aria-hidden="true" width="52" height="18" viewBox="0 0 52 18" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 9h8l6-6 6 6-6 6-6-6m10 0 7-7 7 7-7 7-7-7m12 0 6-6 6 6-6 6-6-6m12 0h8"/><path d="m23 9 3-3 3 3-3 3Z" fill="currentColor"/></svg>`;
const logo = `<a class="logo" href="/" title="Inicio">${mark}<span>Del Mar <small>ARTESANÍAS</small></span></a>`;
const navigation = [
  ["/catalogo/", "Colección"],
  ["/#historia", "Nuestra historia"],
  ["/#lo-mejor", "Lo mejor"],
];
const nav = (page) =>
  navigation
    .map(
      ([url, label]) =>
        `<a href="${url}"${page === url || (page.startsWith("/catalogo/") && url === "/catalogo/") ? ' aria-current="page"' : ""}>${label}</a>`,
    )
    .join("");
const contact = `<a class="pill contact" href="${general}" rel="noopener noreferrer">${icon("whatsapp")} WhatsApp</a>`;
const control = (key, label, attrs = "", cls = "") =>
  `<button type="button" class="control ${cls}" aria-label="${label}" ${attrs}>${icon(key)}</button>`;
const save = (p, selectedView = false) =>
  control(
    "bag",
    "Agregar a la bolsa " + p.title,
    `data-save="${p.id}" aria-pressed="false"${selectedView ? ` data-view="${p.galleryOrder[0]}"` : ""}`,
    "save js",
  );
const src = (key, w) => asset(`/img/${key}-${w}.webp`);
export const maxSrc = (key) => src(key, sizes[key].sizes.at(-1));
const srcset = (key) =>
  sizes[key].sizes.map((w) => src(key, w) + " " + w + "w").join(", ");
const img = (key, alt, layout, priority = false) =>
  `<img width="${sizes[key].width}" height="${sizes[key].height}" src="${maxSrc(key)}" srcset="${srcset(key)}" sizes="${layout}" alt="${escape(alt)}"${priority === true ? ' fetchpriority="high"' : priority === "eager" ? "" : ' loading="lazy"'}>`;
const editorialImg = (id, alt) => {
  const wideKey = "selfie-wide-" + id;
  const mobileTag = img("selfie-" + id, alt, "100vw");
  if (!sizes[wideKey]) return mobileTag;
  return `<picture><source media="(min-width: 711px)" srcset="${srcset(wideKey)}" sizes="100vw">${mobileTag}</picture>`;
};
const storyImg = (alt) =>
  `<picture class="quote-photo"><source media="(max-aspect-ratio: 19/20)" srcset="${srcset("historia-movil")}" sizes="100vw" width="${sizes["historia-movil"].width}" height="${sizes["historia-movil"].height}">${img("historia-wide", alt, "(max-aspect-ratio: 16/9) 178vh, 100vw")}</picture>`;
export function header(page) {
  return `<a href="#principal" class="skip">Saltar al contenido</a><header><div class="wrap bar">
${logo}
<nav aria-label="Principal">${nav(page)}</nav>
<div class="tools"><button class="control js" type="button" data-dialog="bolsa" aria-label="Mi bolsa">${icon("bag")}<span class="badge" hidden></span></button>${control("menu", "Abrir menú", 'data-dialog="menu"', "mobile js")}${contact}</div>
</div></header>`;
}
const closer = control("close", "Cerrar", "data-close");
const search = (id, place) =>
  `<label class="search">${icon("search")}<input aria-label="${place}" id="${id}" name="q" type="search" autocomplete="off" placeholder="Buscar mochila, bolso, recuerdo…"></label>`;
function drawer(id, title, inner) {
  return `<dialog class="drawer" id="${id}" aria-labelledby="${id}-titulo"><div class="panel"><div class="row"><h2 id="${id}-titulo">${title}</h2>${closer}</div>${inner}</div></dialog>`;
}
export function footer(page) {
  const bagDrawer = drawer(
    "bolsa",
    "Mi bolsa",
    `<p role="status"></p><div class="list"></div><p class="bag-help" hidden>Abre una pieza de tu bolsa para consultar disponibilidad, medidas y envío por WhatsApp.</p><a href="/catalogo/" class="text-link">Ver toda la colección ${icon("arrow")}</a>`,
  );
  return `<footer id="contacto"><div class="wrap"><div class="footer-inner">
 <nav class="footer-nav" aria-label="Pie de página"><a href="/">Inicio</a>${nav(page)}<a href="/#preguntas">Preguntas frecuentes</a></nav>
 <div class="footer-follow">
  <p class="footer-heading">Síguenos</p>
  <div class="footer-social" role="group" aria-label="Redes sociales y contacto de Del Mar">
   <a class="social-link social-whatsapp" href="${general}" data-social="whatsapp" rel="noopener noreferrer" aria-label="WhatsApp de Del Mar Artesanías" title="WhatsApp">${icon("whatsapp")}</a>
   <a class="social-link social-facebook" href="${escape(social.facebook)}" data-social="facebook" rel="noopener noreferrer" aria-label="Facebook de Del Mar Artesanías" title="Facebook">${icon("facebook")}</a>
   <a class="social-link social-instagram" href="${escape(social.instagram)}" data-social="instagram" rel="noopener noreferrer" aria-label="Instagram de Del Mar Artesanías" title="Instagram">${icon("instagram")}</a>
  </div>
 </div>
 <div class="footer-address">
  <p class="footer-heading">Visítanos</p>
  <p class="footer-origin">Barrio Tierra Baja<br>Dibulla, La Guajira<br>(PREGUNTA EN PAN DE VIDA)<span class="footer-hours"><br>Atención coordinada por WhatsApp</span></p>
  <a class="footer-map" href="https://www.google.com/maps/search/?api=1&query=11.27381%2C-73.31187" rel="noopener noreferrer">Cómo llegar ${icon("up")}</a>
 </div>
</div>
<div class="row fine"><span>© Del Mar Artesanías</span><span class="footer-sub">Envíos a todo el país</span><a href="#inicio">Volver arriba ${icon("arrow", "north")}</a></div>
<div class="footer-wordmark" data-wordmark aria-hidden="true">${mark}<span class="wordmark-text">${[..."DEL MAR"]
    .map((ch, idx) =>
      ch === " "
        ? `<span class="wordmark-space">&nbsp;</span>`
        : `<span class="wordmark-mask"><span class="wordmark-char" style="--char-i:${idx};--char-offset:${idx - 3}">${ch}</span></span>`,
    )
    .join("")}</span></div></div></footer>
 ${drawer("menu", "Menú", `<nav aria-label="Menú móvil"><a href="/">Inicio</a><a href="/#coleccion">Categorías</a>${nav(page)}<a href="/#preguntas">Preguntas frecuentes</a></nav>${contact}`)}
 ${bagDrawer}<div class="notice" role="status"></div>`;
}
const badgeText = (p) => {
  const eff = effectivePrice(p);
  if (eff.activeOffer) return `Oferta -${eff.discountPercent}%`;
  if (p.status === "ultima_unidad") return "Última unidad";
  if (p.status === "por_encargo" && p.lead_time_days)
    return `Por encargo · ${p.lead_time_days} días`;
  if (p.status === "agotado") return "Agotado";
  const labels = {
    oferta: "Oferta",
    nuevo: "Nuevo",
    edicion_especial: "Edición especial",
    ultima_pieza: "Última pieza",
  };
  return p.badge ? labels[p.badge] || "" : "";
};
const priceMarkup = (p, tag = "span") => {
  const eff = effectivePrice(p);
  if (!eff.activeOffer) return `<${tag} class="price">${money(p.price)}</${tag}>`;
  return `<${tag} class="price-row"><del class="price-old"><span class="sr-only">Antes </span>${money(p.price)}</del> <span class="price">${money(eff.currentPrice)}</span></${tag}>`;
};
function cards(items, level = "h3", activeCategory = "Todas") {
  const layout = level === "h2"
    ? "(max-width: 19.9rem) 90vw, (max-width: 48rem) 45vw, (max-width: 63rem) 31vw, min(23vw, 23.5rem)"
    : "(max-width: 20rem) 90vw, (max-width: 63rem) 46vw, min(23vw, 23.5rem)";
  let visibleIndex = 0;
  return `<div class="grid">${items.map((p) => {
    const isHidden =
      activeCategory !== "Todas" &&
      (activeCategory === "Ofertas"
        ? !effectivePrice(p).activeOffer
        : p.category !== activeCategory);
    const visIdx = isHidden ? -1 : visibleIndex++;
    const priority =
      level === "h2" && !isHidden
        ? visIdx < 2
          ? true
          : activeCategory !== "Todas"
            ? "eager"
            : false
        : false;
    const n = p.galleryOrder[0];
    const b = badgeText(p);
    return `<article class="card" data-id="${escape(p.id)}"${isHidden ? " hidden" : ""}><a href="${escape(p.path)}"><div class="tile">${img(p.id + "-" + n, p.views[n - 1], layout, priority)}</div>${b ? `<span class="state-pill">${escape(b)}</span>` : ""}<${level}>${escape(p.title)}</${level}>${priceMarkup(p, "span")}</a>${save(p)}</article>`;
  }).join("")}</div>`;
}
const arrows = (label) =>
  [-1, 1]
    .map((dir) =>
      control(
        "arrow",
        label + (dir === 1 ? " siguiente" : " anterior"),
        'data-dir="' + dir + '"',
        "round " + (dir === 1 ? "" : "prev"),
      ),
    )
    .join("");
const more = `<a class="text-link" href="/catalogo/">Ver toda la colección ${icon("arrow")}</a>`;
export const home = () => cover({ img, editorialImg, storyImg, icon, arrows, cards, escape });
export function collection(opts = {}) {
  const {
    heading = "La colección",
    intro = "Artesanías hechas a mano en La Guajira. Precios en pesos colombianos.",
    activeCategory = "Todas",
  } = opts;
  const hasOffers = products.some((p) => effectivePrice(p).activeOffer);
  const categories = [
    "Todas",
    ...(hasOffers ? ["Ofertas"] : []),
    ...new Set(products.map((p) => p.category)),
  ];
  return `<section class="wrap catalog"><h1>${escape(heading)}</h1><p>${escape(intro)}</p>
<div class="filters js"><div class="tabs" role="group" aria-label="Categoría">${categories.map((category) => `<button type="button" aria-pressed="${category === activeCategory}" data-category="${escape(category)}">${escape(category)}</button>`).join("")}</div>
${search("filter", "Buscar piezas")}</div>
<div class="row results js"><span role="status"></span><button class="reset" type="button" hidden>Quitar filtros ${icon("close")}</button></div>
${cards(products, "h2", activeCategory)}</section>`;
}
export function piece(p) {
  const variants = p.views.length > 1;
  const gallery = p.galleryOrder.map((n) => ({ n, view: p.views[n - 1] }));
  const main = gallery[0];
  const eff = effectivePrice(p);
  const statusNote =
    p.status === "por_encargo" && p.lead_time_days
      ? ` (Por encargo: ${p.lead_time_days} días)`
      : p.status === "agotado"
        ? " (Agotado)"
        : "";
  const message = chat(
    `Hola, Del Mar Artesanías. Me interesa ${p.name} (${money(eff.currentPrice)})${statusNote}. Foto 1 · ${main.view}. ${domain}${p.path} ¿Me confirman las medidas, la disponibilidad y las opciones de envío?`,
  );
  const b = badgeText(p);
  return `<div class="wrap detail"><a href="/catalogo/" class="back">${icon("arrow", "prev")} Colección</a>
<div class="product">
<div class="gallery"><div class="stage">
${gallery.map(({ n, view }, i) => `<a href="${maxSrc(p.id + "-" + n)}" class="photo" ${i ? "hidden" : ""} aria-label="Ampliar foto ${i + 1}, ${escape(view)}">${img(p.id + "-" + n, view, "(max-width: 48rem) 92vw, (max-width: 63rem) 45vw, (max-width: 71rem) 43vw, min(42vw, 44rem)", !i)}<span>${icon("zoom")}</span></a>`).join("")}
${p.views.length > 1 ? arrows("Foto") : ""}</div>
${gallery.length > 1 ? `<div class="thumbs" role="group" aria-label="${variants ? "Elegir diseño para consultar" : "Imágenes de la pieza"}">${gallery.map(({ n, view }, i) => `<a href="${maxSrc(p.id + "-" + n)}" aria-label="Foto ${i + 1}, ${escape(view)}" aria-current="${!i}"><img src="${src(p.id + "-" + n, 176)}" alt="" width="58" height="68" fetchpriority="low"></a>`).join("")}</div>` : ""}
<p class="caption" aria-live="${variants ? "off" : "polite"}">${escape(main.view)}</p></div>
<div class="info"><p class="location">${weave} ${escape(p.category)}</p>
${b ? `<span class="state-pill">${escape(b)}</span>` : ""}
<h1>${escape(p.title)}</h1>${priceMarkup(p, "p")}

${variants ? `<span class="choice-label" aria-live="polite" aria-atomic="true">Tu selección <strong>${escape(main.view)}</strong></span>` : ""}
<div class="order"><a href="${escape(message)}" class="pill" rel="noopener noreferrer">${icon("whatsapp")} Consultar por WhatsApp</a>${save(p, true)}</div>
<p class="note">Confirma las medidas, la disponibilidad y el envío con Del Mar en Dibulla, La Guajira.</p>
<p>${escape(p.desc)}</p><p>${escape(p.detail)}</p>
<button type="button" class="share js">${icon("share")} Compartir pieza</button>
${p.id === "mini-mochila-artesanal-lujo-bordado-floral-perlas" ? `<a href="${maxSrc(p.id + "-" + main.n)}" class="text-link" data-embroidery>Ver detalles del bordado</a>` : ""}</div></div>
<div class="row heading"><h2>Otras piezas</h2>${more}</div>${cards(
    products
      .filter((item) => item !== p)
      .sort(
        (a, b) =>
          Number(b.category === p.category) - Number(a.category === p.category),
      )
      .slice(0, 4),
  )}</div>
<dialog id="zoom" aria-label="Foto ampliada">${closer}<div class="zoom-scroll"><button type="button" aria-label="Cambiar nivel de ampliación" aria-pressed="false"><img src="${src(p.id + "-" + main.n, 176)}" alt="${escape(main.view)}"></button></div>${p.views.length > 1 ? arrows("Foto") : ""}</dialog>`;
}
