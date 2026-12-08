import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createSupabaseServerClient } from "@/lib/supabase/server";

import { requestPasswordReset, signIn, signUp } from "./auth.actions";

const email = "cook@example.test";
const password = "long-enough";
const captchaToken = "test-token";
const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  resetPasswordForEmail: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(async () => ({ auth })),
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ origin: "https://imealv2.vercel.app" }),
}));

function credentials(token?: string) {
  const data = new FormData();
  data.set("email", email);
  data.set("password", password);
  data.set("displayName", "");
  if (token) data.set("cf-turnstile-response", token);
  return data;
}

describe("authentication CAPTCHA", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "test-site-key");
    auth.signInWithPassword.mockResolvedValue({
      error: { code: "invalid_credentials", message: "Invalid credentials" },
    });
    auth.signUp.mockResolvedValue({ error: null });
    auth.resetPasswordForEmail.mockResolvedValue({ error: null });
  });

  afterEach(() => vi.unstubAllEnvs());

  it.each([
    ["sign-in", signIn],
    ["sign-up", signUp],
    ["password recovery", requestPasswordReset],
  ])(
    "rejects a missing token before calling Supabase in %s",
    async (_, action) => {
      await expect(action({}, credentials())).resolves.toMatchObject({
        error: "Complete the verification and try again.",
      });
      expect(createSupabaseServerClient).not.toHaveBeenCalled();
    },
  );

  it("passes the token through all three auth flows", async () => {
    await signIn({}, credentials(captchaToken));
    await signUp({}, credentials(captchaToken));
    await requestPasswordReset({}, credentials(captchaToken));

    const withCaptcha = expect.objectContaining({ captchaToken });
    expect(auth.signInWithPassword).toHaveBeenCalledWith({
      email,
      password,
      options: withCaptcha,
    });
    expect(auth.signUp).toHaveBeenCalledWith({
      email,
      password,
      options: withCaptcha,
    });
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith(email, withCaptcha);
  });

  it("lets a recovery user retry after a rejected challenge", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({
      error: { code: "captcha_failed" },
    });

    await expect(
      requestPasswordReset({}, credentials(captchaToken)),
    ).resolves.toEqual({ error: "Complete the verification and try again." });
  });
});
