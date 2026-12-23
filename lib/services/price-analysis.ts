export type PricePeriodDays = 7 | 30 | 90;

export type StoredPricePoint = {
  id: string;
  offerId: string;
  price: number;
  currency: string;
  recordedAt: string;
};

export type PriceMetrics = {
  currentPrice: number;
  currency: string;
  points: StoredPricePoint[];
  lowest: number | null;
  highest: number | null;
  average: number | null;
  change: number | null;
  changePercent: number | null;
};

export function filterPriceHistory(
  points: StoredPricePoint[],
  days: PricePeriodDays,
  now = Date.now(),
) {
  const periodStart = now - days * 24 * 60 * 60 * 1000;
  return points
    .filter((point) => {
      const timestamp = Date.parse(point.recordedAt);
      return Number.isFinite(timestamp) && timestamp >= periodStart && timestamp <= now;
    })
    .sort((a, b) => Date.parse(a.recordedAt) - Date.parse(b.recordedAt));
}

export function calculatePriceMetrics(
  currentPrice: number,
  currency: string,
  history: StoredPricePoint[],
  days: PricePeriodDays,
  now = Date.now(),
): PriceMetrics {
  const points = filterPriceHistory(history, days, now)
    .filter((point) => point.currency === currency && Number.isFinite(point.price) && point.price >= 0);

  if (!points.length) {
    return { currentPrice, currency, points: [], lowest: null, highest: null, average: null, change: null, changePercent: null };
  }

  const prices = points.map((point) => point.price);
  const first = points[0].price;
  const last = points[points.length - 1].price;
  const change = points.length > 1 ? last - first : null;

  return {
    currentPrice,
    currency,
    points,
    lowest: Math.min(...prices),
    highest: Math.max(...prices),
    average: Math.round((prices.reduce((sum, price) => sum + price, 0) / prices.length) * 100) / 100,
    change,
    changePercent: change !== null && first > 0 ? (change / first) * 100 : null,
  };
}
