import "server-only";
import { createClient } from "@/lib/supabase/server";

export type AdminCategory = { id: string; name: string; slug: string; description: string | null; is_active: boolean };
export type AdminProduct = { id: string; name: string; slug: string; brand: string | null; description: string | null; category_id: string | null; image_url: string | null; specifications: Record<string, unknown>; is_active: boolean };
export type AdminSeller = { id: string; name: string; slug: string; website_url: string | null; logo_url: string | null; is_active: boolean };
export type AdminOffer = { id: string; price: number; currency: string; in_stock: boolean; product_url: string; seller_sku: string | null; product_id: string; seller_id: string; product_name: string; seller_name: string };

export async function getAdminDashboardData() {
  const supabase = await createClient();
  const [products, sellers, offers, users, alerts, categories, productRows, sellerRows, offerRows] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("sellers").select("id", { count: "exact", head: true }),
    supabase.from("product_offers").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("price_alerts").select("id", { count: "exact", head: true }).eq("is_active", true).is("triggered_at", null),
    supabase.from("categories").select("id,name,slug,description,is_active").order("name").limit(200),
    supabase.from("products").select("id,name,slug,brand,description,category_id,image_url,specifications,is_active").order("name").limit(200),
    supabase.from("sellers").select("id,name,slug,website_url,logo_url,is_active").order("name").limit(200),
    supabase.from("product_offers").select("id,price,currency,in_stock,product_url,seller_sku,product_id,seller_id,products(name),sellers(name)").order("checked_at", { ascending: false }).limit(200),
  ]);
  const offerData = (offerRows.data ?? []) as unknown as Array<Omit<AdminOffer, "product_name" | "seller_name"> & { products: { name: string } | { name: string }[] | null; sellers: { name: string } | { name: string }[] | null }>;
  const one = <T,>(value: T | T[] | null) => Array.isArray(value) ? value[0] ?? null : value;
  const mappedOffers: AdminOffer[] = offerData.flatMap((row) => {
    const product = one(row.products); const seller = one(row.sellers);
    if (!product || !seller) return [];
    return [{ id: row.id, price: Number(row.price), currency: row.currency, in_stock: row.in_stock, product_url: row.product_url, seller_sku: row.seller_sku, product_id: row.product_id, seller_id: row.seller_id, product_name: product.name, seller_name: seller.name }];
  });
  return {
    counts: { products: products.count, sellers: sellers.count, offers: offers.count, users: users.count, alerts: alerts.count },
    categories: (categories.data ?? []) as AdminCategory[],
    products: (productRows.data ?? []) as unknown as AdminProduct[],
    sellers: (sellerRows.data ?? []) as AdminSeller[], offers: mappedOffers,
    hasError: [products, sellers, offers, users, alerts, categories, productRows, sellerRows, offerRows].some((result) => Boolean(result.error)),
  };
}
