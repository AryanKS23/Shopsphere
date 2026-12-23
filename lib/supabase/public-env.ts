import { z } from "zod";

const publicEnvSchema = z.object({
  url: z.url("NEXT_PUBLIC_SUPABASE_URL must be a valid URL."),
  key: z.string().min(1, "Set the Supabase publishable key in .env.local."),
});

export function getSupabasePublicEnv() {
  const result = publicEnvSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    // Keep the anon-key fallback for existing Supabase projects using legacy keys.
    key:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });

  if (!result.success) {
    throw new Error(result.error.issues.map((issue) => issue.message).join(" "));
  }

  return result.data;
}
