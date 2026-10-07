import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Globe, MapPin, Trophy } from "lucide-react";

import { SourceLogo } from "@/components/west/SourceLogo";
import { SaveButton } from "@/components/west/SaveButton";
import { StarButton } from "@/components/west/StarButton";
import type { Opportunity } from "@/data/opportunities";
import { cn } from "@/lib/utils";

import { CalendarButton } from "./CalendarButton";
import { CountdownBadge } from "./Countdown";

/** Where the event happens, in one short phrase. */
export function placeOf(event: Opportunity): string {
  if (event.mode === "Online") return "Online";
  return event.city || event.location || event.mode;
}

export function feeLabel(event: Opportunity): string | null {
  if (event.fee === "Free") return "Free";
  if (event.fee === "Paid") return "Paid entry";
  return null;
}

/** Source favicons, stacked and overlapping when the hackathon is listed on several platforms. */
export function SourceStack({ event, className }: { event: Opportunity; className?: string }) {
  const sources =
    event.sources.length > 0
      ? event.sources
      : [{ name: event.source, url: event.sourceUrl, logoUrl: event.sourceLogo }];
  return (
    <span
      className={cn("flex items-center", className)}
      title={`Listed on ${sources.map((s) => s.name).join(", ")}`}
    >
      {sources.slice(0, 4).map((source, index) => (
        <SourceLogo
          key={source.name}
          source={source.name}
          {...(source.logoUrl ? { logoUrl: source.logoUrl } : {})}
          className={cn("size-4 rounded-full ring-2 ring-card", index > 0 && "-ml-1.5")}
        />
      ))}
      <span className="sr-only">Listed on {sources.map((s) => s.name).join(", ")}</span>
    </span>
  );
}

export function ThemeChips({ event, max = 2 }: { event: Opportunity; max?: number }) {
  const themes = event.themes ?? [];
  if (themes.length === 0) return null;
  const extra = themes.length - max;
  return (
    <div className="flex flex-wrap gap-1.5">
      {themes.slice(0, max).map((theme) => (
        <span
          key={theme}
          className="inline-flex h-6 items-center rounded-sm bg-secondary px-2 text-[12px] font-medium text-secondary-foreground"
        >
          {theme}
        </span>
      ))}
      {extra > 0 && (
        <span className="inline-flex h-6 items-center rounded-sm bg-secondary px-2 font-mono text-[12px] text-muted-foreground">
          +{extra}
        </span>
      )}
    </div>
  );
}

export function EventFacts({ event }: { event: Opportunity }) {
  const fee = feeLabel(event);
  return (
    <ul className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[13px] text-muted-foreground">
      <li className="inline-flex items-center gap-1.5">
        <Globe className="size-3.5 shrink-0" />
        {event.mode === "Unspecified" ? "Mode not listed" : event.mode}
      </li>
      {event.mode !== "Online" && (
        <li className="inline-flex min-w-0 items-center gap-1.5">
          <MapPin className="size-3.5 shrink-0" />
          <span className="max-w-[16ch] truncate">{placeOf(event)}</span>
        </li>
      )}
      {fee && <li>{fee}</li>}
      {event.prize && (
        <li className="inline-flex min-w-0 items-center gap-1.5">
          <Trophy className="size-3.5 shrink-0" />
          <span className="max-w-[18ch] truncate">{event.prize}</span>
        </li>
      )}
    </ul>
  );
}

export function EventCard({ event }: { event: Opportunity }) {
  return (
    <article className="group relative flex h-full flex-col gap-3 rounded-lg border border-border bg-card p-5 shadow-soft transition-[transform,border-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:border-signal/30 hover:shadow-lift motion-reduce:hover:translate-y-0">
      <div className="flex items-center justify-between gap-3">
        <CountdownBadge event={event} />
        <SourceStack event={event} />
      </div>

      <div className="min-w-0">
        <h3 className="line-clamp-2 text-[17px] font-semibold leading-snug tracking-[-0.01em]">
          <Link
            to="/event/$eventId"
            params={{ eventId: event.id }}
            className="block min-h-6 after:absolute after:inset-0"
          >
            {event.name}
          </Link>
        </h3>
        <p className="mt-1 text-[13px] text-muted-foreground">{event.organizer}</p>
      </div>

      <p className="line-clamp-2 text-[14px] leading-relaxed text-muted-foreground">
        {event.description}
      </p>

      <EventFacts event={event} />
      <ThemeChips event={event} />

      <div className="relative z-10 mt-auto flex items-center gap-2 border-t border-border pt-3.5">
        <SaveButton id={event.id} event={event} size="icon" />
        <StarButton id={event.id} event={event} size="icon" />
        <CalendarButton event={event} />
        <Link
          to="/event/$eventId"
          params={{ eventId: event.id }}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-signal transition-colors hover:bg-signal-soft"
        >
          Open
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}
