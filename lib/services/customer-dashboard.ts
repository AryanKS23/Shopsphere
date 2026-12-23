import "server-only";

import { createClient } from "@/lib/supabase/server";

export type DashboardPrice = { price: number; currency: string };
export type DashboardProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  lowestPrices: DashboardPrice[];
};
export type DashboardWishlistItem = { id: string; createdAt: string; product: DashboardProduct | null };
export type DashboardAlert = {
  id: string;
  targetPrice: number;
  currency: string;
  createdAt: string;
  triggeredAt: string | null;
  isActive: boolean;
  status: "active" | "paused" | "triggered";
  product: Pick<DashboardProduct, "id" | "slug" | "name"> | null;
};
export type DashboardNotification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
};

type RawProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  image_url: string | null;
  product_offers: Array<{ price: number | string; currency: string; in_stock: boolean }>;
};
type RawWishlist = { id: string; created_at: string; products: RawProduct | RawProduct[] | null };
type RawAlert = {
  id: string;
  target_price: number | string;
  currency: string;
  created_at: string;
  triggered_at: string | null;
  is_active: boolean;
  products: { id: string; slug: string; name: string } | { id: string; slug: string; name: string }[] | null;
};

function one<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

function mapProduct(row: RawProduct): DashboardProduct {
  const prices = new Map<string, number>();
  for (const offer of row.product_offers ?? []) {
    const price = Number(offer.price);
    if (!offer.in_stock || !Number.isFinite(price) || price < 0) continue;
    const current = prices.get(offer.currency);
    if (current === undefined || price < current) prices.set(offer.currency, price);
  }
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    imageUrl: row.image_url,
    lowestPrices: [...prices.entries()].map(([currency, price]) => ({ currency, price })),
  };
}

export async function getCustomerDashboardData(userId: string) {
  const supabase = await createClient();
  const [wishlistResult, alertResult, notificationResult] = await Promise.all([
    supabase
      .from("wishlists")
      .select("id,created_at,products(id,slug,name,brand,image_url,product_offers(price,currency,in_stock))")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("price_alerts")
      .select("id,target_price,currency,created_at,triggered_at,is_active,products(id,slug,name)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("notifications")
      .select("id,title,body,created_at,read_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const wishlist: DashboardWishlistItem[] = ((wishlistResult.data ?? []) as unknown as RawWishlist[]).map((item) => {
    const product = one(item.products);
    return { id: item.id, createdAt: item.created_at, product: product ? mapProduct(product) : null };
  });
  const alerts: DashboardAlert[] = ((alertResult.data ?? []) as unknown as RawAlert[]).map((alert) => {
    const relatedProduct = one(alert.products);
    const status: DashboardAlert["status"] = alert.triggered_at ? "triggered" : alert.is_active ? "active" : "paused";
    return {
      id: alert.id,
      targetPrice: Number(alert.target_price),
      currency: alert.currency,
      createdAt: alert.created_at,
      triggeredAt: alert.triggered_at,
      isActive: alert.is_active,
      status,
      product: relatedProduct ? { id: relatedProduct.id, slug: relatedProduct.slug, name: relatedProduct.name } : null,
    };
  });
  const notifications: DashboardNotification[] = ((notificationResult.data ?? []) as Array<{ id: string; title: string; body: string; created_at: string; read_at: string | null }>).map((notification) => ({
    id: notification.id,
    title: notification.title,
    body: notification.body,
    createdAt: notification.created_at,
    readAt: notification.read_at,
  }));

  return {
    wishlist,
    alerts,
    notifications,
    errors: {
      wishlist: Boolean(wishlistResult.error),
      alerts: Boolean(alertResult.error),
      notifications: Boolean(notificationResult.error),
    },
  };
}
