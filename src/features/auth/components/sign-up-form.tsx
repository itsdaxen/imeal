"use client";

import { Description, Input, Label, TextField } from "@heroui/react";

import { signUp } from "../auth.actions";
import { FormMessage } from "@/components/ui/form-message";
import { AuthSubmit, useAuthForm } from "./auth-submit";

export function SignUpForm() {
  const [state, formAction, isPending] = useAuthForm(signUp);

  if (state.notice) {
    return <FormMessage tone="notice">{state.notice}</FormMessage>;
  }

  return (
    <form action={formAction} className="all-required flex flex-col gap-5">
      {state.error ? (
        <FormMessage tone="error">{state.error}</FormMessage>
      ) : null}

      <TextField name="displayName">
        <Label>Display name</Label>
        <Input autoComplete="name" placeholder="Optional" />
      </TextField>

      <TextField isRequired name="email" type="email">
        <Label>Email</Label>
        <Input autoComplete="email" placeholder="you@example.com" />
      </TextField>

      <TextField isRequired name="password" type="password">
        <Label>Password</Label>
        <Input autoComplete="new-password" />
        <Description>At least 8 characters.</Description>
      </TextField>

      <AuthSubmit attempt={state.attempt} isPending={isPending}>
        {isPending ? "Creating account…" : "Create account"}
      </AuthSubmit>
    </form>
  );
}
