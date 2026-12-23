"use client";

import { useActionState, useState } from "react";
import { LoaderCircle, Save } from "lucide-react";
import { updateOfferPrice } from "@/app/actions/admin-offers";
import type { AdminOfferOption } from "@/lib/services/admin-offers";

export function OfferUpdateForm({ offers }: { offers: AdminOfferOption[] }) {
  const [state, formAction, isPending] = useActionState(updateOfferPrice, {});
  const [selectedId, setSelectedId] = useState(offers[0]?.id ?? "");
  const selected = offers.find((offer) => offer.id === selectedId) ?? offers[0];

  if (!offers.length) return <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-xs text-slate-500">No seller offers are available to update.</p>;

  return (
    <form action={formAction} className="space-y-4">
      <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Seller offer</span><select name="offerId" value={selected?.id} onChange={(event) => setSelectedId(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-400">
        {offers.map((offer) => <option key={offer.id} value={offer.id}>{offer.productName} — {offer.sellerName} ({offer.currency} {offer.price.toFixed(2)})</option>)}
      </select></label>
      {selected && <div className="grid gap-3 sm:grid-cols-3">
        <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">New price</span><input key={selected.id} name="price" type="number" min="0" max="9999999999.99" step="0.01" required defaultValue={selected.price.toFixed(2)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-400" /></label>
        <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Currency</span><input key={`${selected.id}-currency`} name="currency" required minLength={3} maxLength={3} pattern="[A-Z]{3}" defaultValue={selected.currency} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm uppercase outline-none focus:border-indigo-400" /></label>
        <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Availability</span><select key={`${selected.id}-stock`} name="inStock" defaultValue={String(selected.inStock)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-400"><option value="true">In stock</option><option value="false">Out of stock</option></select></label>
      </div>}
      {state.error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{state.error}</p>}
      {state.message && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{state.message}</p>}
      <button type="submit" disabled={isPending} className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{isPending ? <LoaderCircle size={14} className="animate-spin" /> : <Save size={14} />}{isPending ? "Saving offer…" : "Save offer price"}</button>
      <p className="text-[10px] leading-4 text-slate-400">Saving records the new price, evaluates active target alerts, and creates in-app notifications in one database operation.</p>
    </form>
  );
}
