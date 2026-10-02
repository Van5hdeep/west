import { createFileRoute, Link } from "@tanstack/react-router";

import { WestLogo } from "@/components/west/WestLogo";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About WEST — Web Event Scraping Tool" },
      {
        name: "description",
        content:
          "WEST is a search engine for technology opportunities: hackathons, conferences, competitions, workshops and open-source programs.",
      },
      { property: "og:title", content: "About WEST — Web Event Scraping Tool" },
      {
        property: "og:description",
        content: "How WEST discovers, verifies and ranks technology opportunities from the web.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <WestLogo className="size-10 rounded-xl" />
      <h1 className="mt-5 text-2xl font-semibold sm:text-3xl">About WEST</h1>
      <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
        WEST — Web Event Scraping Tool — is a search engine for technology opportunities. Instead of
        checking a dozen hackathon platforms, community calendars and university pages, you search
        once and WEST surfaces what is open, closing soon and worth your weekend.
      </p>
      <div className="mt-8 space-y-6">
        {[
          {
            title: "Discover",
            body: "Server-side source adapters fetch configured public listing pages and normalise every discovered event into one schema.",
          },
          {
            title: "Verify",
            body: "Every result retains the exact URL collected from its source. A verified-source badge is shown only when that event URL remains on the configured source domain.",
          },
          {
            title: "Rank",
            body: "Results are ranked by relevance to your interests, deadline urgency, and how popular an opportunity is among other WEST users.",
          },
          {
            title: "Remind",
            body: "Save an opportunity and WEST tracks its registration deadline, alerting you 7, 3 or 1 day before it closes.",
          },
        ].map((s) => (
          <section key={s.title} className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-[15px] font-semibold">{s.title}</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{s.body}</p>
          </section>
        ))}
      </div>
      <p className="mt-8 text-[12.5px] text-muted-foreground">
        WEST currently crawls the configured public sources from its backend. Persistent storage and
        scheduled runs must be configured before a production deployment.{" "}
        <Link to="/sources" className="text-foreground underline underline-offset-4">
          See the sources
        </Link>{" "}
        See live source status.
      </p>
    </div>
  );
}
