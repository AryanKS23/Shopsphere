"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";
import { createAdminOffer, deleteUnusedCategory, saveAdminRecord, setAdminRecordActive, type AdminFormState } from "@/app/actions/admin-management";
import type { AdminCategory, AdminProduct, AdminSeller } from "@/lib/services/admin-dashboard";

type Entity = "category" | "product" | "seller";
type Values = Record<string, string>;
type Field = { name: string; label: string; kind?: "textarea" | "select"; options?: Array<{ value: string; label: string }>; required?: boolean; placeholder?: string; wide?: boolean };

const initial: AdminFormState = {};
function Notice({ state }: { state: AdminFormState }) {
  if (state.error) return <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{state.error}</p>;
  if (state.message) return <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{state.message}</p>;
  return null;
}

function RecordForm({ entity, id = "", values = {}, fields, submitLabel }: { entity: Entity; id?: string; values?: Values; fields: Field[]; submitLabel: string }) {
  const [state, formAction, pending] = useActionState(saveAdminRecord, initial);
  return <form action={formAction} className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:grid-cols-2">
    <input type="hidden" name="entity" value={entity} /><input type="hidden" name="id" value={id} />
    {fields.map((field) => <label key={field.name} className={field.wide ? "sm:col-span-2" : ""}><span className="mb-1 block text-[11px] font-semibold text-slate-600">{field.label}</span>
      {field.kind === "textarea" ? <textarea name={field.name} rows={field.name === "specifications" ? 4 : 2} required={field.required} defaultValue={values[field.name] ?? (field.name === "specifications" ? "{}" : "")} placeholder={field.placeholder} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-400" /> : field.kind === "select" ? <select name={field.name} defaultValue={values[field.name] ?? ""} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400">{field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : <input name={field.name} required={field.required} defaultValue={values[field.name] ?? ""} placeholder={field.placeholder} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400" />}
    </label>)}
    <input type="hidden" name="isActive" value={values.isActive ?? "true"} />
    <div className="flex flex-wrap items-center gap-3 sm:col-span-2"><button disabled={pending} className="h-9 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{pending ? "Saving…" : submitLabel}</button><Notice state={state} /></div>
  </form>;
}

export function ProductRecordForm({ product, categories }: { product?: AdminProduct; categories: AdminCategory[] }) {
  const fields: Field[] = [
    { name: "name", label: "Product name", required: true }, { name: "slug", label: "Slug", required: true },
    { name: "brand", label: "Brand" }, { name: "categoryId", label: "Category", kind: "select", options: [{ value: "", label: "No category" }, ...categories.map((c) => ({ value: c.id, label: c.name }))] },
    { name: "imageUrl", label: "Image URL (HTTPS)", wide: true }, { name: "description", label: "Description", kind: "textarea", wide: true },
    { name: "specifications", label: "Specifications (JSON object)", kind: "textarea", wide: true },
  ];
  const values: Values = product ? { name: product.name, slug: product.slug, brand: product.brand ?? "", categoryId: product.category_id ?? "", imageUrl: product.image_url ?? "", description: product.description ?? "", specifications: JSON.stringify(product.specifications ?? {}, null, 2), isActive: String(product.is_active) } : {};
  return <RecordForm entity="product" id={product?.id} values={values} fields={fields} submitLabel={product ? "Save product" : "Create product"} />;
}

export function CategoryRecordForm({ category }: { category?: AdminCategory }) {
  const values: Values = category ? { name: category.name, slug: category.slug, description: category.description ?? "", isActive: String(category.is_active) } : {};
  return <RecordForm entity="category" id={category?.id} values={values} submitLabel={category ? "Save category" : "Create category"} fields={[{ name: "name", label: "Category name", required: true }, { name: "slug", label: "Slug", required: true }, { name: "description", label: "Description", kind: "textarea", wide: true }]} />;
}

export function SellerRecordForm({ seller }: { seller?: AdminSeller }) {
  const values: Values = seller ? { name: seller.name, slug: seller.slug, websiteUrl: seller.website_url ?? "", logoUrl: seller.logo_url ?? "", isActive: String(seller.is_active) } : {};
  return <RecordForm entity="seller" id={seller?.id} values={values} submitLabel={seller ? "Save seller" : "Create seller"} fields={[{ name: "name", label: "Seller name", required: true }, { name: "slug", label: "Slug", required: true }, { name: "websiteUrl", label: "Website URL" }, { name: "logoUrl", label: "Logo URL" }]} />;
}

export function OfferCreateForm({ products, sellers }: { products: AdminProduct[]; sellers: AdminSeller[] }) {
  const [state, action, pending] = useActionState(createAdminOffer, initial);
  return <form action={action} className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:grid-cols-2 lg:grid-cols-3">
    <label className="text-[11px] font-semibold text-slate-600">Product<select name="productId" required className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs">{products.filter((p) => p.is_active).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label className="text-[11px] font-semibold text-slate-600">Seller<select name="sellerId" required className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs">{sellers.filter((s) => s.is_active).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
    <label className="text-[11px] font-semibold text-slate-600">Seller product URL<input name="productUrl" type="url" required className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs" /></label>
    <label className="text-[11px] font-semibold text-slate-600">Initial price<input name="price" type="number" min="0" step="0.01" required className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs" /></label>
    <label className="text-[11px] font-semibold text-slate-600">Currency<input name="currency" defaultValue="USD" minLength={3} maxLength={3} pattern="[A-Z]{3}" required className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs uppercase" /></label>
    <label className="text-[11px] font-semibold text-slate-600">Seller SKU (optional)<input name="sellerSku" className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs" /></label>
    <label className="text-[11px] font-semibold text-slate-600">Availability<select name="inStock" className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"><option value="true">In stock</option><option value="false">Out of stock</option></select></label>
    <div className="flex items-center gap-3 lg:col-span-2"><button disabled={pending || !products.length || !sellers.length} className="h-10 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white disabled:opacity-60">{pending ? "Creating…" : "Create offer"}</button><Notice state={state} /></div>
  </form>;
}

export function ConfirmSubmit({ children, message }: { children: ReactNode; message: string }) {
  return <button type="submit" onClick={(event) => { if (!window.confirm(message)) event.preventDefault(); }} className="text-[11px] font-semibold text-slate-500 hover:text-rose-600">{children}</button>;
}

export function RecordStatusForm({ entity, id, active }: { entity: "product" | "seller"; id: string; active: boolean }) {
  const [state, action, pending] = useActionState(setAdminRecordActive, initial);
  return <form action={action} className="flex flex-wrap items-center gap-2"><input type="hidden" name="entity" value={entity} /><input type="hidden" name="id" value={id} /><input type="hidden" name="active" value={String(!active)} />
    <button type="submit" disabled={pending} onClick={(event) => { if (active && !window.confirm("Deactivate this record? It will no longer appear in the public catalogue.")) event.preventDefault(); }} className="text-[11px] font-semibold text-indigo-600 disabled:opacity-60">{active ? "Deactivate" : "Activate"}</button><Notice state={state} />
  </form>;
}

export function DeleteCategoryForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(deleteUnusedCategory, initial);
  return <form action={action} className="flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={id} /><button type="submit" disabled={pending} onClick={(event) => { if (!window.confirm("Delete this category? Only unused categories can be removed.")) event.preventDefault(); }} className="text-[11px] font-semibold text-rose-600 disabled:opacity-60">{pending ? "Deleting…" : "Delete unused"}</button><Notice state={state} /></form>;
}
