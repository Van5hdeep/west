import type { FieldErrors, FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod";

/**
 * A react-hook-form resolver around a zod schema picked at validation time (so one form can
 * switch schemas, e.g. sign in vs sign up). Reports the first message per field and passes the
 * parsed (trimmed, lowercased) values through on success.
 */
export function zodFormResolver<T extends FieldValues>(getSchema: () => z.ZodTypeAny): Resolver<T> {
  return async (values) => {
    const parsed = getSchema().safeParse(values);
    if (parsed.success) {
      return { values: { ...values, ...(parsed.data as object) } as T, errors: {} };
    }
    const errors: Record<string, { type: string; message: string }> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (!errors[key]) errors[key] = { type: issue.code, message: issue.message };
    }
    return { values: {}, errors: errors as FieldErrors<T> };
  };
}
