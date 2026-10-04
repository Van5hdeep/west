import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarPlus, Download, Info, LayoutGrid, List } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { NowProvider } from "@/components/explore/Countdown";
import { EventCard } from "@/components/explore/EventCard";
import { EventRow } from "@/components/explore/EventRow";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { searchOpportunities } from "@/lib/api";
import { downloadIcs } from "@/lib/calendar";
import { filterOpportunities } from "@/lib/opportunities";
import { closedSavedIds, groupSaved } from "@/lib/saved-groups";
import { useSaved } from "@/lib/saved-store";

export const Route = createFileRoute("/_app/saved")({
  head: () => ({
    meta: [
      { title: "Saved — WEST" },
      {
        name: "description",
        content: "Your saved hackathons, grouped by when registration closes.",
      },
      { property: "og:title", content: "Saved — WEST" },
      { property: "og:description", content: "Track deadlines for the hackathons you saved." },
    ],
  }),
  component: SavedPage,
});

function download(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function SavedPage() {
  const { savedIds, clearIds, alertOffsets } = useSaved();
  const [view, setView] = useState<"list" | "grid">("list");

  const index = useQuery({
    queryKey: ["opportunities", "all"],
    queryFn: () => searchOpportunities({ perPage: 2000 }),
    staleTime: 5 * 60_000,
  });

  const open = useMemo(() => filterOpportunities({}, index.data?.results ?? []), [index.data]);
  const saved = useMemo(() => {
    const wanted = new Set(savedIds);
    return open.filter((event) => wanted.has(event.id));
  }, [open, savedIds]);
  const groups = useMemo(() => groupSaved(saved), [saved]);

  // Only claim something closed once the index has actually loaded.
  const closed = index.data ? closedSavedIds(savedIds, new Set(open.map((event) => event.id))) : [];

  const exportCalendar = () => {
    const ok = downloadIcs(saved, "west-saved-hackathons", { reminders: alertOffsets });
    if (ok) toast.success("Calendar file downloaded");
    else toast.error("None of your saved hackathons have dates to add");
  };

  const exportJson = () => {
    const date = new Date().toISOString().slice(0, 10);
    download(`west-saved-${date}.json`, JSON.stringify(saved, null, 2), "application/json");
    toast.success("Your saved list was downloaded");
  };

  return (
    <div className="mx-auto max-w-[1100px] space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(28px,3.4vw,40px)] font-normal leading-[1.05] tracking-[-0.03em]">
            Saved{" "}
            <span className="ml-1 font-mono text-[18px] font-normal text-muted-foreground">
              {savedIds.length}
            </span>
          </h1>
          <p className="mt-2 text-[14px] text-muted-foreground">
            Grouped by when registration closes. Stored only in this browser.
          </p>
        </div>

        {saved.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup
              type="single"
              value={view}
              onValueChange={(next) => next && setView(next as "list" | "grid")}
              aria-label="Layout"
              className="rounded-full border border-border bg-card p-1"
            >
              <ToggleGroupItem
                value="list"
                aria-label="List view"
                className="size-8 rounded-full data-[state=on]:bg-signal-soft data-[state=on]:text-signal"
              >
                <List className="size-4" />
              </ToggleGroupItem>
              <ToggleGroupItem
                value="grid"
                aria-label="Grid view"
                className="size-8 rounded-full data-[state=on]:bg-signal-soft data-[state=on]:text-signal"
              >
                <LayoutGrid className="size-4" />
              </ToggleGroupItem>
            </ToggleGroup>
            <Button variant="secondary" onClick={exportCalendar}>
              <CalendarPlus /> Add all to calendar
            </Button>
            <Button variant="secondary" onClick={exportJson}>
              <Download /> Export JSON
            </Button>
          </div>
        )}
      </header>

      {closed.length > 0 && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-[14px] text-muted-foreground"
        >
          <Info className="size-4 shrink-0" />
          <span className="flex-1">
            {closed.length} saved {closed.length === 1 ? "hackathon" : "hackathons"} closed and{" "}
            {closed.length === 1 ? "was" : "were"} removed from the index.
          </span>
          <Button variant="ghost" size="sm" onClick={() => clearIds(closed)}>
            Clear closed
          </Button>
        </div>
      )}

      {index.isLoading ? (
        <p className="text-[14px] text-muted-foreground">Loading your saved hackathons…</p>
      ) : saved.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
          <h2 className="font-display text-[22px] font-normal tracking-[-0.02em]">
            Nothing saved yet
          </h2>
          <p className="max-w-md text-[14px] text-muted-foreground">
            Tap the bookmark on any hackathon to keep it here. Saved events stay in this browser.
          </p>
          <Button asChild size="lg" className="mt-2">
            <Link to="/explore">Explore hackathons</Link>
          </Button>
        </div>
      ) : (
        <NowProvider>
          <div className="space-y-10">
            {groups.map((group) => (
              <section key={group.id} aria-labelledby={`saved-${group.id}`}>
                <h2
                  id={`saved-${group.id}`}
                  className="text-eyebrow mb-4 flex items-center gap-2 text-muted-foreground"
                >
                  {group.label}
                  <span className="font-mono text-[12px] normal-case tracking-normal">
                    {group.items.length}
                  </span>
                </h2>
                {view === "list" ? (
                  <ul className="space-y-3">
                    {group.items.map((event) => (
                      <li key={event.id}>
                        <EventRow event={event} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
                    {group.items.map((event) => (
                      <li key={event.id}>
                        <EventCard event={event} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </NowProvider>
      )}
    </div>
  );
}
