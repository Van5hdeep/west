import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pageItems } from "../src/components/explore/Pagination";
import type { Opportunity } from "../src/data/opportunities";
import { compactExploreSearch, parseExploreSearch } from "../src/lib/explore-search";
import { distanceKm, isNearby, type NearPoint } from "../src/lib/geo";
import { pickHottest, regionFor, scopeOf } from "../src/lib/hottest";
import { dueReminders } from "../src/lib/notifications";
import { safeRedirect } from "../src/lib/onboarding";
import { filterOpportunities } from "../src/lib/opportunities";
import { cacheFromEvents, geocodeEvents, geocodeQuery } from "../src/server/ingestion/geocode";

const NOW = new Date(Date.UTC(2026, 9, 4, 12));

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
    mode: "Offline",
    location: "Somewhere",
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

const DELHI = { latitude: 28.61, longitude: 77.21 };
const NOIDA = { latitude: 28.47, longitude: 77.5 };
const MUMBAI = { latitude: 19.08, longitude: 72.88 };
const PUNE = { latitude: 18.52, longitude: 73.86 };
const me: NearPoint = { ...DELHI, city: "New Delhi", state: "Delhi", country: "India" };

describe("geo", () => {
  it("measures great-circle distance", () => {
    assert.ok(Math.abs(distanceKm(DELHI, MUMBAI) - 1150) < 30);
    assert.ok(distanceKm(MUMBAI, PUNE) < 130);
  });

  it("counts in-person events within range by coordinates", () => {
    assert.equal(isNearby(make("noida", { geo: NOIDA, country: "India" }), me), true);
    assert.equal(isNearby(make("mumbai", { geo: MUMBAI }), me), false);
  });

  it("never counts online events, or anything without a location", () => {
    assert.equal(isNearby(make("o", { mode: "Online", geo: DELHI }), me), false);
    assert.equal(isNearby(make("x", { geo: DELHI }), undefined), false);
  });

  it("falls back to the place name when an event has no coordinates", () => {
    assert.equal(isNearby(make("a", { location: "IIT Delhi, New Delhi, India" }), me), true);
    assert.equal(isNearby(make("b", { location: "Pune, Maharashtra" }), me), false);
    // A known miss (geo: null) still gets the text fallback.
    assert.equal(isNearby(make("c", { location: "Delhi", geo: null }), me), true);
  });

  it("filters the Nearby scope only when a location is given", () => {
    const events = [make("near", { geo: NOIDA }), make("far", { geo: MUMBAI })];
    const ids = (near?: NearPoint) =>
      filterOpportunities({ region: ["Nearby"], near }, events, NOW).map((e) => e.id);
    assert.deepEqual(ids(me), ["near"]);
    assert.deepEqual(ids(undefined), []);
  });
});

describe("hottest banner", () => {
  it("maps regions to scopes and back", () => {
    assert.equal(scopeOf([]), "world");
    assert.equal(scopeOf(["Nearby"]), "nearby");
    assert.equal(scopeOf(["India"]), "india");
    assert.equal(scopeOf(["India", "Online"]), "custom");
    assert.deepEqual(regionFor("nearby"), ["Nearby"]);
    assert.deepEqual(regionFor("world"), []);
  });

  const nearby = ["n1", "n2", "n3"].map((id) => make(id, { geo: NOIDA, country: "India" }));
  const india = ["i1", "i2", "i3"].map((id) => make(id, { geo: MUMBAI, country: "India" }));
  const abroad = ["w1", "w2", "w3"].map((id) =>
    make(id, { location: "Berlin, Germany", country: "Germany" }),
  );
  const all = [...nearby, ...india, ...abroad];

  it("follows the scope Explore is on", () => {
    const near = pickHottest(all, { region: ["Nearby"] }, me, NOW);
    assert.equal(near.scope, "nearby");
    assert.deepEqual(near.events.map((e) => e.id).sort(), ["n1", "n2", "n3"]);

    const inIndia = pickHottest(all, { region: ["India"] }, me, NOW);
    assert.equal(inIndia.events.length, 6);
    assert.ok(inIndia.events.every((e) => e.country === "India"));

    // Worldwide draws from all nine; the banner holds at most eight.
    assert.equal(pickHottest(all, { region: [] }, me, NOW).events.length, 8);
  });

  it("widens nearby to India, then worldwide, when there is too little", () => {
    const sparse = [nearby[0]!, ...india, ...abroad];
    const result = pickHottest(sparse, { region: ["Nearby"] }, me, NOW);
    assert.equal(result.scope, "india");
    assert.equal(result.widened, true);

    const abroadMe = { ...me, country: "Germany" };
    assert.equal(pickHottest(sparse, { region: ["Nearby"] }, abroadMe, NOW).scope, "world");
  });
});

