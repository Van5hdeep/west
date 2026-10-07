import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { z } from "zod";

import { AuthCard } from "@/components/auth/AuthCard";
import { AuthStage } from "@/components/auth/AuthStage";
import { SignInUpPanel } from "@/components/auth/SignInUpPanel";
import { useAuthStage } from "@/components/auth/use-auth-stage";
import { resolveNext } from "@/lib/auth-redirect";
import { useAuth } from "@/lib/auth-store";

/**
 * Pathless layout for every account screen. The globe, stars and card stay mounted while the
 * person moves between sign in, sign up and password recovery.
 */
export const Route = createFileRoute("/_auth")({
  validateSearch: z.object({ redirect: z.string().optional().catch(undefined) }),
  component: AuthLayout,
});

/** Pages that make no sense once signed in. */
const SIGNED_OUT_ONLY = ["/login", "/signup", "/forgot-password"];

function AuthLayout() {
  const { redirect } = Route.useSearch();
  return (
    <AuthStage>
      <AuthCard>
        <AuthContent redirect={redirect} />
      </AuthCard>
    </AuthStage>
  );
}

function AuthContent({ redirect }: { redirect: string | undefined }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { status } = useAuth();
  const stage = useAuthStage();
  const navigate = useNavigate();

  // Already signed in: go where the person was headed. Skipped mid-submit so the lift-off plays.
  useEffect(() => {
    if (status !== "signed-in" || stage.busy || stage.phase !== "idle") return;
    if (!SIGNED_OUT_ONLY.includes(pathname)) return;
    void navigate({ href: resolveNext(redirect, window.location.origin), replace: true });
  }, [status, stage.busy, stage.phase, pathname, redirect, navigate]);

  // /login and /signup share one persistent panel, so their route components render nothing.
  if (pathname === "/login" || pathname === "/signup") {
    return (
      <SignInUpPanel mode={pathname === "/signup" ? "signup" : "signin"} redirect={redirect} />
    );
  }
  return <Outlet />;
}
