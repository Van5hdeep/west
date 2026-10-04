import type { Opportunity } from "@/data/opportunities";
import { closingDate } from "@/lib/event-facets";

/**
 * RFC 5545 calendar files. Registration deadlines become all-day events (the day you must act by),
 * and when the hackathon itself has dates it gets a second event.
 */

export type IcsEvent = Pick<
  Opportunity,
  | "id"
  | "name"
  | "organizer"
  | "sourceUrl"
  | "registrationDeadline"
  | "startDate"
  | "endDate"
  | "location"
  | "source"
> & { description?: string };

export type IcsOptions = {
  /** Days before each all-day event to raise a reminder, e.g. [7, 1]. */
  reminders?: number[];
  now?: Date;
};

const CRLF = "\r\n";

/** Escape TEXT values: backslash, comma, semicolon and newlines. */
export function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

/** Fold a content line to at most 75 octets per line, continuing with a single space. */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  let limit = 75;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > limit) {
      parts.push(current);
      current = "";
      bytes = 0;
      limit = 74; // continuation lines start with a space
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join(CRLF + " ");
}

function compactDate(iso: string): string {
  return iso.replace(/-/g, "");
}

function nextDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + 1));
  return date.toISOString().slice(0, 10);
}

function stamp(now: Date): string {
  return now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

function vevent(
  event: IcsEvent,
  kind: "deadline" | "event",
  start: string,
  endInclusive: string,
  options: IcsOptions,
): string[] {
  const summary = kind === "deadline" ? `Registration closes: ${event.name}` : event.name;
  const description = [
    kind === "deadline" ? `Register for ${event.name} by ${start}.` : event.description,
    `Organizer: ${event.organizer}`,
    `Listed on ${event.source}: ${event.sourceUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  const lines = [
    "BEGIN:VEVENT",
    `UID:${event.id}-${kind}@west`,
    `DTSTAMP:${stamp(options.now ?? new Date())}`,
    `DTSTART;VALUE=DATE:${compactDate(start)}`,
    `DTEND;VALUE=DATE:${compactDate(nextDay(endInclusive))}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `URL:${event.sourceUrl}`,
  ];
  if (event.location) lines.push(`LOCATION:${escapeText(event.location)}`);
  for (const days of options.reminders ?? []) {
    lines.push(
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(summary)}`,
      `TRIGGER:-P${Math.max(0, Math.floor(days))}D`,
      "END:VALARM",
    );
  }
  lines.push("END:VEVENT");
  return lines;
}

export function toIcs(events: IcsEvent[], options: IcsOptions = {}): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//WEST//Hackathons//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const event of events) {
    const closes = closingDate(event);
    if (closes) lines.push(...vevent(event, "deadline", closes, closes, options));
    // The event itself is only added when it has its own dates and is not just the deadline.
    const start = event.startDate;
    if (start && start !== closes) {
      lines.push(...vevent(event, "event", start, event.endDate ?? start, options));
    }
  }

  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join(CRLF) + CRLF;
}

function fileName(base: string) {
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return `${slug || "west-hackathons"}.ics`;
}

/** Builds the file and triggers a browser download. Returns false when there was nothing to add. */
export function downloadIcs(events: IcsEvent[], base: string, options: IcsOptions = {}): boolean {
  const usable = events.filter((event) => closingDate(event) || event.startDate);
  if (usable.length === 0) return false;
  const blob = new Blob([toIcs(usable, options)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName(base);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  return true;
}
