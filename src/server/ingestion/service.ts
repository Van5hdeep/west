import type { Opportunity } from "@/data/opportunities";

import { closingDate, deriveThemes, inferCountry, isExpired } from "../../lib/event-facets";
import { mergeDuplicates } from "./dedupe";
import { cacheFromEvents, geocodeEvents } from "./geocode";
import { uniqueEvents } from "./html";
import { CRAWL_SOURCES } from "./sources";
import {
  type D1Database,
  getBoundD1Database,
  loadPersistedSnapshot,
  savePersistedSnapshot,
} from "./storage";
import type {
  CrawlSource,
  CrawlerStats,
  DiscoveredEvent,
  IngestionSnapshot,
  SourceStatus,
} from "./types";

/** Without a database (local previews) results live in memory and are re-crawled after this. */
const CACHE_TTL_MS = 30 * 60 * 1000;
/** With a database, how long a server instance reuses what it last read. */
const DB_RELOAD_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 15_000;

type IngestionRuntime = {
  snapshot: IngestionSnapshot;
  refreshInFlight?: Promise<IngestionSnapshot> | undefined;
  lastRefreshAt: number;
  lastLoadAt: number;
};

function initialSnapshot(): IngestionSnapshot {
  return {
    opportunities: [],
    sources: CRAWL_SOURCES.map((source) => ({
      id: source.id,
      name: source.name,
      url: source.listingUrl,
      logoUrl: source.logoUrl,
      kind: source.kind,
      active: false,
      state: "idle",
      lastChecked: null,
      discovered: 0,
    })),
    stats: {
      indexed: 0,
      sourcesMonitored: CRAWL_SOURCES.length,
      lastCrawl: null,
      state: "idle",
      persistence: "ephemeral",
    },
  };
}

const runtimeGlobal = globalThis as typeof globalThis & {
  __westIngestionRuntime?: IngestionRuntime;
};
const runtime: IngestionRuntime =
  runtimeGlobal.__westIngestionRuntime ??
  (runtimeGlobal.__westIngestionRuntime = {
    snapshot: initialSnapshot(),
    lastRefreshAt: 0,
    lastLoadAt: 0,
  });

