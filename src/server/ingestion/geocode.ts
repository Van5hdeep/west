import type { Opportunity } from "@/data/opportunities";
import type { LatLng } from "@/lib/geo";

/**
 * Puts in-person events on the map so Explore can show what is near someone.
 *
 * Uses the free OpenStreetMap Nominatim search, which allows one request a second and asks
 * callers to cache. So this runs only in the GitHub Actions crawler (never per page view), it
 * reuses every coordinate already stored in D1, and each run looks up at most `maxLookups`
 * new places; the rest wait for the next crawl.
 */

export type GeocodeCache = Map<string, LatLng | null>;

const PLACEHOLDER = /^(location (not listed|tba|tbd)|tba|tbd|online|virtual|remote)$/i;

/** The text to look up for an event, or undefined when there is nothing to place. */
export function geocodeQuery(event: Pick<Opportunity, "mode" | "location" | "city" | "country">) {
  if (event.mode === "Online") return undefined;
  const location = event.location
    .replace(/\+\s*online/i, "")
    .replace(/\/\s*tb[ad]\b/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/,$/, "");
  if (!location || PLACEHOLDER.test(location)) return undefined;
  const country = event.country?.trim();
  return country && !location.toLowerCase().includes(country.toLowerCase())
    ? `${location}, ${country}`
    : location;
}

/** Coordinates (or known misses) already stored on events from earlier crawls. */
export function cacheFromEvents(events: Opportunity[]): GeocodeCache {
  const cache: GeocodeCache = new Map();
  for (const event of events) {
    const query = geocodeQuery(event);
    if (query && event.geo !== undefined) cache.set(query.toLowerCase(), event.geo);
  }
  return cache;
}

type GeocodeOptions = {
  cache?: GeocodeCache;
  maxLookups?: number;
  delayMs?: number;
  fetchImpl?: typeof fetch;
};

async function search(query: string, fetchImpl: typeof fetch): Promise<LatLng | null> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("accept-language", "en");
  url.searchParams.set("q", query);
  const response = await fetchImpl(url, {
    headers: {
      accept: "application/json",
      "user-agent": "WEST-event-finder/1.0 (hackathon venue lookup)",
    },
  });
  if (!response.ok) throw new Error(`Nominatim ${response.status}`);
  const [hit] = (await response.json()) as { lat?: string; lon?: string }[];
  const latitude = Number(hit?.lat);
  const longitude = Number(hit?.lon);
  return Number.isFinite(latitude) && Number.isFinite(longitude) ? { latitude, longitude } : null;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Returns the events with `geo` filled where it could be, plus how many lookups it made. */
export async function geocodeEvents(
  events: Opportunity[],
  { cache = new Map(), maxLookups = 250, delayMs = 1100, fetchImpl = fetch }: GeocodeOptions = {},
) {
  let lookups = 0;
  let failures = 0;
  const out: Opportunity[] = [];

  for (const event of events) {
    const query = geocodeQuery(event);
    if (!query) {
      out.push(event);
      continue;
    }
    const key = query.toLowerCase();
    if (!cache.has(key) && lookups < maxLookups && failures < 5) {
      if (lookups > 0) await wait(delayMs);
      lookups += 1;
      try {
        cache.set(key, await search(query, fetchImpl));
      } catch {
        failures += 1; // network trouble: leave it for the next crawl
      }
    }
    out.push(cache.has(key) ? { ...event, geo: cache.get(key) ?? null } : event);
  }

  return { events: out, lookups };
}
