import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import { searchOpportunities } from "@/lib/api";
import {
  dueReminders,
  notificationSupport,
  readSent,
  reminderText,
  showNotification,
  writeSent,
} from "@/lib/notifications";
import { usePreferences } from "@/lib/preferences-store";
import { useSaved } from "@/lib/saved-store";

const CHECK_EVERY_MS = 60 * 60_000;

/** Fires deadline notifications for saved hackathons while any app page is open. */
export function useDeadlineReminders() {
  const { prefs } = usePreferences();
  const { savedIds, alertOffsets } = useSaved();
  const enabled = prefs.deadlineAlerts && savedIds.length > 0;

  // Same query key as Explore, so this shares its cached copy of the index.
  const events = useQuery({
    queryKey: ["opportunities", "all"],
    queryFn: () => searchOpportunities({ perPage: 2000 }),
    staleTime: 5 * 60_000,
    enabled,
  });

  useEffect(() => {
    const list = events.data?.results;
    if (!enabled || !list) return;

    const check = () => {
      if (notificationSupport() !== "granted") return;
      const sent = readSent();
      for (const due of dueReminders(list, savedIds, alertOffsets, sent)) {
        const shown = showNotification(due.event.name, {
          body: `${reminderText(due.days)} · ${due.event.organizer}`,
          tag: due.key,
          url: `/event/${encodeURIComponent(due.event.id)}`,
        });
        if (shown) due.covers.forEach((key) => sent.add(key));
      }
      writeSent(sent);
    };

    check();
    const id = window.setInterval(check, CHECK_EVERY_MS);
    return () => window.clearInterval(id);
  }, [enabled, events.data, savedIds, alertOffsets]);
}
