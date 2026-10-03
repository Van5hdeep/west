/**
 * Companies whose own sites WEST watches for hackathons. Pages are scanned for
 * hackathon links each run; names drive news queries; domains mark a
 * discovered page as the company's official listing.
 *
 * Only add pages that respond to plain HTTP requests (no 403 bot walls).
 */
export type WatchedCompany = {
  name: string;
  domains: string[];
  pages?: string[];
  /** Also search news for "<name> hackathon". */
  newsQuery?: boolean;
  /** Every event on this site is a hackathon, so titles need no keyword. */
  hub?: boolean;
  /** For hubs: paths of individual event pages; other pages are ignored. */
  eventPath?: RegExp;
};

export const WATCHED_COMPANIES: WatchedCompany[] = [
  {
    name: "NVIDIA",
    domains: ["nvidia.com"],
    pages: ["https://www.nvidia.com/en-us/events/"],
    newsQuery: true,
  },
  {
    name: "Google",
    domains: ["google.com", "withgoogle.com", "googleblog.com", "goo.gle"],
    pages: ["https://developers.google.com/events"],
    newsQuery: true,
  },
  {
    name: "Microsoft",
    domains: ["microsoft.com"],
    pages: [
      "https://developer.microsoft.com/en-us/reactor/",
      "https://www.microsoft.com/en-us/garage/",
    ],
    newsQuery: true,
  },
  {
    name: "AWS",
    domains: ["amazon.com", "aws.amazon.com"],
    pages: ["https://aws.amazon.com/events/"],
    newsQuery: true,
  },
  { name: "Meta", domains: ["meta.com", "facebook.com"], newsQuery: true },
  { name: "IBM", domains: ["ibm.com"], pages: ["https://www.ibm.com/events"], newsQuery: true },
  {
    name: "Intel",
    domains: ["intel.com"],
    pages: ["https://www.intel.com/content/www/us/en/developer/events/overview.html"],
    newsQuery: true,
  },
  {
    name: "Qualcomm",
    domains: ["qualcomm.com"],
    pages: ["https://www.qualcomm.com/developer/events"],
    newsQuery: true,
  },
  {
    name: "Samsung",
    domains: ["samsung.com"],
    pages: ["https://developer.samsung.com/events"],
    newsQuery: true,
  },
  { name: "Adobe", domains: ["adobe.com"], pages: ["https://www.adobe.com/events.html"] },
  { name: "Apple", domains: ["apple.com"], pages: ["https://developer.apple.com/events/"] },
  {
    name: "Atlassian",
    domains: ["atlassian.com"],
    pages: ["https://www.atlassian.com/company/events"],
  },
  { name: "MongoDB", domains: ["mongodb.com"], pages: ["https://www.mongodb.com/events"] },
  { name: "Databricks", domains: ["databricks.com"], pages: ["https://www.databricks.com/events"] },
  { name: "Red Hat", domains: ["redhat.com"], pages: ["https://developers.redhat.com/events"] },
  {
    name: "Anthropic",
    domains: ["anthropic.com", "claude.com"],
    pages: ["https://www.anthropic.com/events"],
  },
  { name: "OpenAI", domains: ["openai.com"], newsQuery: true },
  { name: "Salesforce", domains: ["salesforce.com"], newsQuery: true },
  { name: "Solana", domains: ["solana.com"], pages: ["https://solana.com/events"] },
  {
    name: "Polygon",
    domains: ["polygon.technology"],
    pages: ["https://polygon.technology/events"],
  },
  // India
  { name: "Flipkart", domains: ["flipkart.com", "flipkartcareers.com"], newsQuery: true },
  { name: "Infosys", domains: ["infosys.com"], newsQuery: true },
  { name: "TCS", domains: ["tcs.com"], newsQuery: true },
  { name: "Wipro", domains: ["wipro.com"], newsQuery: true },
  { name: "Reliance Jio", domains: ["jio.com"], newsQuery: true },
  { name: "Smart India Hackathon", domains: ["sih.gov.in", "mic.gov.in"], newsQuery: true },
  // Community hackathon hubs without a structured feed
  {
    name: "ETHGlobal",
    domains: ["ethglobal.com"],
    pages: ["https://ethglobal.com/events"],
    hub: true,
    eventPath: /^\/events\/[a-z0-9-]+\/?$/,
  },
  {
    name: "TAIKAI",
    domains: ["taikai.network"],
    pages: ["https://taikai.network/en/hackathons"],
    hub: true,
    eventPath: /^\/[^/]+\/hackathons\/[^/]+\/?$/,
  },
];
