import Link from "next/link";
import { CircleDollarSign } from "lucide-react";

export function Logo() {
  return (
    <Link href="/" aria-label="ShopSphere home" className="inline-flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
        <CircleDollarSign size={19} strokeWidth={2.2} />
      </span>
      <span className="text-[19px] font-bold tracking-[-0.8px] text-[#101a36]">
        Shop<span className="text-indigo-600">Sphere</span>
      </span>
    </Link>
  );
}
