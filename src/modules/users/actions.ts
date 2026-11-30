"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDb } from "@/db/client";
import { authorize } from "@/modules/auth/current";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm } from "@/modules/shared/form";

import { createUser, setUserActive, userInput } from "./service";

export async function createUserAction(_previous: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("user:manage");
    const parsed = parseForm(userInput, data);
    if (!parsed.ok) return parsed.state;
    await createUser(getDb(), actor, parsed.data);
    revalidatePath("/admin/users");
    return { status: "success", message: "Account created. Share the password securely." };
  });
}

export async function userActiveAction(
  userId: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("user:manage");
    const active = z.enum(["true", "false"]).parse(data.get("active")) === "true";
    await setUserActive(getDb(), actor, z.uuid().parse(userId), active);
    revalidatePath("/admin/users");
    return { status: "success", message: active ? "Account restored." : "Account deactivated." };
  });
}
