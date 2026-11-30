"use client";

import { ActionForm, SubmitButton, TextField } from "@/components/ui/form";
import { signInAction } from "@/modules/auth/actions";

export function LoginForm() {
  return (
    <ActionForm action={signInAction} className="mt-5 grid gap-3">
      <TextField label="Email" name="email" type="email" autoComplete="username" required />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <SubmitButton>Sign in</SubmitButton>
    </ActionForm>
  );
}
