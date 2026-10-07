import { toast } from "sonner";

import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/lib/auth-store";

/** Opt-in for the weekly "what closes next" email. Stored on the account; sending comes later. */
export function EmailDigestSwitch({ label = "Email digests" }: { label?: string }) {
  const { profile, updateProfile } = useAuth();
  const on = profile?.email_digest ?? false;

  return (
    <Switch
      aria-label={label}
      checked={on}
      disabled={!profile}
      onCheckedChange={(next) => {
        void updateProfile({ email_digest: next }).then((result) => {
          if (result.ok) toast(next ? "Weekly digest turned on" : "Weekly digest turned off");
          else toast.error(result.message);
        });
      }}
    />
  );
}
