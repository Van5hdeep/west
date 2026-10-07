import { createFileRoute } from "@tanstack/react-router";

/** The form itself lives in the `_auth` layout (shared with /signup); this route sets the URL and title. */
export const Route = createFileRoute("/_auth/login")({
  head: () => ({
    meta: [{ title: "Sign in — WEST" }, { name: "robots", content: "noindex" }],
  }),
  component: () => null,
});
