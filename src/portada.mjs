import { asset } from "../herramientas/activos.mjs";
import sizes from "../herramientas/medidas.json" with { type: "json" };
import {
  products,
  slides,
  money,
  faq,
  general,
  chat,
  domain,
  effectivePrice,
  editorialSlides,
  activePromotions,
} from "./catalogo.mjs";

const filament = `<svg aria-hidden="true" viewBox="0 0 68 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 7C20 -5 48 18 59 5C63 0 52 1 57 6Q60 10 66 7"/></svg>`;

// En .cats-grid las tres fotos ocupan la columna completa hasta 60rem.
// Con object-fit: cover, una foto horizontal necesita cubrir también el alto.
function categorySizes(key) {
  const { width, height } = sizes[key];
  const required = (slot, ratio) =>
    Math.ceil(slot * Math.max(1, (width / height) * ratio) * 100) / 100;
  return `(max-width: 60rem) ${required(30, 1.05)}vw, ${required(6.2, 1.12)}rem`;
}

export function cover({ img, editorialImg, storyImg, icon, arrows, cards, escape }) {
  const stages = [0, 1, 2, -2, -1];
  const wa = (p) => {
    const eff = effectivePrice(p);
    return chat(
      `Hola, Del Mar Artesanías. Me interesa ${p.name} (${money(eff.currentPrice)}). ${domain}${p.path} ¿Me confirman las medidas, la disponibilidad y las opciones de envío?`,
    );
  };
  const frames = slides
    .map(
      (
        { pic, product: p },
        i,
      ) => {
        const eff = effectivePrice(p);
        const pos = stages[i % stages.length];
        return `<a class="frame" data-piece="${escape(pic)}" data-pos="${pos}" href="${escape(p.path)}" draggable="false" ${Math.abs(pos) > 1 ? "inert" : ""} aria-label="${i ? "Centrar" : "Ver"} ${escape(p.title)}" data-title="${escape(p.title)}" data-price="${escape(money(eff.currentPrice))}" data-wa="${escape(wa(p))}">
 ${img("pieza-" + pic, "Recreación de " + p.title, `(max-width: 710px) ${pic === "sombrero" ? 78 : 66}vw, (max-width: 2080px) 26vw, 541px`, !i)}
 </a>`;
      },
    )
    .join("");
  const p = slides[0].product;
  const promo = activePromotions[0];
  const promoBand = promo
    ? `<aside class="promo-strip" aria-label="Promoción vigente"><div class="wrap"><p><strong>${escape(promo.title)}:</strong> ${escape(promo.banner_text)}</p></div></aside>`
    : "";
  const videos = Object.fromEntries(
    ["movil", "tableta", "laptop", "escritorio"].flatMap((profile) =>
      ["webm", "mp4"].map((format) => {
        const file = profile + "." + format;
        return [file, asset("/video/atardecer-" + file)];
      }),
    ),
  );
  const hero = `${promoBand}<section aria-label="Piezas de Del Mar" aria-roledescription="carrusel" class="hero">
 <div class="landscape" aria-hidden="true"><picture>
  <source media="(max-width: 710px) and (max-aspect-ratio: 4/5)" srcset="${asset("/img/atardecer-movil.webp")}">
  <source media="(max-aspect-ratio: 6/5)" srcset="${asset("/img/atardecer-tableta.webp")}">
  <img src="${asset("/img/atardecer-escritorio.webp")}" srcset="${asset("/img/atardecer-laptop.webp")} 1440w, ${asset("/img/atardecer-escritorio.webp")} 1920w, ${asset("/img/atardecer-escritorio-2560.webp")} 2560w" sizes="100vw" width="1920" height="1080" alt="" fetchpriority="high">
 </picture><video class="landscape-video" data-files="${escape(JSON.stringify(videos))}" muted loop playsinline preload="none" tabindex="-1"></video></div>
 <div class="copy"><h1>Artesanías Wayúu</h1>
 <p class="lead">${filament}<span class="lead-copy"><span class="lead-accent">Hechas a mano</span> en La Guajira, Colombia</span>${filament}</p></div>
 <div class="scene"><div class="pieces">${frames}</div><div class="switch js">${arrows("Pieza")}</div></div>
 <div class="sand">
 <div aria-live="polite" aria-atomic="true"><a class="spot" href="${escape(p.path)}"><strong>${escape(p.title)}</strong><span>${escape(money(effectivePrice(p).currentPrice))}</span>${icon("up")}</a></div>
 <div class="hero-actions"><a href="${escape(wa(p))}" class="pill explore" rel="noopener noreferrer">${icon("whatsapp")} Pedir pieza</a></div></div>
 </section>`;
  const pickCat = (cat) => products.find((item) => item.category === cat) || products[0];
  const categories = [
    {
      title: "Mochilas",
      desc: "Tejidas a mano en La Guajira.",
      cta: "Ver mochilas",
      href: "/catalogo/mochilas/",
      photo: pickCat("Mochilas").id + "-1",
      alt: pickCat("Mochilas").views[0],
    },
    {
      title: "Bolsos",
      desc: "Diseños compactos con detalles únicos.",
      cta: "Ver bolsos",
      href: "/catalogo/bolsos/",
      photo: pickCat("Bolsos").id + "-1",
      alt: pickCat("Bolsos").views[0],
    },
    {
      title: "Sombreros",
      desc: "Guardas geométricas tejidas a mano.",
      cta: "Ver sombreros",
      href: "/catalogo/?tipo=Sombreros",
      photo: pickCat("Sombreros").id + "-1",
      alt: pickCat("Sombreros").views[0],
    },
  ];
  const bandCats = `<section id="coleccion" class="band-cats"><div class="wrap"><div class="cats-grid">${categories
    .map(
      (c) => `<a class="cat-card" href="${c.href}">
  <span class="cat-img">${img(c.photo, c.alt, categorySizes(c.photo))}</span>
  <span class="cat-copy"><strong>${c.title}</strong><small class="cat-desc">${c.desc}</small><span class="cat-cta"><span class="only-desktop">${c.cta}</span><span class="only-mobile">Ver</span> ${icon("arrow")}</span></span>
 </a>`,
    )
    .join("")}</div></div></section>`;
  const firstSelfie = editorialSlides[0]
    ? { ...editorialSlides[0].product, label: editorialSlides[0].label }
    : { ...products[0], label: products[0].title };
  const bandEditorial = `<section id="destacado" class="band-editorial" aria-label="Piezas destacadas en uso">
 <div class="editorial-media" aria-hidden="true">${editorialSlides
   .map(({ product: ep, label }, i) => {
     return `<figure class="editorial-slide" data-editorial-slide="${i}" data-active="${!i}" data-title="${escape(label)}" data-desc="${escape(ep.desc)}" data-href="${escape(ep.path)}">${editorialImg(ep.id, label + " en uso")}</figure>`;
   })
   .join("")}</div>
 <div class="wrap editorial-overlay">
  <div class="editorial-copy">
   <h2>${escape(firstSelfie.label)}</h2>
   <p>Edición especial tejida a mano.<span class="only-desktop"> ${escape(firstSelfie.desc)}</span></p>
   <a class="pill editorial-btn" href="${escape(firstSelfie.path)}">Ver pieza</a>
  </div>
 </div>
</section>`;
  const pillarIcons = {
    truck: "M1 4h14v10H1zm14 4h4l3 3v3h-7V8Zm-9 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm13 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
    hand: "M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2Z",
    chat: "M4 17.2A9.6 9.6 0 1 1 7 20.3L2 22l2-4.8Z",
  };
  const pillars = [
    ["truck", "Envío a todo el país", "Coordinado desde Dibulla"],
    ["hand", "Compra directa a artesanos", "Tejido a mano en La Guajira"],
    ["chat", "Compra segura", "Asesoría directa por WhatsApp"],
  ];
  const bandPillars = `<section class="band-pillars" aria-label="Compromisos de Del Mar"><div class="wrap"><div class="pillars-grid">${pillars
    .map(
      ([ic, title, desc]) => `<div class="pillar">
  <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${pillarIcons[ic]}"/></svg>
  <div><strong>${title}</strong><span class="only-desktop">${desc}</span></div>
 </div>`,
    )
    .join("")}</div></div></section>`;
  const featured = products.filter((item) => item.featured).slice(0, 4);
  const bestItems = featured.length ? featured : products.slice(0, 4);
  const bandBest = `<section id="lo-mejor" class="band-best"><div class="wrap">
 <div class="best-head"><h2>Lo mejor de Del Mar</h2><a class="text-link" href="/catalogo/">Ver todo ${icon("arrow")}</a></div>
 ${cards(bestItems, "h3")}
</div></section>`;
  const founderQuote = `<section id="historia" class="band-quote"><div class="quote-stage"><div class="quote-layout">
 <div class="quote-copy" data-story-copy>
  <div class="quote-title">
   <p class="quote-kicker">Nuestra historia</p>
   <h2 class="quote-reveal">El origen de Del&nbsp;Mar Artesanías</h2>
  </div>
 </div>
 <figure class="quote-media" data-story-media>
  ${storyImg("Fundadora de Del Mar Artesanías con sombrero frente al mar en Dibulla, La Guajira")}
  <figcaption class="quote-caption">
   <p class="quote-excerpt">Nacimos frente al mar de Dibulla, La Guajira, como un proyecto familiar cuyo nombre une el mar y el apellido de nuestras hijas, reuniendo piezas tejidas a mano por artesanos de la región.</p>
   <p class="quote-sig">Fundadora de Del Mar Artesanías · Dibulla, La Guajira</p>
  </figcaption>
 </figure>
</div></div></section>`;
  const questions = `<section id="preguntas"><div class="wrap questions"><div><h2>Preguntas frecuentes</h2><a class="text-link" href="${escape(general)}" rel="noopener noreferrer">${icon("whatsapp")} Hablar con Del Mar</a></div><div>${faq.map(([q, a]) => `<details><summary>${escape(q)}${icon("plus")}</summary><p>${escape(a)}</p></details>`).join("")}</div></div></section>`;
  return [hero, bandCats, bandEditorial, bandPillars, bandBest, founderQuote, questions].join("");
}
