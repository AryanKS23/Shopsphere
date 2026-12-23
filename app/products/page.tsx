import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, PackageSearch } from "lucide-react";
import { Navbar } from "@/components/homepage/navbar";
import { Footer } from "@/components/homepage/footer";
import { CatalogueFilters } from "@/components/catalogue/catalogue-filters";
import { CatalogueProductCard } from "@/components/catalogue/catalogue-product-card";
import { getCatalogueProducts } from "@/lib/catalogue-data";
import { getCurrentUser } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Explore Products | ShopSphere",
  description: "Browse products and compare the latest available seller offers on ShopSphere.",
};

const PAGE_SIZE = 12;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = params.q?.trim().slice(0, 80) ?? "";
  const category = params.category?.trim() ?? "";
  const sort = ["price-asc", "price-desc"].includes(params.sort ?? "") ? params.sort! : "name";
  const requestedPage = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const result = await getCatalogueProducts({ query, categorySlug: category });
  const user = result.configured ? await getCurrentUser().catch(() => null) : null;
  const products = [...result.products];

  if (sort === "price-asc" || sort === "price-desc") {
    products.sort((a, b) => {
      const aOffer = a.lowestOffers[0];
      const bOffer = b.lowestOffers[0];
      if (!aOffer && !bOffer) return a.name.localeCompare(b.name);
      if (!aOffer) return 1;
      if (!bOffer) return -1;
      const currencyOrder = aOffer.currency.localeCompare(bOffer.currency);
      if (currencyOrder) return currencyOrder;
      const difference = aOffer.price - bOffer.price;
      return sort === "price-asc" ? difference : -difference;
    });
  }

  const pageCount = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, pageCount);
  const pageProducts = products.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const selectedCategory = result.categories.find((item) => item.slug === category)?.name;

  function pageHref(page: number) {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (category) next.set("category", category);
    if (sort !== "name") next.set("sort", sort);
    next.set("page", String(page));
    return `/products?${next.toString()}`;
  }

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-[#111a32]">
      <Navbar user={user} />
      <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12 lg:px-10">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-indigo-600"><ArrowLeft size={14} /> Home</Link>
        <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-indigo-600">Explore ShopSphere</p>
            <h1 className="mt-2 text-3xl font-bold tracking-[-1.1px] text-[#131c37] sm:text-[36px]">Find your next favourite</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">Browse products and compare available seller offers in one place.</p>
          </div>
          {result.configured && <span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700">Latest recorded offers</span>}
        </div>

        <div className="mt-7">
          <CatalogueFilters categories={result.categories} query={query} category={category} sort={sort} />
        </div>

        <div className="mb-4 mt-7 flex items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            {result.configured && !result.error
              ? `${products.length}${result.truncated ? "+" : ""} ${products.length === 1 ? "product" : "products"}${selectedCategory ? ` in ${selectedCategory}` : ""}${query ? ` matching “${query}”` : ""}`
              : "Product catalogue"}
          </p>
          {result.truncated && <p className="text-[10px] text-slate-400">Showing up to 200 products; refine your search for more specific results.</p>}
        </div>

        {!result.configured ? (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
            <PackageSearch size={24} className="mx-auto text-slate-400" />
            <h2 className="mt-4 text-sm font-semibold text-slate-700">Product catalogue is not connected yet</h2>
            <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">Configure the Supabase project and add products and seller offers to browse the catalogue.</p>
          </section>
        ) : result.error ? (
          <section className="rounded-2xl border border-rose-100 bg-white px-5 py-14 text-center">
            <PackageSearch size={24} className="mx-auto text-rose-400" />
            <h2 className="mt-4 text-sm font-semibold text-slate-700">We couldn’t load the catalogue</h2>
            <p className="mt-1 text-xs text-slate-500">Please try again in a moment.</p>
          </section>
        ) : pageProducts.length ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {pageProducts.map((product) => <CatalogueProductCard key={product.id} product={product} authenticated={Boolean(user)} />)}
            </div>
            {pageCount > 1 && (
              <nav aria-label="Product pages" className="mt-8 flex items-center justify-center gap-2">
                {currentPage > 1 && <Link href={pageHref(currentPage - 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:border-indigo-200 hover:text-indigo-600"><ArrowLeft size={13} /> Previous</Link>}
                <span className="px-2 text-xs text-slate-500">Page {currentPage} of {pageCount}</span>
                {currentPage < pageCount && <Link href={pageHref(currentPage + 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:border-indigo-200 hover:text-indigo-600">Next <ArrowRight size={13} /></Link>}
              </nav>
            )}
          </>
        ) : (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
            <PackageSearch size={24} className="mx-auto text-slate-400" />
            <h2 className="mt-4 text-sm font-semibold text-slate-700">No products match those filters</h2>
            <p className="mt-1 text-xs text-slate-500">Try another search or choose a different category.</p>
            <Link href="/products" className="mt-4 inline-flex text-xs font-semibold text-indigo-600">Clear filters</Link>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
