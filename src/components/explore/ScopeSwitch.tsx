import { Globe2, LoaderCircle, MapPin, Navigation } from "lucide-react";
import type { ReactNode } from "react";

import type { Scope } from "@/lib/hottest";
import { cn } from "@/lib/utils";

type ScopeSwitchProps = {
  value: Scope | "custom";
  onChange: (scope: Scope) => void;
  /** Shown on the Nearby option once the person's place is known. */
  place: string | undefined;
  locating: boolean;
};

const OPTIONS: { scope: Scope; label: string; icon: ReactNode }[] = [
  { scope: "nearby", label: "Nearby", icon: <Navigation /> },
  { scope: "india", label: "India", icon: <MapPin /> },
  { scope: "world", label: "Worldwide", icon: <Globe2 /> },
];

/** Nearby / India / Worldwide: the place the list and the banner are about. */
export function ScopeSwitch({ value, onChange, place, locating }: ScopeSwitchProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Where"
      className="inline-flex rounded-full border border-border bg-card p-1"
    >
      {OPTIONS.map(({ scope, label, icon }) => {
        const selected = value === scope;
        const busy = scope === "nearby" && locating;
        return (
          <button
            key={scope}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(scope)}
            disabled={busy}
            title={scope === "nearby" && place ? `Within reach of ${place}` : undefined}
            className={cn(
              "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors [&_svg]:size-3.5",
              selected
                ? "bg-signal-soft text-signal"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {busy ? <LoaderCircle className="animate-spin" /> : icon}
            {scope === "nearby" && place && selected ? `Near ${place}` : label}
          </button>
        );
      })}
    </div>
  );
}
