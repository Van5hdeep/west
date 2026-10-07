import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { resolveNext } from "@/lib/auth-redirect";

import {
  useApplyPermissions,
  type PermissionChoices,
} from "@/components/onboarding/use-apply-permissions";

import { AuthHeading } from "./AuthHeading";
import { CheckInbox } from "./CheckInbox";
import { EmailAuthForm } from "./EmailAuthForm";
import { GoogleButton } from "./GoogleButton";
import { ModeSwitch, type AuthMode } from "./ModeSwitch";
import { PermissionToggles } from "./PermissionToggles";
import { useAuthStage } from "./use-auth-stage";

const COPY: Record<AuthMode, { title: string; sub: string }> = {
  signin: {
    title: "Welcome back.",
    sub: "Sign in to pick up your saved hackathons anywhere.",
  },
  signup: {
    title: "Join WEST.",
    sub: "Save, star and get reminded, on every device. Free.",
  },
};

/**
 * The persistent part of /login and /signup. Both routes render this same instance (the layout
 * decides), so switching modes animates the card instead of remounting the form.
 */
export function SignInUpPanel({
  mode,
  redirect,
}: {
  mode: AuthMode;
  redirect: string | undefined;
}) {
  const stage = useAuthStage();
  const [sent, setSent] = useState<{ email: string; existing: boolean } | null>(null);
  const [googleError, setGoogleError] = useState("");
  const [formBusy, setFormBusy] = useState(false);
  const [perms, setPerms] = useState<PermissionChoices>({ location: true, alerts: true });
  const applyPermissions = useApplyPermissions();
  const beforeAuth = () => applyPermissions(perms);
  const focusEmail = useRef<(() => void) | null>(null);

  useEffect(() => {
    setGoogleError("");
  }, [mode]);

  if (sent) {
    return (
      <CheckInbox
        email={sent.email}
        kind="signup"
        existing={sent.existing}
        onBack={() => {
          setSent(null);
          setTimeout(() => focusEmail.current?.(), 50);
        }}
        footer={
          <Link
            to="/login"
            search={{ redirect }}
            className="font-medium text-signal underline-offset-4 hover:underline"
          >
            Already have an account? Sign in
          </Link>
        }
      />
    );
  }

  const copy = COPY[mode];
  return (
    <div className="flex flex-col gap-5">
      <ModeSwitch mode={mode} redirect={redirect} />
      <AuthHeading id={mode} title={copy.title} sub={copy.sub} />

      <div className="flex flex-col gap-2">
        <GoogleButton
          next={() => resolveNext(redirect, window.location.origin)}
          beforeStart={beforeAuth}
          disabled={formBusy}
          onError={setGoogleError}
        />
        {googleError && (
          <p role="alert" className="text-center text-[13px] text-[oklch(0.78_0.16_25)]">
            {googleError}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-white/10" />
        <span className="text-eyebrow text-white/50">or with email</span>
        <span className="h-px flex-1 bg-white/10" />
      </div>

      <EmailAuthForm
        mode={mode}
        redirect={redirect}
        onSent={setSent}
        focusEmailRef={focusEmail}
        disabled={stage.busy && !formBusy}
        onBusyChange={setFormBusy}
        beforeAuth={beforeAuth}
      />

      <PermissionToggles value={perms} onChange={setPerms} disabled={stage.busy || formBusy} />

      <div className="flex flex-col items-center gap-3 pt-1 text-center">
        <p className="text-[12px] leading-relaxed text-white/50">
          By continuing you agree to how WEST handles data.{" "}
          <Link to="/privacy" className="underline underline-offset-4 hover:text-white/80">
            Privacy
          </Link>
        </p>
      </div>
    </div>
  );
}
