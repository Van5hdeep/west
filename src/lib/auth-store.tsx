import type { Session, User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { getSupabase } from "@/integrations/supabase/client";
import type { ProfileRow } from "@/integrations/supabase/types";
import { authErrorMessage } from "@/lib/auth-errors";
import { rememberNext } from "@/lib/auth-redirect";

/** `disabled` means Supabase is not configured: WEST runs as a guest-only app. */
export type AuthStatus = "loading" | "guest" | "signed-in" | "disabled";

export type AuthResult =
  | { ok: true; needsConfirmation?: boolean; existing?: boolean }
  | { ok: false; message: string; code?: string };

export type AuthChange = "signed-in" | "signed-out";
type Listener = (change: AuthChange, user: User | null) => void;

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  profile: ProfileRow | null;
  displayName: string;
  signInWithGoogle: (next: string) => Promise<AuthResult>;
  signInWithPassword: (email: string, password: string) => Promise<AuthResult>;
  signUpWithPassword: (
    input: { name: string; email: string; password: string },
    next: string,
  ) => Promise<AuthResult>;
  resendConfirmation: (email: string) => Promise<AuthResult>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  /** Starts an email change: Supabase mails a confirmation link to the old and new address. */
  updateEmail: (email: string) => Promise<AuthResult>;
  /** Permanently deletes the account and every row it owns, then drops the session. */
  deleteAccount: () => Promise<AuthResult>;
  updateProfile: (patch: { display_name?: string; email_digest?: boolean }) => Promise<AuthResult>;
  signOut: (scope?: "local" | "global") => Promise<void>;
  refreshProfile: () => Promise<void>;
  /** Subscribe to sign-in / sign-out (user-data stores react to these). Returns an unsubscribe. */
  onAuthChange: (listener: Listener) => () => void;
  /** Run async work (flushing queued writes) before the session is dropped. Returns an unsubscribe. */
  onBeforeSignOut: (hook: () => Promise<void>) => () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const UNAVAILABLE: AuthResult = {
  ok: false,
  message: "Accounts aren't set up on this copy of WEST.",
};
const LAST_SEEN_PREFIX = "west.lastSeen.";

const failure = (error: unknown): AuthResult => ({ ok: false, ...authErrorMessage(error) });
const origin = () => window.location.origin;

function nameFromUser(user: User | null, profile: ProfileRow | null): string {
  if (profile?.display_name) return profile.display_name;
  const meta = user?.user_metadata as { full_name?: unknown; name?: unknown } | undefined;
  const fromMeta = [meta?.full_name, meta?.name].find(
    (v): v is string => typeof v === "string" && v !== "",
  );
  if (fromMeta) return fromMeta;
  return user?.email?.split("@")[0] ?? "there";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const currentId = useRef<string | null>(null);
  const listeners = useRef(new Set<Listener>());
  const beforeSignOut = useRef(new Set<() => Promise<void>>());

  const loadProfile = useCallback(async (uid: string) => {
    const supabase = getSupabase();
    if (!supabase) return;
    for (let attempt = 0; attempt < 2; attempt++) {
      const { data } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
      if (currentId.current !== uid) return; // signed out or switched while loading
      if (data) {
        setProfile(data);
        return;
      }
      // The sign-up trigger can lag a moment behind the first session.
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  }, []);

  const touchLastSeen = useCallback((uid: string) => {
    const supabase = getSupabase();
    if (!supabase) return;
    const today = new Date().toISOString().slice(0, 10);
    try {
      if (localStorage.getItem(LAST_SEEN_PREFIX + uid) === today) return;
      localStorage.setItem(LAST_SEEN_PREFIX + uid, today);
    } catch {
      /* storage unavailable: just update */
    }
    void supabase.from("profiles").update({ last_seen_at: new Date().toISOString() }).eq("id", uid);
  }, []);

  const handleSession = useCallback(
    (event: string, session: Session | null) => {
      const next = session?.user ?? null;
      if (next) {
        const changed = currentId.current !== next.id;
        currentId.current = next.id;
        setUser(next);
        setStatus("signed-in");
        if (changed || event === "USER_UPDATED") void loadProfile(next.id);
        if (changed) {
          touchLastSeen(next.id);
          listeners.current.forEach((listener) => listener("signed-in", next));
        }
      } else {
        const wasSignedIn = currentId.current !== null;
        currentId.current = null;
        setUser(null);
        setProfile(null);
        setStatus("guest");
        if (wasSignedIn) listeners.current.forEach((listener) => listener("signed-out", null));
      }
    },
    [loadProfile, touchLastSeen],
  );

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setStatus("disabled");
      return;
    }
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) handleSession("INITIAL_SESSION", data.session);
    });
    // Never call back into supabase-js synchronously inside this callback (it can deadlock).
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setTimeout(() => {
        if (active) handleSession(event, session);
      }, 0);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [handleSession]);

  const signInWithGoogle = useCallback<AuthContextValue["signInWithGoogle"]>(async (next) => {
    const supabase = getSupabase();
    if (!supabase) return UNAVAILABLE;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin()}/auth/callback?redirect=${encodeURIComponent(next)}`,
        queryParams: { prompt: "select_account" },
      },
    });
    return error ? failure(error) : { ok: true };
  }, []);

  const signInWithPassword = useCallback<AuthContextValue["signInWithPassword"]>(
    async (email, password) => {
      const supabase = getSupabase();
      if (!supabase) return UNAVAILABLE;
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return error ? failure(error) : { ok: true };
    },
    [],
  );

  const signUpWithPassword = useCallback<AuthContextValue["signUpWithPassword"]>(
    async ({ name, email, password }, next) => {
      const supabase = getSupabase();
      if (!supabase) return UNAVAILABLE;
      rememberNext(next);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name }, emailRedirectTo: `${origin()}/auth/confirm` },
      });
      if (error) return failure(error);
      if (data.session) return { ok: true };
      // Supabase hides whether an address exists: a repeat sign-up returns a user with no identities.
      const existing = (data.user?.identities?.length ?? 1) === 0;
      return { ok: true, needsConfirmation: true, existing };
    },
    [],
  );

  const resendConfirmation = useCallback<AuthContextValue["resendConfirmation"]>(async (email) => {
    const supabase = getSupabase();
    if (!supabase) return UNAVAILABLE;
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${origin()}/auth/confirm` },
    });
    return error ? failure(error) : { ok: true };
  }, []);

  const sendPasswordReset = useCallback<AuthContextValue["sendPasswordReset"]>(async (email) => {
    const supabase = getSupabase();
    if (!supabase) return UNAVAILABLE;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin()}/auth/confirm`,
    });
    return error ? failure(error) : { ok: true };
  }, []);

  const updatePassword = useCallback<AuthContextValue["updatePassword"]>(async (password) => {
    const supabase = getSupabase();
    if (!supabase) return UNAVAILABLE;
    const { error } = await supabase.auth.updateUser({ password });
    return error ? failure(error) : { ok: true };
  }, []);

  const updateEmail = useCallback<AuthContextValue["updateEmail"]>(async (email) => {
    const supabase = getSupabase();
    if (!supabase) return UNAVAILABLE;
    const { error } = await supabase.auth.updateUser(
      { email },
      { emailRedirectTo: `${origin()}/auth/confirm` },
    );
    return error ? failure(error) : { ok: true };
  }, []);

  const deleteAccount = useCallback<AuthContextValue["deleteAccount"]>(async () => {
    const supabase = getSupabase();
    const uid = currentId.current;
    if (!supabase || !uid) return UNAVAILABLE;
    const { error } = await supabase.rpc("delete_my_account");
    if (error) return failure(error);
    try {
      localStorage.removeItem(LAST_SEEN_PREFIX + uid);
    } catch {
      /* storage unavailable */
    }
    // The user no longer exists server-side; this just clears the session on this device.
    await supabase.auth.signOut({ scope: "local" });
    return { ok: true };
  }, []);

  const refreshProfile = useCallback(async () => {
    if (currentId.current) await loadProfile(currentId.current);
  }, [loadProfile]);

  const updateProfile = useCallback<AuthContextValue["updateProfile"]>(
    async (patch) => {
      const supabase = getSupabase();
      const uid = currentId.current;
      if (!supabase || !uid) return UNAVAILABLE;
      const { error } = await supabase.from("profiles").update(patch).eq("id", uid);
      if (error) return failure(error);
      await loadProfile(uid);
      return { ok: true };
    },
    [loadProfile],
  );

  const signOut = useCallback<AuthContextValue["signOut"]>(async (scope = "local") => {
    const supabase = getSupabase();
    if (!supabase) return;
    await Promise.allSettled([...beforeSignOut.current].map((hook) => hook()));
    await supabase.auth.signOut({ scope });
  }, []);

  const onAuthChange = useCallback<AuthContextValue["onAuthChange"]>((listener) => {
    listeners.current.add(listener);
    return () => void listeners.current.delete(listener);
  }, []);

  const onBeforeSignOut = useCallback<AuthContextValue["onBeforeSignOut"]>((hook) => {
    beforeSignOut.current.add(hook);
    return () => void beforeSignOut.current.delete(hook);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      profile,
      displayName: nameFromUser(user, profile),
      signInWithGoogle,
      signInWithPassword,
      signUpWithPassword,
      resendConfirmation,
      sendPasswordReset,
      updatePassword,
      updateEmail,
      deleteAccount,
      updateProfile,
      signOut,
      refreshProfile,
      onAuthChange,
      onBeforeSignOut,
    }),
    [
      status,
      user,
      profile,
      signInWithGoogle,
      signInWithPassword,
      signUpWithPassword,
      resendConfirmation,
      sendPasswordReset,
      updatePassword,
      updateEmail,
      deleteAccount,
      updateProfile,
      signOut,
      refreshProfile,
      onAuthChange,
      onBeforeSignOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
