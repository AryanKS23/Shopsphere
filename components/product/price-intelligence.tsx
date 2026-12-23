"use client";

import { useMemo, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, CalendarDays, CircleHelp } from "lucide-react";
import {
  calculatePriceMetrics,
  type PricePeriodDays,
  type StoredPricePoint,
} from "@/lib/services/price-analysis";
import type { ProductOffer } from "@/lib/catalogue-data";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const periods: PricePeriodDays[] = [7, 30, 90];

function formatPrice(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

function formatDateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date);
}

function formatRecordedDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function MetricCard({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 sm:p-4">
      <p className="text-[10px] font-medium text-slate-500 sm:text-[11px]">{label}</p>
      <p className="mt-1.5 truncate text-base font-bold tracking-tight text-[#131c37] sm:text-lg">{value}</p>
      {note && <p className="mt-1 text-[9px] text-slate-400 sm:text-[10px]">{note}</p>}
    </div>
  );
}

type ChartTooltipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: StoredPricePoint }>;
  currency: string;
};

function PriceTooltip({ active, payload, currency }: ChartTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-lg shadow-slate-900/10">
      <p className="text-[10px] text-slate-500">{formatRecordedDate(point.recordedAt)}</p>
      <p className="mt-1 text-sm font-bold text-[#131c37]">{formatPrice(point.price, currency)}</p>
    </div>
  );
}

