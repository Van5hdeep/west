import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { WelcomePage } from "@/components/onboarding/WelcomePage";
import { safeRedirect } from "@/lib/onboarding";

export const Route = createFileRoute("/welcome")({
  validateSearch: z.object({ redirect: z.unknown().transform(safeRedirect) }),
  head: () => ({
    meta: [{ title: "Welcome — WEST" }, { name: "robots", content: "noindex" }],
  }),
  component: WelcomeRoute,
});

function WelcomeRoute() {
  const { redirect } = Route.useSearch();
  return <WelcomePage redirect={redirect} />;
}
