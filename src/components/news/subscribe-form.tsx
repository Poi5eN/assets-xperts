"use client";

import { ActionForm, CheckField, SubmitButton, TextField } from "@/components/ui/form";
import { subscribeEmailAction } from "@/modules/news/actions";

export function SubscribeForm() {
  return (
    <ActionForm action={subscribeEmailAction} replaceOnSuccess className="grid gap-3">
      <TextField label="Email address" name="email" type="email" autoComplete="email" required />
      <CheckField
        label="I agree to receive commercial real estate news updates from Assets Xperts. Unsubscribe any time."
        name="consent"
      />
      <div>
        <SubmitButton className="btn btn-primary">Subscribe</SubmitButton>
      </div>
    </ActionForm>
  );
}
