import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { SORT_OPTIONS } from "@/data/opportunities";

import {
  filterOpportunities,
  getOpportunity,
  recommendedOpportunities,
  trendingOpportunities,
  type OpportunityQuery,
} from "@/lib/opportunities";
import { getIngestionSnapshot, refreshIngestion } from "@/server/ingestion/service";

const querySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  eventType: z.array(z.string()).optional(),
  location: z.array(z.string()).optional(),
  technology: z.array(z.string()).optional(),
  eligibility: z.array(z.string()).optional(),
  registration: z.array(z.string()).optional(),
  mode: z.array(z.string()).optional(),
  date: z.string().optional(),
  rewards: z.string().optional(),
  region: z.array(z.string()).optional(),
  fee: z.array(z.string()).optional(),
  themes: z.array(z.string()).optional(),
  sort: z.enum(SORT_OPTIONS).optional(),
  page: z.number().int().positive().optional(),
  // Pages filter client-side, so they request the whole (small) index.
  perPage: z.number().int().positive().max(2000).optional(),
});

export const searchEvents = createServerFn({ method: "GET" })
  .validator(querySchema)
  .handler(async ({ data }) => {
    const snapshot = await getIngestionSnapshot();
    const page = data.page ?? 1;
    const perPage = data.perPage ?? 20;
    const results = filterOpportunities(
      data as unknown as OpportunityQuery,
      snapshot.opportunities,
    );
    return {
      results: results.slice((page - 1) * perPage, page * perPage),
      total: results.length,
      page,
      perPage,
    };
  });

export const getEvent = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data }) => {
    const snapshot = await getIngestionSnapshot();
    return getOpportunity(data.id, snapshot.opportunities) ?? null;
  });

export const getTrendingEvents = createServerFn({ method: "GET" }).handler(async () => {
  const snapshot = await getIngestionSnapshot();
  return trendingOpportunities(snapshot.opportunities);
});

export const getRecommendedEvents = createServerFn({ method: "GET" }).handler(async () => {
  const snapshot = await getIngestionSnapshot();
  return recommendedOpportunities(snapshot.opportunities);
});

export const getSources = createServerFn({ method: "GET" }).handler(async () => {
  const snapshot = await getIngestionSnapshot();
  return snapshot.sources;
});

export const getCrawlerStatus = createServerFn({ method: "GET" }).handler(async () => {
  const snapshot = await getIngestionSnapshot();
  return snapshot.stats;
});

export const runIngestion = createServerFn({ method: "POST" }).handler(async () =>
  refreshIngestion(),
);

const coordinatesSchema = z.object({
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
});

export const resolveDeviceLocation = createServerFn({ method: "GET" })
  .validator(coordinatesSchema)
  .handler(async ({ data }) => {
    const url = new URL("https://nominatim.openstreetmap.org/reverse");
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("lat", String(data.latitude));
    url.searchParams.set("lon", String(data.longitude));
    url.searchParams.set("zoom", "10");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("accept-language", "en");

    const response = await fetch(url, {
      headers: {
        accept: "application/json",
        "user-agent": "WEST-event-finder/1.0 (device location lookup)",
      },
    });
    if (!response.ok) throw new Error("Location lookup failed");

    const payload = (await response.json()) as {
      display_name?: unknown;
      address?: Record<string, unknown>;
    };
    const address = payload.address ?? {};
    const first = (...keys: string[]) =>
      keys
        .map((key) => address[key])
        .find((value): value is string => typeof value === "string" && value.trim().length > 0);
    const city = first("city", "town", "municipality", "village", "suburb");
    const district = first("state_district", "county");
    const state = first("state", "region");
    const country = first("country");
    const place = city ?? district ?? state;
    if (!place) throw new Error("Could not determine a place from this location");

    return {
      city: place,
      district,
      state,
      country,
      label: typeof payload.display_name === "string" ? payload.display_name : place,
    };
  });
