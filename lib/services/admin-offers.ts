import "server-only";

import { createClient } from "@/lib/supabase/server";

export type AdminOfferOption = {
  id: string;
  price: number;
  currency: string;
  inStock: boolean;
  productName: string;
  productSlug: string;
  sellerName: string;
};

type RawOffer = {
  id: string;
  price: number | string;
  currency: string;
  in_stock: boolean;
  products: { name: string; slug: string } | { name: string; slug: string }[] | null;
  sellers: { name: string } | { name: string }[] | null;
};

function one<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

export async function getAdminOfferOptions() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("product_offers")
      .select("id,price,currency,in_stock,products(name,slug),sellers(name)")
      .order("checked_at", { ascending: false })
      .limit(200);

    if (error) return { offers: [] as AdminOfferOption[], error: true };
    const offers = ((data ?? []) as unknown as RawOffer[]).flatMap((row) => {
      const product = one(row.products);
      const seller = one(row.sellers);
      const price = Number(row.price);
      if (!product || !seller || !Number.isFinite(price)) return [];
      return [{ id: row.id, price, currency: row.currency, inStock: row.in_stock, productName: product.name, productSlug: product.slug, sellerName: seller.name }];
    });
    return { offers, error: false };
  } catch {
    return { offers: [] as AdminOfferOption[], error: true };
  }
}
