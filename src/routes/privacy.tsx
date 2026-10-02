import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — WEST" },
      {
        name: "description",
        content:
          "How WEST handles saved opportunities, deadline alert preferences and crawled public event data.",
      },
      { property: "og:title", content: "Privacy — WEST" },
      {
        property: "og:description",
        content: "Saved items and alert preferences stay in your browser in this prototype.",
      },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">Privacy</h1>
      <div className="mt-6 space-y-5 text-[13.5px] leading-relaxed text-muted-foreground">
        <p>
          WEST indexes configured publicly available listing pages. It does not scrape private,
          gated or login-protected content, and it always links back to the original source.
        </p>
        <p>
          In this prototype, saved opportunities and deadline alert preferences are stored locally
          in your browser. Nothing is sent to a server and no account is required.
        </p>
        <p>
          Recommendation and popularity indicators are not currently used to rank live listings.
        </p>
        <p>
          Source owners can request removal of a listing at{" "}
          <a href="mailto:hello@west.dev" className="text-foreground underline underline-offset-4">
            hello@west.dev
          </a>
          .
        </p>
      </div>
    </div>
  );
}