export function PriceIntelligence({
  offers,
  historyByOffer,
  historyError = false,
}: {
  offers: ProductOffer[];
  historyByOffer: Record<string, StoredPricePoint[]>;
  historyError?: boolean;
}) {
  const [selectedOfferId, setSelectedOfferId] = useState(offers[0]?.id ?? "");
  const [period, setPeriod] = useState<PricePeriodDays>(30);
  const selectedOffer = offers.find((offer) => offer.id === selectedOfferId) ?? offers[0];
  const metrics = useMemo(() => {
    if (!selectedOffer) return null;
    return calculatePriceMetrics(
      selectedOffer.price,
      selectedOffer.currency,
      historyByOffer[selectedOffer.id] ?? [],
      period,
    );
  }, [historyByOffer, period, selectedOffer]);

  const sellerCounts = offers.reduce<Record<string, number>>((counts, offer) => {
    counts[offer.sellerName] = (counts[offer.sellerName] ?? 0) + 1;
    return counts;
  }, {});
  const selectedIndex = offers.findIndex((offer) => offer.id === selectedOffer?.id);
  const hasAnyHistory = selectedOffer ? (historyByOffer[selectedOffer.id]?.length ?? 0) > 0 : false;
  const priceChange = metrics?.change ?? null;

  return (
    <section aria-labelledby="price-intelligence-heading" className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[1.2px] text-indigo-600"><Activity size={13} /> Price intelligence</p>
          <h2 id="price-intelligence-heading" className="mt-1 text-lg font-bold tracking-tight text-[#131c37]">Historical price tracking</h2>
          <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">Review stored price records for each seller offer and the current listed price.</p>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          {offers.length > 1 && (
            <label className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-[10px] font-medium text-slate-500">
              <span className="shrink-0">Seller</span>
              <select value={selectedOffer?.id ?? ""} onChange={(event) => setSelectedOfferId(event.target.value)} className="max-w-[210px] bg-transparent text-xs font-semibold text-slate-800 outline-none">
                {offers.map((offer, index) => (
                  <option key={offer.id} value={offer.id}>
                    {offer.sellerName}{sellerCounts[offer.sellerName] > 1 ? ` · offer ${index + 1}` : ""} — {formatPrice(offer.price, offer.currency)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div aria-label="Select history period" className="inline-flex rounded-xl bg-slate-100 p-1">
            {periods.map((days) => (
              <button key={days} type="button" aria-pressed={period === days} onClick={() => setPeriod(days)} className={`rounded-lg px-3 py-1.5 text-[10px] font-semibold transition ${period === days ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>{days} days</button>
            ))}
          </div>
        </div>
      </div>

      {selectedOffer && metrics && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2.5 xl:grid-cols-5">
            <MetricCard label="Current seller price" value={formatPrice(metrics.currentPrice, metrics.currency)} note={`${selectedOffer.sellerName} · latest offer`} />
            <MetricCard label="Lowest recorded" value={metrics.lowest === null ? "No records" : formatPrice(metrics.lowest, metrics.currency)} note={`${period}-day window`} />
            <MetricCard label="Highest recorded" value={metrics.highest === null ? "No records" : formatPrice(metrics.highest, metrics.currency)} note={`${period}-day window`} />
            <MetricCard label="Average recorded" value={metrics.average === null ? "No records" : formatPrice(metrics.average, metrics.currency)} note={`${metrics.points.length} stored ${metrics.points.length === 1 ? "point" : "points"}`} />
            <MetricCard
              label={`Change · ${period} days`}
              value={priceChange === null ? "Need 2+ records" : `${priceChange > 0 ? "+" : ""}${formatPrice(priceChange, metrics.currency)}`}
              note={metrics.changePercent === null ? "First to latest stored price" : `${metrics.changePercent > 0 ? "+" : ""}${metrics.changePercent.toFixed(1)}% · first to latest`}
            />
          </div>

          <div className="mt-4 flex flex-col gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-3 text-[10px] leading-5 text-indigo-900 sm:flex-row sm:items-center sm:justify-between sm:px-4">
            <p className="inline-flex items-start gap-2"><CircleHelp size={14} className="mt-0.5 shrink-0 text-indigo-600" /><span><strong>Stored sample/demo data.</strong> Each chart point comes from a database price_history record; no historical values are generated or interpolated.</span></p>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-indigo-700"><CalendarDays size={13} /> Last offer check: {selectedOffer.checkedAt ? formatRecordedDate(selectedOffer.checkedAt) : "not recorded"}</span>
          </div>

          {historyError ? (
            <div className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-8 text-center">
              <p className="text-sm font-semibold text-rose-800">Price history couldn’t be loaded</p>
              <p className="mt-1 text-xs text-rose-700/80">Current seller prices are still shown above. Please try again later.</p>
            </div>
          ) : metrics.points.length ? (
            <div className="mt-4 rounded-xl border border-slate-100 bg-white px-1 py-4 sm:px-3">
              <div className="mb-2 flex items-center justify-between px-3">
                <p className="text-xs font-semibold text-slate-700">Price timeline</p>
                <p className="text-[10px] text-slate-400">{metrics.points.length} stored records</p>
              </div>
              <div className="h-[250px] w-full sm:h-[310px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics.points} margin={{ top: 12, right: 14, bottom: 4, left: 0 }}>
                    <CartesianGrid stroke="#e8ebf2" strokeDasharray="3 5" vertical={false} />
                    <XAxis dataKey="recordedAt" tickFormatter={formatDateLabel} tick={{ fill: "#8790a3", fontSize: 10 }} tickLine={false} axisLine={{ stroke: "#e6e9ef" }} minTickGap={24} />
                    <YAxis tickFormatter={(value: number) => formatPrice(value, metrics.currency)} tick={{ fill: "#8790a3", fontSize: 10 }} tickLine={false} axisLine={false} width={78} domain={["auto", "auto"]} />
                    <Tooltip content={(props) => <PriceTooltip {...props} currency={metrics.currency} />} cursor={{ stroke: "#c7c9fa", strokeDasharray: "4 4" }} />
                    <Line dataKey="price" type="linear" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 3, strokeWidth: 2, fill: "#fff", stroke: "#4f46e5" }} activeDot={{ r: 5, strokeWidth: 2, fill: "#fff", stroke: "#4f46e5" }} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-[#fafbfe] px-4 py-10 text-center">
              <div className="mx-auto grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-400"><CalendarDays size={18} /></div>
              <h3 className="mt-3 text-sm font-semibold text-slate-700">{hasAnyHistory ? `No stored records in the last ${period} days` : "No historical price records yet"}</h3>
              <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">{hasAnyHistory ? "Choose a longer time range to review earlier recorded prices." : "The current seller price is shown above. Historical metrics will appear after price_history records are stored."}</p>
            </div>
          )}

          {priceChange !== null && (
            <p className={`mt-3 inline-flex items-center gap-1 text-[10px] font-medium ${priceChange < 0 ? "text-emerald-700" : priceChange > 0 ? "text-amber-700" : "text-slate-500"}`}>
              {priceChange < 0 ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}
              Change compares the first and latest stored prices in the selected period.
            </p>
          )}
        </>
      )}

      {!offers.length && <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-[#fafbfe] px-4 py-8 text-center text-xs text-slate-500">Price tracking will be available when seller offers are added.</div>}
      {selectedIndex > 0 && <span className="sr-only">Selected offer {selectedIndex + 1} of {offers.length}</span>}
    </section>
  );
}
