import type { Opportunity } from "@/data/opportunities";

import type { CrawlerStats, IngestionSnapshot, SourceStatus } from "./types";

export type D1PreparedStatement = {
  bind: (...values: unknown[]) => D1PreparedStatement;
  run: () => Promise<unknown>;
  all: <T>() => Promise<{ results: T[] }>;
};

export type D1Database = {
  prepare: (query: string) => D1PreparedStatement;
  batch: (statements: D1PreparedStatement[]) => Promise<unknown>;
};

/**
 * Events a source has not returned for this long are retired even when that
 * source is failing, so a broken parser cannot keep stale listings live.
 */
const STALE_AFTER_MS = 3 * 24 * 60 * 60 * 1000;

type StoredEvent = { payload_json: string };
type StoredSource = { payload_json: string };

function isD1Database(value: unknown): value is D1Database {
  return Boolean(
    value &&
    typeof value === "object" &&
    "prepare" in value &&
    typeof (value as D1Database).prepare === "function" &&
    "batch" in value &&
    typeof (value as D1Database).batch === "function",
  );
}

/**
 * TanStack Start runs on Node locally and on Workers in production. The dynamic
 * import keeps Node from trying to resolve Cloudflare's runtime-only module.
 */
export async function getBoundD1Database(): Promise<D1Database | undefined> {
  const runtimeBindings = databaseFromBindings((globalThis as { __env__?: unknown }).__env__);
  if (runtimeBindings) return runtimeBindings;
  try {
    const runtimeModule = "cloudflare:workers";
    const workers = (await import(/* @vite-ignore */ runtimeModule)) as {
      env?: { EVENTS_DB?: unknown };
    };
    return isD1Database(workers.env?.EVENTS_DB) ? workers.env.EVENTS_DB : undefined;
  } catch {
    return undefined;
  }
}

export function databaseFromBindings(bindings: unknown): D1Database | undefined {
  if (!bindings || typeof bindings !== "object") return undefined;
  const database = (bindings as { EVENTS_DB?: unknown }).EVENTS_DB;
  return isD1Database(database) ? database : undefined;
}

function stateFor(sources: SourceStatus[]): CrawlerStats["state"] {
  const failed = sources.filter((source) => source.state === "failed").length;
  if (failed === sources.length && sources.length > 0) return "failed";
  if (failed > 0 || sources.some((source) => source.state === "degraded")) return "degraded";
  return sources.some((source) => source.state === "healthy") ? "healthy" : "idle";
}

function indexedMinutesAgo(indexedAt: string) {
  const time = new Date(indexedAt).getTime();
  return Number.isNaN(time) ? 0 : Math.max(0, Math.floor((Date.now() - time) / 60_000));
}

export async function loadPersistedSnapshot(
  database: D1Database,
): Promise<IngestionSnapshot | undefined> {
  const [eventsResult, sourcesResult] = await Promise.all([
    database
      .prepare("SELECT payload_json FROM events WHERE is_active = 1 ORDER BY last_indexed_at DESC")
      .all<StoredEvent>(),
    database
      .prepare("SELECT payload_json FROM source_status ORDER BY source_id")
      .all<StoredSource>(),
  ]);

  const opportunities = eventsResult.results.flatMap((row) => {
    try {
      const stored = JSON.parse(row.payload_json) as Opportunity & { indexedAt?: unknown };
      const indexedAt = typeof stored.indexedAt === "string" ? stored.indexedAt : undefined;
      const { indexedAt: _indexedAt, ...event } = stored;
      return [{ ...event, indexedMinutesAgo: indexedAt ? indexedMinutesAgo(indexedAt) : 0 }];
    } catch {
      return [];
    }
  });
  const sources = sourcesResult.results.flatMap((row) => {
    try {
      return [JSON.parse(row.payload_json) as SourceStatus];
    } catch {
      return [];
    }
  });
  if (sources.length === 0) return undefined;

  const lastCrawl = sources.reduce<string | null>((latest, source) => {
    if (!source.lastChecked) return latest;
    return !latest || source.lastChecked > latest ? source.lastChecked : latest;
  }, null);
  return {
    opportunities,
    sources,
    stats: {
      indexed: opportunities.length,
      sourcesMonitored: sources.length,
      lastCrawl,
      state: stateFor(sources),
      persistence: "persistent",
    },
  };
}

export async function savePersistedSnapshot(database: D1Database, snapshot: IngestionSnapshot) {
  const checkedAt = snapshot.stats.lastCrawl ?? new Date().toISOString();
  const statements: D1PreparedStatement[] = [];

  for (const source of snapshot.sources) {
    if (source.state === "healthy") {
      statements.push(
        database.prepare("UPDATE events SET is_active = 0 WHERE source_id = ?").bind(source.id),
      );
    }
    statements.push(
      database
        .prepare(
          "INSERT INTO source_status (source_id, payload_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(source_id) DO UPDATE SET payload_json = excluded.payload_json, updated_at = excluded.updated_at",
        )
        .bind(source.id, JSON.stringify(source), checkedAt),
    );
  }

  statements.push(
    database
      .prepare("UPDATE events SET is_active = 0 WHERE last_indexed_at < ?")
      .bind(new Date(new Date(checkedAt).getTime() - STALE_AFTER_MS).toISOString()),
  );

  for (const event of snapshot.opportunities) {
    const sourceId = event.sourceId ?? event.id.split("-", 1)[0]!;
    statements.push(
      database
        .prepare(
          "INSERT INTO events (id, source_id, source_url, payload_json, first_indexed_at, last_indexed_at, is_active) VALUES (?, ?, ?, ?, ?, ?, 1) ON CONFLICT(id) DO UPDATE SET source_url = excluded.source_url, payload_json = excluded.payload_json, last_indexed_at = excluded.last_indexed_at, is_active = 1",
        )
        .bind(
          event.id,
          sourceId,
          event.sourceUrl,
          JSON.stringify({ ...event, indexedAt: checkedAt }),
          checkedAt,
          checkedAt,
        ),
    );
  }

  statements.push(
    database
      .prepare(
        "INSERT INTO crawl_runs (id, checked_at, state, indexed_count, source_count) VALUES (?, ?, ?, ?, ?)",
      )
      .bind(
        crypto.randomUUID(),
        checkedAt,
        snapshot.stats.state,
        snapshot.stats.indexed,
        snapshot.sources.length,
      ),
  );
  await database.batch(statements);
}
