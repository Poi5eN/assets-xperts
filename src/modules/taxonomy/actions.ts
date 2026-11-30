"use server";

import { revalidatePath } from "next/cache";

import { getDb } from "@/db/client";
import { authorize } from "@/modules/auth/current";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm } from "@/modules/shared/form";

import { addTaxonomyEntry, taxonomyInput } from "./service";

export async function addTaxonomyAction(_previous: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("taxonomy:manage");
    const parsed = parseForm(taxonomyInput, data);
    if (!parsed.ok) return parsed.state;
    await addTaxonomyEntry(getDb(), actor, parsed.data);
    revalidatePath("/", "layout");
    return { status: "success", message: `Added ${parsed.data.name}.` };
  });
}
