import { SORT_OPTIONS, type SortOption } from "@/data/opportunities";
import { HACKATHON_THEMES, LOCATION_SCOPES } from "@/lib/event-facets";
import { PREFS_KEY } from "@/lib/storage-keys";

export { PREFS_KEY };
const VERSION = 1;

export type Density = "comfortable" | "compact";
export type TextSize = "default" | "large";
/** "system" follows the OS, "reduce" always reduces, "allow" ignores the OS preference. */
export type MotionPref = "system" | "reduce" | "allow";
export type RegionDefault = "Any" | (typeof LOCATION_SCOPES)[number];

export type Prefs = {
  version: typeof VERSION;
  density: Density;
  textSize: TextSize;
  motion: MotionPref;
  landingAnimation: boolean;
  /** Browser notifications before saved hackathons close (needs notification permission). */
  deadlineAlerts: boolean;
  defaults: {
    region: RegionDefault;
    sort: SortOption;
    themes: string[];
    view: "grid" | "list";
  };
};

export const DEFAULT_PREFS: Prefs = {
  version: VERSION,
  density: "comfortable",
  textSize: "default",
  motion: "system",
  landingAnimation: true,
  deadlineAlerts: false,
  defaults: { region: "Any", sort: "Closing Soon", themes: [], view: "grid" },
};

const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;

/**
 * Reads whatever is in storage and returns a complete, valid preferences object: unknown or
 * invalid values fall back to the defaults, and a missing version (older data) is accepted.
 */
export function parsePrefs(raw: unknown): Prefs {
  const input = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const defaults =
    input["defaults"] && typeof input["defaults"] === "object"
      ? (input["defaults"] as Record<string, unknown>)
      : {};
  const themes = Array.isArray(defaults["themes"])
    ? [
        ...new Set(
          defaults["themes"].filter((t): t is string =>
            (HACKATHON_THEMES as readonly string[]).includes(t as string),
          ),
        ),
      ]
    : [];

  return {
    version: VERSION,
    density: pick(input["density"], ["comfortable", "compact"], DEFAULT_PREFS.density),
    textSize: pick(input["textSize"], ["default", "large"], DEFAULT_PREFS.textSize),
    motion: pick(input["motion"], ["system", "reduce", "allow"], DEFAULT_PREFS.motion),
    landingAnimation:
      typeof input["landingAnimation"] === "boolean"
        ? input["landingAnimation"]
        : DEFAULT_PREFS.landingAnimation,
    deadlineAlerts:
      typeof input["deadlineAlerts"] === "boolean"
        ? input["deadlineAlerts"]
        : DEFAULT_PREFS.deadlineAlerts,
    defaults: {
      region: pick(defaults["region"], ["Any", ...LOCATION_SCOPES], "Any"),
      sort: pick(defaults["sort"], SORT_OPTIONS, DEFAULT_PREFS.defaults.sort),
      themes,
      view: pick(defaults["view"], ["grid", "list"], "grid"),
    },
  };
}

/** The values the pre-paint script and the provider put on <html>. */
export function htmlAttributes(prefs: Prefs) {
  return {
    density: prefs.density,
    text: prefs.textSize,
    motion: prefs.motion === "system" ? null : prefs.motion,
  };
}
