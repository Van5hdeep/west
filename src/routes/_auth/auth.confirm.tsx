import type { EmailOtpType } from "@supabase/supabase-js";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { ProblemCard, VerifyingCard } from "@/components/auth/AuthStatus";
import { useAuthStage } from "@/components/auth/use-auth-stage";
import { Button } from "@/components/ui/button";
import { getSupabase } from "@/integrations/supabase/client";
import { resolveNext, takeRememberedNext } from "@/lib/auth-redirect";

/** Landing page of the links in WEST's emails: confirm signup, recovery, email change. */
export const Route = createFileRoute("/_auth/auth/confirm")({
  validateSearch: z.object({
    token_hash: z.string().optional().catch(undefined),
    type: z.string().optional().catch(undefined),
  }),
  head: () => ({
    meta: [{ title: "Confirming your email — WEST" }, { name: "robots", content: "noindex" }],
  }),
  component: ConfirmPage,
});

const TYPES: EmailOtpType[] = ["email", "signup", "recovery", "email_change"];

// A token works once, and React StrictMode runs effects twice in development.
const inflight = new Map<string, Promise<{ ok: boolean }>>();

function verifyOnce(tokenHash: string, type: EmailOtpType): Promise<{ ok: boolean }> {
  let promise = inflight.get(tokenHash);
  if (!promise) {
    const supabase = getSupabase();
    promise = supabase
      ? supabase.auth
          .verifyOtp({ token_hash: tokenHash, type })
          .then(({ error }) => ({ ok: !error }))
      : Promise.resolve({ ok: false });
    inflight.set(tokenHash, promise);
  }
  return promise;
}

function ConfirmPage() {
  const { token_hash: tokenHash, type } = Route.useSearch();
  const stage = useAuthStage();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(false);
  const handled = useRef(false);
  const stageRef = useRef(stage);
  stageRef.current = stage;

  const recovery = type === "recovery";

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;
    const otpType = TYPES.find((t) => t === type);
    if (!tokenHash || !otpType) {
      setProblem(true);
      return;
    }
    stageRef.current.warp();
    void verifyOnce(tokenHash, otpType).then(async ({ ok }) => {
      if (!ok) {
        stageRef.current.settle();
        stageRef.current.shake();
        setProblem(true);
        return;
      }
      if (otpType === "recovery") {
        stageRef.current.settle();
        void navigate({ to: "/reset-password", replace: true });
        return;
      }
      if (otpType === "email_change") {
        stageRef.current.settle();
        toast("Email updated");
        void navigate({ to: "/settings", search: { tab: "account" }, replace: true });
        return;
      }
      await stageRef.current.liftOff();
      toast("Email confirmed. Welcome to WEST.");
      void navigate({
        href: resolveNext(takeRememberedNext(), window.location.origin),
        replace: true,
      });
    });
  }, [tokenHash, type, navigate]);

  if (problem) {
    return (
      <ProblemCard
        title="This link has expired"
        body="It may have been used already, or opened too long after we sent it. Request a fresh one and try again."
      >
        {recovery && (
          <Button asChild size="lg" className="h-12 w-full">
            <Link to="/forgot-password">Send a new link</Link>
          </Button>
        )}
        <Button asChild size="lg" variant={recovery ? "ghost" : "default"} className="h-12 w-full">
          <Link to="/login">Back to sign in</Link>
        </Button>
      </ProblemCard>
    );
  }
  return <VerifyingCard title="Confirming your email…" />;
}
