import { safeRedirect } from "@/lib/onboarding";

const NEXT_KEY = "west.auth.next";
const NEXT_TTL_MS = 60 * 60 * 1000;

/** Pages that must never be a post-login target (they would loop straight back to auth). */
const AUTH_PATHS = ["/login", "/signup", "/forgot-password", "/reset-password", "/auth"];

const isAuthPath = (path: string) =>
  AUTH_PATHS.some(
    (prefix) =>
      path === prefix ||
      path.startsWith(`${prefix}/`) ||
      path.startsWith(`${prefix}?`) ||
      path.startsWith(`${prefix}#`),
  );

/**
 * Where to go after signing in. Accepts a same-site path or an absolute URL on `origin`;
 * anything else (another site, "//host", auth pages, junk) becomes /explore.
 */
export function resolveNext(value: unknown, origin: string): string {
  let candidate: unknown = value;
  if (typeof value === "string" && /^[a-z][a-z0-9+.-]*:/i.test(value)) {
    try {
      const url = new URL(value);
      candidate = url.origin === origin ? `${url.pathname}${url.search}${url.hash}` : null;
    } catch {
      candidate = null;
    }
  }
  const path = safeRedirect(candidate);
  return isAuthPath(path) ? "/explore" : path;
}

/** Remembers where to send the person once they confirm their email (same device only). */
export function rememberNext(path: string, now = Date.now()) {
  try {
    localStorage.setItem(NEXT_KEY, JSON.stringify({ path, at: now }));
  } catch {
    /* storage unavailable */
  }
}

/** Reads and removes the remembered target; null when absent, expired or unreadable. */
export function takeRememberedNext(now = Date.now()): string | null {
  try {
    const raw = localStorage.getItem(NEXT_KEY);
    localStorage.removeItem(NEXT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { path?: unknown; at?: unknown };
    if (typeof parsed.path !== "string" || typeof parsed.at !== "number") return null;
    return now - parsed.at <= NEXT_TTL_MS ? parsed.path : null;
  } catch {
    return null;
  }
}
