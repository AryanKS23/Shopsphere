export default function ProductDetailsLoading() {
  return (
    <main aria-label="Loading product details" className="min-h-screen bg-[#f8f9fc]">
      <div className="h-[68px] border-b border-slate-200 bg-white" />
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="h-3 w-36 animate-pulse rounded bg-slate-200" />
        <div className="mt-5 grid gap-5 lg:grid-cols-[0.88fr_1.12fr]">
          <div className="h-[470px] animate-pulse rounded-2xl bg-white" />
          <div className="h-[470px] animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    </main>
  );
}
