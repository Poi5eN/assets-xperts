"use client";

import {
  ActionForm,
  CheckField,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/ui/form";
import { submitEnquiryAction } from "@/modules/enquiries/actions";
import { AUDIENCES } from "@/modules/enquiries/validation";

export function EnquiryForm({
  propertySlug,
  offerings = [],
  compact = false,
  defaultAudience,
}: {
  propertySlug?: string;
  offerings?: Array<readonly [id: string, label: string]>;
  compact?: boolean;
  defaultAudience?: string;
}) {
  return (
    <ActionForm
      action={submitEnquiryAction}
      replaceOnSuccess
      className={compact ? "grid gap-2.5" : "grid gap-3"}
    >
      <input type="hidden" name="propertySlug" value={propertySlug ?? ""} />
      {/* Honeypot for bots. Hidden from people and assistive technology. */}
      <div hidden>
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <TextField label="Name" name="name" autoComplete="name" required />
      <div className={compact ? "grid gap-2.5 sm:grid-cols-2" : "grid gap-3"}>
        <TextField label="Phone" name="phone" type="tel" autoComplete="tel" hint="Phone or email" />
        <TextField label="Email" name="email" type="email" autoComplete="email" />
      </div>
      <div className={compact ? "grid gap-2.5 sm:grid-cols-2" : "grid gap-3"}>
        <TextField label="Company" name="company" autoComplete="organization" />
        <SelectField
          label="You are"
          name="audience"
          options={AUDIENCES}
          placeholder="Choose one"
          defaultValue={defaultAudience}
          required
        />
      </div>
      {offerings.length > 1 && (
        <SelectField
          label="Interested in"
          name="offeringId"
          options={offerings}
          placeholder="Not sure yet"
        />
      )}
      <TextArea label="Message" name="message" rows={compact ? 2 : 3} />
      <CheckField label="Assets Xperts may contact me about this enquiry." name="consent" />
      <SubmitButton className="btn btn-primary">Send enquiry</SubmitButton>
    </ActionForm>
  );
}
