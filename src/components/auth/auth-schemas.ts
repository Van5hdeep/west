import { z } from "zod";

export const nameSchema = z
  .string()
  .trim()
  .min(1, "Tell us your name")
  .max(80, "Keep it under 80 characters");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email")
  .max(254, "That email is too long")
  .email("Enter a valid email");

export const passwordChecks = (password: string) => ({
  length: password.length >= 8,
  letter: /[A-Za-z]/.test(password),
  digit: /\d/.test(password),
});

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Use 72 characters or fewer")
  .refine((v) => passwordChecks(v).letter, "Include a letter")
  .refine((v) => passwordChecks(v).digit, "Include a number");

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
});

export const signUpSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const forgotSchema = z.object({ email: emailSchema });
export const resetSchema = z.object({ password: passwordSchema });

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
