import type { Opportunity } from "@/data/opportunities";
import { PAGE_SIZE, type ExploreView } from "@/lib/explore-search";
import { cn } from "@/lib/utils";

import { EventCard } from "./EventCard";
import { EventRow } from "./EventRow";
import { Pagination } from "./Pagination";

type EventGridProps = {
  events: Opportunity[];
  view: ExploreView;
  /** 1-based page from the URL; out-of-range values show the nearest real page. */
  page: number;
  onPage: (page: number) => void;
};

/** One page of PAGE_SIZE events with numbered pages below. */
export function EventGrid({ events, view, page, onPage }: EventGridProps) {
  const totalPages = Math.max(1, Math.ceil(events.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * PAGE_SIZE;
  const visible = events.slice(start, start + PAGE_SIZE);

  return (
    <div>
      <ul
        className={cn(
          view === "grid"
            ? "grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]"
            : "space-y-3",
        )}
      >
        {visible.map((event) => (
          <li key={event.id} className="min-w-0">
            {view === "grid" ? <EventCard event={event} /> : <EventRow event={event} />}
          </li>
        ))}
      </ul>

      <div className="mt-10 space-y-3">
        <Pagination page={current} total={totalPages} onPage={onPage} />
        <p className="text-center font-mono text-[12px] text-muted-foreground">
          {events.length <= PAGE_SIZE
            ? `That is all ${events.length} of them.`
            : `Showing ${start + 1}–${start + visible.length} of ${events.length}`}
        </p>
      </div>
    </div>
  );
}
