/**
 * Hand-maintained review decisions. Add a URL from the crawl report's "Needs
 * review" list to APPROVED_URLS to publish it on every crawl (while its dates
 * are open), or a domain to BLOCKED_DOMAINS to stop it being considered.
 */
export const APPROVED_URLS: string[] = [];

export const BLOCKED_DOMAINS: string[] = [
  // Social networks and video: not event pages, and their terms forbid scraping.
  "twitter.com",
  "x.com",
  "linkedin.com",
  "facebook.com",
  "instagram.com",
  "youtube.com",
  "youtu.be",
  "reddit.com",
  "t.me",
  "whatsapp.com",
  "chat.whatsapp.com",
  "discord.gg",
  "discord.com",
  "news.google.com",
  "bing.com",
  "github.com",
  "medium.com",
  "wikipedia.org",
];

/** Platforms crawled by dedicated adapters; discovery leaves them to those. */
export const AGGREGATOR_DOMAINS = [
  "devpost.com",
  "devfolio.co",
  "unstop.com",
  "mlh.com",
  "mlh.io",
  "lablab.ai",
  "reskilll.com",
  "angelhack.com",
  "hackerearth.com",
];
