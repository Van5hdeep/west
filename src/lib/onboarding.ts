/**
 * The permissions page shows once, before Explore is first opened. Whether the person allowed,
 * skipped or later changed anything, it does not come back; Settings has the same switches.
 */
export const ONBOARDING_KEY = "west.onboarding";

export function isOnboarded(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_KEY) !== null;
  } catch {
    return true; // storage blocked: never trap someone on the permissions page
  }
}

export function markOnboarded(outcome: "done" | "skipped") {
  try {
    localStorage.setItem(ONBOARDING_KEY, outcome);
  } catch {
    /* storage unavailable */
  }
}

/** Only same-site paths, so the page cannot be used to bounce people elsewhere. */
export function safeRedirect(value: unknown): string {
  // "//host" and "/\host" are both read by browsers as another site.
  return typeof value === "string" && /^\/(?![\\/])/.test(value) ? value : "/explore";
}
