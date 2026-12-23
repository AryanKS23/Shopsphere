import { AuthForm } from "@/components/auth-form";
import { AuthPanel } from "@/components/auth-panel";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const nextPath = params.next?.startsWith("/") && !params.next.startsWith("//") && !params.next.startsWith("/\\")
    ? params.next
    : "/dashboard";

  return (
    <AuthPanel title="Welcome back" subtitle="Sign in to pick up where your price watch left off.">
      {params.error === "confirmation" && <p role="alert" className="mt-5 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800">That confirmation link could not be verified. Request a fresh link or try signing in.</p>}
      <AuthForm mode="login" nextPath={nextPath} />
    </AuthPanel>
  );
}
