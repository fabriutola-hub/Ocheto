import type { Product } from "@/types";
import type { ProductRow, Promotion } from "@/types/content";

export const BLOG_CATEGORIES = [
  "Cultura cafetera",
  "Recetas",
  "Comunidad",
  "Novedades",
] as const;

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100)
    .replace(/-$/, "");
}

export function safeHref(value: string, fallback = "/menu") {
  const trimmed = value.trim();
  if (/[\u0000-\u0020\\]/.test(trimmed)) return fallback;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.protocol === "https:") return url.href;
  } catch {
    /* Relative links must start with /. */
  }
  return fallback;
}

const legacyAssets: Record<string, string> = {
  "vaso-cafe": "vaso-cafe.png",
  "vaso-verde": "vaso-verde.png",
  "vaso-rojo": "vaso-rojo.png",
  "cup-with-shadow": "cup-with-shadow.png",
  "drink-complete-v2": "drink-complete-v2.png",
  grain: "grain.png",
  wallaper_1: "wallaper_1.jpg",
  wallaper_2: "wallaper-2.jpg",
};

export function imageUrl(
  value: string | null | undefined,
  fallback = "/assets/tazas-alfajor.jpg",
) {
  if (!value) return fallback;
  const legacy = value.match(/^\/assets\/(.+)\.webp$/);
  if (legacy && legacyAssets[legacy[1]])
    return `/assets/${legacyAssets[legacy[1]]}`;
  return safeHref(value, fallback);
}

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    description: row.description,
    longDescription: row.long_description ?? undefined,
    price: row.price / 100,
    image: imageUrl(row.image_url),
    color: row.color,
    tags: row.tags,
    origin: row.origin ?? undefined,
    roast: row.roast ?? undefined,
    notes: row.notes ?? undefined,
    caffeine: row.caffeine ?? undefined,
    temperature: row.temperature ?? undefined,
    bestseller: row.bestseller,
    new: row.new,
    vegan: row.vegan,
  };
}

export function promotionStatus(promotion: Promotion, now = Date.now()) {
  if (!promotion.active) return "Pausada";
  if (promotion.ends_at && new Date(promotion.ends_at).getTime() <= now)
    return "Finalizada";
  if (promotion.starts_at && new Date(promotion.starts_at).getTime() > now)
    return "Programada";
  return "Activa";
}

export const formatDate = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("es-BO", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "America/La_Paz",
      }).format(new Date(value))
    : "Sin publicar";

export const readingMinutes = (content: string) =>
  Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200));

// The editor always uses the coffee shop's local time, independent of the device timezone.
export function toLaPazInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - 4 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 16);
}

export function fromLaPazInput(value: string) {
  return value ? new Date(`${value}:00-04:00`).toISOString() : null;
}

export function errorMessage(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    error.code === "23505"
  )
    return "Ese enlace ya está en uso. Elige otro nombre para el enlace.";
  if (error && typeof error === "object" && "message" in error)
    return String(error.message);
  return "No pudimos guardar los cambios. Inténtalo de nuevo.";
}
