import { z } from "zod";

import { optionalDate, optionalNumber, optionalText } from "@/modules/shared/form";

export const agreementInput = z
  .object({
    basis: z.enum(["owned", "mou"], { error: "Choose owned or MOU." }),
    ownerName: optionalText(160),
    ownerContact: optionalText(160),
    agreedOwnerAmount: optionalNumber(1, 999_999_999_999),
    signedOn: optionalDate,
    expiresOn: optionalDate,
    notes: optionalText(2000),
  })
  .superRefine((v, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (v.basis === "mou" && !v.ownerName) issue("ownerName", "Name the owner on the MOU.");
    if (v.basis === "mou" && !v.signedOn) issue("signedOn", "Enter the MOU signing date.");
    if (v.signedOn && v.expiresOn && v.expiresOn < v.signedOn) {
      issue("expiresOn", "Expiry cannot be before signing.");
    }
  });

export type AgreementInput = z.output<typeof agreementInput>;
