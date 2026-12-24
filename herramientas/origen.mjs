import fallback from "./origen.json" with { type: "json" };

const cleanUrl = (value) => String(value || "").trim().replace(/\/+$/, "");

const url = cleanUrl(
  process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    fallback.url,
);

const apikey = String(
  process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    fallback.apikey ||
    "",
).trim();

const siteUrl = cleanUrl(
  process.env.PUBLIC_SITE_URL || "https://delmar-eta.vercel.app",
);

if (!url || !apikey) {
  throw new Error(
    "Configuración de origen incompleta: define SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY.",
  );
}

export const origin = { url, apikey, siteUrl };
export default origin;
