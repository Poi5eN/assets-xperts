"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDb } from "@/db/client";
import { authorize } from "@/modules/auth/current";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm } from "@/modules/shared/form";

import * as service from "./service";

export async function createRelationshipAction(
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:write");
    const parsed = parseForm(service.relationshipInput, data);
    if (!parsed.ok) return parsed.state;
    await service.createRelationship(getDb(), actor, parsed.data);
    revalidatePath("/");
    revalidatePath("/admin/relationships");
    return { status: "success", message: "Organisation added." };
  });
}

export async function toggleRelationshipAction(
  id: string,
  next: { isPublished: boolean; permissionConfirmed: boolean },
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:write");
    await service.toggleRelationshipPublish(getDb(), actor, z.uuid().parse(id), next);
    revalidatePath("/");
    revalidatePath("/admin/relationships");
    return { status: "success", message: "Updated." };
  });
}

export async function deleteRelationshipAction(
  id: string,
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:write");
    await service.deleteRelationship(getDb(), actor, z.uuid().parse(id));
    revalidatePath("/");
    revalidatePath("/admin/relationships");
    return { status: "success", message: "Removed." };
  });
}
