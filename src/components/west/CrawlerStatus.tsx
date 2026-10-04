import type { CrawlerStats } from "@/server/ingestion/types";
import { WestLogo } from "./WestLogo";

function displayTime(value: string | null | undefined) {
  if (!value) return "Not crawled yet";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown" : date.toLocaleString();
}

export function CrawlerStatus({ stats }: { stats?: CrawlerStats | undefined }) {
  const state = stats?.state ?? "idle";
  const isHealthy = state === "healthy";
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-border bg-surface px-4 py-3 text-[12px] text-muted-foreground">
      <span className="flex items-center gap-2 font-medium text-foreground/80">
        <span className="relative flex size-2 items-center justify-center">
          {isHealthy && <span className="absolute size-2 rounded-full bg-ok animate-pulse-ring" />}
          <span
            className={`size-2 rounded-full ${isHealthy ? "bg-ok" : state === "failed" ? "bg-urgent" : "bg-warn"}`}
          />
        </span>
        {state === "running"
          ? "WEST is crawling sources"
          : state === "healthy"
            ? "Live source data"
            : "Crawler awaiting refresh"}
      </span>
      <span>
        <span className="font-mono text-foreground/80">
          {(stats?.indexed ?? 0).toLocaleString("en-IN")}
        </span>{" "}
        opportunities indexed
      </span>
      <span>
        <span className="font-mono text-foreground/80">{stats?.sourcesMonitored ?? 0}</span> sources
        monitored
      </span>
      <span>Last crawl: {displayTime(stats?.lastCrawl)}</span>
    </div>
  );
}

export function LoadingSearch({ label = "WEST is searching..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <WestLogo sweeping className="size-12 rounded-2xl" />
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <div className="w-full max-w-2xl space-y-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl border border-border bg-card p-5"
            style={{ animationDelay: `${i * 120}ms` }}
          >
            <div className="flex gap-3.5">
              <div className="size-10 shrink-0 rounded-lg bg-muted" />
              <div className="flex-1 space-y-2.5">
                <div className="h-3.5 w-2/5 rounded bg-muted" />
                <div className="h-3 w-1/4 rounded bg-muted" />
                <div className="h-3 w-4/5 rounded bg-muted" />
                <div className="h-3 w-1/2 rounded bg-muted" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
