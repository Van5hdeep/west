import { extractEventLinks, extractJsonLdEvents, textFromHtml, uniqueEvents } from "./html";
import type { CrawlSource, DiscoveredEvent } from "./types";

type UnstopOpportunity = {
  title?: unknown;
  public_url?: unknown;
  seo_url?: unknown;
  details?: unknown;
  region?: unknown;
  end_date?: unknown;
  organisation?: { name?: unknown } | undefined;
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
          endDate: isoDate(record.end_date),
          registrationDeadline: isoDate(record.regnRequirements?.end_regn_dt),
          location: locationParts.join(", ") || undefined,
          city: string(location?.city),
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

export const CRAWL_SOURCES: CrawlSource[] = [
  {
    id: "unstop",
    name: "Unstop",
    listingUrl: "https://unstop.com/hackathons",
    discoveryUrl:
      "https://unstop.com/api/public/opportunity/search-result?opportunity=hackathons&page=1&per_page=50&oppstatus=open",
    kind: "Hackathon platform",
    allowedHosts: ["unstop.com"],
    logoUrl: "https://www.google.com/s2/favicons?domain=unstop.com&sz=64",
    parse: (body) => uniqueEvents(parseUnstopEvents(body)),
  },
  {
    id: "reskilll",
    name: "Reskilll",
    listingUrl: "https://reskilll.com/discover",
    kind: "India-focused hackathon platform",
    allowedHosts: ["reskilll.com"],
    logoUrl: "https://www.google.com/s2/favicons?domain=reskilll.com&sz=64",
    parse: (html, listingUrl) =>
      uniqueEvents([
        ...extractJsonLdEvents(html, listingUrl),
        ...extractEventLinks(html, listingUrl, ["reskilll.com"]),
      ]).filter(hasOpenRegistration),
  },
  {
    id: "angelhack",
    name: "AngelHack",
    listingUrl: "https://angelhack.com/events/",
    kind: "Global developer hackathons",
    allowedHosts: ["angelhack.com"],
    logoUrl: "https://www.google.com/s2/favicons?domain=angelhack.com&sz=64",
    parse: (html, listingUrl) => uniqueEvents(parseAngelHackEvents(html, listingUrl)),
  },
];
