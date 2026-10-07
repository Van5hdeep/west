import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-store";

import { AuthHeading } from "./AuthHeading";
import { resetSchema } from "./auth-schemas";
import { zodFormResolver } from "./form-resolver";
import { PasswordField } from "./PasswordField";
import { useAuthStage } from "./use-auth-stage";

type Values = { password: string };

/** Shown after a recovery link signs the person in: choose a new password. */
export function ResetPasswordForm() {
  const { updatePassword } = useAuth();
  const stage = useAuthStage();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodFormResolver<Values>(() => resetSchema),
    mode: "onTouched",
    defaultValues: { password: "" },
  });

  const submit = handleSubmit(async ({ password }) => {
    setError("");
    setPending(true);
    stage.warp();
    const result = await updatePassword(password);
    if (!result.ok) {
      stage.settle();
      stage.shake();
      setPending(false);
      setError(result.message);
      return;
    }
    setDone(true);
    await stage.liftOff();
    toast("Password updated");
    void navigate({ to: "/explore", replace: true });
  });

  const field = register("password");
  return (
    <div className="flex flex-col gap-5">
      <AuthHeading
        id="reset"
        title="Choose a new password."
        sub="Pick something you haven't used on WEST before."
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
        <PasswordField
          id="reset-password"
          label="New password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          disabled={pending}
          showRules
          value={watch("password")}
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
          trailingIcon={
            done ? <Check /> : pending ? <LoaderCircle className="animate-spin" /> : <ArrowRight />
          }
        >
          {done ? "Saved" : pending ? "Saving…" : "Save password"}
        </Button>
      </form>
    </div>
  );
}
