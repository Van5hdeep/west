import { useEffect } from "react";

import { useAuth } from "@/lib/auth-store";
import { useFocusRefresh } from "@/lib/use-focus-refresh";

import { clearSyncedLocal } from "./local-cache";
import { discardQueuedPreferences, flushPreferences } from "./preferences-remote";
import { RECENT_CHANGED, syncRecent } from "./recent-remote";

/**
 * Headless. Keeps what has no provider of its own in step with the account: the recently viewed
 * list (merged on sign-in, refreshed on focus) and the sign-out clean-up. Saved, preferences and
 * theme sync inside their own stores.
 */
export function UserDataSync() {
  const { status, user, onAuthChange, onBeforeSignOut } = useAuth();
  const uid = status === "signed-in" ? (user?.id ?? null) : null;

  useEffect(() => {
    if (uid) void syncRecent(uid);
  }, [uid]);

  useFocusRefresh(Boolean(uid), () => {
    if (uid) void syncRecent(uid);
  });

  // Settings changed in the last moment must reach the account before the session goes away.
  useEffect(() => onBeforeSignOut(() => flushPreferences()), [onBeforeSignOut]);

  useEffect(
    () =>
      onAuthChange((change) => {
        if (change !== "signed-out") return;
        discardQueuedPreferences();
        clearSyncedLocal();
        window.dispatchEvent(new Event(RECENT_CHANGED));
      }),
    [onAuthChange],
  );

  return null;
}
