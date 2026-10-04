import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Opportunity } from "../src/data/opportunities";
import { pickTrending, trendingScore } from "../src/lib/trending";

const NOW = new Date(Date.UTC(2026, 9, 4, 12)); // noon UTC: 4 Oct 2026 in every timezone

function day(offset: number) {
  const d = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + offset);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function make(id: string, patch: Partial<Opportunity> = {}): Opportunity {
  return {
    id,
    name: id,
    organizer: "Someone",
    organizerInitials: "S",
    description: "A hackathon",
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
    sources: [{ name: "Devpost", url: "https://example.com" }],
    links: [],
    registrationDeadline: day(30),
    ...patch,
  };
}

describe("trending", () => {
  it("excludes expired events", () => {
    const picked = pickTrending([make("old", { registrationDeadline: day(-1) }), make("ok")], NOW);
    assert.deepEqual(
      picked.map((e) => e.id),
      ["ok"],
    );
  });

  it("ranks nearer deadlines higher", () => {
    const soon = make("soon", { registrationDeadline: day(5) });
    const later = make("later", { registrationDeadline: day(40) });
    assert.ok(trendingScore(soon, NOW) > trendingScore(later, NOW));
    assert.equal(pickTrending([later, soon], NOW)[0]?.id, "soon");
  });

  it("ranks bigger prizes higher", () => {
    const big = make("big", { prize: "$100,000" });
    const small = make("small", { prize: "$500" });
    assert.ok(trendingScore(big, NOW) > trendingScore(small, NOW));
  });

  it("rewards listings on several platforms", () => {
    const merged = make("merged", {
      sources: [
        { name: "Devpost", url: "https://a" },
        { name: "MLH", url: "https://b" },
      ],
    });
    assert.equal(trendingScore(merged, NOW) - trendingScore(make("single"), NOW), 2);
  });

  it("rewards watched companies as organizers", () => {
    const company = make("nvidia", { organizer: "NVIDIA Developer" });
    assert.equal(trendingScore(company, NOW) - trendingScore(make("plain"), NOW), 2);
  });

  it("returns at most n, ties broken by earlier closing", () => {
    const items = Array.from({ length: 12 }, (_, i) =>
      make(`e${i}`, { registrationDeadline: day(60 + i) }),
    );
    const picked = pickTrending(items, NOW, 8);
    assert.equal(picked.length, 8);
    assert.equal(picked[0]?.id, "e0");
  });
});
