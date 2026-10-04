import { Monitor, Moon, Sun } from "lucide-react";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  usePreferences,
  type Density,
  type MotionPref,
  type TextSize,
} from "@/lib/preferences-store";
import { useTheme, type ThemePreference } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { SettingsRow, useSavedToast } from "./SettingsRow";

const THEMES: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: "night", label: "Night", icon: Moon },
  { value: "day", label: "Day", icon: Sun },
  { value: "system", label: "System", icon: Monitor },
];

function ThemePreview({ mode }: { mode: ThemePreference }) {
  // A tiny mock of the app in each theme; "system" is split down the middle.
  const night =
    "bg-[oklch(0.14_0.012_160)] [--line:oklch(0.3_0.015_160)] [--fg:oklch(0.96_0.01_150)]";
  const day = "bg-[oklch(0.985_0.004_95)] [--line:oklch(0.9_0.006_95)] [--fg:oklch(0.21_0.02_160)]";
  const pane = (cls: string) => (
    <div className={cn("flex h-full flex-1 flex-col gap-1.5 p-2", cls)}>
      <div className="h-1.5 w-8 rounded-full bg-[var(--fg)] opacity-80" />
      <div className="h-6 rounded-md border border-[var(--line)]" />
      <div className="h-1.5 w-5 rounded-full bg-[oklch(0.6_0.17_145)]" />
    </div>
  );
  return (
    <div
      aria-hidden="true"
      className="flex h-[74px] w-full overflow-hidden rounded-lg border border-border"
    >
      {mode === "system" ? (
        <>
          {pane(night)}
          {pane(day)}
        </>
      ) : (
        pane(mode === "night" ? night : day)
      )}
    </div>
  );
}

export function AppearanceTab() {
  const { preference, setPreference } = useTheme();
  const { prefs, update } = usePreferences();
  const saved = useSavedToast();

  return (
    <div>
      <SettingsRow label="Theme" description="Choose how WEST looks on this device.">
        <RadioGroup
          value={preference}
          onValueChange={(value) => {
            setPreference(value as ThemePreference);
            saved();
          }}
          aria-label="Theme"
          className="grid-cols-3 gap-3 sm:max-w-[520px]"
        >
          {THEMES.map(({ value, label, icon: Icon }) => (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer flex-col gap-2 rounded-lg border bg-card p-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal",
                preference === value
                  ? "border-signal bg-signal-soft"
                  : "border-border hover:border-signal/40",
              )}
            >
              <ThemePreview mode={value} />
              <span className="flex items-center gap-2 text-[14px] font-medium">
                <RadioGroupItem value={value} className="sr-only" />
                <Icon className="size-4 text-muted-foreground" />
                {label}
              </span>
            </label>
          ))}
        </RadioGroup>
      </SettingsRow>

      <SettingsRow label="Density" description="Compact fits more hackathons on screen.">
        <ToggleGroup
          type="single"
          value={prefs.density}
          onValueChange={(value) => {
            if (!value) return;
            update({ density: value as Density });
            saved();
          }}
          aria-label="Density"
          className="inline-flex rounded-full border border-border bg-card p-1"
        >
          {(["comfortable", "compact"] as const).map((value) => (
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

      <SettingsRow
        label="Text size"
        description="Scales the app interface; the landing page keeps its size."
      >
        <ToggleGroup
          type="single"
          value={prefs.textSize}
          onValueChange={(value) => {
            if (!value) return;
            update({ textSize: value as TextSize });
            saved();
          }}
          aria-label="Text size"
          className="inline-flex rounded-full border border-border bg-card p-1"
        >
          <ToggleGroupItem
            value="default"
            className="h-9 rounded-full px-4 data-[state=on]:bg-signal-soft data-[state=on]:text-signal"
          >
            Default
          </ToggleGroupItem>
          <ToggleGroupItem
            value="large"
            className="h-9 rounded-full px-4 data-[state=on]:bg-signal-soft data-[state=on]:text-signal"
          >
            Large
          </ToggleGroupItem>
        </ToggleGroup>
      </SettingsRow>

      <SettingsRow
        label="Reduce motion"
        description="Stops autoplay, parallax and the spinning globe. “Follow system” uses your device setting."
      >
        <RadioGroup
          value={prefs.motion}
          onValueChange={(value) => {
            update({ motion: value as MotionPref });
            saved();
          }}
          aria-label="Reduce motion"
          className="gap-2"
        >
          {(
            [
              ["system", "Follow system"],
              ["reduce", "Always reduce"],
              ["allow", "Allow motion"],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="flex cursor-pointer items-center gap-2.5 text-[14px]">
              <RadioGroupItem value={value} />
              {label}
            </label>
          ))}
        </RadioGroup>
      </SettingsRow>

      <SettingsRow
        label="Landing animation"
        description="Turn off to skip the globe and scroll story when you visit the home page."
        htmlFor="landing-animation"
      >
        <Switch
          id="landing-animation"
          checked={prefs.landingAnimation}
          onCheckedChange={(checked) => {
            update({ landingAnimation: checked });
            saved();
          }}
        />
      </SettingsRow>
    </div>
  );
}
