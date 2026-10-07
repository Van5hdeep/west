import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { passwordChecks, signUpSchema } from "../src/components/auth/auth-schemas";
import { authErrorMessage } from "../src/lib/auth-errors";
import { resolveNext } from "../src/lib/auth-redirect";

const ORIGIN = "http://localhost:5173";

describe("resolveNext", () => {
  it("keeps same-site paths", () => {
    assert.equal(resolveNext("/saved?view=starred#x", ORIGIN), "/saved?view=starred#x");
  });
  it("accepts an absolute URL on the same origin", () => {
    assert.equal(resolveNext(`${ORIGIN}/saved?x=1`, ORIGIN), "/saved?x=1");
  });
  it("rejects other sites and tricks", () => {
    const bad = [
      "//evil.com",
      "/\\evil.com",
      "https://evil.com/x",
      "javascript:alert(1)",
      "http://localhost:6000/x",
      42,
      undefined,
      null,
    ];
    for (const value of bad) assert.equal(resolveNext(value, ORIGIN), "/explore", String(value));
  });
  it("never targets auth pages", () => {
    const bad = [
      "/login",
      "/signup?x=1",
      "/forgot-password",
      "/reset-password",
      "/auth/callback",
      "/auth/confirm?x=1",
    ];
    for (const value of bad) assert.equal(resolveNext(value, ORIGIN), "/explore", value);
  });
});

describe("authErrorMessage", () => {
  it("maps known codes", () => {
    assert.match(authErrorMessage({ code: "invalid_credentials" }).message, /incorrect/);
    assert.match(authErrorMessage({ code: "email_not_confirmed" }).message, /Confirm your email/);
    assert.match(authErrorMessage({ code: "weak_password" }).message, /too easy/);
    assert.match(authErrorMessage({ code: "same_password" }).message, /haven't used/);
    assert.match(
      authErrorMessage({ code: "over_email_send_rate_limit" }).message,
      /too many emails/,
    );
    assert.match(authErrorMessage({ code: "otp_expired" }).message, /expired/);
    assert.match(authErrorMessage({ code: "email_address_not_authorized" }).message, /Google/);
  });
  it("detects network failures and rate limits by status", () => {
    assert.equal(authErrorMessage({ name: "AuthRetryableFetchError", status: 0 }).code, "network");
    assert.equal(authErrorMessage({ status: 429 }).code, "over_request_rate_limit");
  });
  it("falls back without leaking raw text", () => {
    const out = authErrorMessage({ code: "weird", message: "SQL: secret detail" });
    assert.equal(out.message, "Something went wrong. Please try again.");
    assert.equal(authErrorMessage(null).message, "Something went wrong. Please try again.");
  });
});

describe("schemas", () => {
  it("checks password rules", () => {
    assert.deepEqual(passwordChecks("abc"), { length: false, letter: true, digit: false });
    assert.deepEqual(passwordChecks("abcdefg1"), { length: true, letter: true, digit: true });
  });
  it("validates sign-up", () => {
    const ok = signUpSchema.safeParse({
      name: "  Asha ",
      email: " Asha@Example.COM ",
      password: "hunter22x",
    });
    assert.ok(ok.success);
    assert.equal(ok.data.name, "Asha");
    assert.equal(ok.data.email, "asha@example.com");
    const bad = [
      { name: "", email: "a@b.co", password: "hunter22x" },
      { name: "A", email: "nope", password: "hunter22x" },
      { name: "A", email: "a@b.co", password: "short1" },
      { name: "A", email: "a@b.co", password: "allletters" },
      { name: "A", email: "a@b.co", password: "12345678" },
    ];
    for (const value of bad) {
      assert.equal(signUpSchema.safeParse(value).success, false, JSON.stringify(value));
    }
  });
});
