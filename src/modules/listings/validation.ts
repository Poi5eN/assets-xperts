import { z } from "zod";

import {
  checkbox,
  optionalDate,
  optionalInt,
  optionalNumber,
  optionalText,
  requiredText,
} from "@/modules/shared/form";

const thisYear = new Date().getUTCFullYear();
const maxArea = 100_000_000;

export const propertyInput = z
  .object({
    name: requiredText(120, "Name"),
    propertyTypeId: z.uuid("Choose a property type."),
    locationId: z.uuid("Choose a location."),
    addressLine: optionalText(240),
    postalCode: optionalText(12),
    showFullAddress: checkbox,
    latitude: optionalNumber(-90, 90),
    longitude: optionalNumber(-180, 180),
    summary: optionalText(240),
    description: optionalText(6000),
    totalAreaSqft: optionalInt(1, maxArea),
    yearBuilt: optionalInt(1850, thisYear + 10),
    floors: optionalInt(1, 200),
    isFeatured: checkbox,
    preLeased: checkbox,
    publicTenantSummary: optionalText(200),
  })
  .refine((v) => (v.latitude === null) === (v.longitude === null), {
    path: ["longitude"],
    message: "Enter both latitude and longitude, or neither.",
  });

export type PropertyInput = z.output<typeof propertyInput>;

export const offeringInput = z
  .object({
    kind: z.enum(["lease", "sale"]),
    unitLabel: requiredText(80, "Unit"),
    areaSqft: z.coerce.number().int("Enter a whole number.").min(1, "Enter the area.").max(maxArea),
    priceAmount: optionalNumber(1, 999_999_999_999),
    priceBasis: z.preprocess(
      (v) => (v === "" || v === undefined ? null : v),
      z.enum(["per_sqft_month", "per_month", "per_sqft", "total"]).nullable(),
    ),
    priceVisible: checkbox,
    availableFrom: optionalDate,
  })
  .superRefine((v, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (v.priceAmount !== null && v.priceBasis === null) {
      issue("priceBasis", "Choose how the price is quoted.");
    }
    if (v.priceAmount === null && v.priceBasis !== null) {
      issue("priceAmount", "Enter the price, or clear the basis.");
    }
    if (v.priceVisible && v.priceAmount === null) {
      issue("priceAmount", "A price is needed before it can be shown.");
    }
    const allowed = v.kind === "lease" ? ["per_sqft_month", "per_month"] : ["per_sqft", "total"];
    if (v.priceBasis && !allowed.includes(v.priceBasis)) {
      issue("priceBasis", `That basis does not apply to a ${v.kind}.`);
    }
  });

export type OfferingInput = z.output<typeof offeringInput>;

export const deliveryInput = z.object({
  outcome: z.enum(["leased", "sold", "asset_managed", "interiors"]),
  completedOn: z.iso.date("Enter the completion date."),
  areaSqft: z.coerce.number().int("Enter a whole number.").min(1, "Enter the area.").max(maxArea),
  headline: optionalText(160),
  mediaId: z
    .preprocess((v) => (v === "" || v === undefined ? null : v), z.uuid().nullable())
    .default(null),
  isPublic: checkbox,
});

export type DeliveryInput = z.output<typeof deliveryInput>;

export type AttributeDefinition = {
  key: string;
  label: string;
  dataType: "text" | "number" | "boolean";
  unit: string | null;
};

/**
 * Turns `attr.<key>` form fields into the stored object. Unknown keys are ignored and
 * existing values whose definition was retired are preserved.
 */
export function parseAttributes(
  definitions: AttributeDefinition[],
  data: FormData,
  existing: Record<string, string | number | boolean> = {},
) {
  const values = { ...existing };
  const errors: Record<string, string[]> = {};
  for (const definition of definitions) {
    const field = `attr.${definition.key}`;
    const raw = String(data.get(field) ?? "").trim();
    if (raw === "") {
      delete values[definition.key];
    } else if (definition.dataType === "number") {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) values[definition.key] = parsed;
      else errors[field] = [`${definition.label} must be a number.`];
    } else if (definition.dataType === "boolean") {
      if (raw === "true" || raw === "false") values[definition.key] = raw === "true";
      else errors[field] = [`Choose yes or no for ${definition.label}.`];
    } else if (raw.length > 200) {
      errors[field] = ["Use 200 characters or fewer."];
    } else {
      values[definition.key] = raw;
    }
  }
  return { values, errors };
}

const single = (value: unknown) => (Array.isArray(value) ? value[0] : value);
const lenient = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => single(v) || undefined, schema.optional()).catch(undefined);

/** Public URLs are user input: anything invalid is ignored rather than rejected. */
export const sectionFilters = z.object({
  city: lenient(z.string().regex(/^[a-z0-9-]{1,80}$/)),
  type: lenient(z.string().regex(/^[a-z0-9-]{1,80}$/)),
  minArea: lenient(z.coerce.number().int().positive().max(maxArea)),
  outcome: lenient(z.enum(["leased", "sold", "asset_managed", "interiors"])),
  page: lenient(z.coerce.number().int().min(1).max(1000)),
});

export type SectionFilters = z.output<typeof sectionFilters>;