describe("pagination", () => {
  it("parses and compacts the page number", () => {
    assert.equal(parseExploreSearch({}).page, 1);
    assert.equal(parseExploreSearch({ page: "3" }).page, 3);
    assert.equal(parseExploreSearch({ page: "-2" }).page, 1);
    assert.equal(parseExploreSearch({ page: "abc" }).page, 1);
    assert.equal(compactExploreSearch(parseExploreSearch({ page: 1 })).page, undefined);
    assert.equal(compactExploreSearch(parseExploreSearch({ page: 4 })).page, 4);
  });

  it("lists pages with gaps", () => {
    assert.deepEqual(pageItems(1, 5), [1, 2, 3, 4, 5]);
    assert.deepEqual(pageItems(1, 22), [1, 2, 3, 4, "gap", 22]);
    assert.deepEqual(pageItems(10, 22), [1, "gap", 9, 10, 11, "gap", 22]);
    assert.deepEqual(pageItems(22, 22), [1, "gap", 19, 20, 21, 22]);
  });
});

describe("deadline reminders", () => {
  const saved = [
    make("soon", { registrationDeadline: day(1) }),
    make("week", { registrationDeadline: day(5) }),
    make("later", { registrationDeadline: day(20) }),
    make("closed", { registrationDeadline: day(-1) }),
  ];
  const ids = saved.map((e) => e.id);

  it("sends the tightest reached offset once per event", () => {
    const due = dueReminders(saved, ids, [7, 1], new Set(), NOW);
    assert.deepEqual(
      due.map((d) => d.key),
      ["soon:1", "week:7"],
    );
    assert.deepEqual(due[0]!.covers.sort(), ["soon:1", "soon:7"]);
  });

  it("skips what was sent and what is not saved", () => {
    const due = dueReminders(saved, ["week"], [7, 1], new Set(["week:7"]), NOW);
    assert.deepEqual(due, []);
  });
});

describe("onboarding redirect", () => {
  it("only allows same-site paths", () => {
    assert.equal(safeRedirect("/explore?region=India"), "/explore?region=India");
    assert.equal(safeRedirect("//evil.example"), "/explore");
    assert.equal(safeRedirect("/\\evil.example"), "/explore");
    assert.equal(safeRedirect("https://evil.example"), "/explore");
    assert.equal(safeRedirect(undefined), "/explore");
  });
});

describe("geocoding", () => {
  it("builds a lookup only for real places", () => {
    assert.equal(geocodeQuery(make("a", { mode: "Online" })), undefined);
    assert.equal(geocodeQuery(make("b", { location: "Location not listed" })), undefined);
    assert.equal(
      geocodeQuery(make("c", { location: "NJIT - Campus Center", country: "United States" })),
      "NJIT - Campus Center, United States",
    );
    assert.equal(
      geocodeQuery(make("d", { location: "Santa Clara Convention Center + Online" })),
      "Santa Clara Convention Center",
    );
  });

  it("reuses stored coordinates and looks up the rest", async () => {
    const stored = [make("old", { location: "Pune, India", geo: PUNE })];
    const calls: string[] = [];
    const fetchImpl = (async (url: URL) => {
      calls.push(url.searchParams.get("q") ?? "");
      return new Response(JSON.stringify([{ lat: "28.61", lon: "77.21" }]));
    }) as unknown as typeof fetch;

    const { events, lookups } = await geocodeEvents(
      [make("again", { location: "Pune, India" }), make("new", { location: "New Delhi, India" })],
      { cache: cacheFromEvents(stored), fetchImpl, delayMs: 0 },
    );
    assert.equal(lookups, 1);
    assert.deepEqual(calls, ["New Delhi, India"]);
    assert.deepEqual(events[0]!.geo, PUNE);
    assert.deepEqual(events[1]!.geo, DELHI);
  });
});
