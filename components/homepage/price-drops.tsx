import { ArrowDownRight, TrendingDown } from "lucide-react";
import type { HomepagePriceDrop } from "@/lib/homepage-data";
import { ProductArt } from "@/components/homepage/product-art";

function price(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function PriceDrops({ drops, demo, error }: { drops: HomepagePriceDrop[]; demo: boolean; error?: boolean }) {
  return (
    <section id="price-drops" className="scroll-mt-28 bg-[#f5f7fb] py-14 sm:py-[72px]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-indigo-600">A little movement</p>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.8px] text-[#131c37] sm:text-[28px]">Price drops worth a look</h2>
            <p className="mt-1.5 text-sm text-slate-500">{demo ? "Illustrative sample prices to show how price changes appear." : "Recent recorded price changes from the ShopSphere database."}</p>
          </div>
          <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold ${demo ? "bg-indigo-50 text-indigo-700" : "bg-emerald-50 text-emerald-700"}`}>
            <TrendingDown size={13} /> {demo ? "Sample data" : "Recorded history"}
          </span>
        </div>

        {error ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-500">Price history is temporarily unavailable. Please try again later.</div>
        ) : drops.length ? (
          <div className="grid gap-4 md:grid-cols-3">
            {drops.map((drop) => (
              <article key={drop.productId} className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
                <div className="grid size-[92px] shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f3f5fa] sm:size-[105px]">
                  <ProductArt kind={drop.imageKind} name={drop.productName} />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700"><ArrowDownRight size={12} /> {drop.differencePercent.toFixed(1)}% lower</span>
                  <h3 className="mt-2 truncate text-xs font-semibold text-[#17213d]">{drop.productName}</h3>
                  <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-sm font-bold text-[#141d38]">{price(drop.currentPrice, drop.currency)}</span>
                    <span className="text-[10px] text-slate-400 line-through">{price(drop.previousPrice, drop.currency)}</span>
                  </div>
                  <p className="mt-1 text-[10px] text-slate-400">{demo ? "Sample current / previous" : "Latest / previous record"}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
            <p className="text-sm font-semibold text-slate-700">{error ? "Price history is unavailable" : "No price drops to show yet"}</p>
            <p className="mt-1 text-xs text-slate-500">{error ? "Please check back soon." : "Price movement will appear here once products have recorded history."}</p>
          </div>
        )}
      </div>
    </section>
  );
}
