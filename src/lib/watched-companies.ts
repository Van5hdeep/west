/**
 * Who WEST watches, as plain data with no server-only imports. The crawler's watchlist
 * (`src/server/ingestion/discovery/watchlist.ts`) adds page and news settings on top of these
 * identities; the landing page's company radar reads the same list, so the two cannot drift.
 */
export type CompanyIdentity = {
  name: string;
  /** Domains that mark a discovered page as the company's official listing. */
  domains: string[];
};

export const COMPANY_IDENTITIES: CompanyIdentity[] = [
  { name: "NVIDIA", domains: ["nvidia.com"] },
  { name: "Google", domains: ["google.com", "withgoogle.com", "googleblog.com", "goo.gle"] },
  { name: "Microsoft", domains: ["microsoft.com"] },
  { name: "AWS", domains: ["amazon.com", "aws.amazon.com"] },
  { name: "Meta", domains: ["meta.com", "facebook.com"] },
  { name: "IBM", domains: ["ibm.com"] },
  { name: "Intel", domains: ["intel.com"] },
  { name: "Qualcomm", domains: ["qualcomm.com"] },
  { name: "Samsung", domains: ["samsung.com"] },
  { name: "Adobe", domains: ["adobe.com"] },
  { name: "Apple", domains: ["apple.com"] },
  { name: "Atlassian", domains: ["atlassian.com"] },
  { name: "MongoDB", domains: ["mongodb.com"] },
  { name: "Databricks", domains: ["databricks.com"] },
  { name: "Red Hat", domains: ["redhat.com"] },
  { name: "Anthropic", domains: ["anthropic.com", "claude.com"] },
  { name: "OpenAI", domains: ["openai.com"] },
  { name: "Salesforce", domains: ["salesforce.com"] },
  { name: "Solana", domains: ["solana.com"] },
  { name: "Polygon", domains: ["polygon.technology"] },
  // India
  { name: "Flipkart", domains: ["flipkart.com", "flipkartcareers.com"] },
  { name: "Infosys", domains: ["infosys.com"] },
  { name: "TCS", domains: ["tcs.com"] },
  { name: "Wipro", domains: ["wipro.com"] },
  { name: "Reliance Jio", domains: ["jio.com"] },
  { name: "Smart India Hackathon", domains: ["sih.gov.in", "mic.gov.in"] },
  // Community hackathon hubs without a structured feed
  { name: "ETHGlobal", domains: ["ethglobal.com"] },
  { name: "TAIKAI", domains: ["taikai.network"] },
];

export const WATCHED_COMPANY_NAMES = COMPANY_IDENTITIES.map((company) => company.name);
