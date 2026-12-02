import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { and, eq, gt, lt, ne } from "drizzle-orm";

import type { Database } from "@/db/client";
import { sessions, users } from "@/db/schema";
import { DomainError } from "@/modules/shared/errors";

import { hashPassword, verifyPassword } from "./password";
import type { Actor } from "./policy";
import { consumeRateLimit, hashIdentifier } from "./rate-limit";

export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// Compared against when the email is unknown, so response time does not reveal accounts.
let decoyHash: Promise<string> | undefined;

export async function signIn(
  db: Database,
  input: { email: string; password: string; ip: string },
): Promise<{ token: string; expiresAt: Date }> {
  const email = input.email.trim().toLowerCase();
  const allowed =
    (await consumeRateLimit(db, `login:ip:${hashIdentifier(input.ip)}`, 30, 900)) &&
    (await consumeRateLimit(db, `login:email:${hashIdentifier(email)}`, 8, 900));
  if (!allowed) {
    throw new DomainError("Too many attempts. Wait 15 minutes and try again.", "rate_limited");
  }

  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  decoyHash ??= hashPassword(randomBytes(24).toString("hex"));
  const matches = await verifyPassword(input.password, user?.passwordHash ?? (await decoyHash));
  if (!user || !matches || !user.isActive) {
    throw new DomainError("Email or password is incorrect.", "forbidden");
  }

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db.insert(sessions).values({ id: hashToken(token), userId: user.id, expiresAt });
  return { token, expiresAt };
}

export async function findActor(db: Database, token: string): Promise<Actor | null> {
  const [row] = await db
    .select({ id: users.id, name: users.name, email: users.email, role: users.role })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(
      and(
        eq(sessions.id, hashToken(token)),
        gt(sessions.expiresAt, new Date()),
        eq(users.isActive, true),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function endSession(db: Database, token: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
}

export async function changePassword(
  db: Database,
  actor: Actor,
  currentToken: string | undefined,
  input: { currentPassword: string; newPassword: string },
): Promise<void> {
  const user = await db.query.users.findFirst({ where: eq(users.id, actor.id) });
  if (!user || !(await verifyPassword(input.currentPassword, user.passwordHash))) {
    throw new DomainError("Current password is incorrect.", "forbidden");
  }
  const passwordHash = await hashPassword(input.newPassword);
  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash }).where(eq(users.id, actor.id));
    if (currentToken) {
      await tx
        .delete(sessions)
        .where(and(eq(sessions.userId, actor.id), ne(sessions.id, hashToken(currentToken))));
    } else {
      await tx.delete(sessions).where(eq(sessions.userId, actor.id));
    }
  });
}
