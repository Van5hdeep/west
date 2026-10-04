import {
  Calendar,
  Code,
  Compass,
  Flame,
  Globe,
  Mic,
  Trophy,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { CATEGORIES, CATEGORY_ICONS, type Category } from "@/data/opportunities";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, LucideIcon> = {
  flame: Flame,
  calendar: Calendar,
  mic: Mic,
  code: Code,
  globe: Globe,
  wrench: Wrench,
  users: Users,
  trophy: Trophy,
};

export function CategorySelector({
  value,
  onChange,
  counts,
}: {
  value: Category | "All";
  onChange: (c: Category | "All") => void;
  counts?: Record<string, number>;
}) {
  const items: (Category | "All")[] = ["All", ...CATEGORIES];

  return (
    <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
      {items.map((item) => {
        const selected = item === value;
        const Icon = item === "All" ? Compass : (ICON_MAP[CATEGORY_ICONS[item]] ?? Compass);
        return (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-pressed={selected}
            className={cn(
              "group flex min-w-[150px] flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all duration-150 sm:min-w-0",
              selected
                ? "border-foreground/25 bg-secondary shadow-soft ring-1 ring-foreground/10"
                : "border-border bg-card hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-soft",
            )}
          >
            <Icon className="size-4 text-muted-foreground" strokeWidth={1.75} />
            <span className="text-[13px] font-semibold leading-tight">
              {item === "All" ? "All Opportunities" : item}
            </span>
            <span className="text-[11px] text-muted-foreground">{counts?.[item] ?? 0} indexed</span>
          </button>
        );
      })}
    </div>
  );
}
