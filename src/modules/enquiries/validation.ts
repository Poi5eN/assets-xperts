import { z } from "zod";

import { checkbox, optionalText, requiredText } from "@/modules/shared/form";

export const AUDIENCES = [
  ["broker", "Property broker or consultant"],
  ["occupier", "Business looking for space"],
  ["investor", "Investor or buyer"],
  ["owner", "Owner or developer"],
  ["contractor", "Interior or fit-out contractor"],
  ["other", "Something else"],
] as const;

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
