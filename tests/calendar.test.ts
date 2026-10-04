import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { escapeText, foldLine, toIcs } from "../src/lib/calendar";

const NOW = new Date(Date.UTC(2026, 9, 4, 12, 0, 0));

const base = {
  id: "devpost-1",
  name: "AI Build Week, Global; Edition",
  organizer: "Acme",
  sourceUrl: "https://example.com/hack",
  source: "Devpost",
  location: "Online",
};

describe("calendar", () => {
  it("escapes commas, semicolons, backslashes and newlines", () => {
    assert.equal(escapeText("a,b;c\\d\ne"), "a\\,b\\;c\\\\d\\ne");
  });

  it("folds long lines at 75 octets and keeps multibyte characters whole", () => {
    const long = "SUMMARY:" + "é".repeat(80);
    const folded = foldLine(long).split("\r\n");
    assert.ok(folded.length > 1);
    for (const [i, line] of folded.entries()) {
      assert.ok(new TextEncoder().encode(line).length <= 75, `line ${i} too long`);
      if (i > 0) assert.ok(line.startsWith(" "));
    }
    assert.equal(folded.map((l, i) => (i ? l.slice(1) : l)).join(""), long);
  });

  it("writes an all-day deadline event ending the next day", () => {
    const ics = toIcs([{ ...base, registrationDeadline: "2026-10-31" }], { now: NOW });
    assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
    assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
    assert.ok(ics.includes("DTSTART;VALUE=DATE:20261031\r\n"));
    assert.ok(ics.includes("DTEND;VALUE=DATE:20261101\r\n"));
    assert.ok(ics.includes("UID:devpost-1-deadline@west\r\n"));
    assert.ok(ics.includes("DTSTAMP:20261004T120000Z\r\n"));
    assert.ok(ics.includes("SUMMARY:Registration closes: AI Build Week\\, Global\\; Edition"));
  });

  it("rolls the end date over month and year boundaries", () => {
    const ics = toIcs([{ ...base, registrationDeadline: "2026-12-31" }], { now: NOW });
    assert.ok(ics.includes("DTEND;VALUE=DATE:20270101"));
  });

  it("adds a second event when the hackathon has its own dates", () => {
    const ics = toIcs(
      [
        {
          ...base,
          registrationDeadline: "2026-10-20",
          startDate: "2026-11-01",
          endDate: "2026-11-03",
        },
      ],
      { now: NOW },
    );
    assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 2);
    assert.ok(ics.includes("UID:devpost-1-event@west"));
    assert.ok(ics.includes("DTSTART;VALUE=DATE:20261101"));
    assert.ok(ics.includes("DTEND;VALUE=DATE:20261104"));
  });

  it("handles several hackathons and reminders", () => {
    const ics = toIcs(
      [
        { ...base, id: "a", registrationDeadline: "2026-10-20" },
        { ...base, id: "b", registrationDeadline: "2026-10-22" },
      ],
      { now: NOW, reminders: [7, 1] },
    );
    assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 2);
    assert.equal(ics.match(/TRIGGER:-P7D/g)?.length, 2);
    assert.equal(ics.match(/TRIGGER:-P1D/g)?.length, 2);
  });

  it("only uses CRLF line endings", () => {
    const ics = toIcs([{ ...base, registrationDeadline: "2026-10-20" }], { now: NOW });
    assert.ok(!/[^\r]\n/.test(ics));
  });
});
