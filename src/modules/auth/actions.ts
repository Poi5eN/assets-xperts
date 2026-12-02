"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb } from "@/db/client";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm, requiredText } from "@/modules/shared/form";

import { clientIp, requireActor, SESSION_COOKIE } from "./current";
import { changePassword, endSession, signIn } from "./service";

const credentials = z.object({
  email: requiredText(200, "Email"),
  password: z.string().min(1, "Password is required.").max(200),
});

export async function signInAction(_previous: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const parsed = parseForm(credentials, data);
    if (!parsed.ok) return parsed.state;
    const session = await signIn(getDb(), { ...parsed.data, ip: await clientIp() });
    (await cookies()).set(SESSION_COOKIE, session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: session.expiresAt,
    });
    redirect("/admin");
  });
}

export async function signOutAction(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await endSession(getDb(), token);
  store.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required.").max(200),
  newPassword: z.string().min(12, "New password must be at least 12 characters.").max(200),
});

export async function changePasswordAction(
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await requireActor();
    const parsed = parseForm(passwordChangeSchema, data);
    if (!parsed.ok) return parsed.state;
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    await changePassword(getDb(), actor, token, parsed.data);
    return {
      status: "success",
      message: "Password updated. Other active sessions were signed out.",
    };
  });
}
