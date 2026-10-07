import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, CircleAlert, LoaderCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ChangeEvent, type FocusEvent } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-store";
import { resolveNext } from "@/lib/auth-redirect";

import { AuthField } from "./AuthField";
import { signInSchema, signUpSchema } from "./auth-schemas";
import { zodFormResolver } from "./form-resolver";
import type { AuthMode } from "./ModeSwitch";
import { PasswordField } from "./PasswordField";
import { useAuthStage } from "./use-auth-stage";

type FormValues = { name: string; email: string; password: string };

type EmailAuthFormProps = {
  mode: AuthMode;
  redirect: string | undefined;
  /** Sign-up needs email confirmation (or the address already exists). */
  onSent: (info: { email: string; existing: boolean }) => void;
  /** Lets the panel put focus back on the email field ("Use a different email"). */
  focusEmailRef?: React.MutableRefObject<(() => void) | null>;
  /** Parent can disable the whole form while Google is opening. */
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  /** Runs first, from the submit click (e.g. asking for location and notification permission). */
  beforeAuth?: () => Promise<void>;
};

/** Sign-in and sign-up share one form so typed values survive the switch. */
export function EmailAuthForm({
  mode,
  redirect,
  onSent,
  focusEmailRef,
  disabled,
  onBusyChange,
  beforeAuth,
}: EmailAuthFormProps) {
  const { signInWithPassword, signUpWithPassword, resendConfirmation } = useAuth();
  const stage = useAuthStage();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [banner, setBanner] = useState<{ message: string; code?: string | undefined } | null>(null);
  const [resent, setResent] = useState(false);

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const resolver = zodFormResolver<FormValues>(() =>
    modeRef.current === "signup" ? signUpSchema : signInSchema,
  );

  const {
    register,
    handleSubmit,
    watch,
    setFocus,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({
    resolver,
    mode: "onTouched",
    shouldFocusError: false,
    defaultValues: { name: "", email: "", password: "" },
  });

  useEffect(() => {
    clearErrors();
    setBanner(null);
  }, [mode, clearErrors]);

  useEffect(() => {
    if (focusEmailRef) focusEmailRef.current = () => setFocus("email");
  }, [focusEmailRef, setFocus]);

  useEffect(() => onBusyChange?.(pending), [pending, onBusyChange]);

  const password = watch("password");

  const bind = (name: keyof FormValues) => {
    const field = register(name);
    return {
      ...field,
      onFocus: () => stage.focus(true),
      onBlur: (event: FocusEvent<HTMLInputElement>) => {
        void field.onBlur(event);
        stage.focus(false);
      },
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        void field.onChange(event);
        stage.boost(0.12);
      },
    };
  };

  // Focus follows the visual order (name, email, password), not registration order.
  const onInvalid = (invalid: FieldErrors<FormValues>) => {
    const first = (["name", "email", "password"] as const).find((key) => invalid[key]);
    if (first) setFocus(first);
    stage.shake();
  };

  const submit = handleSubmit(async (values) => {
    setBanner(null);
    setResent(false);
    setPending(true);
    stage.warp();
    await beforeAuth?.();
    const next = resolveNext(redirect, window.location.origin);

    const result =
      mode === "signup"
        ? await signUpWithPassword(
            { name: values.name, email: values.email, password: values.password },
            next,
          )
        : await signInWithPassword(values.email, values.password);

    if (!result.ok) {
      stage.settle();
      stage.shake();
      setPending(false);
      setBanner({ message: result.message, code: result.code });
      if (result.code === "invalid_credentials") setFocus("password");
      return;
    }

    if (result.needsConfirmation) {
      stage.settle();
      setPending(false);
      onSent({ email: values.email, existing: result.existing === true });
      return;
    }

    setDone(true);
    await stage.liftOff();
    toast(`Signed in as ${values.email}`);
    void navigate({ href: next, replace: true });
  }, onInvalid);

  const resendConfirmationNow = async () => {
    const result = await resendConfirmation(getValues("email"));
    if (result.ok) setResent(true);
    else setBanner({ message: result.message, code: result.code });
  };

  const busy = pending || disabled;
  const duration = stage.staticMode ? 0 : 0.28;
  const signup = mode === "signup";

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-4">
      <AnimatePresence initial={false}>
        {banner && (
          <motion.div
            key="banner"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[14px] border border-[oklch(0.65_0.22_25/0.35)] bg-[oklch(0.65_0.22_25/0.12)] p-3 text-[13px] leading-relaxed text-foreground"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-[oklch(0.78_0.16_25)]" />
              <div>
                {banner.message}
                {banner.code === "email_not_confirmed" && (
                  <button
                    type="button"
                    onClick={() => void resendConfirmationNow()}
                    className="ml-2 cursor-pointer font-medium text-signal underline-offset-4 hover:underline"
                  >
                    {resent ? "Sent again" : "Resend confirmation"}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {signup && (
          <motion.div
            key="name"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="-m-1 p-1">
              <AuthField
                id="auth-name"
                label="Name"
                autoComplete="name"
                placeholder="Asha Verma"
                hint="Shown on your account. You can change it later."
                error={errors.name?.message}
                disabled={busy}
                {...bind("name")}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AuthField
        id="auth-email"
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="you@example.com"
        error={errors.email?.message}
        disabled={busy}
        {...bind("email")}
      />

      <PasswordField
        id="auth-password"
        label="Password"
        autoComplete={signup ? "new-password" : "current-password"}
        placeholder={signup ? "At least 8 characters" : "Your password"}
        error={errors.password?.message}
        disabled={busy}
        showRules={signup}
        value={password}
        labelRight={
          !signup && (
            <a
              href={`/forgot-password${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`}
              onClick={(event) => {
                event.preventDefault();
                void navigate({ to: "/forgot-password", search: { redirect } });
              }}
              className="text-[13px] text-white/70 underline-offset-4 hover:text-white hover:underline"
            >
              Forgot password?
            </a>
          )
        }
        {...bind("password")}
      />

      <Button
        type="submit"
        size="lg"
        className="mt-1 h-12 w-full"
        disabled={busy}
        trailingIcon={
          done ? <Check /> : pending ? <LoaderCircle className="animate-spin" /> : <ArrowRight />
        }
      >
        {done
          ? "Welcome"
          : pending
            ? signup
              ? "Creating account…"
              : "Signing in…"
            : signup
              ? "Create account"
              : "Sign in"}
      </Button>
    </form>
  );
}
