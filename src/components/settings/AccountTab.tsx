import { Link, useNavigate } from "@tanstack/react-router";
import { Bookmark, Lock, Star, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  emailSchema,
  nameSchema,
  passwordChecks,
  passwordSchema,
} from "@/components/auth/auth-schemas";
import { UserAvatar } from "@/components/auth/UserAvatar";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-store";

import { EmailDigestSwitch } from "./EmailDigestSwitch";
import { SettingsRow } from "./SettingsRow";

const BENEFITS = [
  { icon: Bookmark, text: "Your saved hackathons on every device" },
  { icon: Star, text: "Stars, settings and theme that follow you" },
  { icon: UserRound, text: "Optional weekly email of what closes next" },
];

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-[640px] rounded-lg border border-border bg-card p-6">
      <span className="inline-flex size-11 items-center justify-center rounded-full bg-iris-2/20 text-foreground">
        <Lock className="size-5" />
      </span>
      <h2 className="mt-4 font-display text-[22px] font-normal tracking-[-0.02em]">{title}</h2>
      {children}
    </div>
  );
}

function GuestCard() {
  return (
    <Notice title="Sign in to sync WEST">
      <p className="mt-2 text-[14px] text-muted-foreground">
        A free account keeps your list across devices:
      </p>
      <ul className="mt-4 space-y-2.5">
        {BENEFITS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-[14px]">
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-signal-soft text-signal">
              <Icon className="size-4" />
            </span>
            {text}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link to="/signup" search={{ redirect: "/settings?tab=account" }}>
            Create account
          </Link>
        </Button>
        <Button asChild size="lg" variant="secondary">
          <Link to="/login" search={{ redirect: "/settings?tab=account" }}>
            Sign in
          </Link>
        </Button>
      </div>
    </Notice>
  );
}

/** Settings → Account: who you are, how you sign in, and the keys to leave. */
export function AccountTab() {
  const auth = useAuth();

  if (auth.status === "loading") {
    return (
      <div className="max-w-[640px] space-y-4" aria-hidden="true">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }
  if (auth.status === "disabled") {
    return (
      <Notice title="Accounts aren't set up">
        <p className="mt-2 text-[14px] text-muted-foreground">
          This copy of WEST has no account service configured, so everything stays in this browser.
          See <code className="font-mono text-[13px]">.env.example</code> to turn it on.
        </p>
      </Notice>
    );
  }
  if (auth.status === "guest") return <GuestCard />;
  return <SignedIn />;
}

function SignedIn() {
  const { user, profile, displayName, updateProfile, updateEmail, updatePassword, signOut } =
    useAuth();
  const [name, setName] = useState(displayName);
  const [nameError, setNameError] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [busy, setBusy] = useState<"email" | "password" | null>(null);

  if (!user) return null;
  const hasPassword = user.identities?.some((identity) => identity.provider === "email") ?? false;
  const hasGoogle = user.identities?.some((identity) => identity.provider === "google") ?? false;
  const avatar =
    profile?.avatar_url ?? (user.user_metadata as { avatar_url?: string } | undefined)?.avatar_url;
  const since = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const saveName = async () => {
    const parsed = nameSchema.safeParse(name);
    if (!parsed.success) {
      setNameError(parsed.error.issues[0]?.message ?? "Enter a name");
      return;
    }
    setNameError("");
    setSavingName(true);
    const result = await updateProfile({ display_name: parsed.data });
    setSavingName(false);
    if (result.ok) toast.success("Name updated");
    else setNameError(result.message);
  };

  const changeEmail = async () => {
    const parsed = emailSchema.safeParse(newEmail);
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? "Enter a valid email");
      return;
    }
    if (parsed.data === user.email?.toLowerCase()) {
      setEmailError("That's already your email.");
      return;
    }
    setEmailError("");
    setBusy("email");
    const result = await updateEmail(parsed.data);
    setBusy(null);
    if (result.ok) {
      setNewEmail("");
      toast.success("Check both inboxes", {
        description: "Open the links we sent to the old and new address to finish the change.",
      });
    } else setEmailError(result.message);
  };

  const changePassword = async () => {
    const parsed = passwordSchema.safeParse(newPassword);
    if (!parsed.success) {
      setPasswordError(parsed.error.issues[0]?.message ?? "Choose a stronger password");
      return;
    }
    setPasswordError("");
    setBusy("password");
    const result = await updatePassword(parsed.data);
    setBusy(null);
    if (result.ok) {
      setNewPassword("");
      toast.success("Password updated");
    } else setPasswordError(result.message);
  };

  const checks = passwordChecks(newPassword);

  return (
    <div>
      <SettingsRow label="Profile" description="How WEST greets you.">
        <div className="flex items-center gap-4">
          <UserAvatar src={avatar} name={displayName} className="size-14 text-[18px]" />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium">{displayName}</p>
            <p className="truncate text-[13px] text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="mt-5 max-w-[420px]">
          <label htmlFor="account-name" className="text-[13px] font-medium">
            Display name
          </label>
          <div className="mt-2 flex gap-2">
            <Input
              id="account-name"
              value={name}
              maxLength={80}
              autoComplete="name"
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? "account-name-error" : undefined}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && void saveName()}
            />
            <Button
              variant="secondary"
              disabled={savingName || name.trim() === displayName}
              onClick={() => void saveName()}
            >
              {savingName ? "Saving…" : "Save"}
            </Button>
          </div>
          {nameError && (
            <p id="account-name-error" role="alert" className="mt-1.5 text-[13px] text-destructive">
              {nameError}
            </p>
          )}
        </div>
        <dl className="mt-5 grid max-w-[420px] grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[13px]">
          <dt className="text-muted-foreground">Email</dt>
          <dd className="truncate">{user.email}</dd>
          <dt className="text-muted-foreground">Sign-in</dt>
          <dd>
            {[hasGoogle && "Google", hasPassword && "Email and password"]
              .filter(Boolean)
              .join(" and ") || "Email"}
          </dd>
          {since && (
            <>
              <dt className="text-muted-foreground">Member since</dt>
              <dd>{since}</dd>
            </>
          )}
        </dl>
      </SettingsRow>

      {hasPassword ? (
        <>
          <SettingsRow
            label="Change email"
            description="We'll send a link to both your old and new address."
            htmlFor="account-new-email"
          >
            <div className="max-w-[420px]">
              <div className="flex gap-2">
                <Input
                  id="account-new-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="new@example.com"
                  value={newEmail}
                  aria-invalid={emailError ? true : undefined}
                  aria-describedby={emailError ? "account-email-error" : undefined}
                  onChange={(event) => setNewEmail(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && void changeEmail()}
                />
                <Button
                  variant="secondary"
                  disabled={busy === "email" || newEmail === ""}
                  onClick={() => void changeEmail()}
                >
                  {busy === "email" ? "Sending…" : "Change"}
                </Button>
              </div>
              {emailError && (
                <p
                  id="account-email-error"
                  role="alert"
                  className="mt-1.5 text-[13px] text-destructive"
                >
                  {emailError}
                </p>
              )}
            </div>
          </SettingsRow>

          <SettingsRow label="Change password" htmlFor="account-new-password">
            <div className="max-w-[420px]">
              <div className="flex gap-2">
                <Input
                  id="account-new-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="New password"
                  value={newPassword}
                  aria-invalid={passwordError ? true : undefined}
                  aria-describedby="account-password-help"
                  onChange={(event) => setNewPassword(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && void changePassword()}
                />
                <Button
                  variant="secondary"
                  disabled={busy === "password" || newPassword === ""}
                  onClick={() => void changePassword()}
                >
                  {busy === "password" ? "Saving…" : "Update"}
                </Button>
              </div>
              <p id="account-password-help" className="mt-1.5 text-[12px] text-muted-foreground">
                {checks.length ? "✓" : "•"} 8+ characters · {checks.letter ? "✓" : "•"} a letter ·{" "}
                {checks.digit ? "✓" : "•"} a number
              </p>
              {passwordError && (
                <p role="alert" className="mt-1.5 text-[13px] text-destructive">
                  {passwordError}
                </p>
              )}
            </div>
          </SettingsRow>
        </>
      ) : (
        <SettingsRow label="Password">
          <p className="max-w-[56ch] text-[14px] leading-relaxed text-muted-foreground">
            You sign in with Google, so there is no WEST password to manage. Google keeps your
            sign-in secure.
          </p>
        </SettingsRow>
      )}

      <SettingsRow
        label="Email digest"
        description="A weekly list of what closes next. We'll start sending these soon; this saves your choice."
      >
        <EmailDigestSwitch />
      </SettingsRow>

      <SettingsRow label="Sessions" description="Signing out keeps your data safe in your account.">
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={() => void signOut().then(() => toast("Signed out"))}
          >
            Sign out
          </Button>
          <Button
            variant="ghost"
            onClick={() => void signOut("global").then(() => toast("Signed out everywhere"))}
          >
            Sign out everywhere
          </Button>
        </div>
      </SettingsRow>

      <DeleteAccount email={user.email ?? ""} />
    </div>
  );
}

