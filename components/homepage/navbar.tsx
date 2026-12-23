import Link from "next/link";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { Logo } from "@/components/homepage/logo";

type NavbarProps = {
  user: { fullName: string; email: string } | null;
};

export function Navbar({ user }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-8 lg:px-10">
        <Logo />
        <nav aria-label="Main navigation" className="hidden items-center gap-8 text-[13px] font-medium text-slate-500 md:flex">
          <Link href="/" className="text-indigo-700">Home</Link>
          <Link href="/products" className="transition hover:text-indigo-600">Explore Products</Link>
          <Link href="/#categories" className="transition hover:text-indigo-600">Categories</Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2.5">
          {user ? (
            <Link href="/dashboard" className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:px-4 sm:text-sm">
              <LayoutDashboard size={15} /> <span className="hidden sm:inline">Dashboard</span><span className="sm:hidden">Account</span>
            </Link>
          ) : (
            <>
              <Link href="/login" className="inline-flex px-1.5 py-2 text-xs font-semibold text-slate-600 transition hover:text-indigo-600 sm:px-2 sm:text-sm">Log in</Link>
              <Link href="/signup" className="inline-flex h-10 items-center gap-1 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:gap-1.5 sm:px-4 sm:text-sm">Sign up <ArrowRight size={13} /></Link>
            </>
          )}
        </div>
      </div>
      <nav aria-label="Mobile navigation" className="flex gap-6 overflow-x-auto border-t border-slate-100 px-5 py-2.5 text-xs font-medium text-slate-500 md:hidden sm:px-8">
        <Link href="/" className="shrink-0 text-indigo-700">Home</Link>
        <Link href="/products" className="shrink-0">Explore Products</Link>
        <Link href="/#categories" className="shrink-0">Categories</Link>
      </nav>
    </header>
  );
}
