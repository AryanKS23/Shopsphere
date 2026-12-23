export default function Loading() {
  return (
    <main aria-label="Loading ShopSphere" className="min-h-screen bg-white">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <div className="h-9 w-36 animate-pulse rounded-lg bg-slate-100" />
        <div className="hidden gap-7 md:flex"><div className="h-3 w-12 animate-pulse rounded bg-slate-100" /><div className="h-3 w-28 animate-pulse rounded bg-slate-100" /><div className="h-3 w-16 animate-pulse rounded bg-slate-100" /></div>
        <div className="h-9 w-24 animate-pulse rounded-xl bg-slate-100" />
      </div>
      <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-8 lg:px-10">
        <div className="h-[390px] animate-pulse rounded-[28px] bg-slate-100 sm:h-[440px]" />
        <div className="mt-14 h-8 w-56 animate-pulse rounded bg-slate-100" />
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-2xl bg-slate-100" />)}</div>
      </div>
    </main>
  );
}
