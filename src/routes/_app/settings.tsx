import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: "Settings — WEST" }] }),
  component: () => (
    <h1 className="font-display text-[clamp(28px,3.4vw,40px)] font-normal tracking-[-0.03em]">
      Settings
    </h1>
  ),
});
