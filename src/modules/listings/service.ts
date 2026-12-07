import "server-only";

import { and, eq, inArray, like, or, sql } from "drizzle-orm";

import type { Database, Executor, Transaction } from "@/db/client";
import {
  attributeDefinitions,
  deliveries,
  offerings,
  properties,
  propertyMedia,
  type AttributeValues,
  type SaleDealSummary,
} from "@/db/schema";
import { getAgreementState } from "@/modules/agreements/service";
import { recordAudit } from "@/modules/audit/log";
import { type Actor, can, type Permission } from "@/modules/auth/policy";
import { DomainError } from "@/modules/shared/errors";
import { slugify, todayIso } from "@/modules/shared/format";

import {
  isOpenStatus,
  missingForPublish,
  nextStatuses,
  OPEN_STATUSES,
  type OfferingStatus,
  type ReadinessInput,
} from "./domain";
import type { DeliveryInput, OfferingInput, PropertyInput } from "./validation";

/*
 * Every write goes through here: it checks permission, locks the property row so rules
 * cannot be broken by concurrent edits, and writes an audit entry in the same transaction.
 */

function assertCan(actor: Actor, permission: Permission) {
  if (!can(actor, permission)) throw new DomainError("Your role does not allow this.", "forbidden");
}

export async function lockProperty(tx: Transaction, propertyId: string) {
  const [property] = await tx
    .select()
    .from(properties)
    .where(eq(properties.id, propertyId))
    .for("update");
  if (!property) throw new DomainError("That property no longer exists.", "not_found");
  return property;
}

export async function readinessInput(db: Executor, propertyId: string): Promise<ReadinessInput> {
  const property = await db.query.properties.findFirst({
    where: eq(properties.id, propertyId),
    columns: { summary: true, preLeased: true, latitude: true, longitude: true },
  });
  if (!property) throw new DomainError("That property no longer exists.", "not_found");
  // Sequential on purpose: a transaction runs on a single connection.
  const photoCount = await db.$count(propertyMedia, eq(propertyMedia.propertyId, propertyId));
  const coverCount = await db.$count(
    propertyMedia,
    and(eq(propertyMedia.propertyId, propertyId), eq(propertyMedia.isCover, true)),
  );
  const openOfferings = await db.$count(
    offerings,
    and(eq(offerings.propertyId, propertyId), inArray(offerings.status, [...OPEN_STATUSES])),
  );
  const openSaleOfferings = await db.$count(
    offerings,
    and(
      eq(offerings.propertyId, propertyId),
      eq(offerings.kind, "sale"),
      inArray(offerings.status, [...OPEN_STATUSES]),
    ),
  );
  const publicDeliveries = await db.$count(
    deliveries,
    and(eq(deliveries.propertyId, propertyId), eq(deliveries.isPublic, true)),
  );
  return {
    summary: property.summary,
    photoCount,
    hasCover: coverCount > 0,
    hasCoordinates: property.latitude !== null && property.longitude !== null,
    openOfferings,
    openSaleOfferings,
    preLeased: property.preLeased,
    publicDeliveries,
    agreement: await getAgreementState(db, propertyId, todayIso()),
  };
}

/** Rolls the surrounding transaction back if a change would break a published listing. */
export async function assertStillPublishable(tx: Transaction, propertyId: string) {
  const [property] = await tx
    .select({ status: properties.publishStatus })
    .from(properties)
    .where(eq(properties.id, propertyId));
  if (property?.status !== "published") return;
  const missing = missingForPublish(await readinessInput(tx, propertyId));
  if (missing.length) {
    throw new DomainError(
      `Not saved. This listing is live and would no longer meet: ${missing
        .map((item) => item.label.toLowerCase())
        .join("; ")}. Unpublish it first.`,
      "conflict",
    );
  }
}

