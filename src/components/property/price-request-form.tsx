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

/**
 * Unified Price-on-Request form used identically across every For-Lease and
 * Pre-Leased For-Sale property detail page (no Area, Location, or "Interested in" fields).
 */
export function PriceRequestForm({
  propertySlug,
  propertyName,
  offeringId,
}: {
  propertySlug: string;
  propertyName: string;
  offeringId?: string;
}) {
  return (
    <ActionForm
      action={submitEnquiryAction}
      replaceOnSuccess
      className="flex flex-1 flex-col justify-between gap-3"
    >
      <input type="hidden" name="propertySlug" value={propertySlug} />
      <input type="hidden" name="offeringId" value={offeringId ?? ""} />
      {/* Honeypot for bots. Hidden from people and assistive technology. */}
      <div hidden>
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="border-line bg-paper flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs">
        <span className="text-muted font-medium">Property</span>
        <span className="text-ink truncate font-semibold">{propertyName}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Name" name="name" autoComplete="name" required />
        <TextField label="Company" name="company" autoComplete="organization" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Phone" name="phone" type="tel" autoComplete="tel" />
        <TextField label="Email" name="email" type="email" autoComplete="email" />
      </div>

      <SelectField
        label="You are"
        name="audience"
        options={AUDIENCES}
        placeholder="Choose one"
        required
      />

      <TextArea label="Message" name="message" rows={2} />
      <CheckField label="Assets Xperts may contact me about this enquiry." name="consent" />
      <SubmitButton className="btn btn-primary w-full">Request price details</SubmitButton>
    </ActionForm>
  );
}
