import Link from "next/link";
import { Logo } from "@/components/homepage/logo";

export function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-9 sm:grid-cols-[1.2fr_0.8fr_0.8fr] sm:px-8 sm:py-12 lg:px-10">
        <div>
          <Logo />
          <p className="mt-3 max-w-[290px] text-xs leading-5 text-slate-500">Smarter Shopping. Better Decisions. Compare with context and make the choice that works for you.</p>
        </div>
        <div>
          <h2 className="text-xs font-semibold text-[#17213d]">ShopSphere</h2>
          <div className="mt-3 flex flex-col items-start gap-2 text-xs text-slate-500">
            <Link href="/#about" className="hover:text-indigo-600">About</Link>
            <Link href="/#features" className="hover:text-indigo-600">Features</Link>
            <Link href="/#categories" className="hover:text-indigo-600">Categories</Link>
            <a href="#contact" className="hover:text-indigo-600">Contact</a>
          </div>
        </div>
        <div>
          <h2 className="text-xs font-semibold text-[#17213d]">Project information</h2>
          <p className="mt-3 text-xs leading-5 text-slate-500">ShopSphere is an MCA major project. Demo prices are illustrative; database prices show the latest recorded offers and are not a real-time guarantee.</p>
          <Link href="/signup" className="mt-3 inline-flex text-xs font-semibold text-indigo-600 hover:text-indigo-700">Create an account</Link>
        </div>
      </div>
      <div className="border-t border-slate-100"><div className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-4 text-[10px] text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10"><span>© {new Date().getFullYear()} ShopSphere</span><span>Product and price information is provided for comparison purposes.</span></div></div>
    </footer>
  );
}
