"use client";

import {
  ActionForm,
  CheckField,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/ui/form";
import { savePropertyAction } from "@/modules/listings/actions";
import type { AttributeDefinition, PropertyInput } from "@/modules/listings/validation";

export function PropertyForm({
  property,
  options,
}: {
  property?: PropertyInput & {
    id: string;
    version: number;
    attributes: Record<string, string | number | boolean>;
  };
  options: {
    types: [string, string][];
    locations: [string, string][];
    attributes: AttributeDefinition[];
  };
}) {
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
      <TextField label="Latitude" name="latitude" type="number" defaultValue={property?.latitude} />
      <TextField
        label="Longitude"
        name="longitude"
        type="number"
        defaultValue={property?.longitude}
      />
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
      <CheckField
        label="Pre-leased asset (required before any sale offering can publish)"
        name="preLeased"
        defaultChecked={property?.preLeased}
        className="col-span-full"
      />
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
      <div>
        <SubmitButton>{property ? "Save details" : "Create draft"}</SubmitButton>
      </div>
    </ActionForm>
  );
}
