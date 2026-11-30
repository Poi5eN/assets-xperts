"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDb } from "@/db/client";
import { authorize } from "@/modules/auth/current";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm } from "@/modules/shared/form";

import { saveAgreement } from "./service";
import { agreementInput } from "./validation";

export async function saveAgreementAction(
  propertyId: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("agreement:manage");
    const parsed = parseForm(agreementInput, data);
    if (!parsed.ok) return parsed.state;
    await saveAgreement(getDb(), actor, z.uuid().parse(propertyId), parsed.data);
    revalidatePath("/", "layout");
    return { status: "success", message: "Owner terms saved." };
  });
}
