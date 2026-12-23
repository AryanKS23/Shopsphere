import "server-only";

import { createClient } from "@/lib/supabase/server";

export type HomepageOffer = {
  id: string;
  price: number;
  currency: string;
  sellerName: string;
  sellerSlug?: string;
  checkedAt?: string;
};

export type HomepageProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  imageUrl?: string;
  imageKind: "headphones" | "phone" | "laptop" | "watch" | "camera" | "home";
  price: number | null;
  currency: string;
  offers: HomepageOffer[];
};

export type HomepagePriceDrop = {
  productId: string;
  productName: string;
  imageKind: HomepageProduct["imageKind"];
  previousPrice: number;
  currentPrice: number;
  currency: string;
  differencePercent: number;
};

export type HomepageData = {
  source: "demo" | "database";
  products: HomepageProduct[];
  priceDrops: HomepagePriceDrop[];
  error?: boolean;
};

const demoProducts: HomepageProduct[] = [
  {
    id: "demo-headphones",
    slug: "studio-wireless-headphones",
    name: "Studio Wireless Headphones",
    brand: "Soundcore",
    category: "Electronics",
    imageKind: "headphones",
    price: 149.99,
    currency: "USD",
    offers: [
      { id: "demo-audio-hub", price: 149.99, currency: "USD", sellerName: "Audio Hub" },
      { id: "demo-sound-shop", price: 159.0, currency: "USD", sellerName: "Sound Shop" },
    ],
  },
  {
    id: "demo-phone",
    slug: "nova-pro-smartphone",
    name: "Nova Pro Smartphone",
    brand: "Nova",
    category: "Mobiles",
    imageKind: "phone",
    price: 699.0,
    currency: "USD",
    offers: [
      { id: "demo-mobile-market", price: 699, currency: "USD", sellerName: "Mobile Market" },
      { id: "demo-tech-corner", price: 719, currency: "USD", sellerName: "Tech Corner" },
    ],
  },
  {
    id: "demo-laptop",
    slug: "everyday-air-laptop",
    name: "Everyday Air Laptop",
    brand: "Lenovo",
    category: "Laptops",
    imageKind: "laptop",
    price: 849.0,
    currency: "USD",
    offers: [
      { id: "demo-compute-co", price: 849, currency: "USD", sellerName: "Compute Co." },
      { id: "demo-digital-store", price: 879, currency: "USD", sellerName: "Digital Store" },
    ],
  },
  {
    id: "demo-watch",
    slug: "active-smart-watch",
    name: "Active Smart Watch",
    brand: "Garmin",
    category: "Accessories",
    imageKind: "watch",
    price: 229.5,
    currency: "USD",
    offers: [
      { id: "demo-run-store", price: 229.5, currency: "USD", sellerName: "Run Store" },
      { id: "demo-outdoor-shop", price: 239, currency: "USD", sellerName: "Outdoor Shop" },
    ],
  },
  {
    id: "demo-camera",
    slug: "pocket-mirrorless-camera",
    name: "Pocket Mirrorless Camera",
    brand: "Canon",
    category: "Electronics",
    imageKind: "camera",
    price: 579.0,
    currency: "USD",
    offers: [
      { id: "demo-photo-house", price: 579, currency: "USD", sellerName: "Photo House" },
      { id: "demo-camera-store", price: 599, currency: "USD", sellerName: "Camera Store" },
    ],
  },
  {
    id: "demo-coffee-maker",
    slug: "compact-coffee-maker",
    name: "Compact Coffee Maker",
    brand: "Breville",
    category: "Home Appliances",
    imageKind: "home",
    price: 119.0,
    currency: "USD",
    offers: [
      { id: "demo-home-supply", price: 119, currency: "USD", sellerName: "Home Supply" },
      { id: "demo-kitchen-corner", price: 129, currency: "USD", sellerName: "Kitchen Corner" },
    ],
  },
];

const demoPriceDrops: HomepagePriceDrop[] = [
  { productId: "demo-phone", productName: "Nova Pro Smartphone", imageKind: "phone", previousPrice: 749, currentPrice: 699, currency: "USD", differencePercent: 6.7 },
  { productId: "demo-headphones", productName: "Studio Wireless Headphones", imageKind: "headphones", previousPrice: 179.99, currentPrice: 149.99, currency: "USD", differencePercent: 16.7 },
  { productId: "demo-watch", productName: "Active Smart Watch", imageKind: "watch", previousPrice: 259, currentPrice: 229.5, currency: "USD", differencePercent: 11.4 },
];

