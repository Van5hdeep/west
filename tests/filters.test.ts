import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Opportunity } from "../src/data/opportunities";
import {
  closingDate,
  deriveThemes,
  feeFromText,
  inferCountry,
  isExpired,
  matchesLocationScope,
} from "../src/lib/event-facets";
import { filterOpportunities, prizeValueUsd } from "../src/lib/opportunities";
import { mergeDuplicates } from "../src/server/ingestion/dedupe";

const NOW = new Date("2026-10-04T12:00:00Z");

function event(overrides: Partial<Opportunity>): Opportunity {
  return {
    id: overrides.id ?? "x-1",
    name: "Example Hackathon",
    organizer: "Org",
    organizerInitials: "O",
    description: "",
    about: "",
    category: "Hackathons",
    eventType: "Hackathon",
    technologies: [],
    mode: "Offline",
    location: "Location not listed",
    city: "",
    eligibility: [],
    benefits: [],
    source: "Devpost",
    sourceId: "devpost",
    sourceUrl: `https://example.com/${overrides.id ?? "x-1"}`,
    verifiedSource: true,
    saves: 0,
    match: 0,
    indexedMinutesAgo: 0,
    timeline: [],
    sources: [{ name: "Devpost", url: `https://example.com/${overrides.id ?? "x-1"}` }],
    links: [],
    ...overrides,
  };
}

describe("expiry", () => {
  it("closes on the deadline, else the end date, else the start date", () => {
    assert.equal(
      closingDate({ registrationDeadline: "2026-10-10", endDate: "2026-10-20" }),
      "2026-10-10",
    );
    assert.equal(closingDate({ endDate: "2026-10-20", startDate: "2026-10-18" }), "2026-10-20");
    assert.equal(closingDate({ startDate: "2026-10-18" }), "2026-10-18");
    assert.equal(isExpired({ registrationDeadline: "2026-10-03" }, "2026-10-04"), true);
    assert.equal(isExpired({ registrationDeadline: "2026-10-04" }, "2026-10-04"), false);
    assert.equal(isExpired({}, "2026-10-04"), false);
  });
});

describe("facets", () => {
  it("derives hackathon themes from the title and description", () => {
    assert.deepEqual(deriveThemes("Agentic AI Hackathon for climate"), [
      "AI / ML",
      "Social Impact",
    ]);
    assert.deepEqual(deriveThemes("ETHGlobal New Delhi"), ["Web3 / Blockchain"]);
    assert.deepEqual(deriveThemes("Hack On Hills 8.0"), ["Open Innovation"]);
  });

  it("recognizes Indian locations and other countries", () => {
    assert.equal(inferCountry("Kothamangalam, Kerala"), "India");
    assert.equal(inferCountry("Navi Mumbai, Maharashtra, India"), "India");
    assert.equal(inferCountry("Munich, Germany"), "Germany");
    assert.equal(inferCountry("Online"), undefined);
    assert.equal(inferCountry("Ithaca, New York", "United States"), "United States");
    assert.equal(inferCountry("Ithaca, New York", "USA"), "United States");
    assert.equal(inferCountry("Sheridan College Hazel McCallion Campus"), undefined);
    assert.equal(inferCountry("Kolkata", "India"), "India");
  });

  it("matches location scopes", () => {
    const delhi = { mode: "Offline", location: "New Delhi" };
    const online = { mode: "Online", location: "Online" };
    const berlin = { mode: "Hybrid", location: "Berlin, Germany", country: "Germany" };
    assert.equal(matchesLocationScope(delhi, "India"), true);
    assert.equal(matchesLocationScope(berlin, "Outside India"), true);
    assert.equal(matchesLocationScope(berlin, "Online"), true);
    assert.equal(matchesLocationScope(online, "India"), false);
    assert.equal(matchesLocationScope(online, "Outside India"), false);
  });

  it("reads registration fees from page text", () => {
    assert.equal(feeFromText("Registration fee: ₹500 per team"), "Paid");
    assert.equal(feeFromText("Pay ₹299 per participant to enter"), "Paid");
    assert.equal(feeFromText("It is free to participate! No registration fee."), "Free");
    assert.equal(feeFromText("Registration fee is waived for students"), "Unknown");
    assert.equal(feeFromText("Join us in Pune"), "Unknown");
  });
});

