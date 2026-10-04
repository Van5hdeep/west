import { closingDate } from "@/lib/event-facets";
import { Link } from "@tanstack/react-router";
import { Bookmark, Flame } from "lucide-react";

import type { Opportunity } from "@/data/opportunities";
import { formatSaves } from "@/lib/opportunities";
import { DeadlineBadge, TechnologyTag } from "./badges";
import { OrganizerAvatar } from "./EventCard";

export function TrendingCard({ opportunity: o, rank }: { opportunity: Opportunity; rank: number }) {
  return (
    <Link
      to="/event/$eventId"
      params={{ eventId: o.id }}
      className="flex min-w-[280px] max-w-[320px] flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-lift sm:min-w-[300px]"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-muted-foreground">
          #{String(rank).padStart(2, "0")}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-urgent">
          <Flame className="size-3.5" /> Trending
        </span>
      </div>
      <div className="flex items-start gap-3">
        <OrganizerAvatar initials={o.organizerInitials} className="size-9" />
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-[14px] font-semibold leading-snug">{o.name}</h3>
          <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{o.organizer}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {o.technologies.slice(0, 3).map((t) => (
          <span
            key={t}
            className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
          >
            {t}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
        <DeadlineBadge deadline={closingDate(o)} />
        <span className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground">
          <Bookmark className="size-3.5" /> {formatSaves(o.saves)} saves
        </span>
      </div>
    </Link>
  );
}

export function RecommendationCard({ opportunity: o }: { opportunity: Opportunity }) {
  return (
    <Link
      to="/event/$eventId"
      params={{ eventId: o.id }}
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-lift"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <OrganizerAvatar initials={o.organizerInitials} className="size-9" />
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-[14px] font-semibold leading-snug">{o.name}</h3>
            <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{o.organizer}</p>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-signal/20 bg-signal-soft px-2.5 py-1 text-[11px] font-semibold text-signal">
          {o.match}% Match
        </span>
      </div>
      <p className="line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
        {o.description}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {o.technologies.slice(0, 3).map((t) => (
          <TechnologyTag key={t} label={t} />
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
        <DeadlineBadge deadline={closingDate(o)} />
        <span className="text-[11.5px] text-muted-foreground">{o.eventType}</span>
      </div>
    </Link>
  );
}
