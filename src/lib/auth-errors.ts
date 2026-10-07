export type AuthErrorInfo = { message: string; code?: string };

const RATE_LIMIT = "Too many attempts. Wait a minute and try again.";

const BY_CODE: Record<string, string> = {
  invalid_credentials: "Email or password is incorrect.",
  email_not_confirmed: "Confirm your email first. Check your inbox.",
  weak_password: "That password is too easy to guess. Use 8+ characters with letters and numbers.",
  same_password: "Choose a password you haven't used here.",
  over_email_send_rate_limit:
    "We've sent too many emails for now. Try again in an hour, or continue with Google.",
  over_request_rate_limit: RATE_LIMIT,
  email_address_not_authorized:
    "WEST can't email that address yet while it's in testing. Continue with Google instead.",
  otp_expired: "This link has expired or was already used.",
  validation_failed: "Check the highlighted fields.",
  signup_disabled: "New accounts are turned off right now.",
};

const NETWORK = "Can't reach WEST's account service. Check your connection.";
const GENERIC = "Something went wrong. Please try again.";

/** Friendly copy for a Supabase auth error. Never echoes raw server text to the person. */
export function authErrorMessage(error: unknown): AuthErrorInfo {
  const e = (error ?? {}) as { code?: unknown; status?: unknown; name?: unknown };
  const code = typeof e.code === "string" ? e.code : undefined;
  const known = code ? BY_CODE[code] : undefined;
  if (code && known) return { message: known, code };
  if (e.name === "AuthRetryableFetchError" || e.status === 0) {
    return { message: NETWORK, code: "network" };
  }
  if (e.status === 429) return { message: RATE_LIMIT, code: "over_request_rate_limit" };
  return code ? { message: GENERIC, code } : { message: GENERIC };
}
