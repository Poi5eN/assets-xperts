import "server-only";

import { randomUUID } from "node:crypto";

import { and, asc, eq, sql } from "drizzle-orm";

import type { Database, Executor, Transaction } from "@/db/client";
import { properties, propertyMedia } from "@/db/schema";
import { recordAudit } from "@/modules/audit/log";
import { type Actor, can } from "@/modules/auth/policy";
import { assertStillPublishable, lockProperty } from "@/modules/listings/service";
import { DomainError } from "@/modules/shared/errors";

import { normaliseImage } from "./image";
import { putFile, removeFiles } from "./storage";

export const MAX_PHOTOS = 20;

function assertWriter(actor: Actor) {
  if (!can(actor, "listing:write")) {
    throw new DomainError("Your role does not allow this.", "forbidden");
  }
}

export async function addPhoto(
  db: Database,
  actor: Actor,
  propertyId: string,
  file: Buffer,
  alt: string,
) {
  assertWriter(actor);
  const image = await normaliseImage(file);
  const storageKey = `properties/${propertyId}/${randomUUID()}.jpg`;
  let written = false;
  try {
    await db.transaction(async (tx) => {
      await lockProperty(tx, propertyId);
      const [stats] = await tx
        .select({
          count: sql<number>`count(*)::int`,
          last: sql<number>`coalesce(max(${propertyMedia.sortOrder}), 0)::int`,
        })
        .from(propertyMedia)
        .where(eq(propertyMedia.propertyId, propertyId));
      if (stats!.count >= MAX_PHOTOS) {
        throw new DomainError(`A property can hold ${MAX_PHOTOS} photos. Remove one first.`);
      }
      const [created] = await tx
        .insert(propertyMedia)
        .values({
          propertyId,
          storageKey,
          alt,
          width: image.width,
          height: image.height,
          sortOrder: stats!.last + 1,
          isCover: stats!.count === 0,
        })
        .returning({ id: propertyMedia.id });
      await recordAudit(tx, {
        actorId: actor.id,
        action: "upload",
        entityType: "media",
        entityId: created!.id,
        detail: { propertyId },
      });
      await putFile(storageKey, image.data);
      written = true;
    });
  } catch (error) {
    if (written) await removeFiles([storageKey]);
    throw error;
  }
}

async function clearCover(tx: Transaction, propertyId: string) {
  await tx
    .update(propertyMedia)
    .set({ isCover: false })
    .where(and(eq(propertyMedia.propertyId, propertyId), eq(propertyMedia.isCover, true)));
}

export async function setCover(db: Database, actor: Actor, propertyId: string, mediaId: string) {
  assertWriter(actor);
  await db.transaction(async (tx) => {
    await lockProperty(tx, propertyId);
    await clearCover(tx, propertyId);
    const updated = await tx
      .update(propertyMedia)
      .set({ isCover: true })
      .where(and(eq(propertyMedia.id, mediaId), eq(propertyMedia.propertyId, propertyId)))
      .returning({ id: propertyMedia.id });
    if (!updated.length) throw new DomainError("That photo no longer exists.", "not_found");
    await recordAudit(tx, {
      actorId: actor.id,
      action: "cover",
      entityType: "media",
      entityId: mediaId,
      detail: { propertyId },
    });
  });
}

export async function removePhoto(db: Database, actor: Actor, propertyId: string, mediaId: string) {
  assertWriter(actor);
  const key = await db.transaction(async (tx) => {
    await lockProperty(tx, propertyId);
    const [removed] = await tx
      .delete(propertyMedia)
      .where(and(eq(propertyMedia.id, mediaId), eq(propertyMedia.propertyId, propertyId)))
      .returning();
    if (!removed) throw new DomainError("That photo no longer exists.", "not_found");
    if (removed.isCover) {
      const next = await tx.query.propertyMedia.findFirst({
        where: eq(propertyMedia.propertyId, propertyId),
        orderBy: [asc(propertyMedia.sortOrder)],
      });
      if (next) {
        await tx.update(propertyMedia).set({ isCover: true }).where(eq(propertyMedia.id, next.id));
      }
    }
    await assertStillPublishable(tx, propertyId);
    await recordAudit(tx, {
      actorId: actor.id,
      action: "remove",
      entityType: "media",
      entityId: mediaId,
      detail: { propertyId },
    });
    return removed.storageKey;
  });
  await removeFiles([key]);
}

/** Photos are public only once their property is. */
export async function findServableMedia(db: Executor, storageKey: string) {
  const [row] = await db
    .select({ status: properties.publishStatus })
    .from(propertyMedia)
    .innerJoin(properties, eq(properties.id, propertyMedia.propertyId))
    .where(eq(propertyMedia.storageKey, storageKey));
  return row ?? null;
}
