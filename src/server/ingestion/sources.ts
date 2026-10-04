import { ADAPTERS, type AdapterKey } from "./adapters";
import { discoverEvents } from "./discovery";
import { WATCHED_COMPANIES } from "./discovery/watchlist";
import type { CrawlSource, DiscoveryRequest, SourceRegion } from "./types";

/**
 * A crawl source described as plain data. Adding a site that fits an existing
 * adapter is a one-entry change here.
 */
export type SourceDefinition = {
  /** Lowercase letters and digits only; it prefixes event ids. */
  id: string;
  name: string;
  listingUrl: string;
  /** JSON endpoint fetched instead of the listing page when present. */
  discovery?: DiscoveryRequest;
  kind: string;
  region: SourceRegion;
  adapter: AdapterKey;
  allowedHosts: string[];
  allowExternalEventUrls?: boolean;
  /** Fee for listings that do not state one, when the platform is free to join. */
  defaultFee?: "Free" | "Paid";
  enabled?: boolean;
};

export const SOURCE_DEFINITIONS: SourceDefinition[] = [
  {
    id: "unstop",
    name: "Unstop",
    listingUrl: "https://unstop.com/hackathons",
    discovery: {
      url: "https://unstop.com/api/public/opportunity/search-result?opportunity=hackathons&page={page}&per_page=50&oppstatus=open",
      pages: 4,
    },
    kind: "Hackathon platform",
    region: "india",
    adapter: "unstop-api",
    allowedHosts: ["unstop.com"],
  },
  {
    id: "devfolio",
    defaultFee: "Free",
    name: "Devfolio",
    listingUrl: "https://devfolio.co/hackathons",
    discovery: {
      url: "https://api.devfolio.co/api/search/hackathons",
      method: "POST",
      body: '{"type":"application_open","from":{offset},"size":50}',
      pageSize: 50,
      pages: 4,
    },
    kind: "India's largest hackathon platform",
    region: "india",
    adapter: "devfolio-api",
    allowedHosts: ["devfolio.co"],
  },
  {
    id: "reskilll",
    name: "Reskilll",
    listingUrl: "https://reskilll.com/discover",
    kind: "India-focused hackathon platform",
    region: "india",
    adapter: "reskilll-html",
    allowedHosts: ["reskilll.com"],
  },
  {
    id: "devpost",
    defaultFee: "Free",
    name: "Devpost",
    listingUrl: "https://devpost.com/hackathons",
    discovery: {
      url: "https://devpost.com/api/hackathons?status[]=upcoming&status[]=open&order_by=deadline&page={page}&per_page=40",
      pages: 10,
    },
    kind: "Global hackathon platform, used by many companies",
    region: "global",
    adapter: "devpost-api",
    allowedHosts: ["devpost.com"],
  },
  {
    id: "hackerearth",
    name: "HackerEarth",
    listingUrl: "https://www.hackerearth.com/challenges/hackathon/",
    discovery: { url: "https://www.hackerearth.com/chrome-extension/events/" },
    kind: "Hackathon and coding challenge platform",
    region: "india",
    adapter: "hackerearth-api",
    allowedHosts: ["hackerearth.com"],
    // Returns HTTP 403 to GitHub Actions runners (works from residential
    // networks). It only lists a handful of events, so it stays off rather
    // than marking every crawl as degraded.
    enabled: false,
  },
  {
    id: "mlh",
    defaultFee: "Free",
    name: "MLH",
    listingUrl: "https://www.mlh.com/seasons/2027/events",
    kind: "Official student hackathon league",
    region: "global",
    adapter: "mlh-html",
    allowedHosts: ["mlh.com", "mlh.io"],
  },
  {
    id: "lablab",
    defaultFee: "Free",
    name: "lablab.ai",
    listingUrl: "https://lablab.ai/ai-hackathons",
    kind: "AI hackathons, often company-sponsored",
    region: "global",
    adapter: "lablab-html",
    allowedHosts: ["lablab.ai"],
  },
  {
    id: "angelhack",
    name: "AngelHack",
    listingUrl: "https://angelhack.com/events/",
    kind: "Global developer hackathons",
    region: "global",
    adapter: "angelhack-html",
    allowedHosts: ["angelhack.com"],
  },
];

const SOURCE_ID = /^[a-z0-9]+$/;

export function resolveSources(definitions: SourceDefinition[]): CrawlSource[] {
  const seen = new Set<string>();
  return definitions.map((definition) => {
    if (!SOURCE_ID.test(definition.id)) {
      throw new Error(`Source id "${definition.id}" must contain only a-z and 0-9`);
    }
    if (seen.has(definition.id)) throw new Error(`Duplicate source id "${definition.id}"`);
    seen.add(definition.id);
    const { adapter, allowedHosts, ...rest } = definition;
    return {
      ...rest,
      allowedHosts,
      logoUrl: `https://www.google.com/s2/favicons?domain=${allowedHosts[0]}&sz=64`,
      parse: ADAPTERS[adapter],
    };
  });
}

/**
 * Company event pages, news coverage and Hacker News, followed to the event
 * page. Events on watched company domains count as official listings.
 */
const WEB_DISCOVERY: CrawlSource = {
  id: "discovery",
  name: "Web discovery",
  listingUrl: "https://www.bing.com/news/search?q=hackathon",
  kind: "Company event pages, news and Hacker News",
  region: "global",
  allowedHosts: WATCHED_COMPANIES.flatMap((company) => company.domains),
  allowExternalEventUrls: true,
  logoUrl: "https://www.google.com/s2/favicons?domain=west.dev&sz=64",
  parse: () => [],
  collect: () => discoverEvents(),
  nodeOnly: true,
};

/** Every registered source, including disabled ones. */
export const ALL_SOURCES = [...resolveSources(SOURCE_DEFINITIONS), WEB_DISCOVERY];

/** Sources the crawler fetches. */
export const CRAWL_SOURCES = ALL_SOURCES.filter((source) => source.enabled !== false);
