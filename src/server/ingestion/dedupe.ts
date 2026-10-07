import type { Opportunity } from "@/data/opportunities";

import { closingDate } from "../../lib/event-facets";

const NOISE = new Set([
  "the",
  "and",
  "of",
  "for",
  "a",
  "an",
  "hackathon",
  "hack",
  "edition",
  "season",
  "presents",
  "x",
  "by",
  "with",
  "online",
  "global",
]);

function titleTokens(title: string) {
  return new Set(
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, " ")
      .split(" ")
      .filter((token) => token.length > 1 && !NOISE.has(token) && !/^20\d{2}$/.test(token)),
  );
}

function similarity(a: Set<string>, b: Set<string>) {
  if (a.size === 0 || b.size === 0) return 0;
  const shared = [...a].filter((token) => b.has(token)).length;
  return shared / (a.size + b.size - shared);
}

function daysApart(a: string, b: string) {
  return Math.abs(Date.parse(a) - Date.parse(b)) / 86_400_000;
}

function sameEvent(a: Opportunity, b: Opportunity, tokensA: Set<string>, tokensB: Set<string>) {
  if (a.sourceUrl === b.sourceUrl) return true;
  // A platform lists each event once; same-titled listings there are different
  // events (e.g. two colleges' "Robo Race").
  if (a.sourceId && a.sourceId === b.sourceId) return false;
  const score = similarity(tokensA, tokensB);
  const closesA = closingDate(a);
  const closesB = closingDate(b);
  if (closesA && closesB) {
    // Deadline on one site and end date on another can differ by a few days.
    return score >= 0.75 && daysApart(closesA, closesB) <= 10;
  }
  // Without dates to compare, demand an exact, specific title.
  return score === 1 && tokensA.size >= 2;
}

/** Official company pages first, then the listing with the most detail. */
function richness(item: Opportunity) {
  const official = item.sourceId === "discovery" && item.verifiedSource ? 100 : 0;
  return (
    official +
    (item.registrationDeadline ? 8 : 0) +
    (item.prize ? 4 : 0) +
    (item.startDate ? 2 : 0) +
    (item.fee && item.fee !== "Unknown" ? 1 : 0) +
    Math.min(item.description.length / 200, 2)
  );
}

function merge(group: Opportunity[]): Opportunity {
  const [primary, ...others] = [...group].sort((a, b) => richness(b) - richness(a));
  const result: Opportunity = { ...primary! };
  for (const other of others) {
    result.registrationDeadline ??= other.registrationDeadline;
    result.startDate ??= other.startDate;
    result.endDate ??= other.endDate;
    result.country ??= other.country;
    result.image ??= other.image;
    if (!result.prize && other.prize) result.prize = other.prize;
    if ((result.fee ?? "Unknown") === "Unknown" && other.fee) result.fee = other.fee;
    if (result.mode === "Unspecified") result.mode = other.mode;
    if (result.location === "Location not listed") {
      result.location = other.location;
      result.city = other.city;
    }
  }
  const unique = <T>(items: T[], key: (item: T) => string) =>
    items.filter((item, index) => items.findIndex((x) => key(x) === key(item)) === index);
  result.technologies = [...new Set(group.flatMap((item) => item.technologies))];
  result.themes = [...new Set(group.flatMap((item) => item.themes ?? []))];
  result.sources = unique(
    group.flatMap((item) => item.sources),
    (source) => source.url,
  );
  result.links = unique(
    group.flatMap((item) => item.links),
    (link) => link.url,
  );
  result.verifiedSource = group.some((item) => item.verifiedSource);
  return result;
}

/**
 * Collapses the same hackathon listed on several platforms (or on a platform
 * and the organizer's own site) into one record that keeps every source link.
 */
export function mergeDuplicates(items: Opportunity[]): Opportunity[] {
  const tokens = items.map((item) => titleTokens(item.name));
  const groupOf = items.map((_, index) => index);
  const find = (index: number): number =>
    groupOf[index] === index ? index : (groupOf[index] = find(groupOf[index]!));

  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      if (find(i) === find(j)) continue;
      if (sameEvent(items[i]!, items[j]!, tokens[i]!, tokens[j]!)) groupOf[find(j)] = find(i);
    }
  }

  const groups = new Map<number, Opportunity[]>();
  items.forEach((item, index) => {
    const root = find(index);
    groups.set(root, [...(groups.get(root) ?? []), item]);
  });
  return [...groups.values()].map((group) => (group.length === 1 ? group[0]! : merge(group)));
}
