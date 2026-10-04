import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { useSaved } from "@/lib/saved-store";

import { SettingsRow, SoonPill, useSavedToast } from "./SettingsRow";

const OFFSETS = [14, 7, 3, 1];

export function NotificationsTab() {
  const { alertOffsets, toggleAlertOffset } = useSaved();
  const saved = useSavedToast();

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
        label={"Browser notifications"}
        description="Needs a server that can send them, which WEST does not have yet."
      >
        <div className="flex items-center gap-3 opacity-60">
          <Switch disabled aria-label="Browser notifications" />
          <SoonPill />
        </div>
      </SettingsRow>

      <SettingsRow
        label="Email digests"
        description="A weekly list of what closes next. Needs accounts."
      >
        <div className="flex items-center gap-3 opacity-60">
          <Switch disabled aria-label="Email digests" />
          <SoonPill />
        </div>
      </SettingsRow>
    </div>
  );
}
