import type { Opportunity } from "@/data/opportunities";
import { closesAt, countdownParts } from "@/lib/countdown";
import { closingDate } from "@/lib/event-facets";
import { useNow } from "@/lib/use-now";

type CountdownBlocksProps = {
  event: Pick<Opportunity, "registrationDeadline" | "endDate" | "startDate">;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Days / hours / minutes / seconds until registration closes, ticking every second. */
export function CountdownBlocks({ event }: CountdownBlocksProps) {
  const now = useNow(1000);
  const closing = closingDate(event);

  if (!closing) {
    return <p className="text-[15px] text-foreground/80">Registration date not listed.</p>;
  }

  const ms = now ? closesAt(closing) - now.getTime() : null;
  if (ms !== null && ms <= 0) {
    return <p className="text-[15px] font-medium text-foreground">Registration has closed.</p>;
  }

  const parts = ms === null ? null : countdownParts(ms);
  const tiles = [
    { label: "Days", value: parts ? String(parts.days) : "—" },
    { label: "Hours", value: parts ? pad(parts.hours) : "—" },
    { label: "Min", value: parts ? pad(parts.minutes) : "—" },
    { label: "Sec", value: parts ? pad(parts.seconds) : "—" },
  ];

  return (
    <div
      role="timer"
      aria-label="Time left to register"
      className="grid max-w-[22rem] grid-cols-4 gap-2 sm:flex sm:max-w-none sm:gap-2.5"
    >
      {tiles.map((tile) => (
        <div
          key={tile.label}
          className="min-w-0 rounded-2xl border border-border bg-card/85 px-1 py-3 text-center sm:w-[88px] sm:px-2"
        >
          <div className="font-mono text-[24px] font-medium leading-none tabular-nums sm:text-[36px]">
            {tile.value}
          </div>
          <div className="text-eyebrow mt-2 text-muted-foreground">{tile.label}</div>
        </div>
      ))}
    </div>
  );
}
