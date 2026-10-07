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

describe("groupSaved with stars", () => {
  it("pins starred events first and does not repeat them in a date group", () => {
    const items = [make("soon", day(2)), make("later", day(60)), make("starred-late", day(90))];
    const groups = groupSaved(items, NOW, ["starred-late"]);
    assert.equal(groups[0]?.id, "starred");
    assert.deepEqual(
      groups[0]?.items.map((e) => e.id),
      ["starred-late"],
    );
    const rest = groups.slice(1).flatMap((g) => g.items.map((e) => e.id));
    assert.deepEqual(rest.sort(), ["later", "soon"]);
  });
  it("leaves closed starred events out", () => {
    const groups = groupSaved([make("old", day(-3))], NOW, ["old"]);
    assert.deepEqual(groups, []);
  });
  it("is unchanged without stars", () => {
    const groups = groupSaved([make("a", day(2))], NOW);
    assert.deepEqual(
      groups.map((g) => g.id),
      ["week"],
    );
  });
});
