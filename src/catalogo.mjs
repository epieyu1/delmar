import { readFileSync } from "node:fs";
import source from "../originales/catalogo.json" with { type: "json" };

let siteData = {};
try {
  siteData = JSON.parse(readFileSync("originales/sitio.json", "utf8"));
} catch {
  siteData = {};
}

const settings = siteData.site_settings || {};
export const lastPublishedDate = String(settings.last_published_at || "2026-12-23").slice(0, 10);
export const domain = (
  process.env.PUBLIC_SITE_URL || "https://delmar-eta.vercel.app"
).replace(/\/+$/, "");
const rawPhone = String(settings.whatsapp_phone || "573218368605").replace(/\D/g, "");
export const phone = /^\d{7,15}$/.test(rawPhone) ? rawPhone : "573218368605";
export const money = (value) => "$" + Number(value).toLocaleString("es-CO") + " COP";
export const chat = (message) =>
  "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
export const social = {
  facebook: "https://www.facebook.com/share/1ACEbqR4Zo/?mibextid=wwXIfr",
  instagram: "https://www.instagram.com/delmar.artesanias?dmpr=MTJhaXBraW83MGQ4Nw==",
};
export const general = chat(
  settings.whatsapp_default_greeting ||
    "Hola, Del Mar Artesanías. Me gustaría conocer más sobre sus piezas de Dibulla.",
);

export function effectivePrice(p, now = new Date()) {
  const sale = p.sale_price;
  if (sale === null || sale === undefined || sale >= p.price || sale < 1000) {
    return { activeOffer: false, currentPrice: p.price, discountPercent: 0 };
  }
  const t = now.getTime();
  if (p.sale_starts_at && t < new Date(p.sale_starts_at).getTime()) {
    return { activeOffer: false, currentPrice: p.price, discountPercent: 0 };
  }
  if (p.sale_ends_at && t > new Date(p.sale_ends_at).getTime()) {
    return { activeOffer: false, currentPrice: p.price, discountPercent: 0 };
  }
  const pct = Math.round(((p.price - sale) / p.price) * 100);
  return { activeOffer: true, currentPrice: sale, discountPercent: pct };
}

const sortedSource = [...source]
  .filter((item) => item.status !== "oculto" && item.status !== "borrador" && item.status !== "archivado")
  .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

export const products = sortedSource.map((item) => {
  const id = item.id;
  const title = item.title || item.card_name || item.name;
  const name = item.name || title;
  const desc = item.short_desc || "";
  const detail = item.craft_note || "";
  const photoFiles =
    Array.isArray(item.photoFiles) && item.photoFiles.length > 0
      ? item.photoFiles
      : (item.images || []).map((_, idx) => `${idx + 1}.jpeg`);
  const views =
    Array.isArray(item.views) && item.views.length === photoFiles.length
      ? item.views
      : photoFiles.map((_, idx) => `Vista ${idx + 1}`);
  const mainView =
    Number.isInteger(item.mainView) &&
    item.mainView >= 1 &&
    item.mainView <= views.length
      ? item.mainView
      : 1;

  if (!id || !/^[a-z0-9-]+$/.test(id) || !title || photoFiles.length === 0) {
    throw Error("Revisar ficha " + id);
  }

  const category = item.category === "Sombreros y Gorros" ? "Sombreros" : item.category;
  const details = Array.isArray(item.details) ? item.details : [];
  const detailsText = details
    .map((d) => `${d.label || ""} ${d.value || ""}`.trim())
    .filter(Boolean)
    .join(" ");
  const baseText = `${desc} ${detail} ${detailsText}`.toLowerCase();
  const extraKeywords = [];
  if (
    category === "Llaveros" ||
    id.includes("monedero") ||
    id.includes("porta-celular")
  ) {
    extraKeywords.push("recuerdo recuerdos souvenir souvenirs regalo regalos detalle");
  }
  if (id.includes("porta-celular") || /tel[eé]fono|celular/.test(baseText)) {
    extraKeywords.push("portacelular porta celular celular telefono");
  }
  if (id.includes("monedero")) {
    extraKeywords.push("tarjetero cosmetiquera estuche cartuchera");
  }
  if (category === "Mochilas") {
    extraKeywords.push("mochila mochilas wayuu guajira");
  }
  const keywords = [detail, detailsText, ...extraKeywords]
    .filter(Boolean)
    .join(" ")
    .trim();

  return {
    id,
    title,
    name,
    desc,
    detail,
    details,
    keywords,
    views,
    galleryOrder: [
      mainView,
      ...views.map((_, index) => index + 1).filter((n) => n !== mainView),
    ],
    photoFiles,
    category,
    price: item.price,
    sale_price: item.sale_price ?? null,
    sale_starts_at: item.sale_starts_at ?? null,
    sale_ends_at: item.sale_ends_at ?? null,
    is_special_offer: Boolean(item.is_special_offer),
    badge: item.badge ?? null,
    status: item.status,
    lead_time_days: item.lead_time_days ?? null,
    featured: Boolean(item.featured),
    editorial_selfie_path: item.editorial_selfie_path ?? null,
    editorial_label: item.editorial_label ?? null,
    path: "/piezas/" + id + "/",
  };
});

