import { type Category, type Opportunity, type SortOption } from "@/data/opportunities";
import { closingDate, isExpired, matchesLocationScope, todayIso } from "@/lib/event-facets";
import { isNearby, type NearPoint } from "@/lib/geo";

/* ---------------------------------------------------------------------------
 * Dates & deadlines
 * ------------------------------------------------------------------------- */

const MS_DAY = 86_400_000;

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function daysUntil(iso: string | undefined, now = new Date()) {
  if (!iso) return Number.POSITIVE_INFINITY;
  return Math.round((startOfDay(parseDate(iso)) - startOfDay(now)) / MS_DAY);
}

export type DeadlineTone = "closed" | "urgent" | "soon" | "open";

export type DeadlineStatus = {
  label: string;
  tone: DeadlineTone;
  days: number;
  isOpen: boolean;
};

export function deadlineStatus(iso: string | undefined, now = new Date()): DeadlineStatus {
  if (!iso)
    return {
      label: "Deadline not listed",
      tone: "open",
      days: Number.POSITIVE_INFINITY,
      isOpen: true,
    };
  const days = daysUntil(iso, now);
  if (days < 0) return { label: "Registration Closed", tone: "closed", days, isOpen: false };
  if (days === 0) return { label: "Closing Today", tone: "urgent", days, isOpen: true };
  if (days <= 3)
    return {
      label: `${days} Day${days === 1 ? "" : "s"} Left`,
      tone: "urgent",
      days,
      isOpen: true,
    };
  if (days <= 10) return { label: `${days} Days Left`, tone: "soon", days, isOpen: true };
  return { label: `${days} Days Left`, tone: "open", days, isOpen: true };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(iso: string | undefined) {
  if (!iso) return "Not listed";
  const d = parseDate(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function formatRange(startIso: string | undefined, endIso: string | undefined) {
  if (!startIso && !endIso) return "Dates not listed";
  if (!startIso) return `Ends ${formatDate(endIso)}`;
  if (!endIso) return `Starts ${formatDate(startIso)}`;
  const a = parseDate(startIso);
  const b = parseDate(endIso);
  if (startIso === endIso) return formatDate(startIso);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${MONTHS[a.getMonth()]} ${a.getDate()}–${b.getDate()}, ${b.getFullYear()}`;
  }
  if (a.getFullYear() === b.getFullYear()) {
    return `${MONTHS[a.getMonth()]} ${a.getDate()} – ${MONTHS[b.getMonth()]} ${b.getDate()}, ${b.getFullYear()}`;
  }
  return `${formatDate(startIso)} – ${formatDate(endIso)}`;
}

export function registrationBucket(o: Opportunity, now = new Date()) {
  const s = deadlineStatus(closingDate(o), now);
  if (!s.isOpen) return daysUntil(o.endDate, now) < 0 ? "Completed" : "Closed";
  if (s.days <= 7) return "Closing Soon";
  if (daysUntil(o.startDate, now) > 30) return "Upcoming";
  return "Open";
}

/* ---------------------------------------------------------------------------
 * Query model — mirrors the shape a REST endpoint would accept
 * ------------------------------------------------------------------------- */

export type OpportunityQuery = {
  q?: string | undefined;
  category?: Category | "All" | undefined;
  eventType?: string[] | undefined;
  location?: string[] | undefined;
  technology?: string[] | undefined;
  eligibility?: string[] | undefined;
  registration?: string[] | undefined;
  mode?: string[] | undefined;
  date?: string | undefined;
  rewards?: string | undefined;
  /** "Nearby", "India", "Outside India", "Online". */
  region?: string[] | undefined;
  /** Where the person is; "Nearby" matches nothing without it. */
  near?: NearPoint | undefined;
  /** "Free", "Paid". */
  fee?: string[] | undefined;
  /** Hackathon themes, e.g. "AI / ML". */
  themes?: string[] | undefined;
  sort?: SortOption | undefined;
};

const has = (arr?: string[]) => Array.isArray(arr) && arr.length > 0;

function matchesLocation(location: string, filter: string, mode: Opportunity["mode"]) {
  if (filter === "Online") return mode !== "Offline";
  return location.toLowerCase().includes(filter.toLowerCase());
}

function matchesText(o: Opportunity, q: string) {
  const t = q.trim().toLowerCase();
  if (!t) return true;
  const words = t.split(/\s+/).filter((w) => w.length > 1);
  const haystack = [
    o.name,
    o.organizer,
    o.description,
    o.about,
    o.category,
    o.eventType,
    o.location,
    o.mode,
    o.source,
    ...o.technologies,
    ...o.eligibility,
  ]
    .join(" ")
    .toLowerCase();
  return words.some((w) => haystack.includes(w));
}

function matchesDate(o: Opportunity, range: string, now: Date) {
  if (!range || range === "Any time") return true;
  if (!o.startDate) return false;
  const d = daysUntil(o.startDate, now);
  if (range === "This week") return d >= -3 && d <= 7;
  if (range === "This month") return d >= -3 && d <= 31;
  if (range === "Next 3 months") return d >= -3 && d <= 92;
  return true;
}

function matchesRewards(o: Opportunity, rewards: string) {
  if (!rewards || rewards === "Any") return true;
  const prize = (o.prize ?? "").toLowerCase();
  if (rewards === "Has prize pool") return prize.includes("prize") || prize.includes("bounti");
  if (rewards === "Stipend / paid") return prize.includes("stipend");
  if (rewards === "Swag & certificates")
    return o.benefits.some((b) => /swag|certificate|badge/i.test(b));
  return true;
}

export function filterOpportunities(
  query: OpportunityQuery,
  items: Opportunity[],
  now = new Date(),
) {
  const today = todayIso(now);
  const results = items.filter((o) => {
    // Expired listings never show, even from a cached response.
    if (isExpired(o, today)) return false;
    if (query.q && !matchesText(o, query.q)) return false;
    if (
      has(query.region) &&
      !query.region!.some((scope) =>
        scope === "Nearby" ? isNearby(o, query.near) : matchesLocationScope(o, scope),
      )
    )
      return false;
    if (has(query.fee) && !query.fee!.includes(o.fee ?? "Unknown")) return false;
    if (has(query.themes) && !query.themes!.some((theme) => (o.themes ?? []).includes(theme)))
      return false;
    if (query.category && query.category !== "All" && o.category !== query.category) return false;
    if (has(query.eventType) && !query.eventType!.includes(o.eventType)) return false;
    if (has(query.mode) && !query.mode!.includes(o.mode)) return false;
    if (has(query.technology) && !query.technology!.some((t) => o.technologies.includes(t)))
      return false;
    if (has(query.eligibility) && !query.eligibility!.some((e) => o.eligibility.includes(e)))
      return false;
    if (has(query.location)) {
      const ok = query.location!.some((location) => matchesLocation(o.location, location, o.mode));
      if (!ok) return false;
    }
    if (has(query.registration)) {
      const bucket = registrationBucket(o, now);
      const ok = query.registration!.some((r) =>
        r === "Open" ? bucket === "Open" || bucket === "Closing Soon" : r === bucket,
      );
      if (!ok) return false;
    }
    if (query.date && !matchesDate(o, query.date, now)) return false;
    if (query.rewards && !matchesRewards(o, query.rewards)) return false;
    return true;
  });

  return sortOpportunities(results, query.sort ?? "Closing Soon", now);
}

export function sortOpportunities(
  items: Opportunity[],
  sort: SortOption,
  now = new Date(),
): Opportunity[] {
  const copy = [...items];
  switch (sort) {
    case "Newest":
      return copy.sort((a, b) => a.indexedMinutesAgo - b.indexedMinutesAgo);
    case "Biggest Prize":
      return copy.sort((a, b) => prizeValueUsd(b) - prizeValueUsd(a));
    default:
      // Closing soonest first; listings without any date go last.
      return copy.sort((a, b) => daysUntil(closingDate(a), now) - daysUntil(closingDate(b), now));
  }
}

/** Rough prize size in USD for ordering ("₹1,00,000" or "$138,000"). */
export function prizeValueUsd(o: Opportunity) {
  const match = /([$₹€£])\s?([\d,]+(?:\.\d+)?)\s*(k|lakh|lakhs|crore|cr)?/i.exec(o.prize ?? "");
  if (!match) return 0;
  const unit = (match[3] ?? "").toLowerCase();
  const scale =
    unit === "k"
      ? 1e3
      : unit.startsWith("lakh")
        ? 1e5
        : unit === "crore" || unit === "cr"
          ? 1e7
          : 1;
  const amount = Number(match[2]!.replace(/,/g, "")) * scale;
  const toUsd: Record<string, number> = { $: 1, "₹": 1 / 85, "€": 1.1, "£": 1.3 };
  return amount * (toUsd[match[1]!] ?? 1);
}

export function getOpportunity(id: string, items: Opportunity[]) {
  return items.find((o) => o.id === id);
}

export function trendingOpportunities(items: Opportunity[]) {
  const marked = items.filter((o) => o.trending).slice(0, 4);
  return marked.length > 0
    ? marked
    : [...items].sort((a, b) => a.indexedMinutesAgo - b.indexedMinutesAgo).slice(0, 4);
}

export function recommendedOpportunities(items: Opportunity[]) {
  const matched = items.filter((o) =>
    o.technologies.some((t) => ["AI", "Open Source", "Web Development", "GenAI"].includes(t)),
  );
  return sortOpportunities(matched.length > 0 ? matched : items, "Closing Soon").slice(0, 3);
}

export function formatSaves(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`;
}
