import type { ReactNode } from "react";

export function AdminTable({ headings, children, empty }: { headings: string[]; children: ReactNode; empty: string }) {
  const hasRows = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full min-w-[620px] border-collapse text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500"><tr>{headings.map((heading) => <th key={heading} className="px-3 py-3 font-bold">{heading}</th>)}</tr></thead>{hasRows && <tbody className="divide-y divide-slate-100 bg-white">{children}</tbody>}</table>{!hasRows && <p className="p-5 text-center text-xs text-slate-500">{empty}</p>}</div>;
}

export function AdminRow({ children }: { children: ReactNode }) {
  return <tr className="align-top">{children}</tr>;
}

export function AdminCell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <td className={`px-3 py-3 ${className}`}>{children}</td>;
}
