"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export type OfferUpdateState = { message?: string; error?: string };

const updateOfferSchema = z.object({
  offerId: z.uuid(),
  price: z.coerce.number().min(0).max(9999999999.99),
  currency: z.string().regex(/^[A-Z]{3}$/),
  inStock: z.enum(["true", "false"]).transform((value) => value === "true"),
});

export async function updateOfferPrice(
  _previousState: OfferUpdateState,
  formData: FormData,
): Promise<OfferUpdateState> {
  const parsed = updateOfferSchema.safeParse({
    offerId: formData.get("offerId"),
    price: formData.get("price"),
    currency: formData.get("currency"),
    inStock: formData.get("inStock"),
  });
  if (!parsed.success) return { error: "Enter a valid offer price, currency, and availability." };

  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_update_product_offer_price", {
    p_offer_id: parsed.data.offerId,
    p_price: parsed.data.price,
    p_currency: parsed.data.currency,
    p_in_stock: parsed.data.inStock,
  });

  if (error) return { error: "Offer update failed. Check that the database migration is applied and try again." };
  const result = data as { product_id?: string; triggered_alerts?: number } | null;
  revalidatePath("/admin");
  revalidatePath("/products");
  revalidatePath("/");
  if (result?.product_id) {
    const { data: product } = await supabase.from("products").select("slug").eq("id", result.product_id).maybeSingle();
    if (product?.slug) revalidatePath(`/products/${product.slug}`);
  }
  revalidatePath("/dashboard");

  const count = result?.triggered_alerts ?? 0;
  return { message: `Offer saved. ${count} price ${count === 1 ? "alert was" : "alerts were"} triggered.` };
}
