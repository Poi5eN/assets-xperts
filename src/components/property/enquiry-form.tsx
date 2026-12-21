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
import { AUDIENCES, ENQUIRY_LOCATIONS } from "@/modules/enquiries/validation";

const LOCATION_OPTIONS = ENQUIRY_LOCATIONS.map((city) => [city, city] as const);

export function EnquiryForm({
  compact = false,
  defaultAudience,
}: {
  compact?: boolean;
  defaultAudience?: string;
}) {
  return (
    <ActionForm
      action={submitEnquiryAction}
      replaceOnSuccess
      className={compact ? "flex flex-1 flex-col justify-between gap-2" : "grid gap-3"}
    >
      {/* Honeypot for bots. Hidden from people and assistive technology. */}
      <div hidden>
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={compact ? "grid gap-2 sm:grid-cols-2" : "grid gap-3"}>
        <TextField label="Name" name="name" autoComplete="name" required />
        <TextField label="Company" name="company" autoComplete="organization" />
      </div>

      <div className={compact ? "grid gap-2 sm:grid-cols-2" : "grid gap-3"}>
        <TextField
          label="Phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          hint={compact ? undefined : "Phone or email"}
        />
        <TextField label="Email" name="email" type="email" autoComplete="email" />
      </div>

      <SelectField
        label="You are"
        name="audience"
        options={AUDIENCES}
        placeholder="Choose one"
        defaultValue={defaultAudience}
        required
      />

      <div className={compact ? "grid gap-2 sm:grid-cols-2" : "grid gap-3 sm:grid-cols-2"}>
        <TextField label="Area (sq ft)" name="areaSqft" type="number" />
        <SelectField
          label="Location"
          name="location"
          options={LOCATION_OPTIONS}
          placeholder="Choose city"
        />
      </div>

      <TextArea label="Message" name="message" rows={compact ? 2 : 3} />
      <CheckField label="Assets Xperts may contact me about this enquiry." name="consent" />
      <SubmitButton className="btn btn-primary">Send enquiry</SubmitButton>
    </ActionForm>
  );
}