function DeleteAccount({ email }: { email: string }) {
  const { deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const matches = typed.trim().toLowerCase() === email.toLowerCase() && email !== "";

  const confirm = async () => {
    setPending(true);
    setError("");
    const result = await deleteAccount();
    setPending(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setOpen(false);
    toast.success("Your account was deleted");
    void navigate({ to: "/" });
  };

  return (
    <SettingsRow
      label="Delete account"
      description="Permanently removes your account, saved events, stars, settings and history."
    >
      <Button
        variant="ghost"
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => {
          setTyped("");
          setError("");
          setOpen(true);
        }}
      >
        Delete my account
      </Button>

      <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account?</AlertDialogTitle>
            <AlertDialogDescription>
              This can't be undone. Your saved hackathons, stars, settings and recently viewed list
              are erased from your account. Type <strong>{email}</strong> to confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div>
            <label htmlFor="delete-confirm" className="sr-only">
              Type your email to confirm
            </label>
            <Input
              id="delete-confirm"
              value={typed}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={email}
              onChange={(event) => setTyped(event.target.value)}
            />
            {error && (
              <p role="alert" className="mt-2 text-[13px] text-destructive">
                {error}
              </p>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={!matches || pending}
              onClick={() => void confirm()}
            >
              {pending ? "Deleting…" : "Delete account"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsRow>
  );
}
