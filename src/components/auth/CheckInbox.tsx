import { ExternalLink, MailCheck, RotateCw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-store";

import { OrbitIllustration } from "./OrbitIllustration";
import { webmailFor } from "./webmail";

const COOLDOWN = 60;
const RING = 2 * Math.PI * 9;

type CheckInboxProps = {
  email: string;
  kind: "signup" | "recovery";
  /** Sign-up for an address that already has an account: lead with "Sign in". */
  existing?: boolean;
  /** Back to the form with the email field focused. */
  onBack: () => void;
  footer?: ReactNode;
};

/** "We sent a link": envelope on an orbit, webmail shortcut, resend with a cooldown ring. */
export function CheckInbox({ email, kind, existing, onBack, footer }: CheckInboxProps) {
  const { resendConfirmation, sendPasswordReset } = useAuth();
  const [seconds, setSeconds] = useState(COOLDOWN);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const webmail = webmailFor(email);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  const resend = async () => {
    setError("");
    setNote("");
    setSeconds(COOLDOWN);
    const result = await (kind === "signup" ? resendConfirmation(email) : sendPasswordReset(email));
    if (result.ok) setNote(`Email sent again to ${email}.`);
    else {
      setError(result.message);
      setSeconds(0);
    }
  };

  const body =
    kind === "signup"
      ? existing
        ? `If ${email} isn't registered yet, we sent a link to confirm it. If it already has an account, just sign in.`
        : `We sent a link to ${email}. Open it on any device to finish creating your account.`
      : `If an account exists for ${email}, we sent a link to choose a new password.`;

  return (
    <div className="text-center">
      <OrbitIllustration />
      <h1 className="mt-2 font-display text-[26px] font-normal leading-[1.1] tracking-[-0.03em]">
        Check your inbox
      </h1>
      <p className="mx-auto mt-3 max-w-[34ch] text-[14px] leading-relaxed text-muted-foreground">
        {body}
      </p>

      <div className="mt-6 flex flex-col gap-3">
        {webmail && (
          <Button asChild size="lg" className="h-12 w-full" trailingIcon={<ExternalLink />}>
            <a href={webmail.url} target="_blank" rel="noreferrer">
              Open {webmail.name}
            </a>
          </Button>
        )}
        <Button
          type="button"
          size="lg"
          variant="secondary"
          className="h-12 w-full !bg-white/[0.06] !text-foreground"
          disabled={seconds > 0}
          onClick={() => void resend()}
        >
          <span className="relative inline-flex size-5 items-center justify-center">
            <svg viewBox="0 0 24 24" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.15"
                strokeWidth="2"
              />
              {seconds > 0 && (
                <circle
                  cx="12"
                  cy="12"
                  r="9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={RING}
                  strokeDashoffset={RING * (1 - seconds / COOLDOWN)}
                  className="text-signal transition-[stroke-dashoffset] duration-1000 ease-linear"
                />
              )}
            </svg>
            <RotateCw className="size-2.5" />
          </span>
          {seconds > 0 ? `Resend email in ${seconds}s` : "Resend email"}
        </Button>
      </div>

      <div aria-live="polite" className="mt-3 min-h-5 text-[13px]">
        {note && (
          <p className="flex items-center justify-center gap-1.5 text-signal">
            <MailCheck className="size-4" aria-hidden="true" />
            {note}
          </p>
        )}
        {error && <p className="text-[oklch(0.78_0.16_25)]">{error}</p>}
      </div>

      <div className="mt-2 flex flex-col items-center gap-2 text-[14px]">
        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer text-white/70 underline-offset-4 hover:text-white hover:underline"
        >
          Use a different email
        </button>
        {footer}
      </div>
    </div>
  );
}
