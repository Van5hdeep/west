import { useEffect, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  notificationSupport,
  requestNotificationPermission,
  type NotificationSupport,
} from "@/lib/notifications";
import { Link } from "@tanstack/react-router";

import { useAuth } from "@/lib/auth-store";
import { usePreferences } from "@/lib/preferences-store";
import { useSaved } from "@/lib/saved-store";

import { EmailDigestSwitch } from "./EmailDigestSwitch";
import { SettingsRow, SoonPill, useSavedToast } from "./SettingsRow";

const OFFSETS = [14, 7, 3, 1];

export function NotificationsTab() {
  const { alertOffsets, toggleAlertOffset } = useSaved();
  const saved = useSavedToast();
  const { status } = useAuth();
  const { prefs, update } = usePreferences();
  const [permission, setPermission] = useState<NotificationSupport>("default");
  useEffect(() => setPermission(notificationSupport()), []);

  const alertsOn = prefs.deadlineAlerts && permission === "granted";
  const toggleAlerts = async (on: boolean) => {
    if (on && permission !== "granted") {
      const next = await requestNotificationPermission();
      setPermission(next);
      if (next !== "granted") return;
    }
    update({ deadlineAlerts: on });
    saved();
  };

  return (
    <div>
      <SettingsRow
        label="Deadline reminders"
        description="Added as alarms to calendar files you download, so your calendar app reminds you before registration closes."
      >
        <fieldset className="space-y-2.5">
          <legend className="sr-only">Remind me before the deadline</legend>
          {OFFSETS.map((days) => (
            <label key={days} className="flex cursor-pointer items-center gap-3 text-[14px]">
              <Checkbox
                checked={alertOffsets.includes(days)}
                onCheckedChange={() => {
                  toggleAlertOffset(days);
                  saved();
                }}
              />
              {days === 1 ? "1 day before" : `${days} days before`}
            </label>
          ))}
        </fieldset>
      </SettingsRow>

      <SettingsRow
        label="Browser notifications"
        description="A notification at the reminder times above for hackathons you saved. Sent while WEST is open in a tab; there is no push server yet."
      >
        <div className="space-y-2">
          <Switch
            checked={alertsOn}
            onCheckedChange={(on) => void toggleAlerts(on)}
            disabled={permission === "unsupported" || permission === "denied"}
            aria-label="Browser notifications"
          />
          {permission === "denied" && (
            <p className="text-[12px] text-warn">
              Notifications are blocked for this site. Allow them in your browser's site settings.
            </p>
          )}
          {permission === "unsupported" && (
            <p className="text-[12px] text-muted-foreground">
              This browser doesn't support web notifications.
            </p>
          )}
        </div>
      </SettingsRow>

      <SettingsRow
        label="Email digests"
        description="A weekly list of what closes next. We will start sending these soon; this saves your choice."
      >
        {status === "signed-in" ? (
          <EmailDigestSwitch />
        ) : status === "guest" ? (
          <p className="text-[14px] text-muted-foreground">
            Needs an account.{" "}
            <Link
              to="/login"
              search={{ redirect: "/settings?tab=notifications" }}
              className="text-signal underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        ) : (
          <div className="flex items-center gap-3 opacity-60">
            <Switch disabled aria-label="Email digests" />
            <SoonPill />
          </div>
        )}
      </SettingsRow>
    </div>
  );
}
