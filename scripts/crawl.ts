/**
 * Runs one crawl outside Workers (GitHub Actions or locally) and prints a
 * report: per-source health plus coverage of tests/golden-set.json.
 *
 *   npx tsx scripts/crawl.ts             crawl and write to D1
 *   npx tsx scripts/crawl.ts --dry-run   crawl only, no database
 *
 * Writing requires CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN and D1_DATABASE_ID.
 */
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";

import { lastDiscoveryReport } from "../src/server/ingestion/discovery";
import { refreshIngestion } from "../src/server/ingestion/service";
import { measureCoverage, type GoldenEvent } from "./coverage";
import { createD1HttpDatabase } from "./d1-http";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");

function databaseFromEnv() {
  const accountId = process.env["CLOUDFLARE_ACCOUNT_ID"];
  const apiToken = process.env["CLOUDFLARE_API_TOKEN"];
  const databaseId = process.env["D1_DATABASE_ID"];
  if (!accountId || !apiToken || !databaseId) {
    throw new Error(
      "Set CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN and D1_DATABASE_ID, or pass --dry-run.",
    );
  }
  return createD1HttpDatabase({ accountId, apiToken, databaseId });
}

const golden = JSON.parse(
  readFileSync(new URL("../tests/golden-set.json", import.meta.url), "utf8"),
) as GoldenEvent[];

const started = Date.now();
const snapshot = await refreshIngestion({
  database: dryRun ? undefined : databaseFromEnv(),
  includeNodeOnly: true,
  geocode: true,
});
const coverage = measureCoverage(golden, snapshot.opportunities);

const lines = [
  `## WEST crawl ${dryRun ? "(dry run)" : ""}`,
  "",
  `State: **${snapshot.stats.state}** · indexed **${snapshot.stats.indexed}** open events · ${((Date.now() - started) / 1000).toFixed(1)}s`,
  "",
  "| Source | State | Events | Note |",
  "|---|---|---|---|",
  ...snapshot.sources.map(
    (source) =>
      `| ${source.name} | ${source.state} | ${source.discovered} | ${source.error ?? ""} |`,
  ),
  "",
  coverage.recall === null
    ? "Coverage: golden set is empty or fully expired."
    : `Coverage: **${coverage.found.length}/${coverage.considered}** golden events (${Math.round(coverage.recall * 100)}%)`,
  ...(coverage.missed.length
    ? [
        "",
        "Missed:",
        ...coverage.missed.map((event) => `- [${event.title}](${event.url}) (${event.region})`),
      ]
    : []),
];

const discovery = lastDiscoveryReport;
if (discovery) {
  lines.push(
    "",
    "### Web discovery",
    "",
    `${discovery.candidates} candidate links · ${discovery.fetched} pages read · ${discovery.published} published`,
  );
  if (discovery.review.length) {
    lines.push(
      "",
      "Needs review (add to APPROVED_URLS or BLOCKED_DOMAINS in src/server/ingestion/discovery/curated.ts):",
      "",
      ...discovery.review.map(
        (item) => `- [${item.title}](${item.url}) · ${item.reasons.join(", ")} · via ${item.via}`,
      ),
    );
  }
  if (discovery.leads.length) {
    lines.push(
      "",
      "News leads (registration announced, official page not found yet):",
      "",
      ...discovery.leads.map(
        (item) => `- [${item.title}](${item.url}) · ${item.reasons.join(", ")}`,
      ),
    );
  }
  if (discovery.errors.length) lines.push("", `Feed errors: ${discovery.errors.join("; ")}`);
}
const report = lines.join("\n");
console.log(report);

if (process.env["GITHUB_STEP_SUMMARY"])
  appendFileSync(process.env["GITHUB_STEP_SUMMARY"], `${report}\n`);
writeFileSync(
  "crawl-report.json",
  JSON.stringify(
    { stats: snapshot.stats, sources: snapshot.sources, coverage, discovery },
    null,
    2,
  ),
);

if (snapshot.stats.state === "failed") process.exitCode = 1;
