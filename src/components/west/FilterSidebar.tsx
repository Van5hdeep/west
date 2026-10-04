import { FILTER_OPTIONS } from "@/data/opportunities";
import { resolveLocation } from "@/lib/api";
import { FEE_OPTIONS, HACKATHON_THEMES, LOCATION_SCOPES } from "@/lib/event-facets";
import { activeFilterCount, toggleValue, type Filters } from "@/lib/filters";
import { cn } from "@/lib/utils";
import { LoaderCircle, MapPin, X } from "lucide-react";
import { useState } from "react";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-border pb-4 last:border-0 last:pb-0">
      <h4 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {title}
      </h4>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function CheckRow({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1 text-[13px] transition-colors hover:bg-accent">
      <span
        className={cn(
          "flex size-4 items-center justify-center rounded border transition-all",
          checked
            ? "border-foreground bg-primary text-primary-foreground"
            : "border-border bg-background",
        )}
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="size-3" fill="none">
            <path
              d="M2.5 6.2 5 8.5 9.5 3.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        )}
      </span>
      <input type="checkbox" className="sr-only" checked={checked} onChange={onToggle} />
      <span className={checked ? "font-medium text-foreground" : "text-muted-foreground"}>
        {label}
      </span>
    </label>
  );
}

export function LocationButton({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const selectedCity = filters.location[0];

  const findCity = () => {
    if (!navigator.geolocation) {
      setStatus("error");
      return;
    }
    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const result = await resolveLocation(coords.latitude, coords.longitude);
          onChange({ ...filters, location: [result.city] });
          setStatus("idle");
        } catch {
          setStatus("error");
        }
      },
      () => setStatus("error"),
      { enableHighAccuracy: false, maximumAge: 300_000, timeout: 10_000 },
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={findCity}
        disabled={status === "loading"}
        title="Use your device location to show hackathons in your city"
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-[12.5px] text-foreground transition-colors hover:border-foreground/20 disabled:cursor-wait disabled:opacity-70",
          selectedCity && "border-signal/30 bg-signal-soft",
        )}
      >
        {status === "loading" ? (
          <LoaderCircle className="size-3.5 animate-spin" />
        ) : (
          <MapPin className="size-3.5" />
        )}
        {status === "loading"
          ? "Finding your city…"
          : selectedCity
            ? `Near ${selectedCity}`
            : "Use my location"}
      </button>
      {selectedCity && (
        <button
          type="button"
          aria-label="Clear location"
          title="Clear location"
          onClick={() => onChange({ ...filters, location: [] })}
          className="inline-flex size-7 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
      {status === "error" && (
        <span className="basis-full text-[11.5px] text-warn">
          Allow location access to find hackathons near you.
        </span>
      )}
    </div>
  );
}

