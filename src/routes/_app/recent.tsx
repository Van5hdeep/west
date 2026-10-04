import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { EmptyResults } from "@/components/west/EmptyResults";
import { NowProvider } from "@/components/explore/Countdown";
import { EventRow } from "@/components/explore/EventRow";
import { Button } from "@/components/ui/button";
import { searchOpportunities } from "@/lib/api";
import { useRecent } from "@/lib/recent-store";

export const Route = createFileRoute("/_app/recent")({
  head: () => ({ meta: [{ title: "Recently viewed — WEST" }] }),
  component: RecentPage,
});

function RecentPage() {
  const { ids, clear } = useRecent();
  const { data, isLoading } = useQuery({
    queryKey: ["opportunities", "all"],
    queryFn: () => searchOpportunities({ perPage: 2000 }),
    staleTime: 5 * 60_000,
  });

  const byId = new Map((data?.results ?? []).map((event) => [event.id, event]));
  const events = ids.map((id) => byId.get(id)).filter((event) => event !== undefined);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[clamp(28px,3.4vw,40px)] font-normal tracking-[-0.03em]">
            Recently viewed
          </h1>
          <p className="mt-2 text-[14px] text-muted-foreground">
            The last 20 hackathons you opened. Stored only in this browser.
          </p>
        </div>
        {events.length > 0 && (
          <Button variant="secondary" onClick={clear}>
            Clear list
          </Button>
        )}
      </div>

      <div className="mt-8 space-y-3.5">
        {isLoading ? null : events.length === 0 ? (
          <EmptyResults title="Nothing viewed yet" message="Hackathons you open show up here." />
        ) : (
          <NowProvider>
            {events.map((event) => (
              <EventRow key={event.id} event={event} />
            ))}
          </NowProvider>
        )}
      </div>
    </div>
  );
}