const byId = (id) => products.find((p) => p.id === id);

const rawSlides = Array.isArray(settings.hero_slides)
  ? settings.hero_slides
  : [
      { pic: "kanaas", product_id: "mochilon-wayuu-gran-capacidad-kanaas" },
      { pic: "floral", product_id: "mini-mochila-artesanal-lujo-bordado-floral-perlas" },
      { pic: "sombrero", product_id: "sombrero-tejido-artesanal-negro-dorado-motivos-geometricos" },
      { pic: "oliva", product_id: "mini-bucket-bag-artesanal-verde-oliva-beige" },
      { pic: "mano", product_id: "mini-mochila-de-mano-bucket-bag-artesanal" },
    ];

export const slides = rawSlides
  .map((s) => ({ pic: s.pic, product: byId(s.product_id) }))
  .filter((s) => Boolean(s.product));

if (slides.length === 0 && products.length > 0) {
  slides.push({ pic: "kanaas", product: products[0] });
}

const rawThreads = Array.isArray(settings.threads) ? settings.threads : [];
export const threads = rawThreads
  .map((t) => {
    const validItems = (t.items || [])
      .map((it) => {
        const idx = products.findIndex((p) => p.id === it.product_id);
        if (idx === -1) return null;
        const viewIndex = Math.min(it.view_index || 1, products[idx].views.length);
        return [idx, viewIndex, it.note];
      })
      .filter(Boolean);
    return validItems.length > 0 ? [t.name, t.hex, validItems] : null;
  })
  .filter(Boolean);

const baseFaq = Array.isArray(settings.faq)
  ? settings.faq.map((f) => [f.question, f.answer])
  : [
      [
        "¿Dónde nace Del Mar Artesanías?",
        "Del Mar nació en Dibulla, La Guajira, Colombia. Aquí reunimos mochilas, bolsos, sombreros y pequeños accesorios hechos a mano por artesanos de la región.",
      ],
    ];

const paymentFaq = [
  "¿Qué medios de pago aceptan y cómo recibo mi compra?",
  "Puedes pagar en efectivo en nuestra tienda de Dibulla o por transferencia bancaria, Nequi y Daviplata. Coordinamos entregas en Dibulla y envíos a todo el país directamente por WhatsApp al +57 321 836 8605.",
];

export const faq = baseFaq.some(([q]) => /medios?\s+de\s+pago/i.test(String(q)))
  ? baseFaq
  : [...baseFaq, paymentFaq];

export const editorialSlides = Array.isArray(siteData.editorial_slides)
  ? siteData.editorial_slides
      .map((s) => {
        const p = byId(s.product_id);
        return p ? { product: p, label: s.label || p.title } : null;
      })
      .filter(Boolean)
  : products
      .filter((p) => p.editorial_selfie_path)
      .map((p) => ({ product: p, label: p.editorial_label || p.title }));

export const activePromotions = (siteData.promotions || []).filter((promo) => {
  if (!promo.is_active) return false;
  const nowMs = Date.now();
  if (promo.starts_at && nowMs < new Date(promo.starts_at).getTime()) return false;
  if (promo.ends_at && nowMs > new Date(promo.ends_at).getTime()) return false;
  return true;
});
