import type { Opportunity } from "@/data/opportunities";
import { closingDate, isExpired, todayIso } from "@/lib/event-facets";
import { daysUntil } from "@/lib/opportunities";

export type SavedGroupId = "week" | "month" | "later" | "undated";

export type SavedGroup = { id: SavedGroupId; label: string; items: Opportunity[] };

const LABELS: Record<SavedGroupId, string> = {
  week: "Closing this week",
  month: "Closing this month",
  later: "Later",
  undated: "No date listed",
};

/**
 * Splits saved hackathons by how soon they close, each group soonest first. Anything already
 * past its closing day is left out (the index drops those; see `countClosed`).
 */
export function groupSaved(items: Opportunity[], now = new Date()): SavedGroup[] {
  const today = todayIso(now);
  const buckets: Record<SavedGroupId, Opportunity[]> = {
    week: [],
    month: [],
    later: [],
    undated: [],
  };

  for (const item of items) {
    if (isExpired(item, today)) continue;
    const closes = closingDate(item);
    if (!closes) {
      buckets.undated.push(item);
      continue;
    }
    const days = daysUntil(closes, now);
    if (days <= 7) buckets.week.push(item);
    else if (days <= 31) buckets.month.push(item);
    else buckets.later.push(item);
  }

  const byClosing = (a: Opportunity, b: Opportunity) =>
    daysUntil(closingDate(a), now) - daysUntil(closingDate(b), now);

  return (Object.keys(buckets) as SavedGroupId[])
    .filter((id) => buckets[id].length > 0)
    .map((id) => ({ id, label: LABELS[id], items: buckets[id].sort(byClosing) }));
}

/** Saved ids that no longer match any open hackathon in the index. */
export function closedSavedIds(savedIds: string[], openIds: Set<string>): string[] {
  return savedIds.filter((id) => !openIds.has(id));
}
