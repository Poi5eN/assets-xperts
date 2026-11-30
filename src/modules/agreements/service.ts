import "server-only";

import { eq } from "drizzle-orm";

import type { Database, Executor } from "@/db/client";
import { properties } from "@/db/schema";
import { ownerAgreements } from "@/db/schema/private";
import { recordAudit } from "@/modules/audit/log";
import { type Actor, can } from "@/modules/auth/policy";
import type { AgreementState } from "@/modules/listings/domain";
import { DomainError } from "@/modules/shared/errors";

import type { AgreementInput } from "./validation";

/** Safe for any caller: reveals only whether a basis exists and is in date. */
export async function getAgreementState(
  db: Executor,
  propertyId: string,
  today: string,
): Promise<AgreementState> {
  const [row] = await db
    .select({ expiresOn: ownerAgreements.expiresOn })
    .from(ownerAgreements)
    .where(eq(ownerAgreements.propertyId, propertyId));
  if (!row) return "missing";
  return row.expiresOn && row.expiresOn < today ? "expired" : "valid";
}

function assertAdmin(actor: Actor) {
  if (!can(actor, "agreement:manage")) {
    throw new DomainError("Only an admin can see or change owner terms.", "forbidden");
  }
}

export async function getAgreement(db: Database, actor: Actor, propertyId: string) {
  assertAdmin(actor);
  const [row] = await db
    .select()
    .from(ownerAgreements)
    .where(eq(ownerAgreements.propertyId, propertyId));
  return row ?? null;
}

export async function saveAgreement(
  db: Database,
  actor: Actor,
  propertyId: string,
  input: AgreementInput,
): Promise<void> {
  assertAdmin(actor);
  await db.transaction(async (tx) => {
    const [property] = await tx
      .select({ id: properties.id })
      .from(properties)
      .where(eq(properties.id, propertyId))
      .for("update");
    if (!property) throw new DomainError("That property no longer exists.", "not_found");
    const values = { ...input, updatedBy: actor.id };
    await tx
      .insert(ownerAgreements)
      .values({ ...values, propertyId })
      .onConflictDoUpdate({
        target: ownerAgreements.propertyId,
        set: { ...values, updatedAt: new Date() },
      });
    // Publish the date alone; amounts and owner identity stay private.
    await tx
      .update(properties)
      .set({ listingValidUntil: input.expiresOn })
      .where(eq(properties.id, propertyId));
    await recordAudit(tx, {
      actorId: actor.id,
      action: "save",
      entityType: "agreement",
      entityId: propertyId,
    });
  });
}

/** Open listings whose MOU lapses on or before the given date. Admin dashboard only. */
export async function listExpiringAgreements(db: Database, actor: Actor, before: string) {
  assertAdmin(actor);
  return db.query.properties.findMany({
    where: (t, { and, isNotNull, lte, ne }) =>
      and(
        isNotNull(t.listingValidUntil),
        lte(t.listingValidUntil, before),
        ne(t.publishStatus, "archived"),
      ),
    columns: { id: true, name: true, listingValidUntil: true },
    orderBy: (t, { asc }) => [asc(t.listingValidUntil)],
    limit: 20,
  });
}
