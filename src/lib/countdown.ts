import type { Opportunity } from "@/data/opportunities";
import { closingDate } from "@/lib/event-facets";

export type CountdownTone = "urgent" | "warn" | "ok" | "none" | "closed";

export type Countdown = {
  label: string;
  tone: CountdownTone;
  /** Milliseconds until the closing day ends, or null when the event has no date. */
  ms: number | null;
};

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** The closing day counts until its last second, in local time. */
export function closesAt(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1, 23, 59, 59).getTime();
}

/**
 * "Closes today", "Closes in 12d", "Closes in 2d 5h" (under three days) or "Date not listed".
 * With `precise` off (before the client has a clock) it only counts whole days, so server and
 * client markup agree.
 */
export function countdownFor(
  event: Pick<Opportunity, "registrationDeadline" | "endDate" | "startDate">,
  now: Date,
  precise = true,
): Countdown {
  const closing = closingDate(event);
  if (!closing) return { label: "Date not listed", tone: "none", ms: null };

  const ms = closesAt(closing) - now.getTime();
  if (ms <= 0) return { label: "Closed", tone: "closed", ms };

  const days = Math.floor(ms / DAY);
  const hours = Math.floor((ms % DAY) / HOUR);

  if (days === 0) {
    return { label: "Closes today", tone: "urgent", ms };
  }
  if (days < 3) {
    return {
      label: precise ? `Closes in ${days}d ${hours}h` : `Closes in ${days}d`,
      tone: "urgent",
      ms,
    };
  }
  return { label: `Closes in ${days}d`, tone: days <= 10 ? "warn" : "ok", ms };
}

/** Days / hours / minutes / seconds left, zero-padded for the detail page blocks. */
export function countdownParts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
