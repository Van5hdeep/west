import { feeFromText } from "../../../lib/event-facets";

import { extractJsonLdEvents, textFromHtml } from "../html";
import type { DiscoveredEvent } from "../types";

const MONTHS: Record<string, number> = {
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
const MONTH = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?";

export const HACKATHON_TITLE =
  /\b(hackathon|hack\s?fest|hackfest|buildathon|ideathon|codefest|hacks?\b|developer challenge|innovation challenge|build challenge)/i;
const REGISTRATION =
  /\b(register|registration|apply now|sign up|signup|join now|submit your|enroll)\b/i;
const DEADLINE =
  /\b(deadline|register by|apply by|last date|registrations? (close|closes|end|ends)|submissions? (due|close|closes|end))\b/i;
const OPEN_ANNOUNCEMENT =
  /\b(registrations? (is |are )?(now )?open|open for registrations?|register (now|by|before)|apply (now|by|before)|last date|applications? (are )?(now )?open)\b/i;
/** Supporting pages of an event or platform, not the event itself. */
const NON_EVENT_PAGE =
  /\b(terms|rules|mentors?|judges|faqs?|sponsors?|privacy|organi[sz]e|host (a|an|your)|case[- ]study|organizations|code[- ]of[- ]conduct|partners?|careers?|login|sign[- ]?in)\b/i;
const ARTICLE_PATH = /\/(news|blog|blogs|press|article|articles|story|stories|press-releases?)\//i;

type DateHit = { iso: string; index: number };

function toIso(year: number, month: number, day: number) {
  if (day < 1 || day > 31 || month < 0 || month > 11) return undefined;
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

/** Dates written as "12 Oct 2026", "October 12-14, 2026" or "2026-10-12". */
export function findDates(text: string): DateHit[] {
  const hits: DateHit[] = [];
  const patterns: [RegExp, (m: RegExpExecArray) => (string | undefined)[]][] = [
    [
      new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+${MONTH},?\\s+(\\d{4})`, "gi"),
      (m) => [toIso(Number(m[3]), MONTHS[m[2]!.toLowerCase()]!, Number(m[1]))],
    ],
    [
      new RegExp(
        `\\b${MONTH}\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:\\s*[-–]\\s*(\\d{1,2})(?:st|nd|rd|th)?)?,?\\s+(\\d{4})`,
        "gi",
      ),
      (m) => {
        const month = MONTHS[m[1]!.toLowerCase()]!;
        const year = Number(m[4]);
        return [
          toIso(year, month, Number(m[2])),
          m[3] ? toIso(year, month, Number(m[3])) : undefined,
        ];
      },
    ],
    [
      /\b(20\d{2})-(\d{2})-(\d{2})\b/g,
      (m) => [toIso(Number(m[1]), Number(m[2]) - 1, Number(m[3]))],
    ],
  ];
  for (const [pattern, read] of patterns) {
    for (const match of text.matchAll(pattern)) {
      for (const iso of read(match as RegExpExecArray)) {
        if (iso) hits.push({ iso, index: match.index ?? 0 });
      }
    }
  }
  return hits;
}

function metaContent(html: string, key: string) {
  const pattern = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${key}["']`,
    "i",
  );
  const match = pattern.exec(html);
  const value = match?.[1] ?? match?.[2];
  return value ? textFromHtml(value) : undefined;
}

function pageTitle(html: string) {
  return (
    metaContent(html, "og:title") ??
    textFromHtml(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "") ??
    undefined
  );
}

function visibleText(html: string) {
  return textFromHtml(
    html
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, " "),
  ).slice(0, 80_000);
}

export type PageVerdict =
  | { kind: "event"; event: DiscoveredEvent; confidence: "high" | "medium"; reasons: string[] }
  /** `openUntil` is set when the article announces open registration. */
  | { kind: "article"; title: string; openUntil?: string | undefined }
  | { kind: "closed"; title: string }
  | { kind: "irrelevant" };

export function isArticle(html: string, url: string) {
  return (
    metaContent(html, "og:type") === "article" ||
    /"@type"\s*:\s*"(NewsArticle|Article|BlogPosting|ReportageNewsArticle)"/.test(html) ||
    ARTICLE_PATH.test(new URL(url).pathname)
  );
}

/**
 * Decides what a fetched page is: an open hackathon (with how sure we are),
 * a news article to mine for links, a closed event, or nothing useful.
 */
export function classifyPage(
  html: string,
  url: string,
  today: string,
  { assumeHackathon = false }: { assumeHackathon?: boolean } = {},
): PageVerdict {
  const jsonLd = extractJsonLdEvents(html, url).find(
    (event) => assumeHackathon || HACKATHON_TITLE.test(event.title),
  );
  const title = jsonLd?.title ?? pageTitle(html);
  if (!title) return { kind: "irrelevant" };

  const text = visibleText(html);
  const latest = new Date(Date.parse(today) + 500 * 86_400_000).toISOString().slice(0, 10);
  // Past dates are kept so finished events are recognized as closed.
  const dates = findDates(text).filter((hit) => hit.iso >= "2015-01-01" && hit.iso <= latest);

  if (!jsonLd && isArticle(html, url)) {
    const announcesOpen = HACKATHON_TITLE.test(title) && OPEN_ANNOUNCEMENT.test(text);
    const openUntil = dates
      .map((hit) => hit.iso)
      .filter((iso) => iso >= today)
      .sort()
      .at(-1);
    return { kind: "article", title, openUntil: announcesOpen ? openUntil : undefined };
  }
  if (!assumeHackathon && !HACKATHON_TITLE.test(title)) return { kind: "irrelevant" };
  if (NON_EVENT_PAGE.test(title) || NON_EVENT_PAGE.test(new URL(url).pathname)) {
    return { kind: "irrelevant" };
  }
  // "ETHSingapore 2018": a title naming only past years is a past edition.
  const titleYears = (title.match(/\b20\d{2}\b/g) ?? []).map(Number);
  if (titleYears.length && Math.max(...titleYears) < Number(today.slice(0, 4))) {
    return { kind: "closed", title };
  }

  // The date written closest after each deadline phrase; the latest of those
  // wins when a page lists several rounds.
  const deadline = [...text.matchAll(new RegExp(DEADLINE.source, "gi"))]
    .flatMap((match) => {
      const at = match.index ?? 0;
      const nearest = dates
        .filter((hit) => hit.index >= at && hit.index - at < 140)
        .sort((a, b) => a.index - b.index)[0];
      return nearest ? [nearest.iso] : [];
    })
    .sort()
    .at(-1);
  const sorted = dates.map((hit) => hit.iso).sort();
  const endDate = jsonLd?.endDate ?? sorted.at(-1);
  // Ignore dates from earlier editions mentioned on the same page.
  const editionStart = endDate
    ? new Date(Date.parse(endDate) - 200 * 86_400_000).toISOString().slice(0, 10)
    : "";
  const startDate = jsonLd?.startDate ?? sorted.find((iso) => iso >= editionStart);
  const closesOn = deadline ?? endDate;

  if (closesOn && closesOn < today) return { kind: "closed", title };

  const reasons: string[] = [];
  if (jsonLd) reasons.push("structured event data");
  if (REGISTRATION.test(text)) reasons.push("registration call to action");
  if (closesOn) reasons.push(`open until ${closesOn}`);
  else reasons.push("no dates found");

  const confidence = closesOn && (jsonLd || REGISTRATION.test(text)) ? "high" : "medium";
  const description =
    jsonLd?.description ?? metaContent(html, "og:description") ?? metaContent(html, "description");
  return {
    kind: "event",
    confidence,
    reasons,
    event: {
      title: title.replace(/\s+[|–—-]\s+[^|–—-]{2,40}$/, "").trim() || title,
      sourceUrl: url,
      description: description?.slice(0, 420),
      organizer: jsonLd?.organizer ?? metaContent(html, "og:site_name"),
      startDate,
      endDate,
      registrationDeadline: deadline,
      fee: ((fee) => (fee === "Unknown" ? undefined : fee))(feeFromText(text)),
      location: jsonLd?.location,
      mode:
        jsonLd?.mode ??
        (/\b(online|virtual|remote)\b/i.test(text.slice(0, 4000)) ? "Online" : undefined),
    },
  };
}

const REGISTRATION_LINK =
  /\b(register|registration|apply|participate|official (site|website)|sign up|know more|details)\b/i;

/**
 * Outbound links that look like they lead to a hackathon page. With
 * `registration`, links labelled "Register", "Apply" etc. also count; news
 * articles often link the event that way.
 */
export function hackathonLinks(html: string, pageUrl: string, { registration = false } = {}) {
  const links: { url: string; text: string }[] = [];
  for (const match of html.matchAll(
    /<a\b[^>]*\bhref\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi,
  )) {
    let url: URL;
    try {
      url = new URL(match[1]!.replace(/&amp;/g, "&"), pageUrl);
    } catch {
      continue;
    }
    if (!url.protocol.startsWith("http")) continue;
    const text = textFromHtml(match[2] ?? "").slice(0, 160);
    if (
      HACKATHON_TITLE.test(text) ||
      /hackathon|hacks?[-/]|buildathon/i.test(url.pathname + url.hostname) ||
      (registration && REGISTRATION_LINK.test(text))
    ) {
      url.hash = "";
      links.push({ url: url.toString(), text });
    }
  }
  return links;
}
