import { BellRing, MapPin } from "lucide-react";
import { useId, type ReactNode } from "react";

import type { PermissionChoices } from "@/components/onboarding/use-apply-permissions";
import { Switch } from "@/components/ui/switch";
import { NEARBY_KM } from "@/lib/geo";

function Row({
  icon,
  title,
  note,
  checked,
  onChange,
  disabled,
}: {
  icon: ReactNode;
  title: string;
  note: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean | undefined;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-3 rounded-[14px] border border-white/10 bg-white/[0.04] px-3 py-2.5 transition-colors hover:border-signal/30"
    >
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-signal-soft text-signal [&_svg]:size-4">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-medium leading-tight">{title}</span>
        <span className="block text-[12px] leading-snug text-white/60">{note}</span>
      </span>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
        aria-label={title}
        className="shrink-0"
      />
    </label>
  );
}

/**
 * The two optional permissions, on by default, shown with the sign-in form. They are asked for
 * when the person continues (a click), so the browser's own prompts appear at the right moment.
 */
export function PermissionToggles({
  value,
  onChange,
  disabled,
}: {
  value: PermissionChoices;
  onChange: (next: PermissionChoices) => void;
  disabled?: boolean | undefined;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-eyebrow mb-1 text-white/50">Make WEST yours · optional</legend>
      <Row
        icon={<MapPin />}
        title="Hackathons near you"
        note={`In-person events within ${NEARBY_KM} km. Stays in this browser.`}
        checked={value.location}
        onChange={(location) => onChange({ ...value, location })}
        disabled={disabled}
      />
      <Row
        icon={<BellRing />}
        title="Deadline reminders"
        note="A notification before a saved hackathon closes, while WEST is open."
        checked={value.alerts}
        onChange={(alerts) => onChange({ ...value, alerts })}
        disabled={disabled}
      />
    </fieldset>
  );
}
