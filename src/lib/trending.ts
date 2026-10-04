import type { Opportunity } from "@/data/opportunities";
import { closingDate, isExpired, todayIso } from "@/lib/event-facets";
import { daysUntil, prizeValueUsd } from "@/lib/opportunities";
import { WATCHED_COMPANY_NAMES } from "@/lib/watched-companies";

/**
 * WEST has no popularity data, so "trending" is a transparent score from what the crawler knows:
 * how soon it closes, how big the prize is, whether a company runs it, and whether several
 * platforms list it.
 */
export function trendingScore(event: Opportunity, now = new Date()): number {
  let score = 0;

  const days = daysUntil(closingDate(event), now);
  if (days >= 0 && days <= 21) score += 3;
  if (days >= 0 && days <= 7) score += 1;

  score += Math.log10(prizeValueUsd(event) + 1);

  const organizer = event.organizer.toLowerCase();
  const byWatchedCompany = WATCHED_COMPANY_NAMES.some((name) =>
    organizer.includes(name.toLowerCase()),
  );
  const officialPage = event.sourceId === "discovery" && event.verifiedSource;
  if (byWatchedCompany || officialPage) score += 2;

  if (event.sources.length > 1) score += 2;

  if (event.registrationDeadline && event.description.trim()) score += 0.5;

  return score;
}

/** The `n` highest-scoring open events; ties go to whichever closes first. */
export function pickTrending(items: Opportunity[], now = new Date(), n = 8): Opportunity[] {
  const today = todayIso(now);
  return items
    .filter((event) => !isExpired(event, today))
    .map((event) => ({
      event,
      score: trendingScore(event, now),
      days: daysUntil(closingDate(event), now),
    }))
    .sort((a, b) => b.score - a.score || a.days - b.days)
    .slice(0, n)
    .map((entry) => entry.event);
}
