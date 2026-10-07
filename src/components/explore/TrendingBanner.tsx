import { Link } from "@tanstack/react-router";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { useReducedMotionSafe } from "@/components/motion/use-reduced-motion-safe";
import { SaveButton } from "@/components/west/SaveButton";
import { Button } from "@/components/ui/button";
import type { Opportunity } from "@/data/opportunities";
import { cn } from "@/lib/utils";

import { BannerImage } from "./BannerImage";
import { CountdownBadge } from "./Countdown";
import { placeOf } from "./EventCard";
import { IridescentBackdrop } from "./IridescentBackdrop";
import { useAutoplay } from "./use-autoplay";

const DELAY = 3000;

export function TrendingBanner({ events }: { events: Opportunity[] }) {
  const reduced = useReducedMotionSafe();
  // Autoplay holds while a slide's picture is enlarged.
  const [zoomed, setZoomed] = useState(false);
  const [viewportRef, api] = useEmblaCarousel({ loop: true, align: "start" });
  const { handlers, running, index, epoch } = useAutoplay(api, {
    delay: DELAY,
    disabled: reduced || events.length < 2 || zoomed,
  });

  const prev = useCallback(() => api?.scrollPrev(), [api]);
  const next = useCallback(() => api?.scrollNext(), [api]);

  // Arrow keys move the slides while focus is inside the banner.
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    }
  };

  // Re-measure when the set of slides changes (new filters give a new trending list).
  useEffect(() => {
    api?.reInit();
  }, [api, events]);

  if (events.length === 0) return null;

  return (
    <section
      id="trending"
      aria-roledescription="carousel"
      aria-label="Trending hackathons"
      className="relative scroll-mt-24 overflow-hidden rounded-3xl border border-border"
      onKeyDown={onKeyDown}
      {...handlers}
    >
      <div ref={viewportRef} className="overflow-hidden">
        <div className="flex">
          {events.map((event, i) => (
            <div
              key={event.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${events.length}`}
              className="relative h-[460px] min-w-0 shrink-0 grow-0 basis-full sm:h-[320px]"
            >
              <IridescentBackdrop seed={event.id} className="absolute inset-0" />
              {event.image && (
                <BannerImage src={event.image} name={event.name} onOpenChange={setZoomed} />
              )}
              <div className="relative flex h-full flex-col justify-between gap-4 p-6 pb-[72px] sm:p-10">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-eyebrow text-foreground/80">Trending · {event.source}</p>
                  <SaveButton id={event.id} event={event} size="icon" />
                </div>

                {/* Keeps the title and chips clear of the picture tile on the right. */}
                <div className={cn("max-w-[44rem]", event.image && "pr-20 sm:pr-36")}>
                  <h2 className="line-clamp-3 font-display text-[clamp(22px,3.2vw,38px)] font-normal leading-[1.1] tracking-[-0.03em] text-foreground">
                    {event.name}
                  </h2>
                  <p className="mt-3 text-[15px] text-foreground/80">{event.organizer}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <CountdownBadge event={event} className="bg-card/85" />
                    <Chip>{event.mode === "Unspecified" ? "Mode not listed" : event.mode}</Chip>
                    {event.mode !== "Online" && <Chip>{placeOf(event)}</Chip>}
                    {event.prize && <Chip>{event.prize}</Chip>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <Button asChild size="lg" trailingIcon={<ArrowUpRight />}>
                    <Link to="/event/$eventId" params={{ eventId: event.id }}>
                      View event
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {events.length > 1 && (
        <div className="absolute bottom-6 right-6 flex items-center gap-2 sm:bottom-8 sm:right-10">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card/85 transition-colors hover:border-signal/40"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose slide">
            {events.map((event, i) => (
              <button
                key={event.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => api?.scrollTo(i)}
                className="group inline-flex size-6 cursor-pointer items-center justify-center"
              >
                <span
                  className={cn(
                    "block rounded-full transition-all duration-250 ease-out",
                    i === index
                      ? "h-2 w-5 bg-signal"
                      : "size-2 bg-foreground/40 group-hover:bg-foreground/70",
                  )}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card/85 transition-colors hover:border-signal/40"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}

      {running && (
        <div className="absolute inset-x-0 bottom-0 h-1 bg-foreground/10" aria-hidden="true">
          <div
            key={`${index}-${epoch}`}
            className="h-full origin-left bg-signal"
            style={{ animation: `west-progress ${DELAY}ms linear forwards` }}
          />
        </div>
      )}
    </section>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-6 max-w-[22ch] items-center truncate rounded-sm bg-card/85 px-2 text-[12px] font-medium text-foreground">
      {children}
    </span>
  );
}
