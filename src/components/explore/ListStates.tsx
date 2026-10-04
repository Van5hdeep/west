import { RefreshCw, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ExploreView } from "@/lib/explore-search";

export function ListSkeleton({ view }: { view: ExploreView }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading hackathons"
      className={
        view === "grid"
          ? "grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]"
          : "space-y-3"
      }
    >
      {Array.from({ length: 6 }, (_, i) =>
        view === "grid" ? (
          <div key={i} className="space-y-3 rounded-lg border border-border bg-card p-5">
            <div className="flex justify-between">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-4 w-12" />
            </div>
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ) : (
          <Skeleton key={i} className="h-[68px] w-full rounded-lg" />
        ),
      )}
    </div>
  );
}

type EmptyProps = {
  /** The filter that was added last, offered as the one to drop. */
  lastFilter?: { label: string; remove: () => void } | undefined;
  onClearAll: () => void;
};

export function EmptyState({ lastFilter, onClearAll }: EmptyProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-card text-muted-foreground">
        <SearchX className="size-5" />
      </span>
      <h2 className="font-display text-[20px] font-normal tracking-[-0.02em]">
        No hackathons match these filters
      </h2>
      <p className="max-w-md text-[14px] text-muted-foreground">
        {lastFilter
          ? `Try removing “${lastFilter.label}” or switch to Worldwide.`
          : "Try a different search, or switch to Worldwide."}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {lastFilter && <Button onClick={lastFilter.remove}>Remove {lastFilter.label}</Button>}
        <Button variant="secondary" onClick={onClearAll}>
          Clear all filters
        </Button>
      </div>
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-lg border border-urgent/30 bg-urgent-soft px-6 py-14 text-center"
    >
      <p className="max-w-md text-[15px] text-foreground">
        Couldn't load hackathons. Check your connection and try again.
      </p>
      <Button onClick={onRetry}>
        <RefreshCw /> Try again
      </Button>
    </div>
  );
}
