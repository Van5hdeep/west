import { LoaderCircle, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SORT_OPTIONS, type SortOption } from "@/data/opportunities";
import { HACKATHON_THEMES, LOCATION_SCOPES } from "@/lib/event-facets";
import { NEARBY_KM } from "@/lib/geo";
import { useUserLocation } from "@/lib/location-store";
import { usePreferences, type RegionDefault } from "@/lib/preferences-store";

import { SettingsRow, useSavedToast } from "./SettingsRow";

/** Defaults for the Explore page. They apply only when you open Explore without any filters. */
export function PreferencesTab() {
  const { prefs, updateDefaults } = usePreferences();
  const saved = useSavedToast();
  const { defaults } = prefs;
  const { location, status, request, clear } = useUserLocation();

  return (
    <div>
      <SettingsRow
        label="Your location"
        description={`Used for Nearby: in-person hackathons within ${NEARBY_KM} km. Kept only in this browser.`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 inline-flex items-center gap-1.5 text-[14px]">
            <MapPin className="size-4 text-muted-foreground" />
            {location
              ? [location.city, location.state, location.country].filter(Boolean).join(", ") ||
                "Location saved"
              : "Not set"}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={status === "locating"}
            onClick={async () => {
              if (await request()) saved();
            }}
          >
            {status === "locating" && <LoaderCircle className="animate-spin" />}
            {location ? "Update" : "Use my location"}
          </Button>
          {location && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                clear();
                if (defaults.region === "Nearby") updateDefaults({ region: "Any" });
                saved();
              }}
            >
              Forget
            </Button>
          )}
          {(status === "denied" || status === "unavailable") && (
            <p className="basis-full text-[12px] text-warn">
              Your browser blocked location for this site. Allow it in the site settings, then try
              again.
            </p>
          )}
        </div>
      </SettingsRow>

      <SettingsRow
        label="Default location"
        description="Which hackathons Explore starts with."
        htmlFor="default-region"
      >
        <Select
          value={defaults.region}
          onValueChange={(region) => {
            updateDefaults({ region: region as RegionDefault });
            saved();
          }}
        >
          <SelectTrigger id="default-region" className="h-10 w-[220px] rounded-full bg-card px-4">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["Any", ...LOCATION_SCOPES].map((value) => (
              <SelectItem key={value} value={value}>
                {value === "Any" ? "Anywhere" : value === "Nearby" ? "Near me" : value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsRow>

      <SettingsRow label="Default sort" htmlFor="default-sort">
        <Select
          value={defaults.sort}
          onValueChange={(sort) => {
            updateDefaults({ sort: sort as SortOption });
            saved();
          }}
        >
          <SelectTrigger id="default-sort" className="h-10 w-[220px] rounded-full bg-card px-4">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsRow>

      <SettingsRow label="Default layout">
        <ToggleGroup
          type="single"
          value={defaults.view}
          onValueChange={(view) => {
            if (!view) return;
            updateDefaults({ view: view as "grid" | "list" });
            saved();
          }}
          aria-label="Default layout"
          className="inline-flex rounded-full border border-border bg-card p-1"
        >
          {(["grid", "list"] as const).map((value) => (
            <ToggleGroupItem
              key={value}
              value={value}
              className="h-9 rounded-full px-4 capitalize data-[state=on]:bg-signal-soft data-[state=on]:text-signal"
            >
              {value}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </SettingsRow>

      <SettingsRow label="Default themes" description="Pick none to see every theme.">
        <fieldset className="grid gap-2.5 sm:grid-cols-2">
          <legend className="sr-only">Default themes</legend>
          {HACKATHON_THEMES.map((theme) => (
            <label key={theme} className="flex cursor-pointer items-center gap-3 text-[14px]">
              <Checkbox
                checked={defaults.themes.includes(theme)}
                onCheckedChange={() => {
                  updateDefaults({
                    themes: defaults.themes.includes(theme)
                      ? defaults.themes.filter((t) => t !== theme)
                      : [...defaults.themes, theme],
                  });
                  saved();
                }}
              />
              {theme}
            </label>
          ))}
        </fieldset>
      </SettingsRow>
    </div>
  );
}
