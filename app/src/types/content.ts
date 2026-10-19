import type { Location, Product } from "@/types";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string;
  category: string;
  author: string;
  status: "draft" | "published";
  featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  image_url: string;
  badge: string;
  cta_label: string;
  cta_url: string;
  theme: "matcha" | "caramel" | "berry";
  active: boolean;
  priority: number;
  starts_at: string | null;
  ends_at: string | null;
  frequency: "session" | "daily" | "always";
  delay_seconds: number;
  created_at: string;
  updated_at: string;
}

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  category: Product["category"];
  description: string;
  long_description: string | null;
  price: number;
  image_url: string;
  color: string;
  tags: string[];
  origin: string | null;
  roast: Product["roast"] | null;
  notes: string[] | null;
  caffeine: Product["caffeine"] | null;
  temperature: Product["temperature"] | null;
  bestseller: boolean;
  new: boolean;
  vegan: boolean;
  active: boolean;
  updated_at: string;
}

export interface LocationRow {
  id: string;
  name: string;
  address: string;
  city: string;
  hours: Location["hours"];
  phone: string;
  whatsapp: string;
  map_url: string;
  image_url: string;
  features: string[];
  position: number;
  active: boolean;
}

export interface HeroContent {
  id: string;
  tagline: string;
  paragraph: string;
  cta_primary_label: string;
  cta_primary_href: string;
  cta_secondary_label: string;
  cta_secondary_href: string;
  badge_rating_value: string;
  badge_rating_source: string;
  badge_origin: string;
}

export interface GalleryImage {
  id: string;
  position: number;
  image_url: string;
  caption: string;
  active: boolean;
}

export interface TeamRow {
  id: string;
  position: number;
  name: string;
  role: string;
  bio: string;
  avatar_url: string;
  favorite: string | null;
  active: boolean;
}

export interface ContactMessage {
  id: string;
  nombre: string;
  email: string;
  asunto: string;
  mensaje: string;
  read: boolean;
  created_at: string;
}
