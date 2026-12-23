import Link from "next/link";
import { ArrowRight, BellRing, Bookmark, Check, CircleHelp, LayoutDashboard, LogOut, Plus, Trash2 } from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { markNotificationRead, removePriceAlert, removeWishlistProduct, setPriceAlertActive } from "@/app/actions/customer";
import { ProductArt, type ProductArtKind } from "@/components/homepage/product-art";
import { getCustomerDashboardData } from "@/lib/services/customer-dashboard";
import { requireUser } from "@/lib/auth/dal";

function formatPrice(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function getImageKind(value: string): ProductArtKind {
  const text = value.toLowerCase();
  if (/phone|mobile|tablet/.test(text)) return "phone";
  if (/laptop|computer|notebook/.test(text)) return "laptop";
  if (/watch|wearable/.test(text)) return "watch";
  if (/camera|photo/.test(text)) return "camera";
  if (/home|appliance|coffee|kitchen/.test(text)) return "home";
  return "headphones";
}

function AlertStatus({ status }: { status: "active" | "paused" | "triggered" }) {
  const style = status === "active" ? "bg-emerald-50 text-emerald-700" : status === "triggered" ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-500";
  return <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${style}`}>{status}</span>;
}

export default async function DashboardPage() {
  const user = await requireUser();
  const data = await getCustomerDashboardData(user.id);
  const displayName = user.fullName || user.email.split("@")[0] || "there";
  const unreadCount = data.notifications.filter((notification) => !notification.readAt).length;
  const activeCount = data.alerts.filter((alert) => alert.status === "active").length;

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-[#111a32]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[248px] flex-col border-r border-slate-200/80 bg-white px-5 py-6 lg:flex">
        <Link href="/" className="mb-10 flex items-center gap-2.5 px-2" aria-label="ShopSphere home"><span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white"><LayoutDashboard size={18} /></span><span className="text-[19px] font-bold tracking-[-0.7px]">shop<span className="text-indigo-600">sphere</span></span></Link>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.4px] text-slate-400">Your account</p>
        <nav aria-label="Dashboard sections" className="space-y-1">
          <a href="#overview" className="flex items-center gap-3 rounded-xl bg-indigo-50 px-3.5 py-3 text-sm font-semibold text-indigo-700"><LayoutDashboard size={18} /> Overview</a>
          <a href="#wishlist" className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-slate-500 hover:bg-slate-50"><Bookmark size={18} /> Wishlist <span className="ml-auto text-[11px]">{data.wishlist.length}</span></a>
          <a href="#alerts" className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-slate-500 hover:bg-slate-50"><BellRing size={18} /> Price alerts <span className="ml-auto text-[11px]">{activeCount}</span></a>
          <a href="#notifications" className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-slate-500 hover:bg-slate-50"><CircleHelp size={18} /> Notifications {unreadCount > 0 && <span className="ml-auto rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] text-white">{unreadCount}</span>}</a>
        </nav>
        <Link href="/products" className="mt-auto flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-semibold text-white transition hover:bg-indigo-700"><Plus size={15} /> Explore products</Link>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="min-w-0"><p className="truncate text-xs font-semibold">{displayName}</p><p className="truncate text-[10px] text-slate-400">{user.email}</p></div>
          <form action={signOut}><button type="submit" className="grid size-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Sign out"><LogOut size={16} /></button></form>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-slate-200/70 bg-white/95 px-5 backdrop-blur sm:px-8 lg:px-10">
          <Link href="/" className="text-base font-bold tracking-tight lg:hidden">shop<span className="text-indigo-600">sphere</span></Link>
          <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex"><Link href="/" className="hover:text-indigo-600">ShopSphere</Link><span>/</span><span className="font-semibold text-slate-700">Dashboard</span></div>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/products" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700"><Plus size={14} /> Track a product</Link>
            <form action={signOut} className="lg:hidden"><button type="submit" className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-500" aria-label="Sign out"><LogOut size={15} /></button></form>
          </div>
        </header>

        <main id="overview" className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <section className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="text-[11px] font-semibold uppercase tracking-[1.3px] text-indigo-600">Your ShopSphere</p><h1 className="mt-2 text-[28px] font-bold tracking-[-1px] text-[#131c37] sm:text-[34px]">Welcome back, {displayName}</h1><p className="mt-1.5 text-sm text-slate-500">Your saved products, price alerts, and in-app updates.</p></div>
            <p className="text-[10px] text-slate-400">Prices shown are the latest recorded seller offers.</p>
          </section>

          <section className="mb-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">Saved products</p><p className="mt-2 text-2xl font-bold">{data.wishlist.length}</p></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">Active price alerts</p><p className="mt-2 text-2xl font-bold">{activeCount}</p></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">Unread notifications</p><p className="mt-2 text-2xl font-bold">{unreadCount}</p></div>
          </section>

          <section id="wishlist" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">Keep close</p><h2 className="mt-1 text-lg font-bold tracking-tight">Your wishlist</h2></div><Link href="/products" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">Find products <ArrowRight size={14} /></Link></div>
            {data.errors.wishlist ? <p className="rounded-xl bg-rose-50 px-4 py-8 text-center text-xs text-rose-700">Your wishlist couldn’t be loaded. Please try again.</p> : data.wishlist.length ? (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {data.wishlist.map((item) => item.product ? (
                  <article key={item.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 p-3">
                    <div className="grid size-[68px] shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-100"><ProductArt kind={getImageKind(item.product.name)} imageUrl={item.product.imageUrl ?? undefined} name={item.product.name} /></div>
                    <div className="min-w-0 flex-1"><Link href={`/products/${item.product.slug}`} className="block truncate text-xs font-semibold text-[#17213d] hover:text-indigo-600">{item.product.name}</Link><p className="mt-1 truncate text-[10px] text-slate-400">{item.product.brand ?? "Brand not specified"}</p><p className="mt-1 text-[10px] text-slate-500">{item.product.lowestPrices.length ? `Lowest: ${item.product.lowestPrices.map((price) => formatPrice(price.price, price.currency)).join(" · ")}` : "No available offer"}</p></div>
                    <form action={removeWishlistProduct}><input type="hidden" name="wishlistId" value={item.id} /><button type="submit" className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Remove ${item.product.name} from wishlist`}><Trash2 size={15} /></button></form>
                  </article>
                ) : <article key={item.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs text-slate-500"><span>This product is no longer available.</span><form action={removeWishlistProduct}><input type="hidden" name="wishlistId" value={item.id} /><button type="submit" className="text-rose-600">Remove</button></form></article>)}
              </div>
            ) : <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-9 text-center"><Bookmark size={20} className="mx-auto text-slate-300" /><p className="mt-2 text-xs font-semibold text-slate-600">Your wishlist is empty</p><p className="mt-1 text-[10px] text-slate-400">Save a product to keep its latest available price close by.</p></div>}
          </section>

          <section id="alerts" className="mt-5 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="mb-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">Price watch</p><h2 className="mt-1 text-lg font-bold tracking-tight">Your price alerts</h2><p className="mt-1 text-xs text-slate-500">Active alerts watch for the lowest available seller price. Triggered alerts stay in your history.</p></div>
            {data.errors.alerts ? <p className="rounded-xl bg-rose-50 px-4 py-8 text-center text-xs text-rose-700">Your price alerts couldn’t be loaded. Please try again.</p> : data.alerts.length ? (
              <div className="divide-y divide-slate-100">
                {data.alerts.map((alert) => (
                  <article key={alert.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><Link href={alert.product ? `/products/${alert.product.slug}` : "/products"} className="truncate text-xs font-semibold text-[#17213d] hover:text-indigo-600">{alert.product?.name ?? "Unavailable product"}</Link><AlertStatus status={alert.status} /></div><p className="mt-1 text-[11px] text-slate-500">Target price: <strong className="text-slate-700">{formatPrice(alert.targetPrice, alert.currency)}</strong>{alert.triggeredAt ? ` · Triggered ${formatDate(alert.triggeredAt)}` : ""}</p></div>
                    <div className="flex items-center gap-2">
                      {alert.status !== "triggered" && <form action={setPriceAlertActive}><input type="hidden" name="alertId" value={alert.id} /><input type="hidden" name="active" value={alert.isActive ? "false" : "true"} /><button type="submit" className="h-9 rounded-lg border border-slate-200 px-3 text-[11px] font-semibold text-slate-600 hover:border-indigo-200 hover:text-indigo-600">{alert.isActive ? "Pause" : "Resume"}</button></form>}
                      <form action={removePriceAlert}><input type="hidden" name="alertId" value={alert.id} /><button type="submit" className="inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={13} /> Remove</button></form>
                    </div>
                  </article>
                ))}
              </div>
            ) : <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-9 text-center"><BellRing size={20} className="mx-auto text-slate-300" /><p className="mt-2 text-xs font-semibold text-slate-600">No price alerts yet</p><p className="mt-1 text-[10px] text-slate-400">Set a target price from a product’s comparison page.</p></div>}
          </section>

          <section id="notifications" className="mt-5 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="mb-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">In-app updates</p><h2 className="mt-1 text-lg font-bold tracking-tight">Notifications</h2><p className="mt-1 text-xs text-slate-500">Notifications are shown here in the app.</p></div>
            {data.errors.notifications ? <p className="rounded-xl bg-rose-50 px-4 py-8 text-center text-xs text-rose-700">Notifications couldn’t be loaded. Please try again.</p> : data.notifications.length ? (
              <div className="divide-y divide-slate-100">
                {data.notifications.map((notification) => (
                  <article key={notification.id} className="flex items-start gap-3 py-4">
                    <span className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.readAt ? "bg-slate-200" : "bg-indigo-500"}`} />
                    <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-[#17213d]">{notification.title}</p><p className="mt-1 text-xs leading-5 text-slate-600">{notification.body}</p><p className="mt-1.5 text-[10px] text-slate-400">{formatDate(notification.createdAt)}</p></div>
                    {!notification.readAt && <form action={markNotificationRead}><input type="hidden" name="notificationId" value={notification.id} /><button type="submit" className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-[10px] font-semibold text-slate-600 hover:border-indigo-200 hover:text-indigo-600"><Check size={12} /> Mark read</button></form>}
                  </article>
                ))}
              </div>
            ) : <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-9 text-center text-xs text-slate-500">You’re all caught up. New in-app updates will appear here.</p>}
          </section>
        </main>
      </div>
    </div>
  );
}
