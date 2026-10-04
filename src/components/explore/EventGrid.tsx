import { useEffect, useRef, useState } from "react";

import type { Opportunity } from "@/data/opportunities";
import type { ExploreView } from "@/lib/explore-search";
import { cn } from "@/lib/utils";

import { EventCard } from "./EventCard";
import { EventRow } from "./EventRow";

const PAGE = 24;

type EventGridProps = {
  events: Opportunity[];
  view: ExploreView;
  /** Changing this (a new filter set, say) starts again from the first page. */
  resetKey: string;
};

/** Renders 24 at a time; a sentinel loads the next page as it scrolls into view. */
export function EventGrid({ events, view, resetKey }: EventGridProps) {
  const [count, setCount] = useState(PAGE);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => setCount(PAGE), [resetKey]);

  const remaining = events.length - count;

  useEffect(() => {
    const el = sentinel.current;
    if (!el || remaining <= 0) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setCount((c) => c + PAGE);
      },
      { rootMargin: "400px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [remaining]);

  const visible = events.slice(0, count);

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

      {remaining > 0 ? (
        <div ref={sentinel} className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setCount((c) => c + PAGE)}
            className="h-11 cursor-pointer rounded-full border border-border bg-card px-6 text-[14px] font-medium transition-colors hover:border-signal/30"
          >
            Show more ({remaining})
          </button>
        </div>
      ) : (
        <p className="mt-8 text-center font-mono text-[12px] text-muted-foreground">
          That is all {events.length} of them.
        </p>
      )}
    </div>
  );
}
