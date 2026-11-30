"use client";

import { ActionForm, SelectField, SubmitButton, TextArea } from "@/components/ui/form";
import { updateEnquiryAction } from "@/modules/enquiries/actions";

export function EnquiryUpdate({
  id,
  status,
  notes,
}: {
  id: string;
  status: string;
  notes: string | null;
}) {
  return (
    <ActionForm
      action={updateEnquiryAction.bind(null, id)}
      className="grid gap-2 sm:grid-cols-[12rem_1fr_auto] sm:items-start"
    >
      <SelectField
        label="Status"
        name="status"
        defaultValue={status}
        options={[
          ["new", "New"],
          ["contacted", "Contacted"],
          ["qualified", "Qualified"],
          ["closed", "Closed"],
          ["spam", "Spam"],
        ]}
      />
      <TextArea label="Internal notes" name="internalNotes" rows={1} defaultValue={notes} />
      <SubmitButton className="btn btn-dark sm:mt-6">Save</SubmitButton>
    </ActionForm>
  );
}
