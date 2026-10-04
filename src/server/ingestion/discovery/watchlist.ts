import { COMPANY_IDENTITIES, type CompanyIdentity } from "../../../lib/watched-companies";

/**
 * Companies whose own sites WEST watches for hackathons. Pages are scanned for
 * hackathon links each run; names drive news queries; domains mark a
 * discovered page as the company's official listing.
 *
 * Names and domains live in `src/lib/watched-companies.ts` (shared with the landing page);
 * this file adds the crawl settings per company.
 *
 * Only add pages that respond to plain HTTP requests (no 403 bot walls).
 */
export type WatchedCompany = CompanyIdentity & {
  pages?: string[];
  /** Also search news for "<name> hackathon". */
  newsQuery?: boolean;
  /** Every event on this site is a hackathon, so titles need no keyword. */
  hub?: boolean;
  /** For hubs: paths of individual event pages; other pages are ignored. */
  eventPath?: RegExp;
};

type CrawlSettings = Omit<WatchedCompany, keyof CompanyIdentity>;

const SETTINGS: Record<string, CrawlSettings> = {
  NVIDIA: { pages: ["https://www.nvidia.com/en-us/events/"], newsQuery: true },
  Google: { pages: ["https://developers.google.com/events"], newsQuery: true },
  Microsoft: {
    pages: [
      "https://developer.microsoft.com/en-us/reactor/",
      "https://www.microsoft.com/en-us/garage/",
    ],
    newsQuery: true,
  },
  AWS: { pages: ["https://aws.amazon.com/events/"], newsQuery: true },
  Meta: { newsQuery: true },
  IBM: { pages: ["https://www.ibm.com/events"], newsQuery: true },
  Intel: {
    pages: ["https://www.intel.com/content/www/us/en/developer/events/overview.html"],
    newsQuery: true,
  },
  Qualcomm: { pages: ["https://www.qualcomm.com/developer/events"], newsQuery: true },
  Samsung: { pages: ["https://developer.samsung.com/events"], newsQuery: true },
  Adobe: { pages: ["https://www.adobe.com/events.html"] },
  Apple: { pages: ["https://developer.apple.com/events/"] },
  Atlassian: { pages: ["https://www.atlassian.com/company/events"] },
  MongoDB: { pages: ["https://www.mongodb.com/events"] },
  Databricks: { pages: ["https://www.databricks.com/events"] },
  "Red Hat": { pages: ["https://developers.redhat.com/events"] },
  Anthropic: { pages: ["https://www.anthropic.com/events"] },
  OpenAI: { newsQuery: true },
  Salesforce: { newsQuery: true },
  Solana: { pages: ["https://solana.com/events"] },
  Polygon: { pages: ["https://polygon.technology/events"] },
  // India
  Flipkart: { newsQuery: true },
  Infosys: { newsQuery: true },
  TCS: { newsQuery: true },
  Wipro: { newsQuery: true },
  "Reliance Jio": { newsQuery: true },
  "Smart India Hackathon": { newsQuery: true },
  // Community hackathon hubs without a structured feed
  ETHGlobal: {
    pages: ["https://ethglobal.com/events"],
    hub: true,
    eventPath: /^\/events\/[a-z0-9-]+\/?$/,
  },
  TAIKAI: {
    pages: ["https://taikai.network/en/hackathons"],
    hub: true,
    eventPath: /^\/[^/]+\/hackathons\/[^/]+\/?$/,
  },
};

export const WATCHED_COMPANIES: WatchedCompany[] = COMPANY_IDENTITIES.map((company) => ({
  ...company,
  ...SETTINGS[company.name],
}));
