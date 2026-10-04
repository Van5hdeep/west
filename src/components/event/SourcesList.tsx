import { formatDistanceToNow } from "date-fns";
import { ExternalLink, ShieldCheck } from "lucide-react";

import { SourceLogo } from "@/components/west/SourceLogo";
import type { Opportunity } from "@/data/opportunities";
import { useNow } from "@/lib/use-now";

/** Every platform that lists this hackathon, with an "Official" mark for company-run pages. */
export function SourcesList({ event }: { event: Opportunity }) {
  const sources =
    event.sources.length > 0
      ? event.sources
      : [{ name: event.source, url: event.sourceUrl, logoUrl: event.sourceLogo, official: false }];
  const now = useNow(60_000);
  const indexed = now
    ? formatDistanceToNow(new Date(now.getTime() - event.indexedMinutesAgo * 60_000), {
        addSuffix: true,
      })
    : "recently";

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h2 className="text-[15px] font-semibold">All sources</h2>
      <p className="mt-1 text-[13px] text-muted-foreground">
        {sources.length > 1
          ? "Listed on several platforms; WEST merged them into one entry."
          : "WEST found this listing on one platform."}
      </p>
      <ul className="mt-4 space-y-2">
        {sources.map((source) => (
          <li key={source.name}>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-[14px] transition-colors hover:border-signal/30"
            >
              <span className="flex items-center gap-2">
                <SourceLogo
                  source={source.name}
                  {...(source.logoUrl ? { logoUrl: source.logoUrl } : {})}
                />
                {source.name}
                {source.official && (
                  <span className="inline-flex items-center gap-1 rounded-sm bg-ok-soft px-1.5 py-0.5 text-[11px] font-medium text-ok">
                    <ShieldCheck className="size-3" />
                    Official
                  </span>
                )}
              </span>
              <ExternalLink className="size-4 text-muted-foreground" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-center gap-2 font-mono text-[12px] text-muted-foreground">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
        Indexed {indexed} from {sources.length} {sources.length === 1 ? "source" : "sources"}
      </p>
    </div>
  );
}
