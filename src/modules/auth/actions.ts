"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb } from "@/db/client";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm, requiredText } from "@/modules/shared/form";

import { clientIp, SESSION_COOKIE } from "./current";
import { endSession, signIn } from "./service";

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
