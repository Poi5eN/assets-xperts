import { z } from "zod";

import { checkbox, optionalText, requiredText } from "@/modules/shared/form";

export const AUDIENCES = [
  ["investor", "Buyer"],
  ["owner", "Seller"],
  ["lease_out", "Owner wanting to lease out my property"],
  ["occupier", "Company looking for space"],
  ["broker", "Property broker / channel partner"],
  ["builder", "Property builder"],
  ["contractor", "Fit-out contractor"],
  ["other", "Others"],
] as const;

export type AudienceCode = (typeof AUDIENCES)[number][0];

export function intentToAudience(intent?: string | null): AudienceCode | undefined {
  switch (intent?.trim().toLowerCase()) {
    case "sell-asset":
    case "seller":
      return "owner";
    case "lease-out":
    case "list-building":
      return "lease_out";
    case "buy":
    case "investor":
      return "investor";
    case "broker":
      return "broker";
    case "builder":
      return "builder";
    case "contractor":
    case "interiors":
      return "contractor";
    case "occupier":
    case "lease":
      return "occupier";
    default:
      return undefined;
  }
}

export const enquiryInput = z
  .object({
    name: requiredText(100, "Name"),
    phone: optionalText(24).refine(
      (v) => v === null || (/^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 8),
      "Enter a valid phone number.",
    ),
    email: z.preprocess(
      (v) => (typeof v === "string" && v.trim() ? v.trim().toLowerCase() : null),
      z.email("Enter a valid email address.").max(200).nullable(),
    ),
    company: optionalText(120),
    audience: z.enum(
      AUDIENCES.map(([value]) => value),
      { error: "Tell us who you are." },
    ),
    message: optionalText(1500),
    consent: checkbox.refine(Boolean, "We need your permission to contact you."),
    propertySlug: optionalText(90),
    offeringId: z.preprocess((v) => (v ? v : null), z.uuid().nullable()),
  })
  .refine((v) => v.phone || v.email, {
    path: ["phone"],
    message: "Enter a phone number or an email address.",
  });

export type EnquiryInput = z.output<typeof enquiryInput>;