export function FilterSidebar({
  filters,
  onChange,
  onClear,
  className,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  onClear: () => void;
  className?: string;
}) {
  const count = activeFilterCount(filters);
  const multi = (key: keyof Filters, value: string) =>
    onChange({ ...filters, [key]: toggleValue(filters[key] as string[], value) });
  return (
    <aside className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          Filters {count > 0 && <span className="text-muted-foreground">({count})</span>}
        </h3>
        <button
          type="button"
          onClick={onClear}
          className="text-[12.5px] font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Clear filters
        </button>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-card p-4">
        <Group title="Location">
          {LOCATION_SCOPES.map((v) => (
            <CheckRow
              key={v}
              label={v}
              checked={filters.region.includes(v)}
              onToggle={() => multi("region", v)}
            />
          ))}
          <div className="pt-1">
            <LocationButton filters={filters} onChange={onChange} />
          </div>
        </Group>

        <Group title="Registration fee">
          {FEE_OPTIONS.map((v) => (
            <CheckRow
              key={v}
              label={v}
              checked={filters.fee.includes(v)}
              onToggle={() => multi("fee", v)}
            />
          ))}
        </Group>

        <Group title="Hackathon type">
          {HACKATHON_THEMES.map((v) => (
            <CheckRow
              key={v}
              label={v}
              checked={filters.themes.includes(v)}
              onToggle={() => multi("themes", v)}
            />
          ))}
        </Group>

        <Group title="Technology">
          {FILTER_OPTIONS.technology.slice(0, 6).map((v) => (
            <CheckRow
              key={v}
              label={v}
              checked={filters.technology.includes(v)}
              onToggle={() => multi("technology", v)}
            />
          ))}
        </Group>

        <Group title="Eligibility">
          {FILTER_OPTIONS.eligibility.map((v) => (
            <CheckRow
              key={v}
              label={v}
              checked={filters.eligibility.includes(v)}
              onToggle={() => multi("eligibility", v)}
            />
          ))}
        </Group>

        <Group title="Registration">
          {["Open", "Closing Soon", "Upcoming"].map((v) => (
            <CheckRow
              key={v}
              label={v}
              checked={filters.registration.includes(v)}
              onToggle={() => multi("registration", v)}
            />
          ))}
        </Group>

        <Group title="Online / Offline">
          {FILTER_OPTIONS.mode.map((v) => (
            <CheckRow
              key={v}
              label={v}
              checked={filters.mode.includes(v)}
              onToggle={() => multi("mode", v)}
            />
          ))}
        </Group>

        <Group title="Date range">
          <select
            value={filters.date}
            onChange={(e) => onChange({ ...filters, date: e.target.value })}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-[13px] focus:border-foreground/25 focus:outline-none"
          >
            {FILTER_OPTIONS.date.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </Group>

        <Group title="Prize / Rewards">
          <select
            value={filters.rewards}
            onChange={(e) => onChange({ ...filters, rewards: e.target.value })}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-[13px] focus:border-foreground/25 focus:outline-none"
          >
            {FILTER_OPTIONS.rewards.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </Group>
      </div>
    </aside>
  );
}

/** Compact horizontal filter row used on the Discover page. */
export function FilterBar({
  filters,
  onChange,
  onClear,
  sort,
  onSortChange,
  sortOptions,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  onClear: () => void;
  sort: string;
  onSortChange: (s: string) => void;
  sortOptions: readonly string[];
}) {
  const count = activeFilterCount(filters);
  const selectCls =
    "h-9 rounded-lg border border-border bg-card px-2.5 text-[12.5px] text-foreground transition-colors hover:border-foreground/20 focus:border-foreground/25 focus:outline-none";

  const single = (
    key:
      | "eventType"
      | "technology"
      | "eligibility"
      | "mode"
      | "registration"
      | "region"
      | "fee"
      | "themes",
  ) => ({
    value: (filters[key] as string[])[0] ?? "",
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) =>
      onChange({ ...filters, [key]: e.target.value ? [e.target.value] : [] }),
  });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <LocationButton filters={filters} onChange={onChange} />
      <select
        className={selectCls}
        value={filters.date}
        onChange={(e) => onChange({ ...filters, date: e.target.value })}
      >
        {FILTER_OPTIONS.date.map((v) => (
          <option key={v} value={v}>
            {v === "Any time" ? "Date" : v}
          </option>
        ))}
      </select>
      <select className={selectCls} {...single("region")}>
        <option value="">Location</option>
        {LOCATION_SCOPES.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
      <select className={selectCls} {...single("fee")}>
        <option value="">Registration fee</option>
        {FEE_OPTIONS.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
      <select className={selectCls} {...single("themes")}>
        <option value="">Hackathon type</option>
        {HACKATHON_THEMES.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
      <select className={selectCls} {...single("mode")}>
        <option value="">Online / Offline</option>
        {FILTER_OPTIONS.mode.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
      {count > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="h-9 rounded-lg px-2.5 text-[12.5px] font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Clear filters ({count})
        </button>
      )}

      <div className="ml-auto flex items-center gap-2">
        <span className="text-[12px] text-muted-foreground">Sort</span>
        <select className={selectCls} value={sort} onChange={(e) => onSortChange(e.target.value)}>
          {sortOptions.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