async function uniqueSlug(tx: Transaction, name: string): Promise<string> {
  const base = slugify(name) || "property";
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`slug:${base}`}))`);
  const taken = new Set(
    (
      await tx
        .select({ slug: properties.slug })
        .from(properties)
        .where(or(eq(properties.slug, base), like(properties.slug, `${base}-%`)))
    ).map((row) => row.slug),
  );
  if (!taken.has(base)) return base;
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

export async function activeAttributeDefinitions(db: Executor) {
  return db.query.attributeDefinitions.findMany({
    where: eq(attributeDefinitions.isActive, true),
    orderBy: (t, { asc }) => [asc(t.sortOrder), asc(t.label)],
  });
}

export async function createProperty(
  db: Database,
  actor: Actor,
  input: PropertyInput,
  attributes: AttributeValues = {},
  saleDealSummary: SaleDealSummary | null = null,
): Promise<{ id: string; slug: string }> {
  assertCan(actor, "listing:write");
  return db.transaction(async (tx) => {
    const slug = await uniqueSlug(tx, input.name);
    const [created] = await tx
      .insert(properties)
      .values({
        ...input,
        attributes,
        saleDealSummary,
        slug,
        createdBy: actor.id,
        updatedBy: actor.id,
      })
      .returning({ id: properties.id, slug: properties.slug });
    await recordAudit(tx, {
      actorId: actor.id,
      action: "create",
      entityType: "property",
      entityId: created!.id,
    });
    return created!;
  });
}

export async function updateProperty(
  db: Database,
  actor: Actor,
  propertyId: string,
  expectedVersion: number,
  input: PropertyInput,
  attributes: AttributeValues,
  saleDealSummary: SaleDealSummary | null = null,
): Promise<void> {
  assertCan(actor, "listing:write");
  await db.transaction(async (tx) => {
    const current = await lockProperty(tx, propertyId);
    if (current.version !== expectedVersion) {
      throw new DomainError(
        "Someone else saved this property after you opened it. Reload, then reapply your change.",
        "conflict",
      );
    }
    await tx
      .update(properties)
      .set({
        ...input,
        attributes,
        saleDealSummary,
        version: current.version + 1,
        updatedBy: actor.id,
      })
      .where(eq(properties.id, propertyId));
    await assertStillPublishable(tx, propertyId);
    const changed = (Object.keys(input) as (keyof PropertyInput)[]).filter(
      (key) => input[key] !== current[key],
    );
    await recordAudit(tx, {
      actorId: actor.id,
      action: "update",
      entityType: "property",
      entityId: propertyId,
      detail: { changed },
    });
  });
}

export async function setPublishStatus(
  db: Database,
  actor: Actor,
  propertyId: string,
  status: "draft" | "published" | "archived",
): Promise<void> {
  assertCan(actor, "listing:publish");
  await db.transaction(async (tx) => {
    const current = await lockProperty(tx, propertyId);
    if (status === "published") {
      const missing = missingForPublish(await readinessInput(tx, propertyId));
      if (missing.length) {
        throw new DomainError(
          `Cannot publish yet. Missing: ${missing.map((m) => m.label.toLowerCase()).join("; ")}.`,
        );
      }
    }
    await tx
      .update(properties)
      .set({
        publishStatus: status,
        publishedAt: status === "published" ? (current.publishedAt ?? new Date()) : undefined,
        updatedBy: actor.id,
      })
      .where(eq(properties.id, propertyId));
    await recordAudit(tx, {
      actorId: actor.id,
      action: status,
      entityType: "property",
      entityId: propertyId,
    });
  });
}

/** Permanent removal is limited to drafts that never had a completed deal. */
export async function deleteDraftProperty(db: Database, actor: Actor, propertyId: string) {
  assertCan(actor, "listing:delete");
  return db.transaction(async (tx) => {
    const current = await lockProperty(tx, propertyId);
    if (current.publishedAt || current.publishStatus === "published") {
      throw new DomainError("This listing has been public. Archive it instead.", "conflict");
    }
    if (await tx.$count(deliveries, eq(deliveries.propertyId, propertyId))) {
      throw new DomainError("This property has delivery records. Archive it instead.", "conflict");
    }
    const media = await tx
      .select({ storageKey: propertyMedia.storageKey })
      .from(propertyMedia)
      .where(eq(propertyMedia.propertyId, propertyId));
    await tx.delete(properties).where(eq(properties.id, propertyId));
    await recordAudit(tx, {
      actorId: actor.id,
      action: "delete",
      entityType: "property",
      entityId: propertyId,
      detail: { name: current.name },
    });
    return { orphanedKeys: media.map((m) => m.storageKey) };
  });
}

async function findOffering(tx: Transaction, propertyId: string, offeringId: string) {
  const offering = await tx.query.offerings.findFirst({
    where: and(eq(offerings.id, offeringId), eq(offerings.propertyId, propertyId)),
  });
  if (!offering) throw new DomainError("That offering no longer exists.", "not_found");
  return offering;
}

export async function saveOffering(
  db: Database,
  actor: Actor,
  propertyId: string,
  input: OfferingInput,
  offeringId?: string,
): Promise<string> {
  assertCan(actor, "listing:write");
  return db.transaction(async (tx) => {
    await lockProperty(tx, propertyId);
    let id = offeringId;
    if (id) {
      const existing = await findOffering(tx, propertyId, id);
      if (existing.status === "closed") {
        throw new DomainError("A completed offering cannot be edited.", "conflict");
      }
      await tx.update(offerings).set(input).where(eq(offerings.id, id));
    } else {
      const [created] = await tx
        .insert(offerings)
        .values({ ...input, propertyId })
        .returning({ id: offerings.id });
      id = created!.id;
    }
    await assertStillPublishable(tx, propertyId);
    await recordAudit(tx, {
      actorId: actor.id,
      action: offeringId ? "update" : "create",
      entityType: "offering",
      entityId: id,
      detail: { propertyId },
    });
    return id;
  });
}

export async function setOfferingStatus(
  db: Database,
  actor: Actor,
  propertyId: string,
  offeringId: string,
  status: OfferingStatus,
) {
  assertCan(actor, "listing:write");
  await db.transaction(async (tx) => {
    await lockProperty(tx, propertyId);
    const offering = await findOffering(tx, propertyId, offeringId);
    if (!nextStatuses(offering.status).includes(status)) {
      throw new DomainError("That status change is not allowed.", "conflict");
    }
    await tx.update(offerings).set({ status }).where(eq(offerings.id, offeringId));
    await assertStillPublishable(tx, propertyId);
    await recordAudit(tx, {
      actorId: actor.id,
      action: `status:${status}`,
      entityType: "offering",
      entityId: offeringId,
      detail: { propertyId, from: offering.status },
    });
  });
}

/**
 * Records a completed deal. With an offering id it also closes that offering, in the same
 * transaction, which is how an item moves from "available" to "Delivered".
 */
export async function recordDelivery(
  db: Database,
  actor: Actor,
  propertyId: string,
  input: DeliveryInput,
  offeringId?: string,
) {
  assertCan(actor, "listing:write");
  if (input.completedOn > todayIso()) {
    throw new DomainError("The completion date cannot be in the future.");
  }
  await db.transaction(async (tx) => {
    await lockProperty(tx, propertyId);
    if (offeringId) {
      const offering = await findOffering(tx, propertyId, offeringId);
      if (!isOpenStatus(offering.status)) {
        throw new DomainError("Only an open offering can be completed.", "conflict");
      }
      const expected = offering.kind === "sale" ? "sold" : "leased";
      if (input.outcome !== expected) {
        throw new DomainError(`A ${offering.kind} offering completes as "${expected}".`);
      }
      await tx.update(offerings).set({ status: "closed" }).where(eq(offerings.id, offeringId));
    }
    if (input.mediaId) {
      const ownedMedia = await tx.query.propertyMedia.findFirst({
        where: and(eq(propertyMedia.id, input.mediaId), eq(propertyMedia.propertyId, propertyId)),
        columns: { id: true },
      });
      if (!ownedMedia) {
        throw new DomainError("Choose a photo that belongs to this property.", "conflict");
      }
    }
    const [created] = await tx
      .insert(deliveries)
      .values({ ...input, propertyId, offeringId })
      .returning({ id: deliveries.id });
    await assertStillPublishable(tx, propertyId);
    await recordAudit(tx, {
      actorId: actor.id,
      action: "deliver",
      entityType: "property",
      entityId: propertyId,
      detail: { deliveryId: created!.id, offeringId },
    });
  });
}

/** Corrects a mistake: removes the record and reopens the offering it had closed. */
export async function removeDelivery(
  db: Database,
  actor: Actor,
  propertyId: string,
  deliveryId: string,
) {
  assertCan(actor, "listing:delete");
  await db.transaction(async (tx) => {
    await lockProperty(tx, propertyId);
    const [removed] = await tx
      .delete(deliveries)
      .where(and(eq(deliveries.id, deliveryId), eq(deliveries.propertyId, propertyId)))
      .returning({ offeringId: deliveries.offeringId });
    if (!removed) throw new DomainError("That record no longer exists.", "not_found");
    if (removed.offeringId) {
      await tx
        .update(offerings)
        .set({ status: "available" })
        .where(eq(offerings.id, removed.offeringId));
    }
    await assertStillPublishable(tx, propertyId);
    await recordAudit(tx, {
      actorId: actor.id,
      action: "delivery:remove",
      entityType: "property",
      entityId: propertyId,
      detail: { deliveryId },
    });
  });
}
