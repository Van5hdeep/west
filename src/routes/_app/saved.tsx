import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarPlus, Download, Info, LayoutGrid, List, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { NowProvider } from "@/components/explore/Countdown";
import { EventCard } from "@/components/explore/EventCard";
import { EventRow } from "@/components/explore/EventRow";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { searchOpportunities } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import { downloadIcs } from "@/lib/calendar";
import { filterOpportunities } from "@/lib/opportunities";
import { closedSavedIds, groupSaved } from "@/lib/saved-groups";
import { useSaved } from "@/lib/saved-store";

export const Route = createFileRoute("/_app/saved")({
  validateSearch: z.object({ show: z.enum(["starred"]).optional().catch(undefined) }),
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

const NUDGE_KEY = "west.nudge.sync";

/** Guests with a few saves are offered an account; dismissing it is remembered on this device. */
function SyncNudge() {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    try {
      setHidden(localStorage.getItem(NUDGE_KEY) !== null);
    } catch {
      setHidden(true);
    }
  }, []);
  if (hidden) return null;
  const dismiss = () => {
    setHidden(true);
    try {
      localStorage.setItem(NUDGE_KEY, "1");
    } catch {
      /* storage unavailable */
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-signal/30 bg-signal-soft px-4 py-3 text-[14px]">
      <span className="flex-1">
        <strong className="font-medium">Keep these on every device.</strong>{" "}
        <span className="text-muted-foreground">
          A free account saves your list, stars and settings.
        </span>
      </span>
      <Button asChild size="sm">
        <Link to="/signup" search={{ redirect: "/saved" }}>
          Create account
        </Link>
      </Button>
      <Button variant="ghost" size="sm" onClick={dismiss}>
        Not now
      </Button>
    </div>
  );
}

function SavedPage() {
  const { savedIds, starredIds, clearIds, alertOffsets } = useSaved();
  const { status } = useAuth();
  const { show } = Route.useSearch();
  const navigate = useNavigate();
  const [view, setView] = useState<"list" | "grid">("list");
  const onlyStarred = show === "starred";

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
  const allGroups = useMemo(() => groupSaved(saved, new Date(), starredIds), [saved, starredIds]);
  const groups = onlyStarred ? allGroups.filter((group) => group.id === "starred") : allGroups;
  const shown = groups.reduce((sum, group) => sum + group.items.length, 0);

  // Only claim something closed once the index has actually loaded.
  const closed = index.data ? closedSavedIds(savedIds, new Set(open.map((event) => event.id))) : [];

  const exportCalendar = () => {
    const ok = downloadIcs(saved, "west-saved-hackathons", { reminders: alertOffsets });
    if (ok) toast.success("Calendar file downloaded");
    else toast.error("None of your saved hackathons have dates to add");
  };

  const exportJson = () => {
    const date = new Date().toISOString().slice(0, 10);
    const starred = new Set(starredIds);
    const rows = saved.map((event) => ({ ...event, starred: starred.has(event.id) }));
    download(`west-saved-${date}.json`, JSON.stringify(rows, null, 2), "application/json");
    toast.success("Your saved list was downloaded");
  };

  return (
    <div className="mx-auto max-w-[1100px] space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(28px,3.4vw,40px)] font-normal leading-[1.05] tracking-[-0.03em]">
            {onlyStarred ? "Starred" : "Saved"}{" "}
            <span className="ml-1 font-mono text-[18px] font-normal text-muted-foreground">
              {onlyStarred ? starredIds.length : savedIds.length}
            </span>
          </h1>
          <p className="mt-2 text-[14px] text-muted-foreground">
            {onlyStarred
              ? "The hackathons you marked as important."
              : "Starred first, then grouped by when registration closes."}{" "}
            {status === "signed-in"
              ? "Synced to your account."
              : status === "disabled"
                ? "Stored only in this browser."
                : "Stored only in this browser. Sign in to keep them on every device."}
          </p>
        </div>

        {saved.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup
              type="single"
              value={onlyStarred ? "starred" : "all"}
              onValueChange={(next) =>
                next &&
                void navigate({
                  to: "/saved",
                  search: next === "starred" ? { show: "starred" } : {},
                  replace: true,
                })
              }
              aria-label="Show"
              className="rounded-full border border-border bg-card p-1"
            >
              <ToggleGroupItem
                value="all"
                className="h-8 rounded-full px-3 text-[13px] data-[state=on]:bg-signal-soft data-[state=on]:text-signal"
              >
                All
              </ToggleGroupItem>
              <ToggleGroupItem
                value="starred"
                className="h-8 gap-1.5 rounded-full px-3 text-[13px] data-[state=on]:bg-signal-soft data-[state=on]:text-signal"
              >
                <Star className="size-3.5" /> Starred
              </ToggleGroupItem>
            </ToggleGroup>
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

      {status === "guest" && savedIds.length >= 3 && <SyncNudge />}

      {index.isLoading ? (
        <p className="text-[14px] text-muted-foreground">Loading your saved hackathons…</p>
      ) : saved.length > 0 && onlyStarred && shown === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
          <h2 className="font-display text-[22px] font-normal tracking-[-0.02em]">
            Nothing starred yet
          </h2>
          <p className="max-w-md text-[14px] text-muted-foreground">
            Tap the star on any hackathon to pin it here. Starring one that isn't saved saves it
            too.
          </p>
          <Button asChild variant="secondary" className="mt-2">
            <Link to="/saved">Show all saved</Link>
          </Button>
        </div>
      ) : saved.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
          <h2 className="font-display text-[22px] font-normal tracking-[-0.02em]">
            Nothing saved yet
          </h2>
          <p className="max-w-md text-[14px] text-muted-foreground">
            Tap the bookmark on any hackathon to keep it here.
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
