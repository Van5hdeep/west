import { getSupabase, type WestSupabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { DEFAULT_PREFS, parsePrefs, type Prefs } from "@/lib/prefs-model";
import { PREFS_KEY, THEME_KEY } from "@/lib/storage-keys";
import type { ThemePreference } from "@/lib/theme";

import { DEFAULT_ALERTS, readSavedLocal } from "./local-cache";
import { planPrefsMerge, type PrefsSnapshot } from "./merge";
import { errorCode, fail, ok, type Result } from "./result";

const DEBOUNCE_MS = 800;

const isTheme = (value: unknown): value is ThemePreference =>
  value === "night" || value === "day" || value === "system";

/** This device's settings, read straight from storage (the stores persist on every change). */
export function readLocalPrefsSnapshot(): PrefsSnapshot {
  let theme: ThemePreference = "night";
  let prefs: Prefs = DEFAULT_PREFS;
  try {
    const storedTheme = localStorage.getItem(THEME_KEY);
    if (isTheme(storedTheme)) theme = storedTheme;
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) prefs = parsePrefs(JSON.parse(raw));
  } catch {
    /* storage unavailable: defaults */
  }
  return { theme, prefs, alertOffsets: readSavedLocal().alerts };
}

const inflight = new Map<string, Promise<Result<PrefsSnapshot>>>();

/**
 * Loads the account's settings and, if it never had any, uploads this device's. Theme,
 * preferences and reminder offsets all ask at about the same moment, so they share one request.
 */
export function syncPreferences(
  userId: string,
  local: () => PrefsSnapshot = readLocalPrefsSnapshot,
  client: WestSupabase | null = getSupabase(),
): Promise<Result<PrefsSnapshot>> {
  const existing = inflight.get(userId);
  if (existing) return existing;
  const promise = run(userId, local, client).finally(() => {
    setTimeout(() => inflight.delete(userId), 0);
  });
  inflight.set(userId, promise);
  return promise;
}

async function run(
  userId: string,
  local: () => PrefsSnapshot,
  client: WestSupabase | null,
): Promise<Result<PrefsSnapshot>> {
  if (!client) return fail("unavailable");
  const { data, error } = await client
    .from("user_preferences")
    .select("theme, prefs, alert_offsets")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return fail(errorCode(error));

  const stored = data?.prefs;
  const isEmpty = !stored || typeof stored !== "object" || Object.keys(stored).length === 0;
  const plan = planPrefsMerge(
    {
      theme: data?.theme ?? "night",
      prefs: parsePrefs(stored),
      alertOffsets: data?.alert_offsets ?? DEFAULT_ALERTS,
      isEmpty,
    },
    local(),
  );

  if (plan.upload) {
    const { error: uploadError } = await client.from("user_preferences").upsert(
      {
        user_id: userId,
        theme: plan.final.theme,
        prefs: plan.final.prefs as unknown as Json,
        alert_offsets: plan.final.alertOffsets,
      },
      { onConflict: "user_id" },
    );
    if (uploadError) return fail(errorCode(uploadError));
  }
  return ok(plan.final);
}

// ---- queued writes ---------------------------------------------------------------------

export type PrefsPatch = { theme?: ThemePreference; prefs?: Prefs; alert_offsets?: number[] };

let pending: { userId: string; patch: PrefsPatch } | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let pageHideBound = false;

/** Coalesces rapid changes (a slider, a few toggles) into one write 800 ms after the last. */
export function queuePreferences(userId: string, patch: PrefsPatch) {
  pending =
    pending && pending.userId === userId
      ? { userId, patch: { ...pending.patch, ...patch } }
      : { userId, patch };
  clearTimeout(timer);
  timer = setTimeout(() => void flushPreferences(), DEBOUNCE_MS);
  if (!pageHideBound && typeof window !== "undefined") {
    pageHideBound = true;
    window.addEventListener("pagehide", () => void flushPreferences());
  }
}

/** Writes anything queued right now. Failed writes stay queued and go out with the next change. */
export async function flushPreferences(client: WestSupabase | null = getSupabase()): Promise<void> {
  clearTimeout(timer);
  const job = pending;
  if (!job || !client) return;
  pending = null;
  const { patch } = job;
  const { error } = await client.from("user_preferences").upsert(
    {
      user_id: job.userId,
      ...(patch.theme ? { theme: patch.theme } : {}),
      ...(patch.prefs ? { prefs: patch.prefs as unknown as Json } : {}),
      ...(patch.alert_offsets ? { alert_offsets: patch.alert_offsets } : {}),
    },
    { onConflict: "user_id" },
  );
  if (error) {
    console.warn("[west] couldn't save settings, will retry:", errorCode(error));
    pending = pending ?? job;
  }
}

/** Drops anything queued (the person signed out or the account changed). */
export function discardQueuedPreferences() {
  clearTimeout(timer);
  pending = null;
}
