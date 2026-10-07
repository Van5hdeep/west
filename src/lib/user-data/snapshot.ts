import type { SavedSnapshot } from "@/integrations/supabase/types";
import { closingDate } from "@/lib/event-facets";

/** The small copy kept with a saved event so it stays readable after it leaves the index. */
export function toSnapshot(event: {
  name: string;
  sourceUrl: string;
  organizer?: string;
  source?: string;
  registrationDeadline?: string | undefined;
  endDate?: string | undefined;
  startDate?: string | undefined;
}): SavedSnapshot {
  const closes = closingDate(event);
  return {
    title: event.name.slice(0, 200),
    url: event.sourceUrl,
    ...(closes ? { closes } : {}),
    ...(event.organizer ? { organizer: event.organizer.slice(0, 120) } : {}),
    ...(event.source ? { source: event.source.slice(0, 80) } : {}),
  };
}
