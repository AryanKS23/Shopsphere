"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export type AdminFormState = { message?: string; error?: string };

const idSchema = z.uuid();
const slug = z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = (max: number) => z.string().trim().max(max);
const fieldsSchema = z.object({
  entity: z.enum(["category", "product", "seller"]),
  id: z.union([z.literal(""), z.uuid()]),
  name: z.string().trim().min(1).max(160),
  slug,
  description: text(5000),
  brand: text(120),
  categoryId: z.union([z.literal(""), z.uuid()]),
  imageUrl: z.union([z.literal(""), z.url().max(2048)]),
  logoUrl: z.union([z.literal(""), z.url().max(2048)]),
  websiteUrl: z.union([z.literal(""), z.url().max(2048)]),
  specifications: text(12000),
  isActive: z.enum(["true", "false"]).transform((value) => value === "true"),
});

function revalidateAdminViews() {
  revalidatePath("/admin");
  revalidatePath("/products");
  revalidatePath("/");
}

export async function saveAdminRecord(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = fieldsSchema.safeParse({
    entity: formData.get("entity"), id: formData.get("id") ?? "", name: formData.get("name"),
    slug: formData.get("slug"), description: formData.get("description") ?? "", brand: formData.get("brand") ?? "",
    categoryId: formData.get("categoryId") ?? "", imageUrl: formData.get("imageUrl") ?? "",
    logoUrl: formData.get("logoUrl") ?? "", websiteUrl: formData.get("websiteUrl") ?? "",
    specifications: formData.get("specifications") ?? "{}", isActive: formData.get("isActive") ?? "true",
  });
  if (!parsed.success) return { error: "Check the required fields, URL values, and JSON specifications." };
  const value = parsed.data;
  const supabase = await createClient();

  if (value.entity === "category") {
    const payload = { name: value.name, slug: value.slug, description: value.description || null, is_active: value.isActive };
    const result = value.id
      ? await supabase.from("categories").update(payload).eq("id", value.id)
      : await supabase.from("categories").insert(payload);
    if (result.error) return { error: "Category could not be saved. Check that its slug is unique." };
  } else if (value.entity === "seller") {
    const payload = { name: value.name, slug: value.slug, website_url: value.websiteUrl || null, logo_url: value.logoUrl || null, is_active: value.isActive };
    const result = value.id
      ? await supabase.from("sellers").update(payload).eq("id", value.id)
      : await supabase.from("sellers").insert(payload);
    if (result.error) return { error: "Seller could not be saved. Check that its slug is unique." };
  } else {
    let specs: unknown;
    try { specs = JSON.parse(value.specifications); } catch { return { error: "Specifications must be valid JSON." }; }
    if (!specs || typeof specs !== "object" || Array.isArray(specs)) return { error: "Specifications must be a JSON object." };
    const payload = {
      name: value.name, slug: value.slug, brand: value.brand || null, description: value.description || null,
      category_id: value.categoryId || null, image_url: value.imageUrl || null,
      specifications: specs, is_active: value.isActive,
    };
    const result = value.id
      ? await supabase.from("products").update(payload).eq("id", value.id)
      : await supabase.from("products").insert(payload);
    if (result.error) return { error: "Product could not be saved. Check that its slug and category are valid." };
  }
  revalidateAdminViews();
  return { message: `${value.entity[0].toUpperCase()}${value.entity.slice(1)} saved.` };
}

export async function setAdminRecordActive(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = z.object({ entity: z.enum(["product", "seller"]), id: idSchema, active: z.enum(["true", "false"]) }).safeParse({
    entity: formData.get("entity"), id: formData.get("id"), active: formData.get("active"),
  });
  if (!parsed.success) return { error: "This record could not be updated." };
  const supabase = await createClient();
  const table = parsed.data.entity === "product" ? "products" : "sellers";
  const { error } = await supabase.from(table).update({ is_active: parsed.data.active === "true" }).eq("id", parsed.data.id);
  if (error) return { error: "Status could not be updated." };
  revalidateAdminViews();
  return { message: `${parsed.data.entity === "product" ? "Product" : "Seller"} status updated.` };
}

export async function deleteUnusedCategory(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return { error: "Category could not be deleted." };
  const supabase = await createClient();
  const { count, error: countError } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("category_id", id.data);
  if (countError) return { error: "Category usage could not be checked." };
  if ((count ?? 0) > 0) return { error: "This category is assigned to products. Reassign them before deleting it." };
  const { error } = await supabase.from("categories").delete().eq("id", id.data);
  if (error) return { error: "Category could not be deleted." };
  revalidateAdminViews();
  return { message: "Unused category deleted." };
}

const offerSchema = z.object({
  productId: z.uuid(), sellerId: z.uuid(), productUrl: z.url().max(2048), price: z.coerce.number().finite().min(0).max(9999999999.99),
  currency: z.string().regex(/^[A-Z]{3}$/), inStock: z.enum(["true", "false"]).transform((value) => value === "true"), sellerSku: text(160),
});

export async function createAdminOffer(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = offerSchema.safeParse({
    productId: formData.get("productId"), sellerId: formData.get("sellerId"), productUrl: formData.get("productUrl"),
    price: formData.get("price"), currency: formData.get("currency"), inStock: formData.get("inStock"), sellerSku: formData.get("sellerSku") ?? "",
  });
  if (!parsed.success) return { error: "Enter a valid product, seller, URL, price, currency, and availability." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_create_product_offer", {
    p_product_id: parsed.data.productId, p_seller_id: parsed.data.sellerId, p_product_url: parsed.data.productUrl,
    p_price: parsed.data.price, p_currency: parsed.data.currency, p_in_stock: parsed.data.inStock, p_seller_sku: parsed.data.sellerSku || null,
  });
  if (error) return { error: "Offer could not be created. Check for a duplicate product and seller SKU." };
  revalidateAdminViews();
  revalidatePath("/dashboard");
  return { message: "Offer created and its initial price recorded." };
}
