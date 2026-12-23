import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AppUser = {
  id: string;
  email: string;
  fullName: string;
  role: "user" | "admin";
};

export async function getCurrentUser(): Promise<AppUser | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (error || typeof userId !== "string") return null;

  const [{ data: authData }, { data: profile, error: profileError }] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("profiles")
      .select("full_name, role")
      .eq("id", userId)
      .maybeSingle(),
  ]);

  if (profileError || !authData.user) return null;

  return {
    id: userId,
    email: authData.user.email ?? "",
    fullName: profile?.full_name ?? "",
    role: profile?.role === "admin" ? "admin" : "user",
  };
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fadmin");
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}
