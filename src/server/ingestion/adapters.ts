import {
  extractEventLinks,
  extractItemListLinks,
  extractJsonLdEvents,
  imageUrl,
  textFromHtml,
  uniqueEvents,
} from "./html";
import { countryFromCode } from "../../lib/event-facets";

import type { DiscoveredEvent } from "./types";

type UnstopOpportunity = {
  title?: unknown;
  public_url?: unknown;
  seo_url?: unknown;
  details?: unknown;
  region?: unknown;
  end_date?: unknown;
  organisation?: { name?: unknown } | undefined;
  isPaid?: unknown;
  logoUrl2?: unknown;
  address_with_country_logo?:
    { address?: unknown; city?: unknown; country?: { name?: unknown } } | undefined;
  workfunction?: { name?: unknown }[] | undefined;
  required_skills?: { skill?: unknown }[] | undefined;
  filters?: { name?: unknown; type?: unknown }[] | undefined;
  prizes?: { rank?: unknown; cash?: unknown; currency?: unknown }[] | undefined;
  regnRequirements?: { end_regn_dt?: unknown } | undefined;
};

function string(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function isoDate(value: unknown) {
  const raw = string(value);
  if (!raw) return undefined;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

function names(values: { name?: unknown }[] | undefined) {
  return [
    ...new Set((values ?? []).flatMap((item) => (string(item.name) ? [string(item.name)!] : []))),
  ];
}

function parseUnstopEvents(body: string): DiscoveredEvent[] {
  try {
    const payload = JSON.parse(body) as { data?: { data?: UnstopOpportunity[] } };
    const records = payload.data?.data ?? [];
    return records.flatMap((record) => {
      const title = string(record.title);
      const relativeUrl = string(record.seo_url) ?? string(record.public_url);
      if (!title || !relativeUrl) return [];
      const sourceUrl = new URL(relativeUrl, "https://unstop.com/").toString();
      const details = string(record.details);
      const location = record.address_with_country_logo;
      const locationParts = [
        string(location?.address),
        string(location?.city),
        string(location?.country?.name),
      ].filter((part, index, all) => Boolean(part) && all.indexOf(part) === index);
      const prize = record.prizes?.find((item) => Number(item.cash) > 0);
      const cash =
        prize && Number(prize.cash) > 0 ? Number(prize.cash).toLocaleString("en-IN") : undefined;
      const technologies = [
        ...names(record.workfunction),
        ...(record.required_skills ?? []).flatMap((item) =>
          string(item.skill) ? [string(item.skill)!] : [],
        ),
      ];
      return [
        {
          title,
          sourceUrl,
          description: details ? textFromHtml(details).slice(0, 420) : undefined,
          organizer: string(record.organisation?.name),
          image: imageUrl(record.logoUrl2),
          endDate: isoDate(record.end_date),
          registrationDeadline: isoDate(record.regnRequirements?.end_regn_dt),
          location: locationParts.join(", ") || undefined,
          city: string(location?.city),
          country: string(location?.country?.name),
          fee: record.isPaid === true ? "Paid" : record.isPaid === false ? "Free" : undefined,
          mode:
            record.region === "offline"
              ? "Offline"
              : record.region === "online"
                ? "Online"
                : "Hybrid",
          technologies: [...new Set(technologies)].slice(0, 10),
          eligibility: names((record.filters ?? []).filter((filter) => filter.type === "eligible")),
          prize: cash ? `Prize pool: ₹${cash}` : undefined,
          benefits: record.prizes?.some((item) =>
            string(item.rank)?.toLowerCase().includes("certificate"),
          )
            ? ["Certificate"]
            : [],
        },
      ];
    });
  } catch {
    return [];
  }
}

function hasOpenRegistration(event: DiscoveredEvent) {
  const label = `${event.title} ${event.description ?? ""}`.toLowerCase();
  return (
    !/\b(ended|closed|registrations? closed|see projects)\b/.test(label) &&
    /\b(open|registrations? open|register|apply now|apply)\b/.test(label)
  );
}

const datePattern =
  /\b(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{4})\b/gi;
const monthIndex: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

function datesInText(value: string) {
  return [...value.matchAll(datePattern)]
    .flatMap((match) => {
      const day = Number(match[1]);
      const month = monthIndex[match[2]?.slice(0, 3).toLowerCase() ?? ""];
      const year = Number(match[3]);
      if (!day || month === undefined || !year) return [];
      return [new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10)];
    })
    .sort();
}

function parseAngelHackEvents(html: string, listingUrl: string): DiscoveredEvent[] {
  const today = new Date().toISOString().slice(0, 10);
  return extractEventLinks(html, listingUrl, ["angelhack.com"]).flatMap((event) => {
    const dates = datesInText(event.title);
    const endDate = dates.at(-1);
    if (!endDate || endDate < today) return [];
    const label = event.title.toLowerCase();
    return [
      {
        ...event,
        startDate: dates[0],
        endDate,
        mode: label.includes("virtual")
          ? "Online"
          : label.includes("hybrid")
            ? "Hybrid"
            : undefined,
      },
    ];
  });
}

type DevpostHackathon = {
  thumbnail_url?: unknown;
  title?: unknown;
  url?: unknown;
  displayed_location?: { icon?: unknown; location?: unknown } | undefined;
  open_state?: unknown;
  submission_period_dates?: unknown;
  themes?: { name?: unknown }[] | undefined;
  prize_amount?: unknown;
  organization_name?: unknown;
  invite_only?: unknown;
};

/**
 * Devpost formats periods as "Aug 31 - Oct 23, 2026", "Oct 01 - 10, 2026" or
 * "Jul 16, 2026 - Jan 15, 2027".
 */
export function parseDevpostPeriod(value: string) {
  const match =
    /^([a-z]{3})\s+(\d{1,2})(?:,\s*(\d{4}))?\s*-\s*(?:([a-z]{3})\s+)?(\d{1,2}),\s*(\d{4})$/i.exec(
      value.trim(),
    );
  if (!match) return {};
  const [, startMonth, startDay, startYear, endMonth, endDay, endYear] = match;
  const toIso = (month: string, day: string, year: string) => {
    const index = monthIndex[month.toLowerCase()];
    return index === undefined
      ? undefined
      : new Date(Date.UTC(Number(year), index, Number(day))).toISOString().slice(0, 10);
  };
  return {
    startDate: toIso(startMonth!, startDay!, startYear ?? endYear!),
    endDate: toIso(endMonth ?? startMonth!, endDay!, endYear!),
  };
}

/** Devpost lists a 200 px square; the same file is published in larger renditions by name. */
function devpostImage(value: unknown) {
  return imageUrl(
    typeof value === "string" ? value.replace(/\/medium_square\.(\w+)$/, "/large.$1") : value,
  );
}

function parseDevpostEvents(body: string): DiscoveredEvent[] {
  try {
    const payload = JSON.parse(body) as { hackathons?: DevpostHackathon[] };
    return (payload.hackathons ?? []).flatMap((item) => {
      const title = string(item.title);
      const sourceUrl = string(item.url);
      if (!title || !sourceUrl || item.invite_only === true || item.open_state === "ended") {
        return [];
      }
      const period = parseDevpostPeriod(string(item.submission_period_dates) ?? "");
      const location = string(item.displayed_location?.location);
      const online = item.displayed_location?.icon === "globe";
      const prize = textFromHtml((string(item.prize_amount) ?? "").replace(/<[^>]+>/g, ""));
      return [
        {
          title,
          sourceUrl,
          organizer: string(item.organization_name),
          image: devpostImage(item.thumbnail_url),
          ...period,
          // Devpost's period ends at the submission deadline.
          registrationDeadline: period.endDate,
          location: online ? "Online" : location,
          city: online ? undefined : location,
          mode: online ? "Online" : "Offline",
          technologies: names(item.themes),
          prize: /[1-9]/.test(prize) ? `Prize pool: ${prize}` : undefined,
        } satisfies DiscoveredEvent,
      ];
    });
  } catch {
    return [];
  }
}

type DevfolioHackathon = {
  name?: unknown;
  slug?: unknown;
  desc?: unknown;
  tagline?: unknown;
  starts_at?: unknown;
  ends_at?: unknown;
  is_online?: unknown;
  city?: unknown;
  country?: unknown;
  location?: unknown;
  private?: unknown;
  cover_img?: unknown;
  themes?: { name?: unknown }[] | undefined;
  hackathon_setting?: { reg_ends_at?: unknown } | undefined;
};

function parseDevfolioEvents(body: string): DiscoveredEvent[] {
  try {
    const payload = JSON.parse(body) as { hits?: { hits?: { _source?: DevfolioHackathon }[] } };
    return (payload.hits?.hits ?? []).flatMap(({ _source: item }) => {
      const title = string(item?.name);
      const slug = string(item?.slug);
      if (!item || !title || !slug || item.private === true) return [];
      const online = item.is_online === true;
      const summary = string(item.tagline) ?? string(item.desc);
      return [
        {
          title,
          sourceUrl: `https://${slug}.devfolio.co/`,
          description: summary ? textFromHtml(summary).slice(0, 420) : undefined,
          image: imageUrl(item.cover_img),
          startDate: isoDate(item.starts_at),
          endDate: isoDate(item.ends_at),
          registrationDeadline: isoDate(item.hackathon_setting?.reg_ends_at),
          location: online ? "Online" : string(item.location),
          city: online ? undefined : string(item.city),
          country: online ? undefined : string(item.country),
          mode: online ? "Online" : "Offline",
          technologies: names(item.themes),
        } satisfies DiscoveredEvent,
      ];
    });
  } catch {
    return [];
  }
}

type HackerEarthChallenge = {
  title?: unknown;
  description?: unknown;
  url?: unknown;
  status?: unknown;
  start_utc_tz?: unknown;
  end_utc_tz?: unknown;
  cover_image?: unknown;
  thumbnail?: unknown;
};

function parseHackerEarthEvents(body: string): DiscoveredEvent[] {
  try {
    const payload = JSON.parse(body) as { response?: HackerEarthChallenge[] };
    return (payload.response ?? []).flatMap((item) => {
      const title = string(item.title);
      const sourceUrl = string(item.url);
      // The feed mixes hiring and coding challenges; keep hackathons only.
      if (!title || !sourceUrl || !sourceUrl.includes("/challenges/hackathon/")) return [];
      const endDate = isoDate(string(item.end_utc_tz)?.replace(" ", "T"));
      return [
        {
          title,
          sourceUrl,
          description: string(item.description),
          organizer: "HackerEarth",
          image: imageUrl(item.cover_image) ?? imageUrl(item.thumbnail),
          startDate: isoDate(string(item.start_utc_tz)?.replace(" ", "T")),
          endDate,
          registrationDeadline: endDate,
          mode: "Online",
          location: "Online",
        } satisfies DiscoveredEvent,
      ];
    });
  } catch {
    return [];
  }
}

type MlhEvent = {
  slug?: unknown;
  name?: unknown;
  status?: unknown;
  startsAt?: unknown;
  endsAt?: unknown;
  url?: unknown;
  location?: unknown;
  formatType?: unknown;
  websiteUrl?: unknown;
  backgroundUrl?: unknown;
  logoUrl?: unknown;
  venueAddress?: { city?: unknown; country?: unknown } | undefined;
};

/** MLH renders an Inertia app; its season data is embedded as page props. */
function parseMlhEvents(html: string, listingUrl: string): DiscoveredEvent[] {
  const match = /<script[^>]*data-page="app"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (!match) return [];
  try {
    const page = JSON.parse(match[1]!) as { props?: { upcomingEvents?: MlhEvent[] } };
    return (page.props?.upcomingEvents ?? []).flatMap((item) => {
      const title = string(item.name);
      const slug = string(item.slug);
      if (!title || !slug) return [];
      const format = string(item.formatType) ?? "";
      const online = format === "digital" || format === "online";
      const location = string(item.location);
      return [
        {
          title,
          // MLH has no bare /events/<slug> page; its data points at the event's prizes page.
          sourceUrl: new URL(string(item.url) ?? `/events/${slug}/prizes`, listingUrl).toString(),
          organizer: "Major League Hacking",
          image: imageUrl(item.backgroundUrl) ?? imageUrl(item.logoUrl),
          startDate: isoDate(item.startsAt),
          endDate: isoDate(item.endsAt),
          location: online ? "Online" : location,
          city: online ? undefined : string(item.venueAddress?.city),
          country: online ? undefined : countryFromCode(string(item.venueAddress?.country)),
          mode: online ? "Online" : format.startsWith("hybrid") ? "Hybrid" : "Offline",
        } satisfies DiscoveredEvent,
      ];
    });
  } catch {
    return [];
  }
}

function lablabField(segment: string, field: string) {
  return new RegExp(`"${field}":("([^"]*)"|true|false|null)`).exec(segment)?.slice(1, 3);
}

/**
 * lablab.ai lists events in JSON-LD without dates; the dates live in the
 * Next.js payload next to each event's slug.
 */
function parseLablabEvents(html: string, listingUrl: string): DiscoveredEvent[] {
  const payload = html.replace(/\\"/g, '"');
  return extractItemListLinks(html, listingUrl).flatMap((event) => {
    const slug = new URL(event.sourceUrl).pathname.split("/").filter(Boolean).at(-1);
    if (!slug) return [];
    const slugIndex = payload.indexOf(`"slug":"${slug}"`);
    if (slugIndex < 0) return [];
    const start = payload.lastIndexOf('{"id":"', slugIndex);
    const segment = payload.slice(Math.max(0, start), slugIndex + 2000);
    if (lablabField(segment, "signupActive")?.[0] === "false") return [];
    const eventType = lablabField(segment, "eventType")?.[1];
    return [
      {
        ...event,
        startDate: isoDate(lablabField(segment, "startAt")?.[1]),
        endDate: isoDate(lablabField(segment, "endAt")?.[1]),
        mode: eventType === "HYBRID" ? "Hybrid" : eventType === "ONSITE" ? "Offline" : "Online",
        location: eventType === "ONSITE" || eventType === "HYBRID" ? undefined : "Online",
        technologies: ["AI"],
      } satisfies DiscoveredEvent,
    ];
  });
}

export type SourceAdapter = (body: string, listingUrl: string) => DiscoveredEvent[];

/**
 * Parsers keyed by name. Source definitions reference an adapter by key, so a
 * new site that fits an existing format needs only a registry entry.
 */
export const ADAPTERS = {
  "unstop-api": (body) => uniqueEvents(parseUnstopEvents(body)),
  "reskilll-html": (html, listingUrl) =>
    uniqueEvents([
      ...extractJsonLdEvents(html, listingUrl),
      ...extractEventLinks(html, listingUrl, ["reskilll.com"]),
    ]).filter(hasOpenRegistration),
  "angelhack-html": (html, listingUrl) => uniqueEvents(parseAngelHackEvents(html, listingUrl)),
  "devpost-api": (body) => parseDevpostEvents(body),
  "devfolio-api": (body) => parseDevfolioEvents(body),
  "hackerearth-api": (body) => parseHackerEarthEvents(body),
  "mlh-html": (html, listingUrl) => parseMlhEvents(html, listingUrl),
  "lablab-html": (html, listingUrl) => parseLablabEvents(html, listingUrl),
  /** Generic: schema.org Event data embedded in a listing page. */
  jsonld: (html, listingUrl) => extractJsonLdEvents(html, listingUrl),
} satisfies Record<string, SourceAdapter>;

export type AdapterKey = keyof typeof ADAPTERS;
