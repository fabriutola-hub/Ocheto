import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { PRODUCTS, LOCATIONS, TEAM, GALLERY_IMAGES } from "@/data";
import type { Product, Location, TeamMember } from "@/types";
import type {
  BlogPost,
  Promotion,
  ProductRow,
  LocationRow,
  HeroContent,
  GalleryImage,
  TeamRow,
} from "@/types/content";
import { supabase } from "@/lib/supabase";
import { imageUrl, toProduct } from "@/lib/content";

export const DEFAULT_HERO: HeroContent = {
  id: "main",
  tagline: "El café que te define",
  paragraph:
    "En Ocheto valoramos los ingredientes de calidad, la dedicación en cada preparación y los pequeños detalles que hacen especial cada momento.",
  cta_primary_label: "Descubre el Menú",
  cta_primary_href: "/menu",
  cta_secondary_label: "Nuestra Tienda",
  cta_secondary_href: "/tienda",
  badge_rating_value: "4.9",
  badge_rating_source: "Google",
  badge_origin: "Origen local",
};

interface SiteContent {
  products: Product[];
  locations: Location[];
  team: TeamMember[];
  gallery: GalleryImage[];
  hero: HeroContent;
  featuredIds: string[];
  posts: BlogPost[];
  promotions: Promotion[];
  loading: boolean;
  error: boolean;
  refresh: () => Promise<void>;
}

const defaultGallery = GALLERY_IMAGES.map((image, position) => ({
  id: String(position),
  position,
  image_url: image,
  caption: [
    "Equipo Ocheto en la montaña",
    "Lleva Ocheto a donde vayas",
    "Tu pausa favorita",
    "Tazas con cariño",
    "El ritual del espresso",
    "Frappé de frutilla",
    "Te esperamos en nuestras tiendas",
    "Detrás de la barra",
  ][position],
  active: true,
}));
const initial = {
  products: PRODUCTS,
  locations: LOCATIONS,
  team: TEAM,
  gallery: defaultGallery,
  hero: DEFAULT_HERO,
  featuredIds: [],
  posts: [],
  promotions: [],
  loading: true,
  error: false,
};
const ContentContext = createContext<SiteContent>({
  ...initial,
  refresh: async () => {},
});

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Omit<SiteContent, "refresh">>(initial);
  const refresh = useCallback(async () => {
    if (!supabase) {
      setContent((current) => ({ ...current, loading: false, error: true }));
      return;
    }
    // PostgREST casts the special timestamp 'now' on the server.
    const now = "now";
    const results = await Promise.allSettled([
      supabase
        .from("products")
        .select("*")
        .eq("catalog_version", "current")
        .eq("active", true)
        .order("created_at"),
      supabase
        .from("locations")
        .select("*")
        .eq("active", true)
        .order("position"),
      supabase.from("hero_content").select("*").eq("id", "main").maybeSingle(),
      supabase
        .from("gallery_images")
        .select("*")
        .eq("active", true)
        .order("position"),
      supabase
        .from("team_members")
        .select("*")
        .eq("active", true)
        .order("position"),
      supabase
        .from("featured_products")
        .select("product_id")
        .eq("active", true)
        .order("position"),
      supabase
        .from("blog_posts")
        .select("*")
        .eq("status", "published")
        .lte("published_at", now)
        .order("published_at", { ascending: false })
        .limit(200),
      supabase
        .from("promotions")
        .select("*")
        .eq("active", true)
        .or(`starts_at.is.null,starts_at.lte.${now}`)
        .or(`ends_at.is.null,ends_at.gt.${now}`)
        .order("priority", { ascending: false })
        .order("created_at", { ascending: false }),
    ]);
    setContent((current) => {
      const next = {
        ...current,
        loading: false,
        error: results.some(
          (result) => result.status === "rejected" || result.value.error,
        ),
      };
      const [
        products,
        locations,
        hero,
        gallery,
        team,
        featured,
        posts,
        promotions,
      ] = results;
      if (products.status === "fulfilled" && !products.value.error)
        next.products = (products.value.data as ProductRow[]).map(toProduct);
      if (locations.status === "fulfilled" && !locations.value.error)
        next.locations = (locations.value.data as LocationRow[]).map((row) => ({
          ...row,
          mapUrl: row.map_url,
          image: imageUrl(row.image_url),
        }));
      if (hero.status === "fulfilled" && hero.value.data)
        next.hero = hero.value.data as HeroContent;
      if (gallery.status === "fulfilled" && !gallery.value.error)
        next.gallery = (gallery.value.data as GalleryImage[]).map((row) => ({
          ...row,
          image_url: imageUrl(row.image_url),
        }));
      if (team.status === "fulfilled" && !team.value.error)
        next.team = (team.value.data as TeamRow[]).map((row) => ({
          ...row,
          avatar: imageUrl(row.avatar_url),
          favorite: row.favorite ?? undefined,
        }));
      if (featured.status === "fulfilled" && !featured.value.error)
        next.featuredIds = featured.value.data.map(
          (row) => row.product_id as string,
        );
      if (posts.status === "fulfilled" && !posts.value.error)
        next.posts = posts.value.data as BlogPost[];
      if (promotions.status === "fulfilled" && !promotions.value.error)
        next.promotions = promotions.value.data as Promotion[];
      return next;
    });
  }, []);

  useEffect(() => {
    void refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(interval);
    };
  }, [refresh]);

  return (
    <ContentContext.Provider value={{ ...content, refresh }}>
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  return useContext(ContentContext);
}
