import { BellRing } from "lucide-react";

import { useSaved } from "@/lib/saved-store";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { days: 7, label: "Notify me 7 days before" },
  { days: 3, label: "Notify me 3 days before" },
  { days: 1, label: "Notify me 1 day before" },
  { days: 0, label: "Deadline day" },
];

export function DeadlineAlerts({
  onClose,
  className,
}: {
  onClose?: () => void;
  className?: string;
}) {
  const { alertOffsets, toggleAlertOffset } = useSaved();

  return (
    <div className={cn("rounded-2xl border border-border bg-popover p-4 shadow-lift", className)}>
      <div className="flex items-center gap-2">
        <BellRing className="size-4 text-muted-foreground" />
        <h4 className="text-sm font-semibold">Deadline Alerts</h4>
      </div>
      <p className="mt-1.5 text-[12px] text-muted-foreground">
        Choose when WEST should remind you about saved opportunities.
      </p>
      <div className="mt-3 space-y-1">
        {OPTIONS.map((o) => {
          const active = alertOffsets.includes(o.days);
          return (
            <button
              key={o.days}
              type="button"
              onClick={() => toggleAlertOffset(o.days)}
              className={cn(
                "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-[12.5px] transition-all",
                active
                  ? "border-foreground/20 bg-secondary font-medium text-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              {o.label}
              <span
                className={cn(
                  "h-4 w-7 rounded-full border transition-colors",
                  active ? "border-foreground/25 bg-primary" : "border-border bg-muted",
                )}
              >
                <span
                  className={cn(
                    "block size-3 translate-y-[1px] rounded-full bg-background transition-transform",
                    active ? "translate-x-[13px]" : "translate-x-[2px]",
                  )}
                />
              </span>
            </button>
          );
        })}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full rounded-lg border border-border py-2 text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Done
        </button>
      )}
    </div>
  );
}
