import { X } from "lucide-react";

import type { ExploreSearch } from "@/lib/explore-search";

export type ActiveFilter = { key: string; label: string; remove: () => void };

const LIST_KEYS = [
  "region",
  "fee",
  "themes",
  "mode",
  "registration",
  "technology",
  "eligibility",
  "eventType",
  "location",
] as const;

/** One removable entry per active filter value, in the order they were defined. */
export function activeFilters(
  search: ExploreSearch,
  update: (patch: Partial<ExploreSearch>) => void,
  /** The person's city, for the "Nearby" chip. */
  place?: string | undefined,
): ActiveFilter[] {
  const out: ActiveFilter[] = [];
  for (const key of LIST_KEYS) {
    for (const value of search[key]) {
      out.push({
        key: `${key}:${value}`,
        label:
          key === "location"
            ? `Near ${value}`
            : key === "region" && value === "Nearby"
              ? place
                ? `Near ${place}`
                : "Nearby"
              : value,
        remove: () =>
          update({ [key]: search[key].filter((v) => v !== value) } as Partial<ExploreSearch>),
      });
    }
  }
  if (search.date !== "Any time") {
    out.push({ key: "date", label: search.date, remove: () => update({ date: "Any time" }) });
  }
  if (search.rewards !== "Any") {
    out.push({ key: "rewards", label: search.rewards, remove: () => update({ rewards: "Any" }) });
  }
  return out;
}

export function ActiveFilterChips({
  filters,
  onClearAll,
}: {
  filters: ActiveFilter[];
  onClearAll: () => void;
}) {
  if (filters.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {filters.map((filter) => (
        <span
          key={filter.key}
          className="inline-flex h-8 items-center gap-1 rounded-full border border-signal/30 bg-signal-soft pl-3 pr-1 text-[13px] font-medium text-foreground"
        >
          {filter.label}
          <button
            type="button"
            aria-label={`Remove ${filter.label}`}
            onClick={filter.remove}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-signal/20 hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="cursor-pointer px-1 text-[13px] font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        Clear all
      </button>
    </div>
  );
}
