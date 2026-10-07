import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

import { useAuthStage } from "./use-auth-stage";

export type AuthMode = "signin" | "signup";

/** Sign in / Create account, as two links with a pill that slides between them. */
export function ModeSwitch({ mode, redirect }: { mode: AuthMode; redirect?: string | undefined }) {
  const { staticMode } = useAuthStage();
  const items = [
    { id: "signin", to: "/login", label: "Sign in" },
    { id: "signup", to: "/signup", label: "Create account" },
  ] as const;

  return (
    <nav
      aria-label="Account"
      className="relative grid grid-cols-2 rounded-full border border-white/10 bg-white/[0.04] p-1"
    >
      {items.map((item) => {
        const active = item.id === mode;
        return (
          <Link
            key={item.id}
            to={item.to}
            search={{ redirect }}
            replace
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative z-10 flex h-10 items-center justify-center rounded-full text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
              active ? "text-foreground" : "text-white/60 hover:text-white",
            )}
          >
            {active && (
              <motion.span
                layoutId="auth-mode-pill"
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-full bg-white/12"
                transition={
                  staticMode ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }
                }
              />
            )}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
