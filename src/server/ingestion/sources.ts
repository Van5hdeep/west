import { ADAPTERS, type AdapterKey } from "./adapters";
import type { CrawlSource, SourceRegion } from "./types";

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
  discoveryUrl?: string;
  kind: string;
  region: SourceRegion;
  adapter: AdapterKey;
  allowedHosts: string[];
  allowExternalEventUrls?: boolean;
  enabled?: boolean;
};

export const SOURCE_DEFINITIONS: SourceDefinition[] = [
  {
    id: "unstop",
    name: "Unstop",
    listingUrl: "https://unstop.com/hackathons",
    discoveryUrl:
      "https://unstop.com/api/public/opportunity/search-result?opportunity=hackathons&page=1&per_page=50&oppstatus=open",
    kind: "Hackathon platform",
    region: "india",
    adapter: "unstop-api",
    allowedHosts: ["unstop.com"],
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

/** Every registered source, including disabled ones. */
export const ALL_SOURCES = resolveSources(SOURCE_DEFINITIONS);

/** Sources the crawler fetches. */
export const CRAWL_SOURCES = ALL_SOURCES.filter((source) => source.enabled !== false);
