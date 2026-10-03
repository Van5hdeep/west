import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { classifyPage, findDates, hackathonLinks } from "../src/server/ingestion/discovery/extract";
import { companyForUrl } from "../src/server/ingestion/discovery";

const TODAY = "2026-10-04";
const page = (head: string, body: string) =>
  `<html><head>${head}</head><body>${body}</body></html>`;

describe("findDates", () => {
  it("reads day-month, month-day ranges and ISO dates", () => {
    const isos = findDates(
      "Runs 12 Oct 2026. Finals October 20-22, 2026 and September 26  – 28, 2025; due 2026-11-01",
    ).map((hit) => hit.iso);
    assert.deepEqual(isos.sort(), [
      "2025-09-26",
      "2025-09-28",
      "2026-10-12",
      "2026-10-20",
      "2026-10-22",
      "2026-11-01",
    ]);
  });
});

describe("classifyPage", () => {
  it("publishes an open hackathon page with a registration deadline", () => {
    const verdict = classifyPage(
      page(
        `<title>Acme AI Hackathon 2026 | Acme</title><meta property="og:description" content="Build agents.">`,
        `<p>Register now! Registration closes 30 Oct 2026. Event: November 7-8, 2026, online.</p>`,
      ),
      "https://acme.com/hackathon",
      TODAY,
    );
    assert.equal(verdict.kind, "event");
    if (verdict.kind !== "event") return;
    assert.equal(verdict.confidence, "high");
    assert.equal(verdict.event.title, "Acme AI Hackathon 2026");
    assert.equal(verdict.event.registrationDeadline, "2026-10-30");
    assert.equal(verdict.event.startDate, "2026-10-30");
    assert.equal(verdict.event.endDate, "2026-11-08");
  });

  it("sends a hackathon page without dates to review", () => {
    const verdict = classifyPage(
      page("<title>Beta Hackathon</title>", "<p>Apply now</p>"),
      "https://beta.dev/hack",
      TODAY,
    );
    assert.equal(verdict.kind, "event");
    if (verdict.kind === "event") assert.equal(verdict.confidence, "medium");
  });

  it("marks finished events and past editions closed", () => {
    const finished = classifyPage(
      page("<title>Gamma Hackathon</title>", "<p>Held September 26 – 28, 2025.</p>"),
      "https://gamma.dev/",
      TODAY,
    );
    assert.equal(finished.kind, "closed");
    const old = classifyPage(
      page("<title>ETHSingapore Hackathon 2018</title>", "<p>Register</p>"),
      "https://ethsingapore.co/",
      TODAY,
    );
    assert.equal(old.kind, "closed");
  });

  it("treats news as an article and flags announced registration", () => {
    const verdict = classifyPage(
      page(
        `<title>Delta launches hackathon</title><meta property="og:type" content="article">`,
        `<p>Registration is now open until 15 Nov 2026.</p>`,
      ),
      "https://news.example.com/story/1",
      TODAY,
    );
    assert.deepEqual(verdict, {
      kind: "article",
      title: "Delta launches hackathon",
      openUntil: "2026-11-15",
    });
  });

  it("ignores supporting pages and non-hackathon titles", () => {
    const rules = classifyPage(
      page("<title>Hackathon Rules & Terms</title>", "<p>Register</p>"),
      "https://x.dev/hackathon/terms",
      TODAY,
    );
    assert.equal(rules.kind, "irrelevant");
    const other = classifyPage(page("<title>Pricing</title>", ""), "https://x.dev/", TODAY);
    assert.equal(other.kind, "irrelevant");
  });

  it("accepts hub event pages without the keyword when told to", () => {
    const html = page("<title>ETHGlobal Lima</title>", "<p>Apply. November 20-22, 2026</p>");
    assert.equal(classifyPage(html, "https://ethglobal.com/events/lima", TODAY).kind, "irrelevant");
    assert.equal(
      classifyPage(html, "https://ethglobal.com/events/lima", TODAY, { assumeHackathon: true })
        .kind,
      "event",
    );
  });
});

describe("hackathonLinks", () => {
  const html = `<a href="/events/x-hackathon">X</a><a href="https://y.com/apply">Register here</a><a href="/about">About</a>`;

  it("finds hackathon links and, optionally, registration links", () => {
    assert.deepEqual(
      hackathonLinks(html, "https://news.com/a").map((link) => link.url),
      ["https://news.com/events/x-hackathon"],
    );
    assert.deepEqual(
      hackathonLinks(html, "https://news.com/a", { registration: true }).map((link) => link.url),
      ["https://news.com/events/x-hackathon", "https://y.com/apply"],
    );
  });
});

describe("watchlist", () => {
  it("maps subdomains to the watched company", () => {
    assert.equal(companyForUrl("https://developer.nvidia.com/x")?.name, "NVIDIA");
    assert.equal(companyForUrl("https://example.com/"), undefined);
  });
});
