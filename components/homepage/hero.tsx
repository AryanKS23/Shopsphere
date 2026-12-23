import Link from "next/link";
import { ArrowDown, ArrowRight, BellRing, ChartNoAxesCombined, Search, ShieldCheck } from "lucide-react";
import { ProductArt } from "@/components/homepage/product-art";
import type { HomepageProduct } from "@/lib/homepage-data";

export function Hero({ query = "" }: { query?: string }) {
  const showcase: HomepageProduct = {
    id: "hero-illustration",
    slug: "hero-illustration",
    name: "A product worth comparing",
    brand: "",
    category: "",
    imageKind: "headphones",
    price: null,
    currency: "USD",
    offers: [],
  };

  return (
    <section id="about" className="mx-auto max-w-7xl scroll-mt-28 px-5 pt-8 sm:px-8 sm:pt-12 lg:px-10 lg:pt-14">
      <div className="relative overflow-hidden rounded-[28px] bg-[#131d3a] px-6 py-9 text-white sm:px-10 sm:py-12 lg:px-14 lg:py-[62px]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-52 size-[520px] rounded-full border border-white/[0.07]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-2 -top-28 size-[350px] rounded-full border border-white/[0.07]" />
        <div className="relative z-[1] grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10">
          <div className="max-w-[650px]">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.6px] text-indigo-200"><span className="size-1.5 rounded-full bg-indigo-300" /> Smarter Shopping. Better Decisions.</p>
            <h1 className="mt-5 max-w-[610px] text-[38px] font-semibold leading-[1.08] tracking-[-1.8px] sm:text-[50px] lg:text-[58px]">Compare prices.<br /><span className="text-indigo-300">Choose with confidence.</span></h1>
            <p className="mt-4 max-w-[510px] text-sm leading-6 text-slate-300 sm:text-[15px] sm:leading-7">See seller offers and recorded price history in one clear place. Set the price you want, then let ShopSphere help you keep track.</p>
            <form action="/" role="search" className="mt-6 flex max-w-[570px] items-center rounded-xl bg-white p-1.5 shadow-xl shadow-black/10">
              <Search size={18} className="ml-2.5 shrink-0 text-slate-400" />
              <label htmlFor="product-search" className="sr-only">Search products by name or brand</label>
              <input id="product-search" name="q" defaultValue={query} placeholder="Search products or brands..." className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm text-[#16203b] outline-none placeholder:text-slate-400" />
              <button type="submit" className="flex h-10 shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white transition hover:bg-indigo-700 sm:px-4 sm:text-sm">Search <ArrowRight size={15} /></button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-medium text-slate-300 sm:text-[11px]">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} className="text-indigo-300" /> Clear seller offers</span>
              <span className="inline-flex items-center gap-1.5"><ChartNoAxesCombined size={14} className="text-indigo-300" /> Recorded price history</span>
              <span className="inline-flex items-center gap-1.5"><BellRing size={14} className="text-indigo-300" /> Personal price alerts</span>
            </div>
            <Link href="/products" className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-white transition hover:text-indigo-200">Explore products <ArrowDown size={14} /></Link>
          </div>

          <div className="relative mx-auto hidden w-full max-w-[390px] lg:block">
            <div className="rounded-[26px] border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between px-1 pb-3"><span className="text-[11px] font-semibold text-slate-200">Compare with clarity</span><span className="size-1.5 rounded-full bg-emerald-300" /></div>
              <div className="flex h-[235px] items-center justify-center overflow-hidden rounded-[18px] bg-[#f1f3f8]">
                <ProductArt kind={showcase.imageKind} name={showcase.name} />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-3">
                {["Seller offers", "Price history", "Price alerts"].map((item) => <span key={item} className="rounded-lg border border-white/10 bg-white/[0.05] px-2 py-2 text-center text-[9px] font-medium text-slate-300">{item}</span>)}
              </div>
            </div>
            <div className="absolute -bottom-5 -left-9 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[#17213d] shadow-xl shadow-black/15">
              <p className="text-[10px] font-medium text-slate-400">A better-informed choice</p>
              <p className="mt-0.5 text-xs font-semibold">The details, all in one place</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
