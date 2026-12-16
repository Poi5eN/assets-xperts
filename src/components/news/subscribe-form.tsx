"use client";

import { ActionForm, CheckField, SubmitButton, TextField } from "@/components/ui/form";
import { subscribeEmailAction } from "@/modules/news/actions";

export function SubscribeForm() {
  return (
    <ActionForm action={subscribeEmailAction} replaceOnSuccess className="grid gap-2.5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <TextField
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </div>
        <SubmitButton className="btn btn-primary shrink-0">Subscribe</SubmitButton>
      </div>
      <CheckField
        label="I agree to receive commercial real estate news updates from Assets Xperts. Unsubscribe any time."
        name="consent"
      />
    </ActionForm>
  );
}
