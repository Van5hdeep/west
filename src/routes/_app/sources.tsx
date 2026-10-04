import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { ExternalLink, RefreshCw } from "lucide-react";

import { SourceLogo } from "@/components/west/SourceLogo";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchCrawlerStatus, fetchSources, refreshIngestion } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/sources")({
  head: () => ({
    meta: [
      { title: "Sources & status — WEST" },
      {
        name: "description",
        content:
          "The hackathon platforms and web sources WEST crawls, with when each was last checked and how many events it returned.",
      },
      { property: "og:title", content: "Sources & status — WEST" },
      {
        property: "og:description",
        content: "Live crawl status for the sources indexed by WEST.",
      },
    ],
  }),
  component: SourcesPage,
});

const STATE: Record<string, { label: string; dot: string }> = {
  healthy: { label: "Healthy", dot: "bg-signal" },
  running: { label: "Crawling", dot: "bg-warn" },
  degraded: { label: "Needs attention", dot: "bg-warn" },
  failed: { label: "Failed", dot: "bg-urgent" },
  idle: { label: "Waiting", dot: "bg-muted-foreground" },
};

function ago(value: string | null | undefined) {
  if (!value) return "Not checked";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown" : formatDistanceToNow(date, { addSuffix: true });
}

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
      void queryClient.invalidateQueries({ queryKey: ["opportunities"] });
    },
  });
  const sources = sourcesQuery.data ?? [];
  const stats = statusQuery.data;

  return (
    <div className="mx-auto max-w-[1100px] space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(28px,3.4vw,40px)] font-normal leading-[1.05] tracking-[-0.03em]">
            Sources &amp; status
          </h1>
          <p className="mt-2 max-w-[60ch] text-[14px] text-muted-foreground">
            WEST reads public listing pages only. Every hackathon keeps the exact link from the
            source it came from.
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => refreshMutation.mutate()}
          disabled={refreshMutation.isPending}
        >
          <RefreshCw className={cn(refreshMutation.isPending && "animate-spin")} />
          {refreshMutation.isPending ? "Refreshing" : "Refresh now"}
        </Button>
      </header>

      <dl className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Open hackathons", value: stats ? stats.indexed.toLocaleString("en-IN") : "—" },
          { label: "Sources monitored", value: stats ? String(stats.sourcesMonitored) : "—" },
          { label: "Last crawl", value: ago(stats?.lastCrawl) },
        ].map((tile) => (
          <div key={tile.label} className="rounded-lg border border-border bg-card p-5">
            <dt className="text-eyebrow text-muted-foreground">{tile.label}</dt>
            <dd className="mt-2 font-mono text-[24px] font-medium leading-tight">{tile.value}</dd>
          </div>
        ))}
      </dl>

      {stats?.persistence === "ephemeral" && (
        <p role="note" className="text-[13px] text-warn">
          This environment keeps crawl results in server memory. Connect persistent storage before a
          production deployment.
        </p>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Source</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Events found</TableHead>
              <TableHead>Last checked</TableHead>
              <TableHead className="w-10">
                <span className="sr-only">Open</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sourcesQuery.isLoading &&
              Array.from({ length: 4 }, (_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}>
                    <div className="h-5 animate-pulse rounded bg-muted" />
                  </TableCell>
                </TableRow>
              ))}
            {sources.map((source) => {
              const state = STATE[source.state] ?? STATE["idle"]!;
              return (
                <TableRow key={source.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <SourceLogo
                        source={source.name}
                        {...(source.logoUrl ? { logoUrl: source.logoUrl } : {})}
                        className="size-6"
                      />
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium">{source.name}</p>
                        <p className="max-w-[34ch] truncate text-[12px] text-muted-foreground">
                          {source.kind}
                        </p>
                        {source.error && (
                          <p className="mt-1 max-w-[44ch] text-[12px] text-warn">{source.error}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-2 text-[13px]">
                      <span aria-hidden="true" className={cn("size-2 rounded-full", state.dot)} />
                      {source.active ? state.label : "Paused"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono text-[13px]">
                    {source.discovered}
                  </TableCell>
                  <TableCell className="text-[13px] text-muted-foreground">
                    {ago(source.lastChecked)}
                  </TableCell>
                  <TableCell>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${source.name} (new tab)`}
                      className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <ExternalLink className="size-4" />
                    </a>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {sourcesQuery.isError && (
        <p role="alert" className="text-[14px] text-urgent">
          Couldn't load source status. Try refreshing the page.
        </p>
      )}
      {refreshMutation.isError && (
        <p role="alert" className="text-[14px] text-urgent">
          The crawl did not complete. Check the status column for details.
        </p>
      )}
    </div>
  );
}
