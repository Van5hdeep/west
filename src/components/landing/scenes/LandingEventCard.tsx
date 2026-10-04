import { Link } from "@tanstack/react-router";
import { Gift, MapPin } from "lucide-react";

import { SourceLogo } from "@/components/west/SourceLogo";
import type { Opportunity } from "@/data/opportunities";
import { closingDate } from "@/lib/event-facets";
import { cn } from "@/lib/utils";

/** End of the closing day in local time, as a timestamp. */
function closesAt(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1, 23, 59, 59).getTime();
}

export function formatCountdown(event: Opportunity, now: Date | null) {
  const closing = closingDate(event);
  if (!closing || !now) return { text: "—", urgent: false };
  const ms = closesAt(closing) - now.getTime();
  if (ms <= 0) return { text: "Closed", urgent: false };
  const s = Math.floor(ms / 1000);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  const text =
    days >= 1 ? `${days}d ${hours}h left` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)} left`;
  return { text, urgent: days < 3 };
}

export function SourcePill({
  name,
  logoUrl,
  highlight,
}: {
  name: string;
  logoUrl?: string | undefined;
  highlight?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-1 text-[12px] font-medium text-foreground/85",
        highlight ? "border-iris-2 bg-iris-2/15" : "border-white/12 bg-white/5",
      )}
    >
      <SourceLogo source={name} {...(logoUrl ? { logoUrl } : {})} className="size-4 rounded" />
      {name}
    </span>
  );
}

type LandingEventCardProps = {
  event: Opportunity;
  now: Date | null;
  className?: string;
  /** Link the title to the event page. */
  linked?: boolean;
  highlightSources?: boolean;
  /** Drops the organizer and source rows for tight stacks. */
  dense?: boolean;
};

/** Compact dark event card used inside landing scenes. */
export function LandingEventCard({
  event,
  now,
  className,
  linked = true,
  highlightSources,
  dense = false,
}: LandingEventCardProps) {
  const { text, urgent } = formatCountdown(event, now);
  const title = <span className="line-clamp-2">{event.name}</span>;
  const place = event.mode === "Online" ? "Online" : event.city || event.location || event.mode;

  return (
    <article
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-white/12 bg-card/80 p-4 shadow-soft backdrop-blur-md",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[17px] font-semibold leading-snug tracking-[-0.01em] text-foreground">
          {linked ? (
            <Link
              to="/event/$eventId"
              params={{ eventId: event.id }}
              className="hover:text-signal focus-visible:text-signal"
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>
        <span
          className={cn(
            "shrink-0 rounded-sm px-2 py-1 font-mono text-[12px] font-medium",
            urgent ? "bg-urgent-soft text-urgent" : "bg-signal-soft text-signal",
          )}
        >
          {text}
        </span>
      </div>
      {!dense && <p className="text-[13px] text-muted-foreground">{event.organizer}</p>}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5" />
          {place}
        </span>
        <span>
          {event.fee === "Free" ? "Free" : event.fee === "Paid" ? "Paid" : "Fee not listed"}
        </span>
        {event.prize && (
          <span className="inline-flex items-center gap-1">
            <Gift className="size-3.5" />
            <span className="line-clamp-1 max-w-[16ch]">{event.prize}</span>
          </span>
        )}
      </div>
      <div className={cn("mt-auto flex flex-wrap gap-1.5", dense && "hidden")}>
        {(event.sources.length > 0
          ? event.sources
          : [{ name: event.source, url: event.sourceUrl, logoUrl: event.sourceLogo }]
        ).map((source) => (
          <SourcePill
            key={source.name}
            name={source.name}
            logoUrl={source.logoUrl}
            {...(highlightSources ? { highlight: true } : {})}
          />
        ))}
      </div>
    </article>
  );
}
