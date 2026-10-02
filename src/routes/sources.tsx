import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, RefreshCw } from "lucide-react";

import { fetchCrawlerStatus, fetchSources, refreshIngestion } from "@/lib/api";
import { cn } from "@/lib/utils";
import { SourceLogo } from "@/components/west/badges";

export const Route = createFileRoute("/sources")({
  head: () => ({
    meta: [
      { title: "Sources monitored by WEST" },
      {
        name: "description",
        content:
          "The hackathon platforms, community sites and developer portals WEST crawls to index technology opportunities.",
      },
      { property: "og:title", content: "Sources monitored by WEST" },
      {
        property: "og:description",
        content: "Live crawl status for the public event sources indexed by WEST.",
      },
    ],
  }),
  component: SourcesPage,
});

function SourcesPage() {
  const queryClient = useQueryClient();
  const sourcesQuery = useQuery({
    queryKey: ["sources"],
    queryFn: fetchSources,
    staleTime: 5 * 60 * 1000,
  });
  const statusQuery = useQuery({
    queryKey: ["crawler-status"],
    queryFn: fetchCrawlerStatus,
    staleTime: 5 * 60 * 1000,
  });
  const refreshMutation = useMutation({
    mutationFn: refreshIngestion,
    onSuccess: (snapshot) => {
      queryClient.setQueryData(["sources"], snapshot.sources);
      queryClient.setQueryData(["crawler-status"], snapshot.stats);
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
    },
  });
  const sources = sourcesQuery.data ?? [];
  const stats = statusQuery.data;
  const lastCrawl = stats?.lastCrawl
    ? new Date(stats.lastCrawl).toLocaleString()
    : "Not crawled yet";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">Sources</h1>
      <p className="mt-1.5 max-w-2xl text-[13.5px] text-muted-foreground">
        WEST fetches only configured public listing pages. Every indexed item retains the exact
        event URL from the source.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-border bg-surface px-4 py-3 text-[12.5px] text-muted-foreground">
        <span>
          <span className="font-mono text-foreground/80">{stats?.sourcesMonitored ?? 0}</span>{" "}
          sources monitored
        </span>
        <span>
          <span className="font-mono text-foreground/80">
            {(stats?.indexed ?? 0).toLocaleString("en-IN")}
          </span>{" "}
          opportunities indexed
        </span>
        <span>Last crawl: {lastCrawl}</span>
        <button
          type="button"
          onClick={() => refreshMutation.mutate()}
          disabled={refreshMutation.isPending}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:border-foreground/25 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={cn("size-3.5", refreshMutation.isPending && "animate-spin")} />
          {refreshMutation.isPending ? "Refreshing" : "Refresh now"}
        </button>
      </div>

      {stats?.persistence === "ephemeral" && (
        <p className="mt-3 text-[12px] text-warn">
          This environment currently keeps crawl results in server memory. Connect persistent
          storage before production deployment.
        </p>
      )}

      <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {sources.map((s) => (
          <article
            key={s.name}
            className="rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-lift"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="flex items-center gap-2 truncate text-[14.5px] font-semibold">
                  <SourceLogo source={s.name} logoUrl={s.logoUrl} />
                  <span className="truncate">{s.name}</span>
                </h2>
                <p className="mt-0.5 truncate font-mono text-[11.5px] text-muted-foreground">
                  {s.url}
                </p>
              </div>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
                  s.active
                    ? "border-ok/20 bg-ok-soft text-ok"
                    : "border-border bg-muted text-muted-foreground",
                )}
              >
                <span className="size-1.5 rounded-full bg-current" />
                {s.state === "healthy"
                  ? "Healthy"
                  : s.state === "failed"
                    ? "Failed"
                    : s.state === "degraded"
                      ? "Needs attention"
                      : "Waiting"}
              </span>
            </div>
            <p className="mt-2.5 text-[12.5px] text-muted-foreground">{s.kind}</p>
            <dl className="mt-3.5 flex items-center justify-between border-t border-border pt-3 text-[12px] text-muted-foreground">
              <div>
                <dt className="text-[10.5px] uppercase tracking-[0.1em]">Last checked</dt>
                <dd className="mt-0.5 text-foreground/80">
                  {s.lastChecked ? new Date(s.lastChecked).toLocaleString() : "Not checked"}
                </dd>
              </div>
              <div className="text-right">
                <dt className="text-[10.5px] uppercase tracking-[0.1em]">Events found</dt>
                <dd className="mt-0.5 font-mono text-foreground/80">{s.discovered}</dd>
              </div>
            </dl>
            {s.error && <p className="mt-2 text-[11.5px] text-warn">{s.error}</p>}
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground"
            >
              Open source site <ExternalLink className="size-3" />
            </a>
          </article>
        ))}
      </div>
      {sourcesQuery.isError && (
        <p className="mt-4 text-sm text-urgent">
          Unable to load source status. Try refreshing again.
        </p>
      )}
      {refreshMutation.isError && (
        <p className="mt-4 text-sm text-urgent">
          The crawl did not complete. Check the source status cards for details.
        </p>
      )}
    </div>
  );
}
