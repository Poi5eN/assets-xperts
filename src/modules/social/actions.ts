"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDb } from "@/db/client";
import { authorize } from "@/modules/auth/current";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm } from "@/modules/shared/form";

import * as service from "./service";

export async function createSocialPostAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("news:manage");
    const parsed = parseForm(service.socialPostInput, data);
    if (!parsed.ok) return parsed.state;
    await service.createSocialPost(getDb(), actor, parsed.data);
    revalidatePath("/social");
    revalidatePath("/admin/social");
    return { status: "success", message: "Social post added." };
  });
}

export async function deleteSocialPostAction(
  id: string,
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("news:manage");
    await service.deleteSocialPost(getDb(), actor, z.uuid().parse(id));
    revalidatePath("/social");
    revalidatePath("/admin/social");
    return { status: "success", message: "Removed." };
  });
}
