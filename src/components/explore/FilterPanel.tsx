import { LoaderCircle, MapPin, X } from "lucide-react";
import type { ReactNode } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FILTER_OPTIONS } from "@/data/opportunities";
import { FEE_OPTIONS, HACKATHON_THEMES, LOCATION_SCOPES } from "@/lib/event-facets";
import { exploreFilterCount, MODES, type ExploreSearch } from "@/lib/explore-search";
import { NEARBY_KM } from "@/lib/geo";
import { useUserLocation } from "@/lib/location-store";
import { cn } from "@/lib/utils";

type ListKey = "region" | "fee" | "themes" | "mode" | "technology" | "eligibility" | "registration";

type FilterPanelProps = {
  search: ExploreSearch;
  update: (patch: Partial<ExploreSearch>) => void;
  onClear: () => void;
  className?: string;
};

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-b border-border pb-4 last:border-0 last:pb-0">
      <legend className="text-eyebrow mb-3 text-muted-foreground">{title}</legend>
      <div className="space-y-1">{children}</div>
    </fieldset>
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
    <label className="flex min-h-8 cursor-pointer items-center gap-2.5 rounded-sm px-1 text-[14px] transition-colors hover:bg-secondary">
      <Checkbox checked={checked} onCheckedChange={onToggle} />
      <span className={checked ? "font-medium text-foreground" : "text-muted-foreground"}>
        {label}
      </span>
    </label>
  );
}

function UseMyLocation({
  nearbyOn,
  onNearby,
}: {
  nearbyOn: boolean;
  onNearby: (on: boolean) => void;
}) {
  const { location, status, request, clear } = useUserLocation();
  const place = location?.city ?? location?.district;

  const find = async () => {
    if (await request()) onNearby(true);
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      <button
        type="button"
        onClick={() => (location ? onNearby(!nearbyOn) : void find())}
        disabled={status === "locating"}
        title={`Show hackathons within ${NEARBY_KM} km of you`}
        className={cn(
          "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3 text-[13px] transition-colors hover:border-signal/30 disabled:cursor-wait disabled:opacity-70",
          nearbyOn && location && "border-signal/30 bg-signal-soft",
        )}
      >
        {status === "locating" ? (
          <LoaderCircle className="size-3.5 animate-spin" />
        ) : (
          <MapPin className="size-3.5" />
        )}
        {status === "locating"
          ? "Finding you…"
          : location
            ? `Near ${place ?? "you"}`
            : "Use my location"}
      </button>
      {location && (
        <button
          type="button"
          aria-label="Forget my location"
          title="Forget my location"
          onClick={() => {
            clear();
            onNearby(false);
          }}
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
      {(status === "denied" || status === "unavailable") && (
        <span className="basis-full text-[12px] text-warn">
          Allow location access to find hackathons near you.
        </span>
      )}
    </div>
  );
}

export function FilterPanel({ search, update, onClear, className }: FilterPanelProps) {
  const count = exploreFilterCount(search);

  const toggle = (key: ListKey, value: string) => {
    const current = search[key] as string[];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    update({ [key]: next } as Partial<ExploreSearch>);
  };

  const rows = (key: ListKey, options: readonly string[]) =>
    options.map((value) => (
      <CheckRow
        key={value}
        label={value}
        checked={(search[key] as string[]).includes(value)}
        onToggle={() => toggle(key, value)}
      />
    ));

  return (
    <aside aria-label="Filters" className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">
          Filters {count > 0 && <span className="font-mono text-muted-foreground">({count})</span>}
        </h2>
        <button
          type="button"
          onClick={onClear}
          disabled={count === 0}
          className="cursor-pointer text-[13px] font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline disabled:cursor-default disabled:opacity-40 disabled:no-underline"
        >
          Clear all
        </button>
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-card p-4">
        <Group title="Location">
          {rows(
            "region",
            LOCATION_SCOPES.filter((scope) => scope !== "Nearby"),
          )}
          <UseMyLocation
            nearbyOn={search.region.includes("Nearby")}
            onNearby={(on) =>
              update({
                region: on
                  ? [...new Set([...search.region, "Nearby"])]
                  : search.region.filter((r) => r !== "Nearby"),
              })
            }
          />
        </Group>
        <Group title="Registration fee">{rows("fee", FEE_OPTIONS)}</Group>
        <Group title="Hackathon type">{rows("themes", HACKATHON_THEMES)}</Group>
        <Group title="Online / Offline">{rows("mode", MODES)}</Group>
        <Group title="Registration">
          {rows("registration", ["Open", "Closing Soon", "Upcoming"])}
        </Group>
        <Group title="Technology">
          {rows("technology", FILTER_OPTIONS.technology.slice(0, 6))}
        </Group>
        <Group title="Eligibility">{rows("eligibility", FILTER_OPTIONS.eligibility)}</Group>

        <Group title="Start date">
          <Select value={search.date} onValueChange={(date) => update({ date })}>
            <SelectTrigger aria-label="Start date" className="h-10 rounded-full bg-card px-4">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FILTER_OPTIONS.date.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Group>

        <Group title="Prize / rewards">
          <Select value={search.rewards} onValueChange={(rewards) => update({ rewards })}>
            <SelectTrigger aria-label="Prize or rewards" className="h-10 rounded-full bg-card px-4">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FILTER_OPTIONS.rewards.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Group>
      </div>
    </aside>
  );
}
