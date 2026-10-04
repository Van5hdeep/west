import { createContext, useContext, type ReactNode } from "react";

import type { Opportunity } from "@/data/opportunities";
import { countdownFor, type CountdownTone } from "@/lib/countdown";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";

const NowContext = createContext<Date | null>(null);

/** One shared clock per page, so a long list does not run a timer per card. */
export function NowProvider({
  children,
  intervalMs = 30_000,
}: {
  children: ReactNode;
  intervalMs?: number;
}) {
  const now = useNow(intervalMs);
  return <NowContext.Provider value={now}>{children}</NowContext.Provider>;
}

export function useSharedNow(): Date | null {
  return useContext(NowContext);
}

const TONES: Record<CountdownTone, string> = {
  urgent: "bg-urgent-soft text-urgent",
  warn: "bg-warn-soft text-warn",
  ok: "bg-ok-soft text-ok",
  none: "bg-secondary text-muted-foreground",
  closed: "bg-secondary text-muted-foreground",
};

type CountdownBadgeProps = {
  event: Pick<Opportunity, "registrationDeadline" | "endDate" | "startDate">;
  className?: string;
};

export function CountdownBadge({ event, className }: CountdownBadgeProps) {
  const now = useSharedNow();
  const countdown = countdownFor(event, now ?? new Date(), now !== null);
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-sm px-2 font-mono text-[12px] font-medium",
        TONES[countdown.tone],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full bg-current",
          countdown.tone === "urgent" && "motion-safe:animate-pulse",
        )}
      />
      {countdown.label}
    </span>
  );
}
