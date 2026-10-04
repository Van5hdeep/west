import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";

import { fetchCrawlerStatus } from "@/lib/api";
import { cn } from "@/lib/utils";

const DOT: Record<string, string> = {
  healthy: "bg-signal",
  idle: "bg-signal",
  running: "bg-warn",
  degraded: "bg-warn",
  failed: "bg-urgent",
};

/** Live "Index status" card at the foot of the sidebar; links to the sources page. */
export function IndexStatusCard() {
  const { data } = useQuery({
    queryKey: ["crawler-status"],
    queryFn: fetchCrawlerStatus,
    staleTime: 60_000,
  });

  return (
    <Link
      to="/sources"
      className="block rounded-lg border border-border bg-card p-4 transition-colors hover:border-signal/30 group-data-[collapsible=icon]:hidden"
    >
      <p className="text-eyebrow text-muted-foreground">Index status</p>
      <p className="mt-2 flex items-center gap-2 font-mono text-[20px] font-medium">
        <span
          aria-hidden="true"
          className={cn("size-2 rounded-full", DOT[data?.state ?? "idle"] ?? "bg-muted-foreground")}
        />
        {data ? data.indexed.toLocaleString("en-IN") : "—"}
        <span className="font-sans text-[13px] font-normal text-muted-foreground">open</span>
      </p>
      <p className="mt-1 text-[12px] text-muted-foreground">
        {data?.lastCrawl
          ? `Updated ${formatDistanceToNow(new Date(data.lastCrawl), { addSuffix: true })}`
          : "Waiting for the first crawl"}
      </p>
    </Link>
  );
}
