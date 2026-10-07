import { createFileRoute } from "@tanstack/react-router";

import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const Route = createFileRoute("/_auth/forgot-password")({
  head: () => ({
    meta: [{ title: "Reset your password — WEST" }, { name: "robots", content: "noindex" }],
  }),
  component: ForgotRoute,
});

function ForgotRoute() {
  const { redirect } = Route.useSearch();
  return <ForgotPasswordForm redirect={redirect} />;
}
