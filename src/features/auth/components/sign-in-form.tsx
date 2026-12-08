"use client";

import { Input, Label, TextField } from "@heroui/react";

import { signIn } from "../auth.actions";
import { FormMessage } from "@/components/ui/form-message";
import { AuthSubmit, useAuthForm } from "./auth-submit";

export function SignInForm({ next }: { next?: string }) {
  const [state, formAction, isPending] = useAuthForm(signIn);

  return (
    <form action={formAction} className="all-required flex flex-col gap-5">
      {next ? <input name="next" type="hidden" value={next} /> : null}

      {state.error ? (
        <FormMessage tone="error">{state.error}</FormMessage>
      ) : null}

      <TextField isRequired name="email" type="email">
        <Label>Email</Label>
        <Input autoComplete="email" placeholder="you@example.com" />
      </TextField>

      <TextField isRequired name="password" type="password">
        <Label>Password</Label>
        <Input autoComplete="current-password" />
      </TextField>

      <AuthSubmit attempt={state.attempt} isPending={isPending}>
        {isPending ? "Signing in…" : "Sign in"}
      </AuthSubmit>
    </form>
  );
}
