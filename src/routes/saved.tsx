import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { registrationBucket } from "@/lib/opportunities";
import { fetchSavedOpportunities } from "@/lib/api";
import { useSaved } from "@/lib/saved-store";
import { EventCard } from "@/components/west/EventCard";
import { EmptyResults } from "@/components/west/EmptyResults";
import { DeadlineAlerts } from "@/components/west/DeadlineAlerts";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved Opportunities — WEST" },
      {
        name: "description",
        content:
          "Your saved hackathons, conferences and open-source programs, grouped by registration status.",
      },
      { property: "og:title", content: "Saved Opportunities — WEST" },
      {
        property: "og:description",
        content: "Track deadlines for the opportunities you saved on WEST.",
      },
    ],
  }),
  component: SavedPage,
});

const GROUPS = ["Open", "Closing Soon", "Upcoming", "Completed"] as const;

function SavedPage() {
  const { savedIds } = useSaved();
  const savedQuery = useQuery({
    queryKey: ["saved-opportunities", savedIds],
    queryFn: () => fetchSavedOpportunities(savedIds),
    enabled: savedIds.length > 0,
  });
  const saved = savedQuery.data ?? [];

  const grouped = GROUPS.map((group) => ({
    group,
    items: saved.filter((o) => {
      const bucket = registrationBucket(o);
      if (group === "Open") return bucket === "Open";
      if (group === "Closing Soon") return bucket === "Closing Soon";
      if (group === "Upcoming") return bucket === "Upcoming";
      return bucket === "Completed" || bucket === "Closed";
    }),
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">Saved Opportunities</h1>
      <p className="mt-1.5 text-[13.5px] text-muted-foreground">
        {saved.length} saved · grouped by registration status.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-9">
          {saved.length === 0 && (
            <EmptyResults
              title="Nothing saved yet"
              message="Save an opportunity from Discover or search results and it will show up here."
            />
          )}
          {grouped.map(({ group, items }) =>
            items.length === 0 ? null : (
              <section key={group}>
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {group === "Completed"
                    ? "Completed / Closed"
                    : `Registration ${group === "Open" ? "Open" : group}`}
                  <span className="font-mono text-[11px]">{items.length}</span>
                </h2>
                <div className="mt-3.5 space-y-3.5">
                  {items.map((o) => (
                    <EventCard key={o.id} opportunity={o} savedView />
                  ))}
                </div>
              </section>
            ),
          )}
        </div>

        <aside className="space-y-4">
          <DeadlineAlerts />
          <div className="rounded-2xl border border-border bg-surface p-4 text-[12.5px] text-muted-foreground">
            Saved listings are matched against the most recent backend crawl. A scheduled production
            crawler will re-check them automatically.{" "}
            <Link to="/sources" className="text-foreground underline underline-offset-4">
              See monitored sources
            </Link>
            .
          </div>
        </aside>
      </div>
    </div>
  );
}
