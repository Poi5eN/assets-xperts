import "server-only";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getDb } from "@/db/client";
import { DomainError } from "@/modules/shared/errors";

import { type Actor, can, type Permission } from "./policy";
import { findActor } from "./service";

export const SESSION_COOKIE = "ax_session";

export const getActor = cache(async (): Promise<Actor | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? findActor(getDb(), token) : null;
});

/** For admin pages. Every page calls this itself; a layout check alone is not a boundary. */
export async function requireActor(permission?: Permission): Promise<Actor> {
  const actor = await getActor();
  if (!actor) redirect("/admin/login");
  if (permission && !can(actor, permission)) redirect("/admin?denied=1");
  return actor;
}

/** For Server Actions, which are public endpoints and must authorise every call. */
export async function authorize(permission: Permission): Promise<Actor> {
  const actor = await getActor();
  if (!actor) redirect("/admin/login");
  if (!can(actor, permission)) {
    throw new DomainError("Your role does not allow this.", "forbidden");
  }
  return actor;
}

/**
 * Trustworthy only behind a proxy that overwrites x-forwarded-for (Vercel, or a
 * correctly configured reverse proxy).
 */
export async function clientIp(): Promise<string> {
  const header = (await headers()).get("x-forwarded-for");
  return header?.split(",")[0]?.trim() || "unknown";
}
