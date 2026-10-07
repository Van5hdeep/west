import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEFAULT_PREFS } from "../src/lib/prefs-model";
import { parseSavedLocal } from "../src/lib/user-data/local-cache";
import {
  planPrefsMerge,
  planRecentMerge,
  planSavedMerge,
  type RemoteSavedRow,
} from "../src/lib/user-data/merge";
import { toSnapshot } from "../src/lib/user-data/snapshot";

const NOW = new Date("2026-10-07T10:00:00.000Z");

const remoteRow = (id: string, over: Partial<RemoteSavedRow> = {}): RemoteSavedRow => ({
  event_id: id,
  starred: false,
  starred_at: null,
  saved_at: "2026-10-01T00:00:00.000Z",
  snapshot: null,
  ...over,
});

describe("parseSavedLocal", () => {
  it("reads the v1 shape as guest data", () => {
    const out = parseSavedLocal({ ids: ["a", "b"], alerts: [1, 7] });
    assert.deepEqual(out, { v: 2, owner: null, ids: ["a", "b"], starred: [], alerts: [7, 1] });
  });
  it("keeps an owner and drops stars on unsaved events", () => {
    const out = parseSavedLocal({
      v: 2,
      owner: "u1",
      ids: ["a"],
      starred: ["a", "zzz"],
      alerts: [],
    });
    assert.equal(out.owner, "u1");
    assert.deepEqual(out.starred, ["a"]);
    assert.deepEqual(out.alerts, []); // all reminders off is a real choice
  });
  it("survives garbage", () => {
    assert.deepEqual(parseSavedLocal("nope").ids, []);
    assert.deepEqual(parseSavedLocal({ ids: [1, null, "ok", "ok"] }).ids, ["ok"]);
    assert.deepEqual(parseSavedLocal({ alerts: [999, -1, 3.5, 3] }).alerts, [3]);
    assert.deepEqual(parseSavedLocal(null).alerts, [7, 1]);
  });
});

describe("planSavedMerge", () => {
  it("does nothing for empty guest data", () => {
    const out = planSavedMerge({ ids: [], starred: [] }, [remoteRow("r1")], NOW);
    assert.deepEqual(out.upserts, []);
    assert.deepEqual(out.ids, ["r1"]);
    assert.equal(out.added, 0);
  });
  it("uploads guest-only saves and keeps their order, newest first", () => {
    const out = planSavedMerge({ ids: ["g1", "g2"], starred: ["g2"] }, [], NOW);
    assert.deepEqual(out.ids, ["g1", "g2"]);
    assert.deepEqual(out.starred, ["g2"]);
    assert.equal(out.added, 2);
    assert.equal(out.upserts.length, 2);
    assert.equal(out.upserts[1]?.starred, true);
    assert.ok(out.upserts[1]?.starred_at);
    assert.equal(out.upserts[0]?.starred_at, null);
  });
  it("never removes remote saves", () => {
    const out = planSavedMerge(
      { ids: ["g1"], starred: [] },
      [remoteRow("r1"), remoteRow("r2")],
      NOW,
    );
    assert.deepEqual([...out.ids].sort(), ["g1", "r1", "r2"]);
  });
  it("a star on either side wins, without re-adding or resetting saved_at", () => {
    const out = planSavedMerge(
      { ids: ["x", "y"], starred: ["x"] },
      [remoteRow("x"), remoteRow("y", { starred: true, starred_at: "2026-10-02T00:00:00.000Z" })],
      NOW,
    );
    assert.deepEqual([...out.starred].sort(), ["x", "y"]);
    assert.equal(out.added, 0);
    assert.equal(out.upserts.length, 1);
    assert.equal(out.upserts[0]?.event_id, "x");
    assert.equal(out.upserts[0]?.saved_at, "2026-10-01T00:00:00.000Z");
  });
  it("sorts by saved_at, newest first", () => {
    const out = planSavedMerge(
      { ids: [], starred: [] },
      [
        remoteRow("old", { saved_at: "2026-09-01T00:00:00.000Z" }),
        remoteRow("new", { saved_at: "2026-10-05T00:00:00.000Z" }),
      ],
      NOW,
    );
    assert.deepEqual(out.ids, ["new", "old"]);
  });
});

describe("planRecentMerge", () => {
  it("unions and keeps the newest 20", () => {
    const guest = Array.from({ length: 15 }, (_, i) => `g${i}`);
    const remote = Array.from({ length: 15 }, (_, i) => ({
      event_id: `r${i}`,
      viewed_at: new Date(NOW.getTime() - 3_600_000 - i * 1000).toISOString(),
    }));
    const out = planRecentMerge(guest, remote, NOW);
    assert.equal(out.ids.length, 20);
    assert.equal(out.ids[0], "g0"); // guest views are "now"
    assert.equal(out.upserts.length, 15);
  });
  it("keeps the remote time for events seen on both sides", () => {
    const out = planRecentMerge(
      ["a"],
      [{ event_id: "a", viewed_at: "2026-10-01T00:00:00.000Z" }],
      NOW,
    );
    assert.deepEqual(out.upserts, []);
    assert.deepEqual(out.ids, ["a"]);
  });
});

describe("planPrefsMerge", () => {
  const local = {
    theme: "day" as const,
    prefs: { ...DEFAULT_PREFS, density: "compact" as const },
    alertOffsets: [3],
  };
  const remote = { theme: "night" as const, prefs: DEFAULT_PREFS, alertOffsets: [7, 1] };

  it("a never-saved account adopts this device and uploads it", () => {
    const out = planPrefsMerge({ ...remote, isEmpty: true }, local);
    assert.equal(out.upload, true);
    assert.deepEqual(out.final, local);
  });
  it("a configured account wins", () => {
    const out = planPrefsMerge({ ...remote, isEmpty: false }, local);
    assert.equal(out.upload, false);
    assert.deepEqual(out.final, remote);
    assert.equal("isEmpty" in out.final, false);
  });
});

describe("toSnapshot", () => {
  it("keeps what is needed and skips what is missing", () => {
    const snap = toSnapshot({
      name: "ForgeHacks",
      sourceUrl: "https://example.com/e",
      organizer: "Forge",
      registrationDeadline: "2026-11-01",
    });
    assert.deepEqual(snap, {
      title: "ForgeHacks",
      url: "https://example.com/e",
      closes: "2026-11-01",
      organizer: "Forge",
    });
  });
});
