import { closingDate } from "@/lib/event-facets";
import { Link } from "@tanstack/react-router";
import { CalendarDays, ExternalLink, MapPin, Trophy, Users } from "lucide-react";

import type { Opportunity } from "@/data/opportunities";
import { formatRange, formatDate } from "@/lib/opportunities";
import { cn } from "@/lib/utils";
import { DeadlineBadge, EventBadge, ModeBadge, SourceBadge, TechnologyTag } from "./badges";
import { SaveButton } from "./SaveButton";

export function OrganizerAvatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <span
      className={cn(
        "cyber-avatar inline-flex size-10 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold tracking-tight text-secondary-foreground",
        className,
      )}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function EventCard({
  opportunity: o,
  showMatch = false,
  compact = false,
  savedView = false,
}: {
  opportunity: Opportunity;
  showMatch?: boolean;
  compact?: boolean;
  savedView?: boolean;
}) {
  return (
    <article className="cyber-card group relative rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-1 sm:p-5">
      <div className="flex gap-3.5">
        <OrganizerAvatar initials={o.organizerInitials} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-semibold leading-snug sm:text-base">
                <Link
                  to="/event/$eventId"
                  params={{ eventId: o.id }}
                  className="hover:underline hover:decoration-foreground/30 hover:underline-offset-4"
                >
                  {o.name}
                </Link>
              </h3>
              <p className="mt-0.5 text-[13px] text-muted-foreground">{o.organizer}</p>
            </div>
            <div className="flex items-center gap-2">
              {showMatch && (
                <span className="rounded-full border border-signal/20 bg-signal-soft px-2.5 py-1 text-[11px] font-semibold text-signal">
                  {o.match}% Match
                </span>
              )}
              <DeadlineBadge deadline={closingDate(o)} />
            </div>
          </div>

          <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted-foreground">
            {o.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <EventBadge>{o.eventType}</EventBadge>
            <ModeBadge mode={o.mode} />
            {o.technologies.slice(0, compact ? 2 : 4).map((t) => (
              <TechnologyTag key={t} label={t} />
            ))}
          </div>

          <dl className="mt-3.5 grid gap-x-6 gap-y-1.5 text-[12.5px] text-muted-foreground sm:grid-cols-2">
            <div className="flex items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0" />
              <span className="truncate">{o.location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5 shrink-0" />
              <span className="truncate">Event: {formatRange(o.startDate, o.endDate)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="size-3.5 shrink-0" />
              <span className="truncate">{o.eligibility.join(" & ")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Trophy className="size-3.5 shrink-0" />
              <span className="truncate">{o.prize ?? "No cash prize"}</span>
            </div>
          </dl>

          <p className="mt-2.5 text-[12.5px] text-muted-foreground">
            Registration closes:{" "}
            <span className="font-medium text-foreground/80">{formatDate(closingDate(o))}</span>
            {o.fee && o.fee !== "Unknown" && (
              <span className="ml-1.5 text-foreground/80">
                · {o.fee === "Free" ? "Free to register" : "Registration fee"}
              </span>
            )}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
            <SourceBadge source={o.source} logoUrl={o.sourceLogo} verified={o.verifiedSource} />
            <div className="flex items-center gap-2">
              <SaveButton
                id={o.id}
                size={savedView ? "default" : "icon"}
                savedLabel={savedView ? "Unsave" : "Saved"}
              />
              <Link
                to="/event/$eventId"
                params={{ eventId: o.id }}
                className="cyber-cta inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-all duration-150 hover:brightness-110 active:scale-[0.98]"
              >
                View Event
                <ExternalLink className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
