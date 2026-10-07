import { Link } from "@tanstack/react-router";
import { Trophy } from "lucide-react";

import { SaveButton } from "@/components/west/SaveButton";
import { StarButton } from "@/components/west/StarButton";
import type { Opportunity } from "@/data/opportunities";

import { CalendarButton } from "./CalendarButton";
import { CountdownBadge } from "./Countdown";
import { feeLabel, placeOf, SourceStack } from "./EventCard";

/** Compact one-line variant of the card for the list view. */
export function EventRow({ event }: { event: Opportunity }) {
  const fee = feeLabel(event);
  return (
    <article className="group relative flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-border bg-card px-4 py-3 shadow-soft transition-[border-color,box-shadow] duration-150 ease-out hover:border-signal/30 hover:shadow-lift md:flex-nowrap">
      <CountdownBadge event={event} className="w-[132px] shrink-0 justify-start" />

      <div className="min-w-0 flex-1 basis-[220px]">
        <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em]">
          <Link
            to="/event/$eventId"
            params={{ eventId: event.id }}
            className="block min-h-6 truncate after:absolute after:inset-0"
          >
            {event.name}
          </Link>
        </h3>
        <p className="truncate text-[13px] text-muted-foreground">{event.organizer}</p>
      </div>

      <span className="hidden w-[84px] shrink-0 text-[13px] text-muted-foreground lg:block">
        {event.mode === "Unspecified" ? "—" : event.mode}
      </span>
      <span className="hidden w-[120px] shrink-0 truncate text-[13px] text-muted-foreground lg:block">
        {event.mode === "Online" ? "—" : placeOf(event)}
      </span>
      <span className="hidden w-[130px] shrink-0 items-center gap-1.5 truncate text-[13px] text-muted-foreground xl:flex">
        {event.prize ? (
          <>
            <Trophy className="size-3.5 shrink-0" />
            <span className="truncate">{event.prize}</span>
          </>
        ) : (
          (fee ?? "—")
        )}
      </span>
      <SourceStack event={event} className="hidden shrink-0 sm:flex" />

      <div className="relative z-10 ml-auto flex shrink-0 items-center gap-2">
        <SaveButton id={event.id} event={event} size="icon" />
        <StarButton id={event.id} event={event} size="icon" />
        <CalendarButton event={event} />
      </div>
    </article>
  );
}