type DbHistory = { price: number | string; currency: string; recorded_at: string };
type DbSeller = { name: string; slug: string } | null;
type DbOffer = {
  id: string;
  price: number | string;
  currency: string;
  checked_at: string | null;
  sellers: DbSeller | DbSeller[];
  price_history: DbHistory[];
};
type DbProduct = {
  id: string;
  name: string;
  slug: string;
  brand: string | null;
  image_url: string | null;
  categories: { name: string } | { name: string }[] | null;
  product_offers: DbOffer[];
};

function hasSupabasePublicConfig() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  );
}

function getImageKind(value: string): HomepageProduct["imageKind"] {
  const text = value.toLowerCase();
  if (/phone|mobile|tablet/.test(text)) return "phone";
  if (/laptop|computer|notebook/.test(text)) return "laptop";
  if (/watch|wearable/.test(text)) return "watch";
  if (/camera|photo/.test(text)) return "camera";
  if (/home|appliance|coffee|kitchen/.test(text)) return "home";
  return "headphones";
}

function relationOne<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

function getSafeImageUrl(value: string | null) {
  if (!value) return undefined;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function mapProduct(row: DbProduct): HomepageProduct {
  const category = relationOne(row.categories)?.name ?? "Products";
  const offers = (row.product_offers ?? [])
    .map((offer) => {
      const seller = relationOne(offer.sellers);
      return {
        id: offer.id,
        price: Number(offer.price),
        currency: offer.currency,
        sellerName: seller?.name ?? "Seller",
        sellerSlug: seller?.slug,
        checkedAt: offer.checked_at ?? undefined,
      };
    })
    .filter((offer) => Number.isFinite(offer.price) && offer.price >= 0)
    .sort((a, b) => a.price - b.price);
  const firstOffer = offers[0];

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand ?? "",
    category,
    imageUrl: getSafeImageUrl(row.image_url),
    imageKind: getImageKind(`${category} ${row.name}`),
    price: firstOffer?.price ?? null,
    currency: firstOffer?.currency ?? "USD",
    offers,
  };
}

function getDatabaseDrops(rows: DbProduct[], mapped: HomepageProduct[]): HomepagePriceDrop[] {
  const mappedById = new Map(mapped.map((product) => [product.id, product]));
  const drops: HomepagePriceDrop[] = [];

  for (const row of rows) {
    const product = mappedById.get(row.id);
    if (!product) continue;

    for (const offer of row.product_offers ?? []) {
      const current = Number(offer.price);
      const history = [...(offer.price_history ?? [])]
        .filter((item) => item.currency === offer.currency && Number.isFinite(Number(item.price)))
        .sort((a, b) => Date.parse(a.recorded_at) - Date.parse(b.recorded_at));
      const latest = history.at(-1);
      if (!latest || !Number.isFinite(current)) continue;

      const latestPrice = Number(latest.price);
      const previousPrice = Math.abs(latestPrice - current) < 0.01
        ? Number(history.at(-2)?.price)
        : latestPrice;
      if (!Number.isFinite(previousPrice) || previousPrice <= current || current < 0) continue;

      drops.push({
        productId: product.id,
        productName: product.name,
        imageKind: product.imageKind,
        previousPrice,
        currentPrice: current,
        currency: offer.currency,
        differencePercent: ((previousPrice - current) / previousPrice) * 100,
      });
    }
  }

  return drops.sort((a, b) => b.differencePercent - a.differencePercent).slice(0, 3);
}

export async function getHomepageData(query = ""): Promise<HomepageData> {
  const normalizedQuery = query.trim().slice(0, 80);
  if (!hasSupabasePublicConfig()) {
    const matches = normalizedQuery
      ? demoProducts.filter((product) => `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(normalizedQuery.toLowerCase()))
      : demoProducts;
    return {
      source: "demo",
      products: matches,
      priceDrops: normalizedQuery ? demoPriceDrops.filter((drop) => matches.some((product) => product.id === drop.productId)) : demoPriceDrops,
    };
  }

  try {
    const supabase = await createClient();
    let request = supabase
      .from("products")
      .select("id,name,slug,brand,image_url,categories(name),product_offers(id,price,currency,checked_at,sellers(name,slug),price_history(price,currency,recorded_at))")
      .eq("is_active", true)
      .order("name", { ascending: true })
      .limit(18);

    if (normalizedQuery) {
      const escapedQuery = normalizedQuery.replace(/[^\p{L}\p{N}\s.-]/gu, " ").trim();
      if (escapedQuery) {
        request = request.or(`name.ilike.%${escapedQuery}%,brand.ilike.%${escapedQuery}%`);
      }
    }

    const { data, error } = await request;
    if (error) return { source: "database", products: [], priceDrops: [], error: true };

    const rows = (data ?? []) as unknown as DbProduct[];
    const products = rows.map(mapProduct);
    return {
      source: "database",
      products,
      priceDrops: getDatabaseDrops(rows, products),
    };
  } catch {
    return { source: "database", products: [], priceDrops: [], error: true };
  }
}
