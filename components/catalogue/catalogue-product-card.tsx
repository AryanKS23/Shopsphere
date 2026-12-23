import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import type { CatalogueProduct } from "@/lib/catalogue-data";
import { ProductArt } from "@/components/homepage/product-art";
import { SaveProductButton } from "@/components/customer/save-product-button";

function formatPrice(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

function imageKind(product: CatalogueProduct) {
  const text = `${product.category?.name ?? ""} ${product.name}`.toLowerCase();
  if (/phone|mobile|tablet/.test(text)) return "phone" as const;
  if (/laptop|computer|notebook/.test(text)) return "laptop" as const;
  if (/watch|wearable/.test(text)) return "watch" as const;
  if (/camera|photo/.test(text)) return "camera" as const;
  if (/home|appliance|coffee|kitchen/.test(text)) return "home" as const;
  return "headphones" as const;
}

export function CatalogueProductCard({ product, authenticated }: { product: CatalogueProduct; authenticated: boolean }) {
  const multipleCurrencies = product.lowestOffers.length > 1;
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-[0_14px_35px_rgba(35,48,85,0.09)]">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="flex h-[205px] items-center justify-center overflow-hidden bg-[#f3f5f9] px-5">
          <ProductArt kind={imageKind(product)} imageUrl={product.imageUrl} name={product.name} />
        </div>
      </Link>
      <div className="p-4 sm:p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[1px] text-slate-400">{product.category?.name ?? "Products"}</p>
        <Link href={`/products/${product.slug}`} className="mt-1 block truncate text-sm font-semibold text-[#17213d] hover:text-indigo-600">{product.name}</Link>
        <p className="mt-0.5 text-xs text-slate-500">{product.brand ?? "Brand not specified"}</p>
        <div className="mt-4 border-t border-slate-100 pt-3.5">
          <p className="text-[10px] text-slate-400">{multipleCurrencies ? "Lowest offer by currency" : "Lowest available offer"}</p>
          {product.lowestOffers.length ? (
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {product.lowestOffers.map((offer) => <strong key={offer.currency} className="text-lg font-bold tracking-tight text-[#111a32]">{formatPrice(offer.price, offer.currency)}</strong>)}
            </div>
          ) : <p className="mt-1 text-sm font-semibold text-slate-600">No available offers</p>}
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-400"><Store size={12} /> {product.offers.length} available {product.offers.length === 1 ? "seller" : "sellers"}</span>
            <div className="flex items-center gap-2">
              {authenticated && <SaveProductButton productId={product.id} compact />}
              <Link href={`/products/${product.slug}`} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition group-hover:text-indigo-700">Compare <ArrowRight size={14} /></Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
