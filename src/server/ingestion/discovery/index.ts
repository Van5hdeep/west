import { textFromHtml } from "../html";
import type { DiscoveredEvent } from "../types";
import { AGGREGATOR_DOMAINS, APPROVED_URLS, BLOCKED_DOMAINS } from "./curated";
import { classifyPage, hackathonLinks } from "./extract";
import { WATCHED_COMPANIES } from "./watchlist";

const USER_AGENT = "WEST Event Crawler/1.0 (+https://west.dev)";
const FETCH_TIMEOUT_MS = 12_000;
const CONCURRENCY = 6;
/** Pages fetched per run, beyond the feeds themselves. */
const PAGE_BUDGET = 200;
/** Hub pages list dozens of past events; the first (most prominent) links are kept. */
const LINKS_PER_COMPANY_PAGE = 12;
const GENERAL_QUERIES = [
  "hackathon registration open",
  "hackathon 2026 register",
  "hackathon India registration",
  "AI hackathon prize",
  "developer hackathon launch",
];

type Candidate = { url: string; via: string; depth: number };

export type ReviewItem = { url: string; title: string; via: string; reasons: string[] };

export type DiscoveryReport = {
  candidates: number;
  fetched: number;
  published: number;
  review: ReviewItem[];
  /** News articles announcing open registration whose event page was not found. */
  leads: ReviewItem[];
  errors: string[];
};

export let lastDiscoveryReport: DiscoveryReport | undefined;

function hostMatches(host: string, domains: readonly string[]) {
  return domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function companyForUrl(url: string) {
  const host = hostOf(url);
  return WATCHED_COMPANIES.find((company) => hostMatches(host, company.domains));
}

async function get(url: string, accept = "text/html,application/xhtml+xml") {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: { accept, "accept-language": "en-IN,en;q=0.9", "user-agent": USER_AGENT },
      redirect: "follow",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const type = response.headers.get("content-type") ?? "";
    if (accept.startsWith("text/html") && !/html|xml/.test(type))
      throw new Error(`not HTML (${type})`);
    return { body: await response.text(), url: response.url || url };
  } finally {
    clearTimeout(timeout);
  }
}

const robotsCache = new Map<string, Promise<string[]>>();

