import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { WestSupabase } from "../src/integrations/supabase/client";
import { DEFAULT_PREFS } from "../src/lib/prefs-model";
import {
  flushPreferences,
  queuePreferences,
  syncPreferences,
} from "../src/lib/user-data/preferences-remote";
import { errorCode } from "../src/lib/user-data/result";
import {
  deleteAllSaved,
  deleteSaved,
  fetchSaved,
  setStarred,
  upsertSaved,
} from "../src/lib/user-data/saved-remote";

type Call = [method: string, ...args: unknown[]];

/** A chainable stand-in for the Supabase query builder: records calls, resolves to `result`. */
function fake(result: { data: unknown; error: unknown } = { data: null, error: null }) {
  const calls: Call[] = [];
  const builder: Record<string, unknown> = new Proxy(
    {},
    {
      get(_target, prop: string) {
        if (prop === "then") return (resolve: (value: unknown) => void) => resolve(result);
        return (...args: unknown[]) => {
          calls.push([prop, ...args]);
          return builder;
        };
      },
    },
  );
  return { client: builder as unknown as WestSupabase, calls };
}

const methods = (calls: Call[]) => calls.map((c) => c[0]);

describe("saved-remote", () => {
  it("upserts with the owner, conflict target and snapshot", async () => {
    const { client, calls } = fake();
    const result = await upsertSaved(
      "u1",
      [
        {
          event_id: "e1",
          starred: true,
          starred_at: "2026-10-07T00:00:00.000Z",
          saved_at: "2026-10-07T00:00:00.000Z",
          snapshot: { title: "T", url: "https://x" },
        },
      ],
      client,
    );
    assert.equal(result.ok, true);
    assert.deepEqual(calls[0], ["from", "saved_events"]);
    const upsert = calls.find((c) => c[0] === "upsert");
    assert.deepEqual(upsert?.[2], { onConflict: "user_id,event_id" });
    const row = (upsert?.[1] as Record<string, unknown>[])[0];
    assert.equal(row?.["user_id"], "u1");
    assert.equal(row?.["starred"], true);
    assert.deepEqual(row?.["snapshot"], { title: "T", url: "https://x" });
  });

  it("does not send an empty upsert", async () => {
    const { client, calls } = fake();
    assert.equal((await upsertSaved("u1", [], client)).ok, true);
    assert.equal(calls.length, 0);
  });

  it("stars and unstars one row scoped to the user", async () => {
    const { client, calls } = fake();
    await setStarred("u1", "e1", false, client);
    const update = calls.find((c) => c[0] === "update");
    assert.deepEqual(update?.[1], { starred: false, starred_at: null });
    assert.deepEqual(
      calls.filter((c) => c[0] === "eq"),
      [
        ["eq", "user_id", "u1"],
        ["eq", "event_id", "e1"],
      ],
    );
  });

  it("deletes in chunks of 200", async () => {
    const { client, calls } = fake();
    const ids = Array.from({ length: 450 }, (_, i) => `e${i}`);
    await deleteSaved("u1", ids, client);
    assert.equal(methods(calls).filter((m) => m === "delete").length, 3);
    const sizes = calls.filter((c) => c[0] === "in").map((c) => (c[2] as string[]).length);
    assert.deepEqual(sizes, [200, 200, 50]);
  });

  it("clears everything for a user", async () => {
    const { client, calls } = fake();
    await deleteAllSaved("u1", client);
    assert.deepEqual(
      calls.filter((c) => c[0] === "eq"),
      [["eq", "user_id", "u1"]],
    );
  });

  it("fetches newest first and normalises snapshots", async () => {
    const { client, calls } = fake({
      data: [
        {
          event_id: "e1",
          starred: false,
          starred_at: null,
          saved_at: "2026-10-01T00:00:00.000Z",
          snapshot: { title: "T", url: "u" },
        },
        {
          event_id: "e2",
          starred: true,
          starred_at: "x",
          saved_at: "2026-09-01T00:00:00.000Z",
          snapshot: [1],
        },
      ],
      error: null,
    });
    const result = await fetchSaved(client);
    assert.ok(result.ok);
    assert.deepEqual(result.data[0]?.snapshot, { title: "T", url: "u" });
    assert.equal(result.data[1]?.snapshot, null);
    assert.deepEqual(
      calls.find((c) => c[0] === "order"),
      ["order", "saved_at", { ascending: false }],
    );
  });

  it("reports failures instead of throwing", async () => {
    const { client } = fake({ data: null, error: { message: "saved_events limit reached" } });
    const result = await upsertSaved(
      "u1",
      [{ event_id: "e", starred: false, starred_at: null, saved_at: "2026-10-07T00:00:00.000Z" }],
      client,
    );
    assert.deepEqual(result, { ok: false, error: "limit" });
    assert.equal((await fetchSaved(null)).ok, false);
  });
});

