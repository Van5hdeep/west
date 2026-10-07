import { createFileRoute, Link } from "@tanstack/react-router";

import { ProblemCard, VerifyingCard } from "@/components/auth/AuthStatus";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-store";

export const Route = createFileRoute("/_auth/reset-password")({
  head: () => ({
    meta: [{ title: "Choose a new password — WEST" }, { name: "robots", content: "noindex" }],
  }),
  component: ResetRoute,
});

function ResetRoute() {
  const { status } = useAuth();
  if (status === "loading") return <VerifyingCard title="One moment…" />;
  if (status === "signed-in") return <ResetPasswordForm />;
  return (
    <ProblemCard
      title="This reset link isn't active"
      body="It may have expired or already been used. Ask for a new one and we'll email it right away."
    >
      <Button asChild size="lg" className="h-12 w-full">
        <Link to="/forgot-password">Send a new link</Link>
      </Button>
      <Button asChild size="lg" variant="ghost" className="h-12 w-full">
        <Link to="/login">Back to sign in</Link>
      </Button>
    </ProblemCard>
  );
}
