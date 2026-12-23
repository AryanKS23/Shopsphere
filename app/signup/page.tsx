import { AuthForm } from "@/components/auth-form";
import { AuthPanel } from "@/components/auth-panel";

export default function SignupPage() {
  return (
    <AuthPanel title="Create your account" subtitle="A clearer way to compare prices starts with a few details.">
      <AuthForm mode="signup" />
    </AuthPanel>
  );
}
