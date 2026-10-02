import type { Opportunity } from "../src/data/opportunities";

/** A real, currently open hackathon that a good crawl should find. */
export type GoldenEvent = {
  title: string;
  url: string;
  organizer?: string;
  region: "india" | "global";
  /** Last day the entry is useful; expired entries are skipped. */
  closesOn?: string;
  /** Other known listing URLs for the same event (e.g. a Devpost mirror). */
  alternateUrls?: string[];
};

export type CoverageResult = {
  considered: number;
  found: GoldenEvent[];
  missed: GoldenEvent[];
  recall: number | null;
};

export function normalizeUrl(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    return `${host}${url.pathname.replace(/\/+$/, "").toLowerCase()}`;
  } catch {
    return value.toLowerCase();
  }
}

function titleTokens(value: string) {
  return new Set(
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(" ")
      .filter(
        (token) => token.length > 1 && !["the", "and", "of", "for", "hackathon"].includes(token),
      ),
  );
}

function titleSimilarity(a: string, b: string) {
  const left = titleTokens(a);
  const right = titleTokens(b);
  if (left.size === 0 || right.size === 0) return 0;
  const shared = [...left].filter((token) => right.has(token)).length;
  return shared / new Set([...left, ...right]).size;
}

export function measureCoverage(
  golden: GoldenEvent[],
  opportunities: Opportunity[],
  today = new Date().toISOString().slice(0, 10),
): CoverageResult {
  const indexedUrls = new Set(
    opportunities
      .flatMap((item) => [item.sourceUrl, ...item.sources.map((s) => s.url)])
      .map(normalizeUrl),
  );
  const considered = golden.filter((event) => !event.closesOn || event.closesOn >= today);
  const found: GoldenEvent[] = [];
  const missed: GoldenEvent[] = [];
  for (const event of considered) {
    const urlMatch = [event.url, ...(event.alternateUrls ?? [])].some((url) =>
      indexedUrls.has(normalizeUrl(url)),
    );
    const titleMatch = opportunities.some((item) => titleSimilarity(item.name, event.title) >= 0.6);
    (urlMatch || titleMatch ? found : missed).push(event);
  }
  return {
    considered: considered.length,
    found,
    missed,
    recall: considered.length ? found.length / considered.length : null,
  };
}
