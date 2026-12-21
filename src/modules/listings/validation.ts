import { z } from "zod";

import type { SaleDealSummary } from "@/db/schema";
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

const listLines = z.preprocess(
  (v) =>
    Array.isArray(v)
      ? v
      : typeof v === "string"
        ? v
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
  z.array(z.string().max(160)).max(24),
);

export function parseGoogleMapsCoords(url: string): { latitude: number; longitude: number } | null {
  const clean = url.trim();
  if (!clean) return null;
  const match =
    clean.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/) ??
    clean.match(/[?&](?:q|ll)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/) ??
    clean.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (!match) return null;
  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  ) {
    return null;
  }
  return { latitude, longitude };
}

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
    connectivity: listLines.default([]),
    nearbyTenants: listLines.default([]),
    features: listLines.default([]),
    isFeatured: checkbox,
    isActive: checkbox,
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
    floorLabel: optionalText(60),
    areaSqft: z.coerce.number().int("Enter a whole number.").min(1, "Enter the area.").max(maxArea),
    superAreaSqft: optionalInt(1, maxArea),
    carpetAreaSqft: optionalInt(1, maxArea),
    coveredAreaSqft: optionalInt(1, maxArea),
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
  floorLabel: optionalText(60).optional(),
  clientName: optionalText(120).optional(),
  clientNamePublic: checkbox.optional(),
  builderName: optionalText(120).optional(),
  builderNamePublic: checkbox.optional(),
  ownerName: optionalText(120).optional(),
  ownerNamePublic: checkbox.optional(),
  storyLine: optionalText(220).optional(),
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

export function parseSaleDealSummary(data: FormData): SaleDealSummary | null {
  const str = (k: string) => {
    const raw = data.get(k);
    return typeof raw === "string" && raw.trim() ? raw.trim() : undefined;
  };
  const num = (k: string) => {
    const raw = str(k);
    if (!raw) return undefined;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };
  const bool = (k: string) => data.get(k) === "on" || data.get(k) === "true";

  const summary: SaleDealSummary = {
    tenantName: str("deal.tenantName"),
    tenantNamePublic: bool("deal.tenantNamePublic"),
    tenantBrief: str("deal.tenantBrief"),
    tenantBriefPublic: bool("deal.tenantBriefPublic"),
    minAreaSqft: num("deal.minAreaSqft"),
    maxAreaSqft: num("deal.maxAreaSqft"),
    areaPublic: bool("deal.areaPublic"),
    unitSizesNote: str("deal.unitSizesNote"),
    unitSizesPublic: bool("deal.unitSizesPublic"),
    monthlyRent: num("deal.monthlyRent"),
    monthlyRentNote: str("deal.monthlyRentNote"),
    monthlyRentPublic: bool("deal.monthlyRentPublic"),
    securityDeposit: str("deal.securityDeposit"),
    securityDepositPublic: bool("deal.securityDepositPublic"),
    leaseTenureYears: num("deal.leaseTenureYears"),
    leaseTenurePublic: bool("deal.leaseTenurePublic"),
    lockInYears: num("deal.lockInYears"),
    lockInPublic: bool("deal.lockInPublic"),
    escalation: str("deal.escalation"),
    escalationPublic: bool("deal.escalationPublic"),
    commencementDate: str("deal.commencementDate"),
    commencementDatePublic: bool("deal.commencementDatePublic"),
    askingPrice: num("deal.askingPrice"),
    askingPricePublic: bool("deal.askingPricePublic"),
  };

  const hasValue = Object.entries(summary).some(([, v]) => v !== undefined && v !== false);
  return hasValue ? summary : null;
}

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
