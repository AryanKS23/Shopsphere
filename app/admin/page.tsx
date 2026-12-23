import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Boxes, CircleDollarSign, Package, Store, Users, BellRing, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { getAdminDashboardData } from "@/lib/services/admin-dashboard";
import { getAdminOfferOptions } from "@/lib/services/admin-offers";
import { OfferUpdateForm } from "@/components/admin/offer-update-form";
import { AdminCell, AdminRow, AdminTable } from "@/components/admin/admin-table";
import { CategoryRecordForm, DeleteCategoryForm, OfferCreateForm, ProductRecordForm, RecordStatusForm, SellerRecordForm } from "@/components/admin/management-forms";

function Section({ id, eyebrow, title, description, children }: { id: string; eyebrow: string; title: string; description?: string; children: ReactNode }) {
  return <section id={id} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"><div className="mb-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">{eyebrow}</p><h2 className="mt-1 text-lg font-bold tracking-tight">{title}</h2>{description && <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>}</div>{children}</section>;
}

export default async function AdminPage() {
  const admin = await requireAdmin();
  const [data, offerOptions] = await Promise.all([getAdminDashboardData(), getAdminOfferOptions()]);
  const counts = [
    { label: "Total products", value: data.counts.products, icon: Package },
    { label: "Total sellers", value: data.counts.sellers, icon: Store },
    { label: "Product offers", value: data.counts.offers, icon: CircleDollarSign },
    { label: "Registered users", value: data.counts.users, icon: Users },
    { label: "Active price alerts", value: data.counts.alerts, icon: BellRing },
  ];

  return <main className="min-h-screen bg-[#f8f9fc] px-4 py-6 text-[#111a32] sm:px-7 sm:py-9 lg:px-10">
    <div className="mx-auto max-w-[1440px]">
      <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"><ArrowLeft size={14} /> Customer dashboard</Link><span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700"><ShieldCheck size={13} /> Server authorized · {admin.email}</span></div>
      <header className="mt-5"><p className="text-[10px] font-semibold uppercase tracking-[1.3px] text-indigo-600">ShopSphere administration</p><h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Admin dashboard</h1><p className="mt-1 text-sm text-slate-500">Manage catalogue data and seller offers. Every save is checked again on the server.</p></header>

      {data.hasError && <p role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">Some admin data could not be loaded. Confirm the latest database migrations and admin RLS access.</p>}
      <section aria-label="Dashboard overview" className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{counts.map(({ label, value, icon: Icon }) => <article key={label} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex items-center justify-between"><p className="text-[11px] font-medium text-slate-500">{label}</p><Icon size={16} className="text-indigo-500" /></div><p className="mt-2 text-2xl font-bold tracking-tight">{value ?? "—"}</p></article>)}</section>

      <nav aria-label="Admin sections" className="mt-5 flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 text-[11px] font-semibold text-slate-500">{[["products", "Products"], ["categories", "Categories"], ["sellers", "Sellers"], ["offers", "Offers"]].map(([id, label]) => <a key={id} href={`#${id}`} className="shrink-0 rounded-lg px-3 py-2 hover:bg-indigo-50 hover:text-indigo-700">{label}</a>)}</nav>

      <div className="mt-5 grid gap-5">
        <Section id="products" eyebrow="Catalogue" title="Product management" description="Manage product copy, category, image URL, and structured specifications. Product specs are stored as a JSON object.">
          <details className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3"><summary className="cursor-pointer text-xs font-semibold text-indigo-700">Create a product</summary><div className="mt-3"><ProductRecordForm categories={data.categories} /></div></details>
          <AdminTable headings={["Product", "Category", "Status", "Actions"]} empty="No products yet.">{data.products.map((product) => <AdminRow key={product.id}><AdminCell><p className="font-semibold text-slate-800">{product.name}</p><p className="mt-1 text-[10px] text-slate-400">/{product.slug}</p></AdminCell><AdminCell>{data.categories.find((category) => category.id === product.category_id)?.name ?? "Unassigned"}</AdminCell><AdminCell><span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${product.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{product.is_active ? "Active" : "Inactive"}</span></AdminCell><AdminCell><details><summary className="cursor-pointer font-semibold text-indigo-600">Edit</summary><div className="mt-3 min-w-[280px] max-w-2xl"><ProductRecordForm product={product} categories={data.categories} /><div className="mt-2"><RecordStatusForm entity="product" id={product.id} active={product.is_active} /></div></div></details></AdminCell></AdminRow>)}</AdminTable>
          {data.products.length === 200 && <p className="mt-2 text-[10px] text-slate-400">Showing the 200 most recently named products.</p>}
        </Section>

        <Section id="categories" eyebrow="Browse structure" title="Category management" description="Categories assigned to products cannot be deleted. Reassign products before removing a category.">
          <details className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3"><summary className="cursor-pointer text-xs font-semibold text-indigo-700">Create a category</summary><div className="mt-3"><CategoryRecordForm /></div></details>
          <AdminTable headings={["Category", "Description", "Actions"]} empty="No categories yet.">{data.categories.map((category) => <AdminRow key={category.id}><AdminCell><p className="font-semibold">{category.name}</p><p className="mt-1 text-[10px] text-slate-400">/{category.slug}</p></AdminCell><AdminCell className="max-w-sm text-slate-500">{category.description || "—"}</AdminCell><AdminCell><details><summary className="cursor-pointer font-semibold text-indigo-600">Edit</summary><div className="mt-3 min-w-[280px]"><CategoryRecordForm category={category} /><div className="mt-2"><DeleteCategoryForm id={category.id} /></div></div></details></AdminCell></AdminRow>)}</AdminTable>
        </Section>

        <Section id="sellers" eyebrow="Merchant data" title="Seller management" description="Seller activation affects public offer visibility while retaining seller records and price history.">
          <details className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3"><summary className="cursor-pointer text-xs font-semibold text-indigo-700">Create a seller</summary><div className="mt-3"><SellerRecordForm /></div></details>
          <AdminTable headings={["Seller", "Website", "Status", "Actions"]} empty="No sellers yet.">{data.sellers.map((seller) => <AdminRow key={seller.id}><AdminCell><p className="font-semibold">{seller.name}</p><p className="mt-1 text-[10px] text-slate-400">/{seller.slug}</p></AdminCell><AdminCell className="max-w-xs truncate text-slate-500">{seller.website_url ?? "—"}</AdminCell><AdminCell><span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${seller.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{seller.is_active ? "Active" : "Inactive"}</span></AdminCell><AdminCell><details><summary className="cursor-pointer font-semibold text-indigo-600">Edit</summary><div className="mt-3 min-w-[280px]"><SellerRecordForm seller={seller} /><div className="mt-2"><RecordStatusForm entity="seller" id={seller.id} active={seller.is_active} /></div></div></details></AdminCell></AdminRow>)}</AdminTable>
        </Section>

        <Section id="offers" eyebrow="Price operations" title="Offer management" description="New offers record an initial price-history entry. Price and availability updates use the admin-only atomic function that records history and processes matching alerts.">
          <div className="space-y-3"><OfferCreateForm products={data.products} sellers={data.sellers} /><OfferUpdateForm offers={offerOptions.offers} /></div>
          {offerOptions.error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">Offer records could not be loaded.</p>}
          <div className="mt-5"><AdminTable headings={["Product", "Seller", "Current price", "Availability"]} empty="No offers yet.">{data.offers.map((offer) => <AdminRow key={offer.id}><AdminCell className="font-semibold">{offer.product_name}</AdminCell><AdminCell>{offer.seller_name}</AdminCell><AdminCell>{offer.currency} {offer.price.toFixed(2)}</AdminCell><AdminCell>{offer.in_stock ? "In stock" : "Out of stock"}</AdminCell></AdminRow>)}</AdminTable></div>
          <p className="mt-2 text-[10px] text-slate-400">Tables show up to 200 records. Registered-user totals are read from profiles under the admin session and are unavailable if that query fails.</p>
        </Section>
      </div>
      <div className="mt-5 flex items-center gap-2 text-[10px] text-slate-400"><Boxes size={13} /> Product images are managed by HTTPS URL; no file-storage bucket is configured.</div>
    </div>
  </main>;
}
