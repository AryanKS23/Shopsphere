export default function ProductsLoading() {
  return (
    <main aria-label="Loading product catalogue" className="min-h-screen bg-[#f8f9fc]">
      <div className="h-[68px] border-b border-slate-200 bg-white" />
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="h-8 w-72 animate-pulse rounded bg-slate-200" />
        <div className="mt-7 h-16 animate-pulse rounded-2xl bg-white" />
        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-[330px] animate-pulse rounded-2xl bg-white" />)}</div>
      </div>
    </main>
  );
}
