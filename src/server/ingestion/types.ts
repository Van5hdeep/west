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
  country?: string | undefined;
  fee?: "Free" | "Paid" | undefined;
  mode?: Opportunity["mode"] | undefined;
  technologies?: string[] | undefined;
  eligibility?: string[] | undefined;
  prize?: string | undefined;
  benefits?: string[] | undefined;
  category?: Opportunity["category"] | undefined;
  eventType?: string | undefined;
  /** The event's own cover or logo, as the source publishes it (https only). */
  image?: string | undefined;
};

/**
 * A JSON endpoint fetched instead of the listing page. `{page}` (1-based) and
 * `{offset}` placeholders in `url` and `body` are filled for each page.
 */
export type DiscoveryRequest = {
  url: string;
  method?: "GET" | "POST" | undefined;
  body?: string | undefined;
  /** Upper bound on pages fetched; paging stops early on an empty page. */
  pages?: number | undefined;
  pageSize?: number | undefined;
};

export type CrawlSource = {
  id: SourceId;
  name: string;
  listingUrl: string;
  discovery?: DiscoveryRequest | undefined;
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
  /** Fee for events that do not state one (platforms that are free by policy). */
  defaultFee?: "Free" | "Paid" | undefined;
  parse: (html: string, listingUrl: string) => DiscoveredEvent[];
  /** Replaces fetch-and-parse for sources that gather events themselves. */
  collect?: (() => Promise<DiscoveredEvent[]>) | undefined;
  /**
   * Too many requests for a free Worker invocation; only the Node crawler
   * (GitHub Actions) runs these.
   */
  nodeOnly?: boolean | undefined;
};
