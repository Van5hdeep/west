import { useCallback } from "react";
import { toast } from "sonner";

import { useUserLocation } from "@/lib/location-store";
import { requestNotificationPermission } from "@/lib/notifications";
import { markOnboarded } from "@/lib/onboarding";
import { usePreferences } from "@/lib/preferences-store";

export type PermissionChoices = { location: boolean; alerts: boolean };

/**
 * Asks the browser for what the person switched on (location, notifications) and turns on the
 * matching WEST settings. Call it straight from a click: browsers only show these prompts then.
 * It also marks the permissions step as done, so /welcome does not ask again.
 */
export function useApplyPermissions() {
  const { request } = useUserLocation();
  const { update, updateDefaults } = usePreferences();

  return useCallback(
    async ({ location, alerts }: PermissionChoices) => {
      // Notifications first: browsers only show that prompt straight after a click.
      if (alerts) {
        const permission = await requestNotificationPermission();
        if (permission === "granted") update({ deadlineAlerts: true });
        else if (permission === "denied") {
          toast("Notifications are blocked", {
            description: "You can allow them later from your browser's site settings.",
          });
        }
      }
      if (location) {
        const place = await request();
        if (place) updateDefaults({ region: "Nearby" });
        else {
          toast("Couldn't get your location", {
            description: "Showing every hackathon instead. Try again from Settings → Preferences.",
          });
        }
      }
      markOnboarded(location || alerts ? "done" : "skipped");
    },
    [request, update, updateDefaults],
  );
}
