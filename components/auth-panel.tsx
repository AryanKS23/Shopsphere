import { Command, ShieldCheck, Sparkles, TrendingDown } from "lucide-react";
import Link from "next/link";

export function AuthPanel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#f7f8fc] lg:grid lg:grid-cols-[1fr_0.9fr]">
      <section className="flex min-h-screen flex-col justify-center px-6 py-10 sm:px-12 lg:px-16 xl:px-24">
        <Link href="/" className="absolute left-6 top-6 flex items-center gap-2.5 sm:left-12 lg:left-16 xl:left-24">
          <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white"><Command size={19} strokeWidth={2.5} /></span>
          <span className="text-[18px] font-bold tracking-[-0.7px] text-[#111a32]">shop<span className="text-indigo-600">sphere</span></span>
        </Link>
        <div className="mx-auto w-full max-w-[390px] pt-12 lg:pt-4">
          <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.8px] text-indigo-700"><Sparkles size={12} /> Shop with confidence</div>
          <h1 className="text-[30px] font-bold tracking-[-1.2px] text-[#111a32]">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>
          {children}
          <p className="mt-8 text-center text-[10px] leading-5 text-slate-400">By continuing, you agree to use ShopSphere responsibly.<br />Your account is protected with secure authentication.</p>
        </div>
      </section>
      <aside className="relative hidden overflow-hidden bg-[#131d3a] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="pointer-events-none absolute -right-28 top-[-80px] size-[520px] rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute right-[-20px] top-[20px] size-[350px] rounded-full border border-white/[0.07]" />
        <div className="relative z-[1] max-w-lg pt-12 xl:pt-20">
          <div className="grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.06] text-indigo-200"><TrendingDown size={24} /></div>
          <h2 className="mt-7 text-[34px] font-semibold leading-tight tracking-[-1.3px]">Good choices feel even better at the <span className="text-indigo-300">right price.</span></h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">Keep your shopping organized, compare offers, and get a clear view of the prices that matter to you.</p>
        </div>
        <div className="relative z-[1] rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300"><ShieldCheck size={18} /></span><div><p className="text-xs font-semibold">Your account, kept secure</p><p className="mt-1 text-[11px] text-slate-300">Private by design. Your saved items belong to you.</p></div></div>
        </div>
      </aside>
    </main>
  );
}
