import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

import { type Database, getDb } from "@/db/client";
import { relationships } from "@/db/schema";
import { recordAudit } from "@/modules/audit/log";
import type { Actor } from "@/modules/auth/policy";
import { DomainError } from "@/modules/shared/errors";
import { checkbox, optionalText, requiredText } from "@/modules/shared/form";

export const RELATIONSHIP_KINDS = ["tenant", "builder"] as const;
export type RelationshipKind = (typeof RELATIONSHIP_KINDS)[number];

export const RELATIONSHIP_KIND_LABELS: Record<RelationshipKind, string> = {
  tenant: "Tenant / Corporate Client",
  builder: "Builder / Developer",
};

export const relationshipInput = z.object({
  name: requiredText(120, "Organisation name"),
  kind: z.enum(RELATIONSHIP_KINDS).default("tenant"),
  logoUrl: optionalText(400),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  permissionConfirmed: checkbox,
  isPublished: checkbox,
});

export function assertCanPublishRelationship(input: {
  isPublished: boolean;
  permissionConfirmed: boolean;
}) {
  if (input.isPublished && !input.permissionConfirmed) {
    throw new DomainError(
      "Confirm written permission before publishing an organisation logo or name.",
      "invalid",
    );
  }
}

export async function listPublicRelationships(db: Database = getDb()) {
  return db
    .select({
      id: relationships.id,
      name: relationships.name,
      kind: relationships.kind,
      logoUrl: relationships.logoUrl,
      sortOrder: relationships.sortOrder,
    })
    .from(relationships)
    .where(and(eq(relationships.isPublished, true), eq(relationships.permissionConfirmed, true)))
    .orderBy(asc(relationships.sortOrder), asc(relationships.name));
}

export async function listAdminRelationships(db: Database = getDb()) {
  return db
    .select()
    .from(relationships)
    .orderBy(asc(relationships.sortOrder), asc(relationships.name));
}

export async function createRelationship(
  db: Database,
  actor: Actor,
  input: z.output<typeof relationshipInput>,
) {
  assertCanPublishRelationship(input);
  const [created] = await db
    .insert(relationships)
    .values(input)
    .returning({ id: relationships.id });
  await recordAudit(db, {
    actorId: actor.id,
    action: "relationship:create",
    entityType: "relationship",
    entityId: created!.id,
  });
}

export async function toggleRelationshipPublish(
  db: Database,
  actor: Actor,
  id: string,
  next: { isPublished: boolean; permissionConfirmed: boolean },
) {
  assertCanPublishRelationship(next);
  await db
    .update(relationships)
    .set({
      isPublished: next.isPublished,
      permissionConfirmed: next.permissionConfirmed,
      updatedAt: new Date(),
    })
    .where(eq(relationships.id, id));
  await recordAudit(db, {
    actorId: actor.id,
    action: "relationship:update",
    entityType: "relationship",
    entityId: id,
  });
}

export async function deleteRelationship(db: Database, actor: Actor, id: string) {
  await db.delete(relationships).where(eq(relationships.id, id));
  await recordAudit(db, {
    actorId: actor.id,
    action: "relationship:delete",
    entityType: "relationship",
    entityId: id,
  });
}