describe("filterOpportunities", () => {
  const items = [
    event({
      id: "a-1",
      name: "Late",
      registrationDeadline: "2026-11-20",
      fee: "Free",
      country: "India",
      themes: ["AI / ML"],
    }),
    event({
      id: "b-1",
      name: "Soon",
      registrationDeadline: "2026-10-06",
      fee: "Paid",
      location: "Berlin, Germany",
      themes: ["Fintech"],
    }),
    event({ id: "c-1", name: "Expired", registrationDeadline: "2026-10-01" }),
    event({ id: "d-1", name: "Undated", mode: "Online", location: "Online" }),
  ];
  const names = (query: Parameters<typeof filterOpportunities>[0]) =>
    filterOpportunities(query, items, NOW).map((item) => item.name);

  it("drops expired events and sorts by closing date, undated last", () => {
    assert.deepEqual(names({}), ["Soon", "Late", "Undated"]);
  });

  it("filters by location, fee and hackathon type", () => {
    assert.deepEqual(names({ region: ["India"] }), ["Late"]);
    assert.deepEqual(names({ region: ["Outside India"] }), ["Soon"]);
    assert.deepEqual(names({ region: ["Online"] }), ["Undated"]);
    assert.deepEqual(names({ fee: ["Free"] }), ["Late"]);
    assert.deepEqual(names({ themes: ["Fintech", "AI / ML"] }), ["Soon", "Late"]);
  });

  it("orders by prize size across currencies", () => {
    const prizes = [
      event({ id: "p-1", name: "Rupees", prize: "Prize pool: ₹5,00,000" }),
      event({ id: "p-2", name: "Dollars", prize: "Prize pool: $138,000" }),
      event({ id: "p-3", name: "None" }),
    ];
    assert.ok(prizeValueUsd(prizes[1]!) > prizeValueUsd(prizes[0]!));
    assert.deepEqual(
      filterOpportunities({ sort: "Biggest Prize" }, prizes, NOW).map((item) => item.name),
      ["Dollars", "Rupees", "None"],
    );
  });
});

describe("mergeDuplicates", () => {
  it("merges the same hackathon from two platforms and keeps both sources", () => {
    const merged = mergeDuplicates([
      event({
        id: "devpost-1",
        name: "Nebius x NVIDIA Global AI Hackathon",
        endDate: "2026-10-30",
        prize: "Prize pool: $50,000",
      }),
      event({
        id: "discovery-1",
        sourceId: "discovery",
        name: "Nebius Global AI Hackathon 2026 – NVIDIA",
        registrationDeadline: "2026-10-28",
        sourceUrl: "https://nebius.com/hackathon",
        sources: [{ name: "Web discovery", url: "https://nebius.com/hackathon" }],
      }),
      event({ id: "other-1", name: "Totally Different Hack", endDate: "2026-10-30" }),
    ]);
    assert.equal(merged.length, 2);
    const nebius = merged.find((item) => item.name.includes("Nebius"))!;
    assert.equal(nebius.sources.length, 2);
    assert.equal(nebius.registrationDeadline, "2026-10-28");
    assert.equal(nebius.prize, "Prize pool: $50,000");
  });

  it("never merges two listings from the same platform", () => {
    const merged = mergeDuplicates([
      event({ id: "unstop-1", sourceId: "unstop", name: "Robo Race", endDate: "2026-10-20" }),
      event({ id: "unstop-2", sourceId: "unstop", name: "Robo Race", endDate: "2026-10-21" }),
    ]);
    assert.equal(merged.length, 2);
  });

  it("keeps different editions apart", () => {
    const merged = mergeDuplicates([
      event({ id: "a-1", name: "HackMIT", endDate: "2026-10-05" }),
      event({ id: "b-1", name: "HackMIT", endDate: "2027-03-05" }),
    ]);
    assert.equal(merged.length, 2);
  });
});
