import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  compactExploreSearch,
  exploreFilterCount,
  fromFilters,
  parseExploreSearch,
  stringifySearchValue,
  toFilters,
  toQuery,
} from "../src/lib/explore-search";

describe("explore search", () => {
  it("fills defaults from an empty URL", () => {
    const search = parseExploreSearch({});
    assert.equal(search.sort, "Closing Soon");
    assert.equal(search.view, "grid");
    assert.equal(search.q, "");
    assert.deepEqual(search.region, []);
    assert.equal(search.date, "Any time");
    assert.equal(search.rewards, "Any");
  });

  it("accepts comma strings, arrays and a lone string", () => {
    const search = parseExploreSearch({
      region: "India,Online",
      fee: ["Free"],
      themes: "AI / ML",
    });
    assert.deepEqual(search.region, ["India", "Online"]);
    assert.deepEqual(search.fee, ["Free"]);
    assert.deepEqual(search.themes, ["AI / ML"]);
  });

  it("drops unknown values and duplicates", () => {
    const search = parseExploreSearch({
      region: ["India", "Mars", "India"],
      sort: "Sparkliest",
      view: "cube",
      fee: "Free,Gratis",
    });
    assert.deepEqual(search.region, ["India"]);
    assert.equal(search.sort, "Closing Soon");
    assert.equal(search.view, "grid");
    assert.deepEqual(search.fee, ["Free"]);
  });

  it("coerces numeric-looking query text to a string", () => {
    assert.equal(parseExploreSearch({ q: 2026 }).q, "2026");
  });

  it("round-trips through the compact URL form", () => {
    const original = parseExploreSearch({
      q: "ai",
      region: ["India"],
      themes: ["AI / ML", "Fintech"],
      sort: "Newest",
      view: "list",
      date: "This month",
    });
    const url = compactExploreSearch(original);
    assert.deepEqual(parseExploreSearch(url), original);
  });

  it("leaves defaults out of the URL", () => {
    assert.deepEqual(compactExploreSearch(parseExploreSearch({})), {});
  });

  it("round-trips through the filter panel model", () => {
    const search = parseExploreSearch({ region: "Online", fee: "Paid", mode: "Hybrid" });
    const next = { ...search, ...fromFilters(toFilters(search)) };
    assert.deepEqual(next, search);
  });

  it("builds an opportunity query and counts filters", () => {
    const search = parseExploreSearch({
      q: "web3",
      region: "India",
      fee: "Free",
      date: "This week",
    });
    const query = toQuery(search);
    assert.equal(query.q, "web3");
    assert.deepEqual(query.region, ["India"]);
    assert.equal(exploreFilterCount(search), 3);
  });

  it("writes short lists without JSON brackets", () => {
    assert.equal(stringifySearchValue(["India", "Online"]), "India,Online");
    assert.equal(stringifySearchValue(["a,b"]), JSON.stringify(["a,b"]));
    assert.equal(stringifySearchValue([]), "[]");
  });
});