/** Disallow rules for "User-agent: *"; an unreachable robots.txt allows all. */
function disallowedPaths(origin: string) {
  let rules = robotsCache.get(origin);
  if (!rules) {
    rules = get(`${origin}/robots.txt`, "text/plain")
      .then(({ body }) => {
        const paths: string[] = [];
        let applies = false;
        for (const raw of body.split(/\r?\n/)) {
          const line = raw.replace(/#.*/, "").trim();
          const [key, ...rest] = line.split(":");
          const value = rest.join(":").trim();
          if (/^user-agent$/i.test(key ?? "")) applies = value === "*";
          else if (applies && /^disallow$/i.test(key ?? "") && value) paths.push(value);
        }
        return paths;
      })
      .catch(() => []);
    robotsCache.set(origin, rules);
  }
  return rules;
}

async function allowedByRobots(url: string) {
  const { origin, pathname } = new URL(url);
  const rules = await disallowedPaths(origin);
  return !rules.some((rule) => {
    const prefix = rule.replace(/\*.*$/, "").replace(/\$$/, "");
    return prefix !== "" && pathname.startsWith(prefix);
  });
}

async function bingNews(query: string): Promise<Candidate[]> {
  const { body } = await get(
    `https://www.bing.com/news/search?q=${encodeURIComponent(query)}&format=rss&mkt=en-in&qft=${encodeURIComponent('interval="9"')}`,
    "application/rss+xml,application/xml",
  );
  return [...body.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].flatMap((match) => {
    try {
      const link = new URL(textFromHtml(match[1] ?? ""));
      const target = link.searchParams.get("url") ?? link.toString();
      return [{ url: target, via: `news: ${query}`, depth: 0 }];
    } catch {
      return [];
    }
  });
}

async function hackerNews(): Promise<Candidate[]> {
  const since = Math.floor(Date.now() / 1000) - 14 * 86_400;
  const { body } = await get(
    `https://hn.algolia.com/api/v1/search_by_date?query=hackathon&tags=story&hitsPerPage=50&numericFilters=created_at_i>${since}`,
    "application/json",
  );
  const hits = (JSON.parse(body) as { hits?: { url?: string | null }[] }).hits ?? [];
  return hits.flatMap((hit) => (hit.url ? [{ url: hit.url, via: "Hacker News", depth: 0 }] : []));
}

async function watchedPages(): Promise<Candidate[]> {
  const pages = WATCHED_COMPANIES.flatMap((company) =>
    (company.pages ?? []).map((page) => ({ page, company })),
  );
  const results = await Promise.allSettled(
    pages.map(async ({ page, company }) => {
      const { body, url } = await get(page);
      return hackathonLinks(body, url)
        .slice(0, LINKS_PER_COMPANY_PAGE)
        .map((link) => ({
          url: link.url,
          via: `${company.name} events page`,
          depth: 1,
        }));
    }),
  );
  return results.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
}

function considered(url: string) {
  const host = hostOf(url);
  return (
    Boolean(host) && !hostMatches(host, BLOCKED_DOMAINS) && !hostMatches(host, AGGREGATOR_DOMAINS)
  );
}

function canonical(url: string) {
  try {
    const parsed = new URL(url);
    parsed.hash = "";
    for (const key of [...parsed.searchParams.keys()]) {
      if (/^(utm_|ref$|fbclid$|gclid$|mc_)/.test(key)) parsed.searchParams.delete(key);
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

/**
 * Finds hackathons beyond the dedicated platforms: company event pages, news
 * coverage and Hacker News. News articles are followed one hop to the event
 * page they link to. High-confidence open events are returned for publishing;
 * uncertain ones are recorded in `lastDiscoveryReport.review`.
 */
export async function discoverEvents(today = new Date().toISOString().slice(0, 10)) {
  const report: DiscoveryReport = {
    candidates: 0,
    fetched: 0,
    published: 0,
    review: [],
    leads: [],
    errors: [],
  };
  const queries = [
    ...GENERAL_QUERIES,
    ...WATCHED_COMPANIES.filter((company) => company.newsQuery).map(
      (company) => `"${company.name}" hackathon`,
    ),
  ];
  const feeds = await Promise.allSettled([
    ...queries.map((query) => bingNews(query)),
    hackerNews(),
    watchedPages(),
  ]);
  feeds.forEach((result) => {
    if (result.status === "rejected") report.errors.push(String(result.reason));
  });

  const queue: Candidate[] = [
    ...APPROVED_URLS.map((url) => ({ url, via: "approved", depth: 1 })),
    // Company pages first, then Hacker News, then news articles.
    ...feeds
      .flatMap((result) => (result.status === "fulfilled" ? result.value : []))
      .sort(
        (a, b) =>
          b.depth - a.depth || Number(a.via.startsWith("news")) - Number(b.via.startsWith("news")),
      ),
  ];
  // Watched listing pages are sources of links, never events themselves.
  const seen = new Set<string>(
    WATCHED_COMPANIES.flatMap((company) => company.pages ?? []).map(canonical),
  );
  const events = new Map<string, DiscoveredEvent>();
  const approved = new Set(APPROVED_URLS.map(canonical));
  let budget = PAGE_BUDGET;

  async function visit(candidate: Candidate) {
    const url = canonical(candidate.url);
    if (seen.has(url) || !considered(url)) return;
    seen.add(url);
    report.candidates += 1;
    if (budget <= 0 || !(await allowedByRobots(url))) return;
    budget -= 1;

    let page: { body: string; url: string };
    try {
      page = await get(url);
    } catch {
      return;
    }
    report.fetched += 1;
    const finalUrl = canonical(page.url);
    const company = companyForUrl(finalUrl);
    const verdict = classifyPage(page.body, finalUrl, today, {
      assumeHackathon:
        company?.hub === true &&
        (!company.eventPath || company.eventPath.test(new URL(finalUrl).pathname)),
    });
    if (globalThis.process?.env?.["WEST_DEBUG"]) {
      const title =
        "title" in verdict ? verdict.title : "event" in verdict ? verdict.event.title : "";
      console.error(`[discovery] ${verdict.kind} d${candidate.depth} ${finalUrl} :: ${title}`);
    }

    if (verdict.kind === "article") {
      if (candidate.depth > 0) return;
      // Follow the article's links to the official event page; links to a
      // watched company come first.
      const links = hackathonLinks(page.body, finalUrl, { registration: true })
        .filter((link) => hostOf(link.url) !== hostOf(finalUrl) && considered(link.url))
        .sort(
          (a, b) => Number(Boolean(companyForUrl(b.url))) - Number(Boolean(companyForUrl(a.url))),
        )
        .slice(0, 4);
      // Ahead of the remaining articles.
      queue.unshift(...links.map((link) => ({ url: link.url, via: candidate.via, depth: 1 })));
      if (verdict.openUntil) {
        report.leads.push({
          url: finalUrl,
          title: verdict.title,
          via: candidate.via,
          reasons: [`news says registration is open (dates up to ${verdict.openUntil})`],
        });
      }
      return;
    }
    if (verdict.kind !== "event") return;

    const event = { ...verdict.event, organizer: company?.name ?? verdict.event.organizer };
    if (verdict.confidence === "high" || approved.has(url) || approved.has(finalUrl)) {
      events.set(finalUrl, event);
    } else {
      report.review.push({
        url: finalUrl,
        title: event.title,
        via: candidate.via,
        reasons: verdict.reasons,
      });
    }
  }

  // Drain the queue with bounded concurrency; visits may enqueue more.
  while (queue.length > 0 && budget > 0) {
    const batch = queue.splice(0, CONCURRENCY);
    await Promise.all(batch.map((candidate) => visit(candidate)));
  }

  report.published = events.size;
  lastDiscoveryReport = report;
  return [...events.values()];
}
