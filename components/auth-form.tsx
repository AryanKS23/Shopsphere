"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { signIn, signUp, type AuthActionState } from "@/app/actions/auth";

type AuthFormProps = {
  mode: "login" | "signup";
  nextPath?: string;
};

const initialState: AuthActionState = {};

export function AuthForm({ mode, nextPath = "/dashboard" }: AuthFormProps) {
  const action = mode === "login" ? signIn : signUp;
  const [state, formAction, isPending] = useActionState(action, initialState);
  const isSignup = mode === "signup";

  return (
    <form action={formAction} className="mt-7 space-y-4">
      {isSignup && (
        <div>
          <label htmlFor="fullName" className="mb-1.5 block text-xs font-semibold text-slate-700">Full name</label>
          <input id="fullName" name="fullName" autoComplete="name" required minLength={2} maxLength={80} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" placeholder="Alex Smith" />
        </div>
      )}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-slate-700">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" placeholder="you@example.com" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-slate-700">Password</label>
        <input id="password" name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} required minLength={isSignup ? 8 : 1} maxLength={72} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" placeholder={isSignup ? "At least 8 characters" : "Your password"} />
      </div>
      {!isSignup && <input type="hidden" name="next" value={nextPath} />}

      {state.error && <p role="alert" className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">{state.error}</p>}
      {state.message && <p role="status" className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-xs leading-5 text-emerald-800">{state.message}</p>}

      <button type="submit" disabled={isPending} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-70">
        {isPending ? <><LoaderCircle size={16} className="animate-spin" /> Please wait…</> : <>{isSignup ? "Create account" : "Sign in"} <ArrowRight size={15} /></>}
      </button>

      <p className="pt-2 text-center text-xs text-slate-500">
        {isSignup ? "Already have an account? " : "New to ShopSphere? "}
        <Link href={isSignup ? "/login" : "/signup"} className="font-semibold text-indigo-600 hover:text-indigo-700">{isSignup ? "Sign in" : "Create an account"}</Link>
      </p>
    </form>
  );
}
