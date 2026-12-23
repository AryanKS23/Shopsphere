import { ChevronDown, Store } from "lucide-react";
import Link from "next/link";
import type { HomepageProduct } from "@/lib/homepage-data";
import { ProductArt } from "@/components/homepage/product-art";

function formatPrice(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function ProductCard({ product, demo }: { product: HomepageProduct; demo: boolean }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-[0_14px_35px_rgba(35,48,85,0.09)]">
      <div className="relative flex h-[205px] items-center justify-center overflow-hidden bg-[#f4f6fa] px-5 pt-4">
        <div className="absolute inset-x-0 top-0 h-px bg-white" />
        {demo && <span className="absolute left-3 top-3 rounded-full border border-indigo-100 bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.6px] text-indigo-700">Demo</span>}
        <ProductArt kind={product.imageKind} imageUrl={product.imageUrl} name={product.name} />
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[1px] text-slate-400">{product.category}</p>
            <h3 className="mt-1 truncate text-sm font-semibold text-[#17213d]">{product.name}</h3>
            <p className="mt-0.5 text-xs text-slate-500">{product.brand || "ShopSphere selection"}</p>
          </div>
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><Store size={15} /></span>
        </div>
        <div className="mt-4 flex items-end justify-between gap-2 border-t border-slate-100 pt-3.5">
          <div>
            <p className="text-[10px] text-slate-400">{demo ? "Sample lowest price" : "Lowest recorded offer"}</p>
            <p className="mt-0.5 text-lg font-bold tracking-tight text-[#111a32]">{product.price === null ? "No offers yet" : formatPrice(product.price, product.currency)}</p>
          </div>
          <details className="relative">
            <summary className="flex h-9 cursor-pointer list-none items-center gap-1 rounded-lg bg-indigo-600 px-3 text-[11px] font-semibold text-white transition hover:bg-indigo-700 [&::-webkit-details-marker]:hidden">
              Compare prices <ChevronDown size={13} />
            </summary>
            <div className="absolute right-0 top-11 z-20 w-[min(280px,calc(100vw-48px))] rounded-xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10">
              <p className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{demo ? "Example seller offers" : "Available seller offers"}</p>
              {product.offers.length ? product.offers.map((offer) => (
                <div key={offer.id} className="flex items-center justify-between gap-3 border-t border-slate-100 px-1 py-2 text-xs">
                  <span className="truncate text-slate-600">{offer.sellerName}</span>
                  <strong className="shrink-0 text-slate-900">{formatPrice(offer.price, offer.currency)}</strong>
                </div>
              )) : <p className="px-1 py-2 text-xs text-slate-500">Seller offers haven’t been added yet.</p>}
              <p className="px-1 pt-2 text-[10px] leading-4 text-slate-400">{demo ? "Illustrative sample values, not current store prices." : "Prices are the latest values recorded in ShopSphere."}</p>
              {!demo && <Link href={`/products/${product.slug}`} className="mt-2 block rounded-lg bg-indigo-50 px-2.5 py-2 text-center text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100">Open full comparison</Link>}
            </div>
          </details>
        </div>
      </div>
    </article>
  );
}
