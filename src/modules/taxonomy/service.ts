import "server-only";

import { asc, eq } from "drizzle-orm";
import { z } from "zod";

import type { Database } from "@/db/client";
import { attributeDefinitions, locations, propertyTypes } from "@/db/schema";
import { recordAudit } from "@/modules/audit/log";
import { type Actor, can } from "@/modules/auth/policy";
import { DomainError, pgErrorCode } from "@/modules/shared/errors";
import { requiredText } from "@/modules/shared/form";
import { slugify } from "@/modules/shared/format";

export async function listTaxonomy(db: Database) {
  const [types, places, attributes] = await Promise.all([
    db.select().from(propertyTypes).orderBy(asc(propertyTypes.sortOrder), asc(propertyTypes.name)),
    db.select().from(locations).orderBy(asc(locations.name)),
    db
      .select()
      .from(attributeDefinitions)
      .orderBy(asc(attributeDefinitions.sortOrder), asc(attributeDefinitions.label)),
  ]);
  return { types, places, attributes };
}

export const taxonomyInput = z.discriminatedUnion("entry", [
  z.object({ entry: z.literal("type"), name: requiredText(60, "Name") }),
  z.object({
    entry: z.literal("location"),
    name: requiredText(80, "Name"),
    parentId: z.preprocess((v) => (v ? v : null), z.uuid().nullable()),
  }),
  z.object({
    entry: z.literal("attribute"),
    name: requiredText(60, "Name"),
    dataType: z.enum(["text", "number", "boolean"]),
    unit: z.preprocess((v) => (v ? v : null), z.string().trim().max(20).nullable()),
  }),
]);

export async function addTaxonomyEntry(
  db: Database,
  actor: Actor,
  input: z.output<typeof taxonomyInput>,
) {
  if (!can(actor, "taxonomy:manage")) throw new DomainError("Not allowed.", "forbidden");
  const slug = slugify(input.name);
  if (!slug) throw new DomainError("Use at least one letter or number in the name.");
  try {
    await db.transaction(async (tx) => {
      let created: { id: string } | undefined;
      if (input.entry === "type") {
        [created] = await tx.insert(propertyTypes).values({ name: input.name, slug }).returning();
      } else if (input.entry === "location") {
        let parentSlug = "";
        if (input.parentId) {
          const parent = await tx.query.locations.findFirst({
            where: eq(locations.id, input.parentId),
          });
          if (parent?.kind !== "city") throw new DomainError("A micro-market belongs to a city.");
          parentSlug = `-${parent.slug}`;
        }
        [created] = await tx
          .insert(locations)
          .values({
            name: input.name,
            slug: `${slug}${parentSlug}`,
            kind: input.parentId ? "micro_market" : "city",
            parentId: input.parentId,
          })
          .returning();
      } else {
        const key = slug.replace(/-/g, "_").replace(/^[^a-z]+/, "");
        if (!key) throw new DomainError("Start the name with a letter.");
        [created] = await tx
          .insert(attributeDefinitions)
          .values({ key, label: input.name, dataType: input.dataType, unit: input.unit })
          .returning();
      }
      await recordAudit(tx, {
        actorId: actor.id,
        action: `add:${input.entry}`,
        entityType: "taxonomy",
        entityId: created!.id,
        detail: { name: input.name },
      });
    });
  } catch (error) {
    if (pgErrorCode(error) === "23505") throw new DomainError("That entry already exists.");
    throw error;
  }
}
