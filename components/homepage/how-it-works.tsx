import { BellRing, ChartNoAxesCombined, SearchCheck, Target } from "lucide-react";

const steps = [
  { number: "01", title: "Compare prices", text: "See available seller offers together in one simple view.", icon: SearchCheck },
  { number: "02", title: "Track price history", text: "Understand how a product’s recorded price has moved over time.", icon: ChartNoAxesCombined },
  { number: "03", title: "Set a target price", text: "Choose the price that feels right for your budget.", icon: Target },
  { number: "04", title: "Get notifications", text: "Be notified when a tracked price reaches your target.", icon: BellRing },
];

export function HowItWorks() {
  return (
    <section id="features" className="scroll-mt-28 py-14 sm:py-[72px]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mx-auto mb-9 max-w-xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-indigo-600">A clearer way to shop</p>
          <h2 className="mt-2 text-2xl font-bold tracking-[-0.8px] text-[#131c37] sm:text-[28px]">Good decisions, in four simple steps</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">From the first comparison to the moment a price feels right.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map(({ number, title, text, icon: Icon }) => (
            <article key={number} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Icon size={19} strokeWidth={1.8} /></span><span className="text-xs font-semibold tracking-widest text-slate-300">{number}</span></div>
              <h3 className="mt-5 text-sm font-semibold text-[#17213d]">{title}</h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-500">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
