import Link from "next/link";
import { ArrowUpRight, Headphones, House, Laptop, Shirt, Smartphone, Sparkles } from "lucide-react";

const categories = [
  { name: "Electronics", icon: Sparkles, tone: "bg-indigo-50 text-indigo-600", detail: "Gadgets & gear" },
  { name: "Mobiles", icon: Smartphone, tone: "bg-blue-50 text-blue-600", detail: "Phones & tablets" },
  { name: "Laptops", icon: Laptop, tone: "bg-violet-50 text-violet-600", detail: "Work & play" },
  { name: "Fashion", icon: Shirt, tone: "bg-rose-50 text-rose-600", detail: "Everyday style" },
  { name: "Home Appliances", icon: House, tone: "bg-amber-50 text-amber-700", detail: "Make home work" },
  { name: "Accessories", icon: Headphones, tone: "bg-emerald-50 text-emerald-700", detail: "Finishing touches" },
];

export function Categories() {
  return (
    <section id="categories" className="scroll-mt-28 py-14 sm:py-[72px]">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-indigo-600">A good place to start</p>
          <h2 className="mt-2 text-2xl font-bold tracking-[-0.8px] text-[#131c37] sm:text-[28px]">Browse by category</h2>
        </div>
        <p className="hidden max-w-[300px] text-right text-xs leading-5 text-slate-500 sm:block">Explore everyday essentials and compare what matters to you.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map(({ name, icon: Icon, tone, detail }) => (
          <Link key={name} href="#featured" className="group rounded-2xl border border-slate-200/90 bg-white p-4 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-sm sm:p-5">
            <span className={`grid size-10 place-items-center rounded-xl ${tone}`}><Icon size={19} strokeWidth={1.9} /></span>
            <span className="mt-4 flex items-center justify-between gap-1 text-xs font-semibold text-[#17213d]">{name}<ArrowUpRight size={13} className="shrink-0 text-slate-300 transition group-hover:text-indigo-600" /></span>
            <span className="mt-1 block text-[10px] text-slate-400">{detail}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
