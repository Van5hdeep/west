import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/shell/AppShell";

/** Pathless layout: every app page renders inside the sidebar shell. */
export const Route = createFileRoute("/_app")({
  component: AppShell,
});
