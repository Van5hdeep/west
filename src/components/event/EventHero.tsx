import { ArrowUpRight, CalendarDays, Globe, MapPin, Share2, Tag, Trophy } from "lucide-react";
import type { ReactNode } from "react";

import { CalendarButton } from "@/components/explore/CalendarButton";
import { IridescentBackdrop } from "@/components/explore/IridescentBackdrop";
import { SaveButton } from "@/components/west/SaveButton";
import { StarButton } from "@/components/west/StarButton";
import { Button } from "@/components/ui/button";
import type { Opportunity } from "@/data/opportunities";
import { closingDate } from "@/lib/event-facets";
import { formatDate, formatRange } from "@/lib/opportunities";
import { shareEvent } from "@/lib/share";

import { CountdownBlocks } from "./CountdownBlocks";

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-card/85 px-3.5 text-[14px] [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground">
      {icon}
      <span className="min-w-0 truncate">{children}</span>
    </li>
  );
}

export function EventHero({ event }: { event: Opportunity }) {
  const closes = closingDate(event);
  const fee =
    event.fee === "Free" ? "Free to enter" : event.fee === "Paid" ? "Paid entry" : "Fee not listed";

  return (
    <header className="relative overflow-hidden rounded-3xl border border-border">
      <IridescentBackdrop seed={event.id} className="absolute inset-0" />
      <div className="relative space-y-6 p-6 sm:p-10">
        <div>
          <p className="text-eyebrow text-foreground/80">{event.source}</p>
          <h1 className="mt-3 max-w-[32ch] font-display text-[clamp(28px,4vw,44px)] font-normal leading-[1.08] tracking-[-0.03em]">
            {event.name}
          </h1>
          <p className="mt-3 text-[15px] text-foreground/80">Organized by {event.organizer}</p>
        </div>

        <CountdownBlocks event={event} />

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild size="lg" trailingIcon={<ArrowUpRight />}>
            <a href={event.sourceUrl} target="_blank" rel="noopener noreferrer">
              Register on {event.source}
            </a>
          </Button>
          <SaveButton id={event.id} event={event} className="h-11 px-5" />
          <StarButton id={event.id} event={event} className="h-11 px-5" />
          <CalendarButton event={event} size="default" className="h-11 px-5" />
          <button
            type="button"
            onClick={() => void shareEvent(event)}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-5 text-sm font-medium text-muted-foreground transition-colors hover:border-signal/30 hover:text-foreground"
          >
            <Share2 className="size-4" />
            Share
          </button>
        </div>

        <ul className="flex flex-wrap gap-2">
          <Fact icon={<MapPin />}>{event.mode === "Online" ? "Online" : event.location}</Fact>
          <Fact icon={<Globe />}>
            {event.mode === "Unspecified" ? "Mode not listed" : event.mode}
          </Fact>
          <Fact icon={<Tag />}>{fee}</Fact>
          <Fact icon={<Trophy />}>{event.prize ?? "No cash prize listed"}</Fact>
          <Fact icon={<CalendarDays />}>
            {event.startDate || event.endDate
              ? formatRange(event.startDate, event.endDate)
              : `Closes ${formatDate(closes)}`}
          </Fact>
        </ul>
      </div>
    </header>
  );
}
