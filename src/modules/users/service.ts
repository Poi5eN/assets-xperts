import "server-only";

import { and, asc, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";

import type { Database } from "@/db/client";
import { sessions, users } from "@/db/schema";
import { recordAudit } from "@/modules/audit/log";
import { hashPassword, PASSWORD_MIN_LENGTH } from "@/modules/auth/password";
import { type Actor, can } from "@/modules/auth/policy";
import { DomainError, pgErrorCode } from "@/modules/shared/errors";
import { requiredText } from "@/modules/shared/form";

export const userInput = z.object({
  name: requiredText(100, "Name"),
  email: z.preprocess(
    (v) => (typeof v === "string" ? v.trim().toLowerCase() : v),
    z.email("Enter a valid email address."),
  ),
  role: z.enum(["admin", "editor"]),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)
    .max(200),
});

function assertAdmin(actor: Actor) {
  if (!can(actor, "user:manage")) throw new DomainError("Not allowed.", "forbidden");
}

export async function listUsers(db: Database, actor: Actor) {
  assertAdmin(actor);
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      isActive: users.isActive,
    })
    .from(users)
    .orderBy(asc(users.name));
}

export async function createUser(db: Database, actor: Actor, input: z.output<typeof userInput>) {
  assertAdmin(actor);
  const { password, ...profile } = input;
  const passwordHash = await hashPassword(password);
  try {
    await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(users)
        .values({ ...profile, passwordHash })
        .returning({ id: users.id });
      await recordAudit(tx, {
        actorId: actor.id,
        action: "create",
        entityType: "user",
        entityId: created!.id,
        detail: { role: input.role },
      });
    });
  } catch (error) {
    if (pgErrorCode(error) === "23505") throw new DomainError("That email already has an account.");
    throw error;
  }
}

export async function setUserActive(db: Database, actor: Actor, userId: string, active: boolean) {
  assertAdmin(actor);
  await db.transaction(async (tx) => {
    // One lock for all admin changes, so two admins cannot deactivate each other at once.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('users:admins'))`);
    const target = await tx.query.users.findFirst({ where: eq(users.id, userId) });
    if (!target) throw new DomainError("That user no longer exists.", "not_found");
    if (!active) {
      if (userId === actor.id) throw new DomainError("You cannot deactivate your own account.");
      const otherAdmins = await tx.$count(
        users,
        and(eq(users.role, "admin"), eq(users.isActive, true), ne(users.id, userId)),
      );
      if (target.role === "admin" && otherAdmins === 0) {
        throw new DomainError("At least one active admin is required.");
      }
      await tx.delete(sessions).where(eq(sessions.userId, userId));
    }
    await tx.update(users).set({ isActive: active }).where(eq(users.id, userId));
    await recordAudit(tx, {
      actorId: actor.id,
      action: active ? "activate" : "deactivate",
      entityType: "user",
      entityId: userId,
    });
  });
}
