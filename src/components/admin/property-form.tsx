"use client";

import { useRef } from "react";

import {
  ActionForm,
  CheckField,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/ui/form";
import type { SaleDealSummary } from "@/db/schema";
import { savePropertyAction } from "@/modules/listings/actions";
import {
  type AttributeDefinition,
  parseGoogleMapsCoords,
  type PropertyInput,
} from "@/modules/listings/validation";

export function PropertyForm({
  property,
  options,
}: {
  property?: PropertyInput & {
    id: string;
    version: number;
    attributes: Record<string, string | number | boolean>;
    saleDealSummary?: SaleDealSummary | null;
  };
  options: {
    types: [string, string][];
    locations: [string, string][];
    attributes: AttributeDefinition[];
  };
}) {
  const latRef = useRef<HTMLInputElement | null>(null);
  const lngRef = useRef<HTMLInputElement | null>(null);

  function handleMapsLinkChange(value: string) {
    const coords = parseGoogleMapsCoords(value);
    if (!coords) return;
    if (latRef.current) latRef.current.value = String(coords.latitude);
    if (lngRef.current) lngRef.current.value = String(coords.longitude);
  }

  return (
    <ActionForm
      action={savePropertyAction.bind(null, property?.id ?? null)}
      className="grid gap-4 sm:grid-cols-2"
    >
      {property && <input type="hidden" name="version" value={property.version} />}
      <TextField
        label="Name"
        name="name"
        required
        defaultValue={property?.name}
        className="col-span-full"
      />
      <SelectField
        label="Property type"
        name="propertyTypeId"
        required
        placeholder="Choose"
        options={options.types}
        defaultValue={property?.propertyTypeId}
      />
      <SelectField
        label="Location"
        name="locationId"
        required
        placeholder="Choose"
        options={options.locations}
        defaultValue={property?.locationId}
      />
      <TextField label="Address" name="addressLine" defaultValue={property?.addressLine} />
      <TextField label="PIN code" name="postalCode" defaultValue={property?.postalCode} />
      <CheckField
        label="Show the full address and map publicly (confirm the owner agrees)"
        name="showFullAddress"
        defaultChecked={property?.showFullAddress}
        className="col-span-full"
      />
      <div className="col-span-full">
        <label className="text-sm font-medium">
          Google Maps link (auto-fills latitude &amp; longitude)
          <input
            type="url"
            placeholder="Paste a Google Maps URL containing @lat,lng or q=lat,lng"
            onChange={(e) => handleMapsLinkChange(e.target.value)}
            className="field"
          />
        </label>
      </div>
      <label className="text-sm font-medium">
        Latitude
        <input
          ref={latRef}
          name="latitude"
          type="number"
          step="any"
          defaultValue={property?.latitude ?? ""}
          className="field"
        />
      </label>
      <label className="text-sm font-medium">
        Longitude
        <input
          ref={lngRef}
          name="longitude"
          type="number"
          step="any"
          defaultValue={property?.longitude ?? ""}
          className="field"
        />
      </label>
      <TextArea
        label="Short summary"
        name="summary"
        rows={2}
        hint="Up to 240 characters. Needed to publish."
        defaultValue={property?.summary}
        className="col-span-full"
      />
      <TextArea
        label="Description"
        name="description"
        rows={5}
        defaultValue={property?.description}
        className="col-span-full"
      />
      <TextField
        label="Building area (sq ft)"
        name="totalAreaSqft"
        type="number"
        defaultValue={property?.totalAreaSqft}
      />
      <TextField
        label="Year built"
        name="yearBuilt"
        type="number"
        defaultValue={property?.yearBuilt}
      />
      <TextField label="Floors" name="floors" type="number" defaultValue={property?.floors} />
      {options.attributes.map((attribute) => {
        const name = `attr.${attribute.key}`;
        const value = property?.attributes[attribute.key];
        const label = attribute.unit ? `${attribute.label} (${attribute.unit})` : attribute.label;
        return attribute.dataType === "boolean" ? (
          <SelectField
            key={name}
            label={label}
            name={name}
            placeholder="Not stated"
            options={[
              ["true", "Yes"],
              ["false", "No"],
            ]}
            defaultValue={value === undefined ? "" : String(value)}
          />
        ) : (
          <TextField
            key={name}
            label={label}
            name={name}
            type={attribute.dataType}
            defaultValue={value as string | number | undefined}
          />
        );
      })}
      <TextArea
        label="Connectivity (one bullet per line)"
        name="connectivity"
        rows={3}
        defaultValue={property?.connectivity?.join("\n")}
        className="col-span-full"
      />
      <TextArea
        label="Nearby tenants (one per line)"
        name="nearbyTenants"
        rows={2}
        defaultValue={property?.nearbyTenants?.join("\n")}
        className="col-span-full"
      />
      <TextArea
        label="Building features (one per line)"
        name="features"
        rows={3}
        defaultValue={property?.features?.join("\n")}
        className="col-span-full"
      />
      <CheckField
        label="Pre-leased asset (required before any sale offering can publish)"
        name="preLeased"
        defaultChecked={property?.preLeased}
        className="col-span-full"
      />
      <details className="border-line bg-sand/50 col-span-full rounded-lg border p-4">
        <summary className="cursor-pointer text-sm font-semibold">
          Pre-leased sale deal summary (with per-field public switches)
        </summary>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <TextField
            label="Tenant name"
            name="deal.tenantName"
            defaultValue={property?.saleDealSummary?.tenantName}
          />
          <CheckField
            label="Show tenant name publicly"
            name="deal.tenantNamePublic"
            defaultChecked={property?.saleDealSummary?.tenantNamePublic}
          />
          <TextArea
            label="Tenant brief"
            name="deal.tenantBrief"
            rows={2}
            defaultValue={property?.saleDealSummary?.tenantBrief}
            className="col-span-full"
          />
          <CheckField
            label="Show tenant brief publicly"
            name="deal.tenantBriefPublic"
            defaultChecked={property?.saleDealSummary?.tenantBriefPublic}
            className="col-span-full"
          />
          <TextField
            label="Min area (sq ft)"
            name="deal.minAreaSqft"
            type="number"
            defaultValue={property?.saleDealSummary?.minAreaSqft}
          />
          <TextField
            label="Max area (sq ft)"
            name="deal.maxAreaSqft"
            type="number"
            defaultValue={property?.saleDealSummary?.maxAreaSqft}
          />
          <CheckField
            label="Show deal area publicly"
            name="deal.areaPublic"
            defaultChecked={property?.saleDealSummary?.areaPublic}
            className="col-span-full"
          />
          <TextField
            label="Monthly rent (₹)"
            name="deal.monthlyRent"
            type="number"
            defaultValue={property?.saleDealSummary?.monthlyRent}
          />
          <CheckField
            label="Show monthly rent publicly"
            name="deal.monthlyRentPublic"
            defaultChecked={property?.saleDealSummary?.monthlyRentPublic}
          />
          <TextField
            label="Security deposit"
            name="deal.securityDeposit"
            defaultValue={property?.saleDealSummary?.securityDeposit}
          />
          <CheckField
            label="Show security deposit publicly"
            name="deal.securityDepositPublic"
            defaultChecked={property?.saleDealSummary?.securityDepositPublic}
          />
          <TextField
            label="Lease tenure (years)"
            name="deal.leaseTenureYears"
            type="number"
            defaultValue={property?.saleDealSummary?.leaseTenureYears}
          />
          <CheckField
            label="Show lease tenure publicly"
            name="deal.leaseTenurePublic"
            defaultChecked={property?.saleDealSummary?.leaseTenurePublic}
          />
          <TextField
            label="Lock-in (years)"
            name="deal.lockInYears"
            type="number"
            defaultValue={property?.saleDealSummary?.lockInYears}
          />
          <CheckField
            label="Show lock-in publicly"
            name="deal.lockInPublic"
            defaultChecked={property?.saleDealSummary?.lockInPublic}
          />
          <TextField
            label="Escalation (e.g. 15% every 3 years)"
            name="deal.escalation"
            defaultValue={property?.saleDealSummary?.escalation}
          />
          <CheckField
            label="Show escalation publicly"
            name="deal.escalationPublic"
            defaultChecked={property?.saleDealSummary?.escalationPublic}
          />
          <TextField
            label="Unit sizes note (e.g. 535 & 850 sq ft multiples)"
            name="deal.unitSizesNote"
            defaultValue={property?.saleDealSummary?.unitSizesNote}
          />
          <CheckField
            label="Show unit sizes publicly"
            name="deal.unitSizesPublic"
            defaultChecked={property?.saleDealSummary?.unitSizesPublic}
          />
          <TextField
            label="Commencement date"
            name="deal.commencementDate"
            type="date"
            defaultValue={property?.saleDealSummary?.commencementDate}
          />
          <CheckField
            label="Show commencement date publicly"
            name="deal.commencementDatePublic"
            defaultChecked={property?.saleDealSummary?.commencementDatePublic}
          />
          <TextField
            label="Asking price (₹)"
            name="deal.askingPrice"
            type="number"
            defaultValue={property?.saleDealSummary?.askingPrice}
          />
          <CheckField
            label="Show asking price publicly"
            name="deal.askingPricePublic"
            defaultChecked={property?.saleDealSummary?.askingPricePublic}
          />
        </div>
      </details>
      <TextField
        label="Public tenant description (optional)"
        name="publicTenantSummary"
        hint="Only public descriptions cleared by the owner, e.g. Multinational technology occupier."
        defaultValue={property?.publicTenantSummary}
        className="col-span-full"
      />
      <CheckField
        label="Feature this property first in lists"
        name="isFeatured"
        defaultChecked={property?.isFeatured}
        className="col-span-full"
      />
      <CheckField
        label="Active (visible on public site when published)"
        name="isActive"
        defaultChecked={property?.isActive ?? true}
        className="col-span-full"
      />
      <div>
        <SubmitButton>{property ? "Save details" : "Create draft"}</SubmitButton>
      </div>
    </ActionForm>
  );
}
