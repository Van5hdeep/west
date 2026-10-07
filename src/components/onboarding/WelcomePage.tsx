import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BellRing, LoaderCircle, MapPin } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { WestWordmark } from "@/components/brand/WestWordmark";
import { StarField } from "@/components/landing/StarField";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { NEARBY_KM } from "@/lib/geo";
import { markOnboarded } from "@/lib/onboarding";

import { useApplyPermissions } from "./use-apply-permissions";

type PermissionCardProps = {
  icon: ReactNode;
  title: string;
  body: string;
  note: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

function PermissionCard({
  icon,
  title,
  body,
  note,
  checked,
  onCheckedChange,
}: PermissionCardProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="glass !bg-[oklch(0.14_0.012_160/0.72)] flex cursor-pointer gap-4 rounded-2xl p-5 text-left transition-colors hover:border-signal/30 sm:p-6"
    >
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-signal-soft text-signal [&_svg]:size-5">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-[16px] font-semibold text-foreground">{title}</span>
          <span className="text-eyebrow rounded-full border border-signal/30 bg-signal-soft px-2 py-0.5 text-[10px] text-signal">
            Recommended
          </span>
        </span>
        <span className="mt-1.5 block text-[14px] leading-relaxed text-muted-foreground">
          {body}
        </span>
        <span className="mt-2 block text-[12px] text-muted-foreground/80">{note}</span>
      </span>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label={title}
        className="mt-1 shrink-0"
      />
    </label>
  );
}

/** Shown once before Explore: asks for location and notifications, both on by default. */
export function WelcomePage({ redirect }: { redirect: string }) {
  const navigate = useNavigate();
  const applyPermissions = useApplyPermissions();
  const [wantLocation, setWantLocation] = useState(true);
  const [wantAlerts, setWantAlerts] = useState(true);
  const [busy, setBusy] = useState(false);

  const go = () => void navigate({ href: redirect, replace: true });

  const skip = () => {
    markOnboarded("skipped");
    go();
  };

  const allow = async () => {
    setBusy(true);
    await applyPermissions({ location: wantLocation, alerts: wantAlerts });
    setBusy(false);
    go();
  };

  const nothingChosen = !wantLocation && !wantAlerts;

  return (
    <div className="dark relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[oklch(0.08_0.01_160)] text-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <StarField orbits={false} />
        <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_120%,oklch(0.20_0.04_150)_0%,transparent_65%)]" />
      </div>

      <header className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center px-4 sm:px-8">
        <Link to="/" aria-label="WEST home" className="text-white">
          <WestWordmark className="w-24" />
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col justify-center px-4 py-10 sm:px-0">
        <p className="text-eyebrow text-signal">Before you start</p>
        <h1 className="mt-3 font-display text-[clamp(28px,5vw,44px)] font-normal leading-[1.08] tracking-[-0.03em]">
          Make WEST yours.
        </h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
          Two quick permissions make the list fit you. Both are optional and can be changed in
          Settings.
        </p>

        <div className="mt-8 space-y-3">
          <PermissionCard
            icon={<MapPin />}
            title="Hackathons near you"
            body={`Open Explore on in-person hackathons within ${NEARBY_KM} km, and see what's hottest nearby.`}
            note="Your location stays in this browser. It is never stored on a server."
            checked={wantLocation}
            onCheckedChange={setWantLocation}
          />
          <PermissionCard
            icon={<BellRing />}
            title="Deadline reminders"
            body="Get a notification before a hackathon you saved stops taking registrations."
            note="Sent while WEST is open in a tab. Calendar files you download keep their own alarms."
            checked={wantAlerts}
            onCheckedChange={setWantAlerts}
          />
        </div>

        <div className="mt-8 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="ghost" size="lg" onClick={skip} disabled={busy}>
            Skip for now
          </Button>
          <Button
            size="lg"
            onClick={nothingChosen ? skip : () => void allow()}
            disabled={busy}
            trailingIcon={busy ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
          >
            {busy ? "Setting up…" : nothingChosen ? "Continue" : "Allow and continue"}
          </Button>
        </div>
      </main>
    </div>
  );
}
