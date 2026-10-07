import { createFileRoute } from "@tanstack/react-router";

/** The form itself lives in the `_auth` layout (shared with /login); this route sets the URL and title. */
export const Route = createFileRoute("/_auth/signup")({
  head: () => ({
    meta: [{ title: "Create your account — WEST" }, { name: "robots", content: "noindex" }],
  }),
  component: () => null,
});
