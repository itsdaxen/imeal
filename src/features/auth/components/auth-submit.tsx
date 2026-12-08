"use client";

import { useActionState, useState, type ComponentProps } from "react";
import { Button } from "@heroui/react";
import { Turnstile } from "@marsidev/react-turnstile";

import { FormMessage } from "@/components/ui/form-message";

import type { AuthFormState } from "../auth.actions";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function useAuthForm(
  action: (previous: AuthFormState, data: FormData) => Promise<AuthFormState>,
) {
  return useActionState(
    async (previous: AuthFormState & { attempt: number }, data: FormData) => ({
      ...(await action(previous, data)),
      attempt: previous.attempt + 1,
    }),
    { attempt: 0 },
  );
}

export function AuthSubmit({
  attempt,
  ...button
}: ComponentProps<typeof Button> & { attempt: number }) {
  // Recreate the widget after submission because a token can only be used once.
  return <CaptchaSubmit key={attempt} {...button} />;
}

function CaptchaSubmit({
  isDisabled,
  ...button
}: ComponentProps<typeof Button>) {
  const [token, setToken] = useState("");
  const [failed, setFailed] = useState(false);

  function verificationFailed() {
    setToken("");
    setFailed(true);
  }

  return (
    <>
      {siteKey ? (
        <>
          <input type="hidden" name="cf-turnstile-response" value={token} />
          <Turnstile
            siteKey={siteKey}
            options={{
              appearance: "interaction-only",
              size: "compact",
              responseField: false,
            }}
            scriptOptions={{ onError: verificationFailed }}
            onSuccess={(response) => {
              setToken(response);
              setFailed(false);
            }}
            onExpire={() => setToken("")}
            onError={verificationFailed}
            onUnsupported={verificationFailed}
            onTimeout={verificationFailed}
          />
        </>
      ) : null}
      {failed ? (
        <FormMessage tone="error">
          Verification couldn’t load. Allow Cloudflare challenges and refresh
          the page.
        </FormMessage>
      ) : null}
      <Button
        className="w-full"
        type="submit"
        {...button}
        isDisabled={isDisabled || Boolean(siteKey && !token)}
      />
    </>
  );
}
