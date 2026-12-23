import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarClock, Check, PackageSearch, Store } from "lucide-react";
import { Navbar } from "@/components/homepage/navbar";
import { Footer } from "@/components/homepage/footer";
import { ProductArt } from "@/components/homepage/product-art";
import { getCurrentUser } from "@/lib/auth/dal";
import { getProductBySlug } from "@/lib/catalogue-data";
import type { CatalogueProduct } from "@/lib/catalogue-data";
import { getStoredPriceHistory } from "@/lib/services/stored-price-history";
import { PriceIntelligence } from "@/components/product/price-intelligence";
import { SaveProductButton } from "@/components/customer/save-product-button";
import { PriceAlertForm } from "@/components/customer/price-alert-form";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProductBySlug(slug);
  return {
    title: result.product ? `${result.product.name} | ShopSphere` : "Product | ShopSphere",
    description: result.product?.description ?? "Compare available seller offers on ShopSphere.",
  };
}

function formatPrice(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

function formatDate(value: string | null) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not recorded";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function productImageKind(product: CatalogueProduct) {
  const text = `${product.category?.name ?? ""} ${product.name}`.toLowerCase();
  if (/phone|mobile|tablet/.test(text)) return "phone" as const;
  if (/laptop|computer|notebook/.test(text)) return "laptop" as const;
  if (/watch|wearable/.test(text)) return "watch" as const;
  if (/camera|photo/.test(text)) return "camera" as const;
  if (/home|appliance|coffee|kitchen/.test(text)) return "home" as const;
  return "headphones" as const;
}

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getProductBySlug(slug);
  const user = result.configured ? await getCurrentUser().catch(() => null) : null;

  if (result.configured && !result.error && !result.product) notFound();

  const product = result.product;
  const storedHistory = product ? await getStoredPriceHistory(product.offers) : { byOffer: {}, error: false };
  const lowestIds = new Set(product?.lowestOffers.map((offer) => offer.id) ?? []);
  const lowestCurrencies = product?.lowestOffers.length ?? 0;

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-[#111a32]">
      <Navbar user={user} />
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-11 lg:px-10">
        <Link href="/products" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-indigo-600"><ArrowLeft size={14} /> All products</Link>

        {!result.configured ? (
          <section className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
            <PackageSearch size={24} className="mx-auto text-slate-400" />
            <h1 className="mt-4 text-sm font-semibold text-slate-700">Product details are not connected yet</h1>
            <p className="mt-1 text-xs text-slate-500">Connect Supabase to view products and seller offers.</p>
          </section>
        ) : result.error ? (
          <section className="mt-6 rounded-2xl border border-rose-100 bg-white px-5 py-14 text-center">
            <PackageSearch size={24} className="mx-auto text-rose-400" />
            <h1 className="mt-4 text-sm font-semibold text-slate-700">We couldn’t load this product</h1>
            <p className="mt-1 text-xs text-slate-500">Please try again in a moment.</p>
          </section>
        ) : product ? (
          <>
            <nav aria-label="Breadcrumb" className="mt-5 text-[11px] text-slate-400">
              <Link href="/products" className="hover:text-indigo-600">Products</Link><span className="mx-2">/</span>
              {product.category ? <><Link href={`/products?category=${encodeURIComponent(product.category.slug)}`} className="hover:text-indigo-600">{product.category.name}</Link><span className="mx-2">/</span></> : null}
              <span className="text-slate-600">{product.name}</span>
            </nav>

            <section className="mt-4 grid gap-5 lg:grid-cols-[0.88fr_1.12fr]">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex min-h-[330px] items-center justify-center bg-[#f2f4f8] p-7 sm:min-h-[390px]">
                  <ProductArt kind={productImageKind(product)} imageUrl={product.imageUrl} name={product.name} />
                </div>
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    {product.category && <Link href={`/products?category=${encodeURIComponent(product.category.slug)}`} className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-700">{product.category.name}</Link>}
                    {product.brand && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-600">{product.brand}</span>}
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <h1 className="text-2xl font-bold tracking-[-0.8px] text-[#131c37] sm:text-[28px]">{product.name}</h1>
                    {user && <SaveProductButton productId={product.id} />}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{product.description || "A product description has not been added yet."}</p>
                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-[11px] text-slate-400"><CalendarClock size={14} /> Product details updated {formatDate(product.updatedAt)}</div>
                </div>
              </div>

              <section aria-labelledby="seller-offers-heading" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-indigo-600">Compare offers</p>
                    <h2 id="seller-offers-heading" className="mt-1 text-lg font-bold tracking-tight text-[#131c37]">Available sellers</h2>
                    <p className="mt-1 text-xs text-slate-500">Prices are the latest values recorded by ShopSphere.</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-600">{product.offers.length} {product.offers.length === 1 ? "offer" : "offers"}</span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-indigo-50/80 px-4 py-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.8px] text-indigo-700">{lowestCurrencies > 1 ? "Lowest available by currency" : "Lowest available price"}</p>
                    <p className="mt-0.5 text-[10px] text-indigo-700/70">Based on active in-stock seller offers</p>
                  </div>
                  {product.lowestOffers.length ? (
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      {product.lowestOffers.map((offer) => <strong key={offer.currency} className="text-lg font-bold tracking-tight text-indigo-800">{formatPrice(offer.price, offer.currency)}</strong>)}
                    </div>
                  ) : <strong className="text-xs font-semibold text-slate-500">No available offers</strong>}
                </div>

                {product.offers.length ? (
                  <div className="mt-2 divide-y divide-slate-100">
                    {product.offers.map((offer) => {
                      const isLowest = lowestIds.has(offer.id);
                      return (
                        <article key={offer.id} className={`py-4 ${isLowest ? "-mx-2 rounded-xl bg-indigo-50/70 px-2" : ""}`}>
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-center gap-3">
                              <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${isLowest ? "bg-white text-indigo-600" : "bg-slate-100 text-slate-500"}`}><Store size={17} /></span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#17213d]">{offer.sellerName}</p>
                                <p className={`mt-1 inline-flex items-center gap-1 text-[10px] font-medium ${offer.inStock ? "text-emerald-700" : "text-slate-500"}`}>
                                  <span className={`size-1.5 rounded-full ${offer.inStock ? "bg-emerald-500" : "bg-slate-400"}`} />{offer.inStock ? "In stock" : "Out of stock"}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-4 sm:justify-end">
                              <div className="text-left sm:text-right">
                                <p className={`text-lg font-bold tracking-tight ${isLowest ? "text-indigo-700" : "text-[#131c37]"}`}>{formatPrice(offer.price, offer.currency)}</p>
                                <p className="mt-0.5 text-[10px] text-slate-400">Checked {formatDate(offer.checkedAt)}</p>
                              </div>
                              {offer.productUrl ? (
                                <a href={offer.productUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-slate-600 transition hover:border-indigo-200 hover:text-indigo-600">Visit seller <ArrowUpRight size={13} /></a>
                              ) : <span className="text-[10px] text-slate-400">No seller link</span>}
                            </div>
                          </div>
                          {isLowest && <p className="ml-[52px] mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-700"><Check size={12} /> Lowest available {lowestCurrencies > 1 ? `in ${offer.currency}` : "price"}</p>}
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <Store size={22} className="mx-auto text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-700">No available seller offers yet</p>
                    <p className="mt-1 text-xs text-slate-500">Check back later for a price comparison.</p>
                  </div>
                )}

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <h3 className="mb-2 text-xs font-semibold text-[#17213d]">Set a target price</h3>
                  {user ? (
                    <PriceAlertForm productId={product.id} currencies={[...new Set(product.offers.filter((offer) => offer.inStock).map((offer) => offer.currency))]} />
                  ) : (
                    <p className="text-xs text-slate-500"><Link href={`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`} className="font-semibold text-indigo-600 hover:text-indigo-700">Sign in</Link> to save this product or create an in-app price alert.</p>
                  )}
                </div>
              </section>
            </section>

            <PriceIntelligence offers={product.offers} historyByOffer={storedHistory.byOffer} historyError={storedHistory.error} />

            <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-indigo-600">Product details</p>
              <h2 className="mt-1 text-base font-bold tracking-tight text-[#131c37]">Specifications</h2>
              {Object.entries(product.specifications).length ? <dl className="mt-4 grid gap-2 sm:grid-cols-2">{Object.entries(product.specifications).map(([key, value]) => <div key={key} className="rounded-lg bg-slate-50 px-3 py-2"><dt className="text-[10px] font-semibold capitalize text-slate-500">{key.replaceAll("_", " ")}</dt><dd className="mt-1 break-words text-xs text-slate-700">{typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? String(value) : JSON.stringify(value)}</dd></div>)}</dl> : <p className="mt-2 text-xs leading-5 text-slate-500">Specifications have not been added for this product.</p>}
            </section>
          </>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}
