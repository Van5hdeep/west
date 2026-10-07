import { Check, Eye, EyeOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { forwardRef, useState } from "react";

import { cn } from "@/lib/utils";

import { AuthField, type AuthFieldProps } from "./AuthField";
import { passwordChecks } from "./auth-schemas";
import { useAuthStage } from "./use-auth-stage";

type PasswordFieldProps = Omit<AuthFieldProps, "type" | "trailing"> & {
  /** Sign-up: show the strength bar and the rule checklist once something is typed. */
  showRules?: boolean;
  /** Current value, needed for the rules. */
  value?: string;
};

const RULES = [
  { key: "length", label: "8+ characters" },
  { key: "letter", label: "a letter" },
  { key: "digit", label: "a number" },
] as const;

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField({ showRules, value = "", ...props }, ref) {
    const [show, setShow] = useState(false);
    const { staticMode } = useAuthStage();
    const checks = passwordChecks(value);
    const passed = RULES.filter((rule) => checks[rule.key]).length;

    return (
      <div>
        <AuthField
          ref={ref}
          type={show ? "text" : "password"}
          trailing={
            <button
              type="button"
              aria-pressed={show}
              aria-label="Show password"
              onClick={() => setShow((v) => !v)}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-white/60 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-signal"
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          }
          {...props}
        />
        <AnimatePresence initial={false}>
          {showRules && value && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: staticMode ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="pt-3" aria-live="polite">
                <div className="flex gap-1.5" aria-hidden="true">
                  {RULES.map((rule, i) => (
                    <span
                      key={rule.key}
                      className={cn(
                        "h-1 flex-1 rounded-full transition-colors duration-300",
                        i < passed ? "bg-signal" : "bg-white/12",
                      )}
                    />
                  ))}
                </div>
                <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
                  {RULES.map((rule) => {
                    const ok = checks[rule.key];
                    return (
                      <li
                        key={rule.key}
                        className={cn(
                          "flex items-center gap-1.5 text-[12px] transition-colors",
                          ok ? "text-signal" : "text-white/60",
                        )}
                      >
                        <motion.span
                          key={String(ok)}
                          initial={staticMode || !ok ? false : { scale: 0.4 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 500, damping: 18 }}
                          className="inline-flex size-3.5 items-center justify-center"
                        >
                          {ok ? (
                            <Check className="size-3.5" />
                          ) : (
                            <span className="size-1 rounded-full bg-current" />
                          )}
                        </motion.span>
                        {rule.label}
                        <span className="sr-only">{ok ? " done" : " needed"}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  },
);
