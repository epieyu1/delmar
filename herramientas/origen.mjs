import fallback from "./origen.json" with { type: "json" };

const cleanUrl = (value) => String(value || "").trim().replace(/\/+$/, "");

const requireEnv = process.env.REQUIRE_ENV_ORIGIN === "1";

const url = cleanUrl(
  process.env.SUPABASE_URL || (requireEnv ? "" : fallback.url),
);

const apikey = String(
  process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    (requireEnv ? "" : fallback.apikey) ||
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

if (!/^https:\/\/[a-z0-9.-]+$/i.test(url) || !/^https?:\/\/[a-z0-9.:-]+$/i.test(siteUrl)) {
  throw new Error("Configuración de origen inválida: SUPABASE_URL y PUBLIC_SITE_URL deben ser URLs válidas.");
}

if (
  apikey.startsWith("sb_secret_") ||
  apikey.includes("service_role") ||
  /[<>"'\s]/.test(apikey)
) {
  throw new Error(
    "Seguridad: SUPABASE_PUBLISHABLE_KEY no puede contener una llave secreta o service_role.",
  );
}

export const origin = { url, apikey, siteUrl };
export default origin;
