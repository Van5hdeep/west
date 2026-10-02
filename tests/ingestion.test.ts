import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import type { Opportunity } from "../src/data/opportunities";
import { ADAPTERS } from "../src/server/ingestion/adapters";
import { extractJsonLdEvents } from "../src/server/ingestion/html";
import { resolveSources, SOURCE_DEFINITIONS } from "../src/server/ingestion/sources";
import { measureCoverage, normalizeUrl } from "../scripts/coverage";

const fixture = (name: string) =>
  readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");
const isoDate = /^\d{4}-\d{2}-\d{2}$/;

describe("source registry", () => {
  it("resolves every definition", () => {
    assert.equal(resolveSources(SOURCE_DEFINITIONS).length, SOURCE_DEFINITIONS.length);
  });

  it("rejects ids that would break the event id prefix", () => {
    const base = SOURCE_DEFINITIONS[0]!;
    assert.throws(() => resolveSources([{ ...base, id: "dev-folio" }]), /a-z and 0-9/);
    assert.throws(() => resolveSources([base, base]), /Duplicate/);
  });
});

describe("unstop adapter", () => {
  const events = ADAPTERS["unstop-api"](fixture("unstop.json"), "https://unstop.com/hackathons");

  it("parses every record in the API response", () => {
    const records = (JSON.parse(fixture("unstop.json")) as { data: { data: unknown[] } }).data.data;
    assert.equal(events.length, records.length);
  });

  it("produces absolute unstop URLs and ISO dates", () => {
    for (const event of events) {
      assert.match(event.sourceUrl, /^https:\/\/unstop\.com\//);
      assert.ok(event.title.length > 0);
      if (event.endDate) assert.match(event.endDate, isoDate);
      if (event.registrationDeadline) assert.match(event.registrationDeadline, isoDate);
    }
  });

  it("returns nothing for malformed input", () => {
    assert.deepEqual(ADAPTERS["unstop-api"]("not json", "https://unstop.com/"), []);
  });
});

describe("reskilll adapter", () => {
  it("finds open events on the discover page", () => {
    const events = ADAPTERS["reskilll-html"](
      fixture("reskilll.html"),
      "https://reskilll.com/discover",
    );
    assert.ok(events.length > 0);
    for (const event of events) assert.match(event.sourceUrl, /reskilll\.com/);
  });
});

describe("angelhack adapter", () => {
  it("only returns events that have not ended", () => {
    const today = new Date().toISOString().slice(0, 10);
    const events = ADAPTERS["angelhack-html"](
      fixture("angelhack.html"),
      "https://angelhack.com/events/",
    );
    for (const event of events) {
      assert.match(event.sourceUrl, /angelhack\.com/);
      assert.ok(event.endDate && event.endDate >= today);
    }
  });
});

describe("json-ld extraction", () => {
  it("reads schema.org events and resolves relative URLs", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@graph": [
        {
          "@type": "Event",
          name: "Example Hack",
          url: "/events/example",
          startDate: "2026-11-01T09:00:00Z",
          organizer: { name: "Example Corp" },
          location: { name: "Hall A", address: { addressLocality: "Bengaluru" } },
        },
        { "@type": "Organization", name: "Ignored" },
      ],
    })}</script><script type="application/ld+json">{broken</script>`;
    const [event, ...rest] = extractJsonLdEvents(html, "https://example.com/list");
    assert.equal(rest.length, 0);
    assert.equal(event?.sourceUrl, "https://example.com/events/example");
    assert.equal(event?.organizer, "Example Corp");
    assert.equal(event?.endDate, "2026-11-01");
    assert.equal(event?.location, "Hall A, Bengaluru");
  });
});

describe("coverage", () => {
  const opportunity = (name: string, sourceUrl: string) =>
    ({ name, sourceUrl, sources: [] }) as unknown as Opportunity;

  it("normalizes urls", () => {
    assert.equal(normalizeUrl("https://WWW.Devpost.com/Foo/?ref=x"), "devpost.com/foo");
  });

  it("matches by url or similar title and skips expired entries", () => {
    const result = measureCoverage(
      [
        { title: "A", url: "https://x.com/a/", region: "india" },
        {
          title: "NVIDIA GTC Developer Hackathon 2026",
          url: "https://nvidia.com/h",
          region: "global",
        },
        { title: "Missing", url: "https://y.com/m", region: "global" },
        { title: "Old", url: "https://z.com/o", region: "global", closesOn: "2020-01-01" },
      ],
      [
        opportunity("Other", "https://www.x.com/a"),
        opportunity("NVIDIA GTC Developer Hackathon", "https://devpost.com/n"),
      ],
      "2026-10-02",
    );
    assert.equal(result.considered, 3);
    assert.deepEqual(
      result.missed.map((event) => event.title),
      ["Missing"],
    );
  });
});
