import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { ProductOffer } from "@/lib/catalogue-data";
import type { StoredPricePoint } from "@/lib/services/price-analysis";

const MAX_HISTORY_DAYS = 90;

export type StoredPriceHistoryResult = {
  byOffer: Record<string, StoredPricePoint[]>;
  error: boolean;
};

export async function getStoredPriceHistory(offers: ProductOffer[]): Promise<StoredPriceHistoryResult> {
  const offerIds = offers.map((offer) => offer.id);
  if (!offerIds.length) return { byOffer: {}, error: false };

  try {
    const supabase = await createClient();
    const since = new Date(Date.now() - MAX_HISTORY_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from("price_history")
      .select("id,offer_id,price,currency,recorded_at")
      .in("offer_id", offerIds)
      .gte("recorded_at", since)
      .order("recorded_at", { ascending: true })
      .limit(5000);

    if (error) return { byOffer: {}, error: true };

    const byOffer: Record<string, StoredPricePoint[]> = {};
    for (const row of (data ?? []) as Array<{ id: string; offer_id: string; price: number | string; currency: string; recorded_at: string }>) {
      const price = Number(row.price);
      if (!Number.isFinite(price) || price < 0) continue;
      (byOffer[row.offer_id] ??= []).push({
        id: row.id,
        offerId: row.offer_id,
        price,
        currency: row.currency,
        recordedAt: row.recorded_at,
      });
    }

    return { byOffer, error: false };
  } catch {
    return { byOffer: {}, error: true };
  }
}
