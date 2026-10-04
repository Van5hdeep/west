/**
 * Client-facing data access layer.
 *
 * Each function crosses the TanStack Start server-function boundary. Source
 * fetching and parsing stay on the server while components retain a small,
 * testable async interface.
 */
import type { Opportunity } from "@/data/opportunities";
import type { OpportunityQuery } from "@/lib/opportunities";
import {
  getCrawlerStatus,
  getEvent,
  getRecommendedEvents,
  getSources,
  getTrendingEvents,
  runIngestion,
  resolveDeviceLocation,
  searchEvents,
} from "@/events.functions";
import type { CrawlerStats, IngestionSnapshot, SourceStatus } from "@/server/ingestion/types";

export type SearchResponse = {
  results: Opportunity[];
  total: number;
  page: number;
  perPage: number;
};

export async function searchOpportunities(
  query: OpportunityQuery & { page?: number; perPage?: number } = {},
): Promise<SearchResponse> {
  return searchEvents({ data: query });
}

export async function fetchOpportunity(id: string) {
  return getEvent({ data: { id } });
}

export async function fetchTrending() {
  return getTrendingEvents();
}

export async function fetchRecommended() {
  return getRecommendedEvents();
}

export async function fetchSources(): Promise<SourceStatus[]> {
  return getSources();
}

export async function fetchCrawlerStatus(): Promise<CrawlerStats> {
  return getCrawlerStatus();
}

export async function fetchSavedOpportunities(ids: string[]) {
  const response = await searchOpportunities({ perPage: 2000 });
  return response.results.filter((opportunity) => ids.includes(opportunity.id));
}

export async function refreshIngestion(): Promise<IngestionSnapshot> {
  return runIngestion();
}

export async function resolveLocation(latitude: number, longitude: number) {
  return resolveDeviceLocation({ data: { latitude, longitude } });
}
