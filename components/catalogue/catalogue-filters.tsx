import { Search, SlidersHorizontal } from "lucide-react";
import type { ProductCategory } from "@/lib/catalogue-data";

export function CatalogueFilters({
  categories,
  query,
  category,
  sort,
}: {
  categories: ProductCategory[];
  query: string;
  category: string;
  sort: string;
}) {
  return (
    <form action="/products" className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-[minmax(220px,1fr)_190px_190px_auto] sm:items-center">
      <label className="flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 px-3 text-slate-400 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-50">
        <Search size={16} className="shrink-0" />
        <span className="sr-only">Search products</span>
        <input name="q" defaultValue={query} placeholder="Search product or brand" className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" />
      </label>
      <label className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-500">
        <span className="shrink-0">Category</span>
        <select name="category" defaultValue={category} className="min-w-0 flex-1 bg-transparent text-xs text-slate-800 outline-none">
          <option value="">All categories</option>
          {categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
        </select>
      </label>
      <label className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-500">
        <span className="shrink-0">Sort</span>
        <select name="sort" defaultValue={sort} className="min-w-0 flex-1 bg-transparent text-xs text-slate-800 outline-none">
          <option value="name">Product name</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </label>
      <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white transition hover:bg-indigo-700"><SlidersHorizontal size={15} /> Apply</button>
    </form>
  );
}
