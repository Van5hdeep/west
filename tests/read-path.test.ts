import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getIngestionSnapshot } from "../src/server/ingestion/service";
import type { D1Database, D1PreparedStatement } from "../src/server/ingestion/storage";

/** A database holding one open Devpost event, last crawled five hours ago. */
function fakeDatabase(): D1Database {
  const checked = new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString();
  const event = {
    id: "devpost-example",
    sourceId: "devpost",
    name: "Example Hack",
    registrationDeadline: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10),
    indexedAt: checked,
  };
  const source = { id: "devpost", name: "Devpost", state: "healthy", lastChecked: checked };
  const rows = (query: string) =>
    query.includes("FROM events")
      ? [{ payload_json: JSON.stringify(event) }]
      : [{ payload_json: JSON.stringify(source) }];
  const statement = (query: string): D1PreparedStatement =>
    ({
      bind: () => statement(query),
      all: async <T>() => ({ results: rows(query) as T[] }),
    }) as unknown as D1PreparedStatement;
  return { prepare: statement } as unknown as D1Database;
}

describe("getIngestionSnapshot with a database", () => {
  it("serves stored events and never crawls, even when the last crawl is old", async () => {
    const realFetch = globalThis.fetch;
    let fetches = 0;
    globalThis.fetch = (async () => {
      fetches += 1;
      throw new Error("visitors must not trigger a crawl");
    }) as typeof fetch;
    try {
      const snapshot = await getIngestionSnapshot({ database: fakeDatabase() });
      assert.equal(fetches, 0);
      assert.deepEqual(
        snapshot.opportunities.map((event) => event.id),
        ["devpost-example"],
      );
    } finally {
      globalThis.fetch = realFetch;
    }
  });
});