describe("errorCode", () => {
  it("recognises the saved-events limit", () => {
    assert.equal(errorCode({ message: "saved_events limit reached" }), "limit");
    assert.equal(errorCode({ code: "42501", message: "denied" }), "42501");
    assert.equal(errorCode(null), "unknown");
  });
});

describe("preferences-remote", () => {
  const local = {
    theme: "day" as const,
    prefs: { ...DEFAULT_PREFS, density: "compact" as const },
    alertOffsets: [3],
  };

  it("uploads this device's settings when the account never had any", async () => {
    const { client, calls } = fake({
      data: { theme: "night", prefs: {}, alert_offsets: [7, 1] },
      error: null,
    });
    const result = await syncPreferences("empty-user", () => local, client);
    assert.ok(result.ok);
    assert.deepEqual(result.data, local);
    const upsert = calls.find((c) => c[0] === "upsert");
    const row = upsert?.[1] as Record<string, unknown>;
    assert.equal(row["user_id"], "empty-user");
    assert.equal(row["theme"], "day");
    assert.deepEqual(row["alert_offsets"], [3]);
  });

  it("lets the account win when it has saved settings", async () => {
    const { client, calls } = fake({
      data: {
        theme: "system",
        prefs: { density: "compact", textSize: "large" },
        alert_offsets: [14],
      },
      error: null,
    });
    const result = await syncPreferences("full-user", () => local, client);
    assert.ok(result.ok);
    assert.equal(result.data.theme, "system");
    assert.equal(result.data.prefs.textSize, "large");
    assert.deepEqual(result.data.alertOffsets, [14]);
    assert.equal(methods(calls).includes("upsert"), false);
  });

  it("shares one request between callers", async () => {
    const { client, calls } = fake({
      data: { theme: "night", prefs: { density: "compact" }, alert_offsets: [7] },
      error: null,
    });
    const [a, b, c] = await Promise.all([
      syncPreferences("shared-user", () => local, client),
      syncPreferences("shared-user", () => local, client),
      syncPreferences("shared-user", () => local, client),
    ]);
    assert.ok(a.ok && b.ok && c.ok);
    assert.equal(calls.filter((x) => x[0] === "from").length, 1);
  });

  it("coalesces queued changes into one write", async () => {
    const { client, calls } = fake();
    queuePreferences("q-user", { theme: "day" });
    queuePreferences("q-user", { prefs: DEFAULT_PREFS });
    queuePreferences("q-user", { alert_offsets: [1] });
    await flushPreferences(client);
    const upserts = calls.filter((c) => c[0] === "upsert");
    assert.equal(upserts.length, 1);
    const row = upserts[0]?.[1] as Record<string, unknown>;
    assert.equal(row["theme"], "day");
    assert.deepEqual(row["alert_offsets"], [1]);
    assert.ok(row["prefs"]);
    // nothing left to send
    await flushPreferences(client);
    assert.equal(calls.filter((c) => c[0] === "upsert").length, 1);
  });

  it("keeps a failed write queued for the next change", async () => {
    const bad = fake({ data: null, error: { message: "offline" } });
    queuePreferences("retry-user", { theme: "system" });
    await flushPreferences(bad.client);
    const good = fake();
    await flushPreferences(good.client);
    const row = good.calls.find((c) => c[0] === "upsert")?.[1] as Record<string, unknown>;
    assert.equal(row["theme"], "system");
  });
});
