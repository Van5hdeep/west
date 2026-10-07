/** Remote calls never throw: they return this, so callers decide how to react. */
export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

export const ok = <T>(data: T): Result<T> => ({ ok: true, data });
export const fail = (error: string): Result<never> => ({ ok: false, error });

/** Turns a PostgREST error into a short code the UI can branch on. */
export function errorCode(error: { message?: string; code?: string } | null | undefined): string {
  if (!error) return "unknown";
  if (/limit reached/i.test(error.message ?? "")) return "limit";
  return error.code ?? error.message ?? "unknown";
}
