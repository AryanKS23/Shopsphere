"use client";

import { useActionState } from "react";
import { BellRing, LoaderCircle } from "lucide-react";
import { createPriceAlert } from "@/app/actions/customer";

export function PriceAlertForm({ productId, currencies }: { productId: string; currencies: string[] }) {
  const [state, formAction, isPending] = useActionState(createPriceAlert, {});
  if (!currencies.length) return <p className="text-xs text-slate-500">Add an available seller offer before setting a price alert.</p>;

  return (
    <div>
      <form action={formAction} className="flex flex-col gap-2 sm:flex-row">
        <input type="hidden" name="productId" value={productId} />
        <label className="sr-only" htmlFor="target-price">Target price</label>
        <input id="target-price" name="targetPrice" type="number" inputMode="decimal" min="0.01" max="9999999999.99" step="0.01" required placeholder="Your target price" className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" />
        <label className="sr-only" htmlFor="target-currency">Target currency</label>
        <select id="target-currency" name="currency" defaultValue={currencies[0]} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400">
          {currencies.map((currency) => <option key={currency} value={currency}>{currency}</option>)}
        </select>
        <button type="submit" disabled={isPending} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60">
          {isPending ? <LoaderCircle size={14} className="animate-spin" /> : <BellRing size={14} />}
          {isPending ? "Saving…" : "Set alert"}
        </button>
      </form>
      {state.error && <p role="alert" className="mt-2 text-xs text-rose-600">{state.error}</p>}
      {state.message && <p role="status" className="mt-2 text-xs text-emerald-700">{state.message}</p>}
      <p className="mt-2 text-[10px] leading-4 text-slate-400">In-app notification only when the lowest available seller price reaches your target.</p>
    </div>
  );
}
