import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Opportunity } from "../src/data/opportunities";
import { closedSavedIds, groupSaved } from "../src/lib/saved-groups";

const NOW = new Date(Date.UTC(2026, 9, 4, 12)); // noon UTC: 4 Oct 2026 everywhere

function day(offset: number) {
  const d = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + offset);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function make(id: string, deadline?: string): Opportunity {
  return {
    id,
    name: id,
    organizer: "x",
    organizerInitials: "X",
    description: "",
    about: "",
    category: "Hackathons",
    eventType: "Hackathon",
    technologies: [],
    mode: "Online",
    location: "Online",
    city: "",
    eligibility: [],
    benefits: [],
    source: "Devpost",
    sourceUrl: "https://example.com",
    verifiedSource: false,
    saves: 0,
    match: 0,
    indexedMinutesAgo: 1,
    timeline: [],
    sources: [],
    links: [],
    ...(deadline ? { registrationDeadline: deadline } : {}),
  };
}

const ids = (group: { items: Opportunity[] } | undefined) => group?.items.map((i) => i.id);

describe("saved groups", () => {
  it("puts today and the next 7 days in the week group", () => {
    const groups = groupSaved([make("a", day(0)), make("b", day(7)), make("c", day(8))], NOW);
    assert.deepEqual(ids(groups.find((g) => g.id === "week")), ["a", "b"]);
  });

  it("puts days 8 to 31 in the month group and later after that", () => {
    const groups = groupSaved([make("m1", day(8)), make("m2", day(31)), make("l", day(32))], NOW);
    assert.deepEqual(ids(groups.find((g) => g.id === "month")), ["m1", "m2"]);
    assert.deepEqual(ids(groups.find((g) => g.id === "later")), ["l"]);
  });

  it("keeps undated hackathons in their own group", () => {
    const groups = groupSaved([make("n")], NOW);
    assert.deepEqual(
      groups.map((g) => g.id),
      ["undated"],
    );
  });

  it("sorts each group soonest first and orders groups week, month, later, undated", () => {
    const groups = groupSaved(
      [
        make("late", day(60)),
        make("n"),
        make("w2", day(5)),
        make("w1", day(1)),
        make("m", day(20)),
      ],
      NOW,
    );
    assert.deepEqual(
      groups.map((g) => g.id),
      ["week", "month", "later", "undated"],
    );
    assert.deepEqual(ids(groups[0]), ["w1", "w2"]);
  });

  it("drops events that have already closed and omits empty groups", () => {
    const groups = groupSaved([make("old", day(-1))], NOW);
    assert.deepEqual(groups, []);
  });

  it("finds saved ids that left the index", () => {
    assert.deepEqual(closedSavedIds(["a", "b", "c"], new Set(["b"])), ["a", "c"]);
  });
});
