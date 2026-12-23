import { ArrowRight, PackageSearch } from "lucide-react";
import Link from "next/link";
import type { HomepageProduct } from "@/lib/homepage-data";
import { ProductCard } from "@/components/homepage/product-card";

export function FeaturedProducts({
  products,
  query,
  demo,
  error,
}: {
  products: HomepageProduct[];
  query: string;
  demo: boolean;
  error?: boolean;
}) {
  return (
    <section id="featured" className="scroll-mt-28 py-14 sm:py-[72px]">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-indigo-600">Worth a closer look</p>
          <h2 className="mt-2 text-2xl font-bold tracking-[-0.8px] text-[#131c37] sm:text-[28px]">Featured comparisons</h2>
          <p className="mt-1.5 text-sm text-slate-500">Browse products and see available seller offers side by side.</p>
        </div>
        <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold ${demo ? "bg-indigo-50 text-indigo-700" : "bg-emerald-50 text-emerald-700"}`}>
          <span className={`size-1.5 rounded-full ${demo ? "bg-indigo-500" : "bg-emerald-500"}`} />{demo ? "Clearly labeled demo data" : "From ShopSphere database"}
        </span>
      </div>

      {error ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
          <PackageSearch size={22} className="mx-auto text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-700">Product data is temporarily unavailable</p>
          <p className="mt-1 text-xs text-slate-500">Please try again later.</p>
        </div>
      ) : products.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.slice(0, 6).map((product) => <ProductCard key={product.id} product={product} demo={demo} />)}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
          <PackageSearch size={22} className="mx-auto text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-700">{query ? `No products found for “${query}”` : "No products have been added yet"}</p>
          <p className="mt-1 text-xs text-slate-500">Try a different search, or check back as the catalogue grows.</p>
          {query && <Link href="/" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">View featured products <ArrowRight size={13} /></Link>}
        </div>
      )}
    </section>
  );
}
