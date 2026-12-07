import "server-only";

import { and, asc, desc, eq, ilike, type SQL, sql } from "drizzle-orm";
import { z } from "zod";

import type { Database } from "@/db/client";
import {
  deliveries,
  enquiries,
  locations,
  offerings,
  properties,
  propertyMedia,
} from "@/db/schema";
import { mediaUrl } from "@/modules/media/url";

export const ADMIN_PAGE_SIZE = 25;

const isUuid = (value: string) => z.uuid().safeParse(value).success;

export async function listAdminProperties(
  db: Database,
  filters: { q?: string; status?: string; page?: number },
) {
  const status = z.enum(["draft", "published", "archived"]).safeParse(filters.status);
  const conditions: SQL[] = [];
  if (status.success) conditions.push(eq(properties.publishStatus, status.data));
  const q = filters.q?.trim().slice(0, 80);
  if (q) conditions.push(ilike(properties.name, `%${q.replace(/[\\%_]/g, "\\$&")}%`));
  const where = and(...conditions);

  const total = await db.$count(properties, where);
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const page = Math.min(Math.max(1, filters.page || 1), pageCount);
  const rows = await db
    .select({
      id: properties.id,
      name: properties.name,
      slug: properties.slug,
      status: properties.publishStatus,
      isActive: properties.isActive,
      location: locations.name,
      updatedAt: properties.updatedAt,
      validUntil: properties.listingValidUntil,
      open: sql<number>`(select count(*)::int from ${offerings} where ${offerings.propertyId} = ${properties.id} and ${offerings.status} in ('available', 'under_offer'))`,
      delivered: sql<number>`(select count(*)::int from ${deliveries} where ${deliveries.propertyId} = ${properties.id})`,
    })
    .from(properties)
    .innerJoin(locations, eq(locations.id, properties.locationId))
    .where(where)
    .orderBy(desc(properties.updatedAt))
    .limit(ADMIN_PAGE_SIZE)
    .offset((page - 1) * ADMIN_PAGE_SIZE);
  return { rows, total, page, pageCount };
}

export async function getAdminProperty(db: Database, id: string) {
  if (!isUuid(id)) return null;
  const property = await db.query.properties.findFirst({ where: eq(properties.id, id) });
  if (!property) return null;
  const [offeringRows, deliveryRows, mediaRows] = await Promise.all([
    db
      .select()
      .from(offerings)
      .where(eq(offerings.propertyId, id))
      .orderBy(asc(offerings.createdAt)),
    db
      .select()
      .from(deliveries)
      .where(eq(deliveries.propertyId, id))
      .orderBy(desc(deliveries.completedOn)),
    db
      .select()
      .from(propertyMedia)
      .where(eq(propertyMedia.propertyId, id))
      .orderBy(asc(propertyMedia.sortOrder), asc(propertyMedia.createdAt)),
  ]);
  return {
    property,
    offerings: offeringRows,
    deliveries: deliveryRows,
    media: mediaRows.map((m) => ({ ...m, src: mediaUrl(m.storageKey) })),
  };
}

export async function dashboardSummary(db: Database) {
  const [published, drafts, newEnquiries, waiting] = await Promise.all([
    db.$count(properties, eq(properties.publishStatus, "published")),
    db.$count(properties, eq(properties.publishStatus, "draft")),
    db.$count(enquiries, eq(enquiries.status, "new")),
    db
      .select({
        oldestHours: sql<
          number | null
        >`floor(extract(epoch from now() - min(${enquiries.createdAt})) / 3600)::int`,
      })
      .from(enquiries)
      .where(eq(enquiries.status, "new")),
  ]);
  return { published, drafts, newEnquiries, oldestHours: waiting[0]?.oldestHours ?? null };
}
