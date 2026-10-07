import type { Opportunity } from "@/data/opportunities";
import type { NearPoint } from "@/lib/geo";
import { filterOpportunities, type OpportunityQuery } from "@/lib/opportunities";
import { pickTrending } from "@/lib/trending";

/** The three places Explore can be about. Anything else in the region filter is "custom". */
export type Scope = "nearby" | "india" | "world";

export function scopeOf(region: string[]): Scope | "custom" {
  if (region.length === 0) return "world";
  if (region.length === 1 && region[0] === "Nearby") return "nearby";
  if (region.length === 1 && region[0] === "India") return "india";
  return "custom";
}

export function regionFor(scope: Scope): string[] {
  return scope === "nearby" ? ["Nearby"] : scope === "india" ? ["India"] : [];
}

/** The banner needs at least this many events, or it widens to the next scope. */
export const BANNER_MIN = 3;

export type Hottest = {
  events: Opportunity[];
  /** The scope the events came from, which can be wider than the one asked for. */
  scope: Scope | "custom";
  /** True when there was too little in the asked-for scope and the banner widened. */
  widened: boolean;
};

/**
 * The hottest events for the banner, following the place Explore is about: nearby → near you,
 * India → India, worldwide → everywhere. Other filters (fee, theme…) still apply. When nearby
 * has too little it widens to the person's country when that is India, then to everywhere.
 */
export function pickHottest(
  all: Opportunity[],
  query: OpportunityQuery,
  near: NearPoint | undefined,
  now = new Date(),
): Hottest {
  const asked = scopeOf(query.region ?? []);
  const ladder: (Scope | "custom")[] =
    asked === "nearby"
      ? near?.country === "India"
        ? ["nearby", "india", "world"]
        : ["nearby", "world"]
      : asked === "india"
        ? ["india", "world"]
        : [asked];

  let last: Hottest = { events: [], scope: asked, widened: false };
  for (const [i, scope] of ladder.entries()) {
    const region = scope === "custom" ? query.region : regionFor(scope);
    const events = pickTrending(filterOpportunities({ ...query, region, near }, all, now), now);
    last = { events, scope, widened: i > 0 };
    if (events.length >= BANNER_MIN) return last;
  }
  return last;
}

export function hottestTitle(scope: Scope | "custom", place: string | undefined) {
  if (scope === "nearby") return place ? `Hottest near ${place}` : "Hottest near you";
  if (scope === "india") return "Hottest in India";
  if (scope === "world") return "Hottest worldwide";
  return "Hottest right now";
}
