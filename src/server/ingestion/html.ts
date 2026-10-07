import type { DiscoveredEvent } from "./types";

const jsonLdScript = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
const anchorTag = /<a\b([^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*)>([\s\S]*?)<\/a>/gi;

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, value: string) =>
      String.fromCodePoint(Number.parseInt(value, 16)),
    )
    .replace(/&#(\d+);/g, (_, value: string) => String.fromCodePoint(Number.parseInt(value, 10)))
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

export function textFromHtml(value: string) {
  return decodeHtml(
    value
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

function toIsoDate(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString().slice(0, 10);
}

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function eventUrl(value: unknown, baseUrl: string) {
  const raw = stringValue(value);
  if (!raw) return undefined;
  try {
    return new URL(raw, baseUrl).toString();
  } catch {
    return undefined;
  }
}

function walkJson(value: unknown, visit: (item: Record<string, unknown>) => void) {
  if (Array.isArray(value)) {
    value.forEach((item) => walkJson(item, visit));
    return;
  }
  if (value && typeof value === "object") {
    const item = value as Record<string, unknown>;
    visit(item);
    Object.values(item).forEach((child) => walkJson(child, visit));
  }
}

function isEvent(item: Record<string, unknown>) {
  const type = item["@type"];
  return type === "Event" || (Array.isArray(type) && type.includes("Event"));
}

function organizerName(value: unknown) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object")
    return stringValue((value as Record<string, unknown>)["name"]);
  return undefined;
}

function locationName(value: unknown) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const item = value as Record<string, unknown>;
    const name = stringValue(item["name"]);
    const address = item["address"];
    const addressText =
      typeof address === "string"
        ? address
        : address && typeof address === "object"
          ? ["streetAddress", "addressLocality", "addressRegion", "addressCountry"]
              .map((key) => stringValue((address as Record<string, unknown>)[key]))
              .filter(Boolean)
              .join(", ")
          : undefined;
    return [name, addressText].filter(Boolean).join(", ") || undefined;
  }
  return undefined;
}

/**
 * A usable https image URL from whatever a source gave us ("//cdn/x.png", an absolute URL, or a
 * path when `base` is known), or undefined. Plain http is upgraded; anything else is dropped.
 */
export function imageUrl(value: unknown, base?: string): string | undefined {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return undefined;
  try {
    const url = new URL(raw.startsWith("//") ? `https:${raw}` : raw, base);
    if (url.protocol === "http:") url.protocol = "https:";
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

/** schema.org `image` can be a string, an ImageObject or a list of either. */
function jsonLdImage(value: unknown, base: string): string | undefined {
  if (Array.isArray(value)) return value.map((item) => jsonLdImage(item, base)).find(Boolean);
  if (value && typeof value === "object") {
    return imageUrl((value as Record<string, unknown>)["url"], base);
  }
  return imageUrl(value, base);
}

export function extractJsonLdEvents(html: string, baseUrl: string): DiscoveredEvent[] {
  const events: DiscoveredEvent[] = [];
  for (const match of html.matchAll(jsonLdScript)) {
    try {
      const parsed = JSON.parse(match[1]?.trim() ?? "null") as unknown;
      walkJson(parsed, (item) => {
        if (!isEvent(item)) return;
        const title = stringValue(item["name"]);
        const sourceUrl = eventUrl(item["url"] ?? item["mainEntityOfPage"], baseUrl);
        if (!title || !sourceUrl) return;
        const startDate = toIsoDate(item["startDate"]);
        events.push({
          title,
          sourceUrl,
          description: stringValue(item["description"]),
          organizer: organizerName(item["organizer"]),
          startDate,
          endDate: toIsoDate(item["endDate"]) ?? startDate,
          location: locationName(item["location"]),
          image: jsonLdImage(item["image"], baseUrl),
          mode:
            item["eventAttendanceMode"] === "https://schema.org/OfflineEventAttendanceMode"
              ? "Offline"
              : undefined,
        });
      });
    } catch {
      // A malformed JSON-LD block should not discard the rest of a source page.
    }
  }
  return uniqueEvents(events);
}

export function extractEventLinks(
  html: string,
  baseUrl: string,
  allowedHosts?: readonly string[],
): DiscoveredEvent[] {
  const events: DiscoveredEvent[] = [];
  for (const match of html.matchAll(anchorTag)) {
    const href = eventUrl(decodeHtml(match[2] ?? ""), baseUrl);
    const title = textFromHtml(match[3] ?? "");
    if (!href || !title || title.length > 180) continue;
    const host = new URL(href).hostname.toLowerCase();
    const allowed =
      !allowedHosts ||
      allowedHosts.some((candidate) => host === candidate || host.endsWith(`.${candidate}`));
    if (!allowed || !/hackathon|challenge|competition|build|hack/i.test(title)) continue;
    events.push({ title, sourceUrl: href });
  }
  return uniqueEvents(events);
}

export function uniqueEvents(events: DiscoveredEvent[]) {
  const seen = new Set<string>();
  return events.filter((event) => {
    const key = `${event.sourceUrl.toLowerCase()}|${event.title.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Name and URL pairs from schema.org ItemList blocks (no dates). */
export function extractItemListLinks(html: string, baseUrl: string): DiscoveredEvent[] {
  const events: DiscoveredEvent[] = [];
  for (const match of html.matchAll(jsonLdScript)) {
    try {
      walkJson(JSON.parse(match[1]?.trim() ?? "null") as unknown, (item) => {
        if (item["@type"] !== "ListItem") return;
        const title = stringValue(item["name"]);
        const sourceUrl = eventUrl(item["url"], baseUrl);
        if (title && sourceUrl) events.push({ title, sourceUrl });
      });
    } catch {
      // Skip malformed blocks.
    }
  }
  return uniqueEvents(events);
}
