"use client";

import { useActionState } from "react";
import { Bookmark, Check, LoaderCircle } from "lucide-react";
import { saveWishlistProduct } from "@/app/actions/customer";

export function SaveProductButton({ productId, compact = false }: { productId: string; compact?: boolean }) {
  const [state, formAction, isPending] = useActionState(saveWishlistProduct, {});
  return (
    <div>
      <form action={formAction}>
        <input type="hidden" name="productId" value={productId} />
        <button type="submit" disabled={isPending} className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-slate-600 transition hover:border-indigo-200 hover:text-indigo-600 disabled:opacity-60 ${compact ? "w-9 px-0" : ""}`} aria-label={compact ? "Save product to wishlist" : undefined}>
          {isPending ? <LoaderCircle size={14} className="animate-spin" /> : state.message ? <Check size={14} /> : <Bookmark size={14} />}
          {!compact && (isPending ? "Saving…" : state.message ? "Saved" : "Save")}
        </button>
      </form>
      {state.error && <p role="alert" className="mt-1 text-[10px] text-rose-600">{state.error}</p>}
      {state.message && !compact && <p role="status" className="mt-1 text-[10px] text-emerald-700">{state.message}</p>}
    </div>
  );
}
