"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDb } from "@/db/client";
import { authorize, clientIp } from "@/modules/auth/current";
import { runAction } from "@/modules/shared/action";
import { type FormState, optionalText, parseForm } from "@/modules/shared/form";
import { isStaticDataMode } from "@/modules/shared/static-mode";

import { createEnquiry, ENQUIRY_STATUSES, updateEnquiry } from "./service";
import { enquiryInput } from "./validation";

const thanks: FormState = {
  status: "success",
  message: "Enquiry received. Our team will contact you.",
};

export async function submitEnquiryAction(
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    // Honeypot: people never see this field. Bots get the same answer and nothing is stored.
    if (data.get("website")) return thanks;
    const parsed = parseForm(enquiryInput, data);
    if (!parsed.ok) return parsed.state;
    if (isStaticDataMode()) return thanks;
    await createEnquiry(getDb(), parsed.data, await clientIp());
    return thanks;
  });
}

export async function updateEnquiryAction(
  enquiryId: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("enquiry:manage");
    const parsed = parseForm(
      z.object({ status: z.enum(ENQUIRY_STATUSES), internalNotes: optionalText(2000) }),
      data,
    );
    if (!parsed.ok) return parsed.state;
    await updateEnquiry(getDb(), actor, z.uuid().parse(enquiryId), parsed.data);
    revalidatePath("/admin", "layout");
    return { status: "success", message: "Saved." };
  });
}
