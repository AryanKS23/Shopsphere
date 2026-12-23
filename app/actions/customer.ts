"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export type CustomerActionState = { message?: string; error?: string };

const productIdSchema = z.uuid();
const rowIdSchema = z.uuid();

export async function saveWishlistProduct(
  _previousState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsedId = productIdSchema.safeParse(formData.get("productId"));
  if (!parsedId.success) return { error: "This product could not be saved." };

  const user = await requireUser();
  const supabase = await createClient();
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("id", parsedId.data)
    .eq("is_active", true)
    .maybeSingle();

  if (productError || !product) return { error: "This product is no longer available." };

  const { error } = await supabase
    .from("wishlists")
    .upsert(
      { user_id: user.id, product_id: parsedId.data },
      { onConflict: "user_id,product_id", ignoreDuplicates: true },
    );

  if (error) return { error: "We couldn’t save this product. Please try again." };
  revalidatePath("/dashboard");
  return { message: "Saved to your wishlist." };
}

export async function removeWishlistProduct(formData: FormData) {
  const parsedId = rowIdSchema.safeParse(formData.get("wishlistId"));
  if (!parsedId.success) return;

  const user = await requireUser();
  const supabase = await createClient();
  await supabase.from("wishlists").delete().eq("id", parsedId.data).eq("user_id", user.id);
  revalidatePath("/dashboard");
  revalidatePath("/products");
}

const createAlertSchema = z.object({
  productId: z.uuid(),
  targetPrice: z.coerce.number().positive().max(9999999999.99),
  currency: z.string().regex(/^[A-Z]{3}$/),
});

export async function createPriceAlert(
  _previousState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = createAlertSchema.safeParse({
    productId: formData.get("productId"),
    targetPrice: formData.get("targetPrice"),
    currency: formData.get("currency"),
  });
  if (!parsed.success) return { error: "Enter a valid target price." };

  const user = await requireUser();
  const supabase = await createClient();
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id,product_offers(currency,in_stock,is_active)")
    .eq("id", parsed.data.productId)
    .eq("is_active", true)
    .maybeSingle();

  if (productError || !product) return { error: "This product is no longer available." };
  const offers = (product.product_offers ?? []) as Array<{ currency: string; in_stock: boolean; is_active: boolean }>;
  if (!offers.some((offer) => offer.currency === parsed.data.currency && offer.in_stock && offer.is_active)) {
    return { error: "Choose a currency with an available seller offer." };
  }

  const { error } = await supabase.from("price_alerts").insert({
    user_id: user.id,
    product_id: parsed.data.productId,
    target_price: parsed.data.targetPrice,
    currency: parsed.data.currency,
  });

  if (error) return { error: "We couldn’t create your price alert. Please try again." };
  revalidatePath("/dashboard");
  return { message: "Price alert created." };
}

export async function setPriceAlertActive(formData: FormData) {
  const parsedId = rowIdSchema.safeParse(formData.get("alertId"));
  const activeValue = formData.get("active");
  if (!parsedId.success || (activeValue !== "true" && activeValue !== "false")) return;

  const user = await requireUser();
  const supabase = await createClient();
  await supabase
    .from("price_alerts")
    .update({ is_active: activeValue === "true" })
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .is("triggered_at", null);
  revalidatePath("/dashboard");
}

export async function removePriceAlert(formData: FormData) {
  const parsedId = rowIdSchema.safeParse(formData.get("alertId"));
  if (!parsedId.success) return;

  const user = await requireUser();
  const supabase = await createClient();
  await supabase.from("price_alerts").delete().eq("id", parsedId.data).eq("user_id", user.id);
  revalidatePath("/dashboard");
}

export async function markNotificationRead(formData: FormData) {
  const parsedId = rowIdSchema.safeParse(formData.get("notificationId"));
  if (!parsedId.success) return;

  const user = await requireUser();
  const supabase = await createClient();
  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .is("read_at", null);
  revalidatePath("/dashboard");
}
