import type { Opportunity } from "@/data/opportunities";

/** Stable, lowercase, hyphen-free identifier, e.g. "unstop" or "devpost". */
export type SourceId = string;

export type SourceRegion = "india" | "global";

export type CrawlState = "idle" | "running" | "healthy" | "degraded" | "failed";

export type SourceStatus = {
  id: SourceId;
  name: string;
  url: string;
  logoUrl?: string | undefined;
  kind: string;
  active: boolean;
  state: CrawlState;
  lastChecked: string | null;
  discovered: number;
  error?: string | undefined;
};

export type CrawlerStats = {
  indexed: number;
  sourcesMonitored: number;
  lastCrawl: string | null;
  state: CrawlState;
  persistence: "ephemeral" | "persistent";
};

export type IngestionSnapshot = {
  opportunities: Opportunity[];
  sources: SourceStatus[];
  stats: CrawlerStats;
};

export type DiscoveredEvent = {
  title: string;
  sourceUrl: string;
  description?: string | undefined;
  organizer?: string | undefined;
  startDate?: string | undefined;
  endDate?: string | undefined;
  registrationDeadline?: string | undefined;
  location?: string | undefined;
  city?: string | undefined;
  mode?: Opportunity["mode"] | undefined;
  technologies?: string[] | undefined;
  eligibility?: string[] | undefined;
  prize?: string | undefined;
  benefits?: string[] | undefined;
  category?: Opportunity["category"] | undefined;
  eventType?: string | undefined;
};

export type CrawlSource = {
  id: SourceId;
  name: string;
  listingUrl: string;
  discoveryUrl?: string | undefined;
  kind: string;
  region: SourceRegion;
  /** Disabled sources stay in the registry but are never fetched. */
  enabled?: boolean | undefined;
  allowedHosts: string[];
  logoUrl: string;
  /**
   * Some curated calendars link directly to an organizer's canonical event
   * page. Keep those links, but never present them as verified source-hosted
   * pages.
   */
  allowExternalEventUrls?: boolean | undefined;
  parse: (html: string, listingUrl: string) => DiscoveredEvent[];
};
