"use client";

import { ActionForm, SelectField, SubmitButton, TextField } from "@/components/ui/form";
import { changePasswordAction } from "@/modules/auth/actions";
import { addTaxonomyAction } from "@/modules/taxonomy/actions";
import { createUserAction, userActiveAction } from "@/modules/users/actions";

export function TaxonomyForm({
  entry,
  cities = [],
}: {
  entry: "type" | "location" | "attribute";
  cities?: [string, string][];
}) {
  return (
    <ActionForm action={addTaxonomyAction} className="mt-4 grid gap-3">
      <input type="hidden" name="entry" value={entry} />
      <TextField label="Name" name="name" required />
      {entry === "location" && (
        <SelectField
          label="Inside city"
          name="parentId"
          placeholder="This is a city"
          options={cities}
        />
      )}
      {entry === "attribute" && (
        <>
          <SelectField
            label="Value type"
            name="dataType"
            defaultValue="text"
            options={[
              ["text", "Text"],
              ["number", "Number"],
              ["boolean", "Yes or no"],
            ]}
          />
          <TextField label="Unit" name="unit" hint="Optional, for example kVA" />
        </>
      )}
      <SubmitButton>Add</SubmitButton>
    </ActionForm>
  );
}

export function NewUserForm() {
  return (
    <ActionForm action={createUserAction} className="mt-4 grid gap-3 sm:grid-cols-2">
      <TextField label="Name" name="name" required autoComplete="off" />
      <TextField label="Email" name="email" type="email" required autoComplete="off" />
      <SelectField
        label="Role"
        name="role"
        defaultValue="editor"
        options={[
          ["editor", "Editor: listings and enquiries"],
          ["admin", "Admin: everything"],
        ]}
      />
      <TextField
        label="Temporary password"
        name="password"
        type="password"
        required
        autoComplete="new-password"
        hint="At least 12 characters"
      />
      <div>
        <SubmitButton>Create account</SubmitButton>
      </div>
    </ActionForm>
  );
}

export function UserActiveButton({ id, active }: { id: string; active: boolean }) {
  return (
    <ActionForm action={userActiveAction.bind(null, id)}>
      <SubmitButton name="active" value={String(!active)} className="btn btn-quiet py-1.5">
        {active ? "Deactivate" : "Restore"}
      </SubmitButton>
    </ActionForm>
  );
}

export function ChangePasswordForm() {
  return (
    <ActionForm
      action={changePasswordAction}
      replaceOnSuccess
      className="mt-4 grid gap-3 sm:grid-cols-2"
    >
      <TextField
        label="Current password"
        name="currentPassword"
        type="password"
        required
        autoComplete="current-password"
      />
      <TextField
        label="New password"
        name="newPassword"
        type="password"
        required
        autoComplete="new-password"
        hint="At least 12 characters. Signs out other devices."
      />
      <div className="sm:col-span-2">
        <SubmitButton className="btn btn-quiet">Update password</SubmitButton>
      </div>
    </ActionForm>
  );
}
