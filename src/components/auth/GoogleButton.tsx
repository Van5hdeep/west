import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { useAuth } from "@/lib/auth-store";
import { cn } from "@/lib/utils";

import { GoogleG } from "./GoogleG";
import { useAuthStage } from "./use-auth-stage";

type GoogleButtonProps = {
  /** Resolves the post-login target at click time. */
  next: () => string;
  /** Runs first, from the click (e.g. asking for location and notification permission). */
  beforeStart?: () => Promise<void>;
  disabled?: boolean;
  onError: (message: string) => void;
  className?: string;
};

export function GoogleButton({
  next,
  beforeStart,
  disabled,
  onError,
  className,
}: GoogleButtonProps) {
  const { signInWithGoogle } = useAuth();
  const stage = useAuthStage();
  const [pending, setPending] = useState(false);

  // Coming back with the browser's Back button restores this page mid-request.
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setPending(false);
      stage.settle();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [stage]);

  const click = async () => {
    setPending(true);
    stage.warp();
    await beforeStart?.();
    const result = await signInWithGoogle(next());
    if (!result.ok) {
      setPending(false);
      stage.settle();
      stage.shake();
      onError(result.message);
    }
    // On success the browser is already on its way to Google.
  };

  return (
    <button
      type="button"
      onClick={() => void click()}
      disabled={disabled || pending}
      className={cn(
        "flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-white text-[15px] font-medium text-[oklch(0.2_0.01_160)] transition-[transform,box-shadow,opacity] duration-150 hover:-translate-y-px hover:shadow-[0_8px_30px_-8px_oklch(1_0_0/0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal active:translate-y-0 disabled:pointer-events-none disabled:opacity-60",
        className,
      )}
    >
      {pending ? <LoaderCircle className="size-5 animate-spin" /> : <GoogleG className="size-5" />}
      {pending ? "Opening Google…" : "Continue with Google"}
    </button>
  );
}
