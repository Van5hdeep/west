import { Link } from "@tanstack/react-router";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-store";

import { AuthField } from "./AuthField";
import { AuthHeading } from "./AuthHeading";
import { forgotSchema } from "./auth-schemas";
import { CheckInbox } from "./CheckInbox";
import { zodFormResolver } from "./form-resolver";
import { useAuthStage } from "./use-auth-stage";

type Values = { email: string };

export function ForgotPasswordForm({ redirect }: { redirect: string | undefined }) {
  const { sendPasswordReset } = useAuth();
  const stage = useAuthStage();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodFormResolver<Values>(() => forgotSchema),
    mode: "onTouched",
    defaultValues: { email: "" },
  });

  const backToSignIn = (
    <Link
      to="/login"
      search={{ redirect }}
      className="font-medium text-signal underline-offset-4 hover:underline"
    >
      Back to sign in
    </Link>
  );

  const submit = handleSubmit(async ({ email }) => {
    setError("");
    setPending(true);
    stage.warp();
    const result = await sendPasswordReset(email);
    stage.settle();
    setPending(false);
    if (result.ok) setSent(email);
    else {
      stage.shake();
      setError(result.message);
    }
  });

  if (sent) {
    return (
      <CheckInbox
        email={sent}
        kind="recovery"
        onBack={() => {
          setSent(null);
          setTimeout(() => setFocus("email"), 50);
        }}
        footer={backToSignIn}
      />
    );
  }

  const field = register("email");
  return (
    <div className="flex flex-col gap-5">
      <AuthHeading
        id="forgot"
        title="Reset your password."
        sub="We'll email you a link to choose a new one."
      />
      <form onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-4">
        {error && (
          <p
            role="alert"
            className="rounded-[14px] border border-[oklch(0.65_0.22_25/0.35)] bg-[oklch(0.65_0.22_25/0.12)] p-3 text-[13px]"
          >
            {error}
          </p>
        )}
        <AuthField
          id="forgot-email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@example.com"
          error={errors.email?.message}
          disabled={pending}
          {...field}
          onFocus={() => stage.focus(true)}
          onBlur={(event) => {
            void field.onBlur(event);
            stage.focus(false);
          }}
          onChange={(event) => {
            void field.onChange(event);
            stage.boost(0.12);
          }}
        />
        <Button
          type="submit"
          size="lg"
          className="h-12 w-full"
          disabled={pending}
          trailingIcon={pending ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
        >
          {pending ? "Sending…" : "Send reset link"}
        </Button>
      </form>
      <p className="text-center text-[14px]">{backToSignIn}</p>
    </div>
  );
}
