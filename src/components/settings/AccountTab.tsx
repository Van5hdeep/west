import { Lock } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

const PLANNED = [
  "Sign in and keep your saved hackathons across devices",
  "Email digests of what closes this week",
  "Team finder and community profiles",
];

/** Everything here needs accounts, which WEST does not have yet. */
export function AccountTab() {
  return (
    <div className="max-w-[640px] rounded-lg border border-border bg-card p-6">
      <span className="inline-flex size-11 items-center justify-center rounded-full bg-iris-2/20 text-foreground">
        <Lock className="size-5" />
      </span>
      <h2 className="mt-4 font-display text-[22px] font-normal tracking-[-0.02em]">
        Accounts are on their way
      </h2>
      <p className="mt-2 text-[14px] text-muted-foreground">
        WEST works without signing in, so there is nothing to set up here yet. Planned:
      </p>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] text-muted-foreground">
        {PLANNED.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div aria-hidden="true" className="mt-6 space-y-3 opacity-50">
        <Input disabled placeholder="Email address" tabIndex={-1} />
        <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3 text-[14px]">
          Sync saved hackathons
          <Switch disabled tabIndex={-1} />
        </div>
      </div>
    </div>
  );
}
