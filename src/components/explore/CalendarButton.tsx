import { CalendarPlus } from "lucide-react";
import { toast } from "sonner";

import type { Opportunity } from "@/data/opportunities";
import { downloadIcs } from "@/lib/calendar";
import { useSaved } from "@/lib/saved-store";
import { cn } from "@/lib/utils";

type CalendarButtonProps = {
  event: Opportunity;
  size?: "icon" | "default";
  className?: string;
};

/** Downloads an .ics with the registration deadline (and the event dates, when known). */
export function CalendarButton({ event, size = "icon", className }: CalendarButtonProps) {
  const { alertOffsets } = useSaved();

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = downloadIcs([event], event.name, { reminders: alertOffsets });
    if (ok) toast.success("Calendar file downloaded");
    else toast.error("This hackathon has no dates to add yet");
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Add to calendar"
      title="Add to calendar"
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-card text-sm font-medium text-muted-foreground transition-colors duration-150 hover:border-signal/30 hover:text-foreground",
        size === "icon" ? "size-9" : "h-9 px-4",
        className,
      )}
    >
      <CalendarPlus className="size-4" />
      {size === "default" && <span>Add to calendar</span>}
    </button>
  );
}
