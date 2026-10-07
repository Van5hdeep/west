import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { ProblemCard, VerifyingCard } from "@/components/auth/AuthStatus";
import { useAuthStage } from "@/components/auth/use-auth-stage";
import { Button } from "@/components/ui/button";
import { resolveNext } from "@/lib/auth-redirect";
import { useAuth } from "@/lib/auth-store";

/** Where Google sends the person back to. The Supabase client exchanges the `code` by itself. */
export const Route = createFileRoute("/_auth/auth/callback")({
  validateSearch: z.object({
    error: z.string().optional().catch(undefined),
    error_description: z.string().optional().catch(undefined),
  }),
  head: () => ({
    meta: [{ title: "Signing you in — WEST" }, { name: "robots", content: "noindex" }],
  }),
  component: CallbackPage,
});

function hashError(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return new URLSearchParams(window.location.hash.replace(/^#/, "")).get("error") ?? undefined;
}

function friendlyError(raw: string): string {
  return /access_denied/i.test(raw)
    ? "Google sign-in was cancelled. You can try again whenever you like."
    : "We couldn't finish signing you in with Google. Please try again.";
}

function CallbackPage() {
  const { error, error_description, redirect } = Route.useSearch();
  const { status, displayName } = useAuth();
  const stage = useAuthStage();
  const navigate = useNavigate();
  const [problem, setProblem] = useState<string | null>(null);
  const handled = useRef(false);
  const stageRef = useRef(stage);
  stageRef.current = stage;
  const nameRef = useRef(displayName);
  nameRef.current = displayName;

  useEffect(() => {
    stageRef.current.warp();
  }, []);

  useEffect(() => {
    if (handled.current) return;
    const raw = error_description ?? error ?? hashError();
    if (raw) {
      handled.current = true;
      stageRef.current.settle();
      setProblem(friendlyError(raw));
      return;
    }
    if (status === "signed-in") {
      handled.current = true;
      void (async () => {
        await stageRef.current.liftOff();
        toast(`Signed in as ${nameRef.current}`);
        const target = new URLSearchParams(window.location.search).get("redirect");
        void navigate({
          href: resolveNext(target ?? redirect, window.location.origin),
          replace: true,
        });
      })();
      return;
    }
    if (status === "guest" || status === "disabled") {
      // Give the automatic code exchange a moment before calling it a failure.
      const timer = setTimeout(() => {
        handled.current = true;
        stageRef.current.settle();
        setProblem("Sign-in didn't complete. Please try again.");
      }, 800);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [status, error, error_description, redirect, navigate]);

  if (problem) {
    return (
      <ProblemCard title="Sign-in didn't complete" body={problem}>
        <Button asChild size="lg" className="h-12 w-full">
          <Link to="/login">Back to sign in</Link>
        </Button>
      </ProblemCard>
    );
  }
  return <VerifyingCard title="Signing you in…" />;
}
