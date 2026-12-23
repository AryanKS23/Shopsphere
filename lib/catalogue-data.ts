import "server-only";

import { createClient } from "@/lib/supabase/server";

export type ProductCategory = {
  id: string;
  name: string;
  slug: string;
};

export type ProductOffer = {
  id: string;
  price: number;
  currency: string;
  inStock: boolean;
  checkedAt: string | null;
  productUrl: string | null;
  sellerName: string;
  sellerSlug: string | null;
};

export type CatalogueProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  description: string | null;
  specifications: Record<string, unknown>;
  imageUrl?: string;
  updatedAt: string | null;
  category: ProductCategory | null;
  offers: ProductOffer[];
  lowestOffers: ProductOffer[];
};

type RawProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  description: string | null;
  specifications: Record<string, unknown> | null;
  image_url: string | null;
  updated_at: string | null;
  categories: ProductCategory | ProductCategory[] | null;
  product_offers: Array<{
    id: string;
    price: number | string;
    currency: string;
    in_stock: boolean;
    checked_at: string | null;
    product_url: string | null;
    sellers: { name: string; slug: string } | { name: string; slug: string }[] | null;
  }>;
};

export type CatalogueResult = {
  configured: boolean;
  categories: ProductCategory[];
  products: CatalogueProduct[];
  error?: boolean;
  truncated?: boolean;
};

const CATALOGUE_LIMIT = 200;

function relationOne<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

function safeImageUrl(value: string | null) {
  if (!value) return undefined;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function safeSellerUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function sortOffers(offers: ProductOffer[]) {
  return [...offers].sort((a, b) => a.currency.localeCompare(b.currency) || a.price - b.price);
}

function findLowestByCurrency(offers: ProductOffer[]) {
  const lowest = new Map<string, ProductOffer>();
  for (const offer of offers) {
    if (!offer.inStock) continue;
    const current = lowest.get(offer.currency);
    if (!current || offer.price < current.price) lowest.set(offer.currency, offer);
  }
  return [...lowest.values()].sort((a, b) => a.currency.localeCompare(b.currency));
}

function mapProduct(row: RawProduct): CatalogueProduct {
  const offers = sortOffers((row.product_offers ?? []).map((offer) => {
    const seller = relationOne(offer.sellers);
    return {
      id: offer.id,
      price: Number(offer.price),
      currency: offer.currency,
      inStock: Boolean(offer.in_stock),
      checkedAt: offer.checked_at,
      productUrl: safeSellerUrl(offer.product_url),
      sellerName: seller?.name ?? "Seller",
      sellerSlug: seller?.slug ?? null,
    };
  }).filter((offer) => Number.isFinite(offer.price) && offer.price >= 0));

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    description: row.description,
    specifications: row.specifications ?? {},
    imageUrl: safeImageUrl(row.image_url),
    updatedAt: row.updated_at,
    category: relationOne(row.categories),
    offers,
    lowestOffers: findLowestByCurrency(offers),
  };
}

function hasSupabaseConfig() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  );
}

export async function getProductCategories(): Promise<{ configured: boolean; categories: ProductCategory[]; error?: boolean }> {
  if (!hasSupabaseConfig()) return { configured: false, categories: [] };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id,name,slug")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) return { configured: true, categories: [], error: true };
    return { configured: true, categories: (data ?? []) as ProductCategory[] };
  } catch {
    return { configured: true, categories: [], error: true };
  }
}

export async function getCatalogueProducts(options: {
  query?: string;
  categorySlug?: string;
}): Promise<CatalogueResult> {
  if (!hasSupabaseConfig()) return { configured: false, categories: [], products: [] };

  try {
    const supabase = await createClient();
    const categoriesResult = await supabase
      .from("categories")
      .select("id,name,slug")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (categoriesResult.error) return { configured: true, categories: [], products: [], error: true };
    const categories = (categoriesResult.data ?? []) as ProductCategory[];
    const categorySlug = options.categorySlug?.trim().slice(0, 80) ?? "";
    const selectedCategory = categorySlug ? categories.find((category) => category.slug === categorySlug) : undefined;

    if (categorySlug && !selectedCategory) return { configured: true, categories, products: [] };

    let request = supabase
      .from("products")
      .select("id,slug,name,brand,description,specifications,image_url,updated_at,categories(id,name,slug),product_offers(id,price,currency,in_stock,checked_at,product_url,sellers(name,slug))")
      .eq("is_active", true)
      .order("name", { ascending: true })
      .limit(CATALOGUE_LIMIT + 1);

    if (selectedCategory) request = request.eq("category_id", selectedCategory.id);
    const query = options.query?.trim().slice(0, 80) ?? "";
    const safeQuery = query.replace(/[^\p{L}\p{N}\s.-]/gu, " ").trim();
    if (safeQuery) request = request.or(`name.ilike.%${safeQuery}%,brand.ilike.%${safeQuery}%`);

    const { data, error } = await request;
    if (error) return { configured: true, categories, products: [], error: true };

    const rows = (data ?? []) as unknown as RawProduct[];
    const truncated = rows.length > CATALOGUE_LIMIT;
    const products = rows.slice(0, CATALOGUE_LIMIT).map(mapProduct);
    return { configured: true, categories, products, truncated };
  } catch {
    return { configured: true, categories: [], products: [], error: true };
  }
}

export async function getProductBySlug(slug: string): Promise<{ configured: boolean; product: CatalogueProduct | null; error?: boolean }> {
  if (!hasSupabaseConfig()) return { configured: false, product: null };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("id,slug,name,brand,description,specifications,image_url,updated_at,categories(id,name,slug),product_offers(id,price,currency,in_stock,checked_at,product_url,sellers(name,slug))")
      .eq("is_active", true)
      .eq("slug", slug)
      .maybeSingle();

    if (error) return { configured: true, product: null, error: true };
    return { configured: true, product: data ? mapProduct(data as unknown as RawProduct) : null };
  } catch {
    return { configured: true, product: null, error: true };
  }
}