function activeSourceSnapshot(snapshot: IngestionSnapshot): IngestionSnapshot {
  const sourceIds = new Set(CRAWL_SOURCES.map((source) => source.id));
  const today = new Date().toISOString().slice(0, 10);
  const sources = snapshot.sources.filter((source) => sourceIds.has(source.id));
  // Rows persisted before sourceId existed are matched through their id prefix.
  const opportunities = snapshot.opportunities.filter(
    (opportunity) =>
      sourceIds.has(opportunity.sourceId ?? opportunity.id.split("-", 1)[0]!) &&
      isRegistrationOpen(opportunity, today),
  );
  const failed = sources.filter((source) => source.state === "failed").length;
  const state =
    sources.length === 0
      ? "idle"
      : failed === sources.length
        ? "failed"
        : failed > 0 || sources.some((source) => source.state === "degraded")
          ? "degraded"
          : sources.some((source) => source.state === "healthy")
            ? "healthy"
            : "idle";

  return {
    ...snapshot,
    opportunities,
    sources,
    stats: {
      ...snapshot.stats,
      indexed: opportunities.length,
      sourcesMonitored: sources.length,
      state,
    },
  };
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function slug(value: string) {
  const normalized = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `${normalized.slice(0, 56) || "event"}-${(hash >>> 0).toString(36)}`;
}

function isAllowedUrl(url: string, source: CrawlSource) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return source.allowedHosts.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

function errorDetails(error: unknown, seen = new Set<unknown>()): string {
  if (!error || seen.has(error)) return "";
  if (typeof error !== "object") return String(error);
  seen.add(error);

  const value = error as { message?: unknown; cause?: unknown; errors?: unknown };
  return [
    typeof value.message === "string" ? value.message : "",
    errorDetails(value.cause, seen),
    ...(Array.isArray(value.errors) ? value.errors.map((item) => errorDetails(item, seen)) : []),
  ]
    .filter(Boolean)
    .join(" ");
}

function normalizeEvent(event: DiscoveredEvent, source: CrawlSource, checkedAt: Date): Opportunity {
  const organizer = event.organizer ?? source.name;
  const location = event.location ?? "Location not listed";
  const eventDate = event.startDate;
  return {
    id: `${source.id}-${slug(event.sourceUrl)}`,
    name: event.title,
    organizer,
    organizerInitials: initials(organizer),
    description: event.description ?? "Details are available on the original event listing.",
    about:
      event.description ??
      "WEST indexed this public listing. Visit the source for complete event details.",
    category: event.category ?? "Hackathons",
    eventType: event.eventType ?? "Hackathon",
    technologies: event.technologies ?? [],
    mode: event.mode ?? "Unspecified",
    location,
    city: event.city ?? location,
    // Listings on India-focused platforms without a stated country (mostly
    // online events run by Indian colleges and companies) count as India.
    country:
      inferCountry(event.location ?? event.city, event.country) ??
      (source.region === "india" ? "India" : undefined),
    fee: event.fee ?? source.defaultFee ?? "Unknown",
    themes: deriveThemes(
      [event.title, event.description ?? "", ...(event.technologies ?? [])].join(" "),
    ),
    registrationDeadline: event.registrationDeadline,
    startDate: eventDate,
    endDate: event.endDate ?? eventDate,
    eligibility: event.eligibility ?? [],
    ...(event.prize ? { prize: event.prize } : {}),
    benefits: event.benefits ?? [],
    source: source.name,
    sourceId: source.id,
    sourceUrl: event.sourceUrl,
    ...(event.image ? { image: event.image } : {}),
    sourceLogo: source.logoUrl,
    verifiedSource: isAllowedUrl(event.sourceUrl, source),
    saves: 0,
    match: 0,
    indexedMinutesAgo: Math.max(0, Math.floor((Date.now() - checkedAt.getTime()) / 60_000)),
    timeline: [],
    sources: [
      {
        name: source.name,
        url: event.sourceUrl,
        logoUrl: source.logoUrl,
        official: isAllowedUrl(event.sourceUrl, source),
      },
    ],
    links: [{ label: "Open original event listing", url: event.sourceUrl }],
  };
}

/** Open until its closing date (deadline, else end date, else start date). */
function isRegistrationOpen(
  event: Pick<DiscoveredEvent, "registrationDeadline" | "endDate" | "startDate">,
  today: string,
) {
  return !isExpired(event, today);
}

async function fetchPage(source: CrawlSource, page: number) {
  const discovery = source.discovery;
  const fill = (template: string) =>
    template
      .replaceAll("{page}", String(page))
      .replaceAll("{offset}", String((page - 1) * (discovery?.pageSize ?? 0)));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(discovery ? fill(discovery.url) : source.listingUrl, {
      method: discovery?.method ?? "GET",
      headers: {
        accept: discovery ? "application/json" : "text/html,application/xhtml+xml",
        "accept-language": "en-IN,en;q=0.9",
        "user-agent": "WEST Event Crawler/1.0 (+https://west.dev)",
        ...(discovery?.body ? { "content-type": "application/json" } : {}),
      },
      ...(discovery?.body ? { body: fill(discovery.body) } : {}),
      redirect: "follow",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Source returned HTTP ${response.status}`);
    return source.parse(await response.text(), response.url || source.listingUrl);
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchSource(source: CrawlSource) {
  const today = new Date().toISOString().slice(0, 10);
  const events: DiscoveredEvent[] = source.collect ? await source.collect() : [];
  const pages = source.collect ? 0 : (source.discovery?.pages ?? 1);
  for (let page = 1; page <= pages; page += 1) {
    // A later page failing keeps what earlier pages returned.
    const batch = await fetchPage(source, page).catch((error: unknown) => {
      if (page === 1) throw error;
      return [];
    });
    if (batch.length === 0) break;
    events.push(...batch);
  }
  return uniqueEvents(events).filter(
    (event) =>
      (source.allowExternalEventUrls || isAllowedUrl(event.sourceUrl, source)) &&
      isRegistrationOpen(event, today),
  );
}

function sourceStatus(
  source: CrawlSource,
  checkedAt: Date,
  discovered: number,
  error?: unknown,
): SourceStatus {
  const rawMessage =
    error instanceof Error ? error.message : error ? "Unknown source error" : undefined;
  const blockedLocally = /\bEACCES\b|permission denied|network access/i.test(errorDetails(error));
  const message = blockedLocally
    ? "Local preview cannot make outbound requests. The deployed Cloudflare crawler can fetch this source."
    : rawMessage;
  const noRecordsMessage =
    !message && discovered === 0 ? "No event records found on the listing page." : undefined;
  const state = message
    ? blockedLocally
      ? "degraded"
      : "failed"
    : noRecordsMessage
      ? "degraded"
      : "healthy";
  return {
    id: source.id,
    name: source.name,
    url: source.listingUrl,
    logoUrl: source.logoUrl,
    kind: source.kind,
    active: state === "healthy",
    state,
    lastChecked: checkedAt.toISOString(),
    discovered,
    ...(message || noRecordsMessage ? { error: message ?? noRecordsMessage } : {}),
  };
}

function buildStats(
  sources: SourceStatus[],
  opportunities: Opportunity[],
  checkedAt: Date,
): CrawlerStats {
  const failed = sources.filter((source) => source.state === "failed").length;
  const degraded = sources.some((source) => source.state === "degraded");
  return {
    indexed: opportunities.length,
    sourcesMonitored: sources.length,
    lastCrawl: checkedAt.toISOString(),
    state: failed === sources.length ? "failed" : failed > 0 || degraded ? "degraded" : "healthy",
    persistence: "ephemeral",
  };
}

type IngestionOptions = {
  database?: D1Database | undefined;
  /** Also run Node-only sources (set by the GitHub Actions crawler). */
  includeNodeOnly?: boolean | undefined;
  /** Geocode in-person venues (rate-limited, so only the GitHub Actions crawler sets it). */
  geocode?: boolean | undefined;
};

async function resolveDatabase(database?: D1Database) {
  return database ?? (await getBoundD1Database());
}

export async function refreshIngestion({
  database,
  includeNodeOnly,
  geocode,
}: IngestionOptions = {}) {
  if (runtime.refreshInFlight) return runtime.refreshInFlight;
  runtime.refreshInFlight = (async () => {
    const resolvedDatabase = await resolveDatabase(database);
    const checkedAt = new Date();
    const crawled = CRAWL_SOURCES.filter((source) => includeNodeOnly || !source.nodeOnly);
    const results = await Promise.allSettled(crawled.map((source) => fetchSource(source)));
    const sources = results.map((result, index) => {
      const source = crawled[index]!;
      return result.status === "fulfilled"
        ? sourceStatus(source, checkedAt, result.value.length)
        : sourceStatus(source, checkedAt, 0, result.reason);
    });
    let opportunities = mergeDuplicates(
      results.flatMap((result, index) => {
        if (result.status !== "fulfilled") return [];
        const source = crawled[index]!;
        return result.value.map((event) => normalizeEvent(event, source, checkedAt));
      }),
    ).sort((a, b) => (closingDate(a) ?? "9999").localeCompare(closingDate(b) ?? "9999"));

    if (geocode) {
      const stored = resolvedDatabase ? await loadPersistedSnapshot(resolvedDatabase) : undefined;
      const located = await geocodeEvents(opportunities, {
        cache: cacheFromEvents(stored?.opportunities ?? []),
      });
      opportunities = located.events;
    }

    const stats = buildStats(sources, opportunities, checkedAt);
    if (resolvedDatabase) stats.persistence = "persistent";
    runtime.snapshot = activeSourceSnapshot({ opportunities, sources, stats });
    if (resolvedDatabase) {
      await savePersistedSnapshot(resolvedDatabase, runtime.snapshot);
      // Re-read so events from sources this runtime skipped (Node-only ones)
      // stay visible.
      const persisted = await loadPersistedSnapshot(resolvedDatabase);
      if (persisted) runtime.snapshot = activeSourceSnapshot(persisted);
    }
    runtime.lastRefreshAt = Date.now();
    runtime.lastLoadAt = runtime.lastRefreshAt;
    return runtime.snapshot;
  })();

  try {
    return await runtime.refreshInFlight;
  } finally {
    runtime.refreshInFlight = undefined;
  }
}

export async function getIngestionSnapshot({
  refresh = false,
  database,
}: { refresh?: boolean; database?: D1Database | undefined } = {}) {
  const resolvedDatabase = await resolveDatabase(database);
  // With a database the scheduled crawler is the only writer: requests just read what it stored
  // (re-reading at most every few minutes) and never crawl while a visitor waits.
  if (!refresh && resolvedDatabase) {
    if (!(runtime.lastLoadAt > Date.now() - DB_RELOAD_MS)) {
      const persisted = await loadPersistedSnapshot(resolvedDatabase);
      if (persisted) runtime.snapshot = activeSourceSnapshot(persisted);
      runtime.lastLoadAt = Date.now();
    }
    return activeSourceSnapshot(runtime.snapshot);
  }
  if (refresh || runtime.lastRefreshAt === 0 || Date.now() - runtime.lastRefreshAt > CACHE_TTL_MS) {
    return refreshIngestion({ database: resolvedDatabase });
  }
  return activeSourceSnapshot(runtime.snapshot);
}
