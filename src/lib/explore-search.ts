import { z } from "zod";

import { FILTER_OPTIONS, SORT_OPTIONS, type SortOption } from "@/data/opportunities";
import { FEE_OPTIONS, HACKATHON_THEMES, LOCATION_SCOPES } from "@/lib/event-facets";
import type { Filters } from "@/lib/filters";
import type { OpportunityQuery } from "@/lib/opportunities";

/**
 * The URL is the source of truth for the Explore page. Values arrive from a hand-edited or old
 * link as strings ("India,Free"), arrays or garbage, so parsing is tolerant: lists are split,
 * trimmed, de-duplicated and stripped of values we do not know.
 */

const list = (allowed?: readonly string[]) =>
  z.unknown().transform((value): string[] => {
    const raw = Array.isArray(value)
      ? value
      : typeof value === "string"
        ? value.split(",")
        : value === undefined || value === null
          ? []
          : [value];
    const items = raw.map((item) => String(item).trim()).filter(Boolean);
    const known = allowed ? items.filter((item) => allowed.includes(item)) : items;
    return [...new Set(known)];
  });

const oneOf = <T extends string>(allowed: readonly T[], fallback: T) =>
  z.unknown().transform((value): T => {
    const text = typeof value === "string" ? value : String(value ?? "");
    return (allowed as readonly string[]).includes(text) ? (text as T) : fallback;
  });

const pageNumber = z.unknown().transform((value): number => {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? n : 1;
});

/** Events per page in the Explore list. */
export const PAGE_SIZE = 20;

export const MODES = ["Online", "Offline", "Hybrid"] as const;
export const VIEWS = ["grid", "list"] as const;
export type ExploreView = (typeof VIEWS)[number];

export const DEFAULT_SORT: SortOption = "Closing Soon";
const DEFAULT_DATE = "Any time";
const DEFAULT_REWARDS = "Any";

export const exploreSearchSchema = z.object({
  q: z.unknown().transform((value): string => (value == null ? "" : String(value).trim())),
  region: list(LOCATION_SCOPES),
  fee: list(FEE_OPTIONS),
  themes: list(HACKATHON_THEMES),
  mode: list(MODES),
  technology: list(),
  eligibility: list(),
  registration: list(FILTER_OPTIONS.registration),
  eventType: list(),
  location: list(),
  date: oneOf(FILTER_OPTIONS.date, DEFAULT_DATE),
  rewards: oneOf(FILTER_OPTIONS.rewards, DEFAULT_REWARDS),
  sort: oneOf(SORT_OPTIONS, DEFAULT_SORT),
  view: oneOf(VIEWS, "grid"),
  page: pageNumber,
});

export type ExploreSearch = z.output<typeof exploreSearchSchema>;

export function parseExploreSearch(raw: unknown): ExploreSearch {
  return exploreSearchSchema.parse(raw && typeof raw === "object" ? raw : {});
}

/** What to put in the URL: everything that differs from the defaults, nothing else. */
export function compactExploreSearch(
  search: ExploreSearch,
): Partial<Record<keyof ExploreSearch, unknown>> {
  const out: Partial<Record<keyof ExploreSearch, unknown>> = {};
  if (search.q) out.q = search.q;
  for (const key of [
    "region",
    "fee",
    "themes",
    "mode",
    "technology",
    "eligibility",
    "registration",
    "eventType",
    "location",
  ] as const) {
    if (search[key].length > 0) out[key] = search[key];
  }
  if (search.date !== DEFAULT_DATE) out.date = search.date;
  if (search.rewards !== DEFAULT_REWARDS) out.rewards = search.rewards;
  if (search.sort !== DEFAULT_SORT) out.sort = search.sort;
  if (search.view !== "grid") out.view = search.view;
  if (search.page > 1) out.page = search.page;
  return out;
}

export function toQuery(search: ExploreSearch): OpportunityQuery {
  return {
    q: search.q || undefined,
    region: search.region,
    fee: search.fee,
    themes: search.themes,
    mode: search.mode,
    technology: search.technology,
    eligibility: search.eligibility,
    registration: search.registration,
    eventType: search.eventType,
    location: search.location,
    date: search.date,
    rewards: search.rewards,
    sort: search.sort,
  };
}

export function toFilters(search: ExploreSearch): Filters {
  return {
    eventType: search.eventType,
    location: search.location,
    technology: search.technology,
    eligibility: search.eligibility,
    registration: search.registration,
    mode: search.mode,
    date: search.date,
    rewards: search.rewards,
    region: search.region,
    fee: search.fee,
    themes: search.themes,
  };
}

export function fromFilters(filters: Filters): Partial<ExploreSearch> {
  return {
    eventType: filters.eventType,
    location: filters.location,
    technology: filters.technology,
    eligibility: filters.eligibility,
    registration: filters.registration,
    mode: filters.mode.filter((m): m is (typeof MODES)[number] =>
      (MODES as readonly string[]).includes(m),
    ),
    date: filters.date,
    rewards: filters.rewards,
    region: filters.region,
    fee: filters.fee,
    themes: filters.themes,
  };
}

/** Number of narrowing filters in use (search text, sort and view do not count). */
export function exploreFilterCount(search: ExploreSearch): number {
  return (
    search.region.length +
    search.fee.length +
    search.themes.length +
    search.mode.length +
    search.technology.length +
    search.eligibility.length +
    search.registration.length +
    search.eventType.length +
    search.location.length +
    (search.date !== DEFAULT_DATE ? 1 : 0) +
    (search.rewards !== DEFAULT_REWARDS ? 1 : 0)
  );
}

/**
 * Serializer for the router: lists of plain strings become `region=India,Free` instead of a
 * URL-encoded JSON array, so links stay short and readable.
 */
export function stringifySearchValue(value: unknown): string {
  if (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === "string" && item.length > 0 && !item.includes(","))
  ) {
    return value.join(",");
  }
  return JSON.stringify(value);
}
