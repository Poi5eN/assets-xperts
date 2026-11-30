import "server-only";

import { and, asc, desc, eq, exists, gte, inArray, isNull, or, type SQL, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import type { Database } from "@/db/client";
import {
  attributeDefinitions,
  deliveries,
  locations,
  offerings,
  properties,
  propertyMedia,
  propertyTypes,
} from "@/db/schema";
import { mediaUrl } from "@/modules/media/url";
import { formatAreaRange, formatPrice, todayIso } from "@/modules/shared/format";

import { OPEN_STATUSES, type OfferingKind, type Section } from "./domain";
import type { SectionFilters } from "./validation";

/*
 * Everything an anonymous visitor can read goes through this file. It selects columns
 * explicitly and never touches the private schema.
 */

export const PAGE_SIZE = 12;

const parentLocation = alias(locations, "parent_location");

export type Photo = { id: string; src: string; alt: string; width: number; height: number };

export type ListingCard = {
  id: string;
  slug: string;
  name: string;
  typeName: string;
  place: string;
  cover: Photo | null;
  areaLabel: string;
  detail: string;
};

const published = () => eq(properties.publishStatus, "published");

/** An offering is public only while the property's right to be marketed is in date. */
function openOffering(db: Database, kind?: OfferingKind, minArea?: number): SQL {
  return and(
    or(isNull(properties.listingValidUntil), gte(properties.listingValidUntil, todayIso())),
    exists(
      db
        .select({ one: sql`1` })
        .from(offerings)
        .where(
          and(
            eq(offerings.propertyId, properties.id),
            inArray(offerings.status, [...OPEN_STATUSES]),
            kind ? eq(offerings.kind, kind) : undefined,
            minArea ? gte(offerings.areaSqft, minArea) : undefined,
          ),
        ),
    ),
  )!;
}

function publicDelivery(db: Database, minArea?: number): SQL {
  return exists(
    db
      .select({ one: sql`1` })
      .from(deliveries)
      .where(
        and(
          eq(deliveries.propertyId, properties.id),
          eq(deliveries.isPublic, true),
          minArea ? gte(deliveries.areaSqft, minArea) : undefined,
        ),
      ),
  );
}

const inSection = (db: Database, section: Section, minArea?: number) =>
  section === "delivered" ? publicDelivery(db, minArea) : openOffering(db, section, minArea);

const cardColumns = {
  id: properties.id,
  slug: properties.slug,
  name: properties.name,
  typeName: propertyTypes.name,
  locationName: locations.name,
  cityName: parentLocation.name,
};

const place = (row: { locationName: string; cityName: string | null }) =>
  row.cityName ? `${row.locationName}, ${row.cityName}` : row.locationName;

async function coversFor(db: Database, ids: string[]) {
  const rows = ids.length
    ? await db
        .select()
        .from(propertyMedia)
        .where(and(inArray(propertyMedia.propertyId, ids), eq(propertyMedia.isCover, true)))
    : [];
  return new Map(rows.map((row) => [row.propertyId, toPhoto(row)]));
}

const toPhoto = (row: typeof propertyMedia.$inferSelect): Photo => ({
  id: row.id,
  src: mediaUrl(row.storageKey),
  alt: row.alt,
  width: row.width,
  height: row.height,
});

async function openOfferingsFor(db: Database, ids: string[]) {
  if (!ids.length) return [];
  return db
    .select({
      id: offerings.id,
      propertyId: offerings.propertyId,
      kind: offerings.kind,
      status: offerings.status,
      unitLabel: offerings.unitLabel,
      areaSqft: offerings.areaSqft,
      // Hidden prices are removed inside the database and never reach the application.
      priceAmount: sql<
        string | null
      >`case when ${offerings.priceVisible} then ${offerings.priceAmount} end`,
      priceBasis: offerings.priceBasis,
      availableFrom: offerings.availableFrom,
    })
    .from(offerings)
    .innerJoin(properties, eq(properties.id, offerings.propertyId))
    .where(
      and(
        inArray(offerings.propertyId, ids),
        inArray(offerings.status, [...OPEN_STATUSES]),
        or(isNull(properties.listingValidUntil), gte(properties.listingValidUntil, todayIso())),
      ),
    )
    .orderBy(asc(offerings.kind), asc(offerings.areaSqft));
}

async function publicDeliveriesFor(db: Database, ids: string[]) {
  if (!ids.length) return [];
  return db
    .select({
      id: deliveries.id,
      propertyId: deliveries.propertyId,
      outcome: deliveries.outcome,
      completedOn: deliveries.completedOn,
      areaSqft: deliveries.areaSqft,
      headline: deliveries.headline,
    })
    .from(deliveries)
    .where(and(inArray(deliveries.propertyId, ids), eq(deliveries.isPublic, true)))
    .orderBy(desc(deliveries.completedOn));
}

type CardRow = {
  id: string;
  slug: string;
  name: string;
  typeName: string;
  locationName: string;
  cityName: string | null;
};

async function toCards(db: Database, section: Section, rows: CardRow[]): Promise<ListingCard[]> {
  const ids = rows.map((row) => row.id);
  const covers = await coversFor(db, ids);
  const open = section === "delivered" ? [] : await openOfferingsFor(db, ids);
  const done = section === "delivered" ? await publicDeliveriesFor(db, ids) : [];

  return rows.map((row) => {
    const base = {
      id: row.id,
      slug: row.slug,
      name: row.name,
      typeName: row.typeName,
      place: place(row),
      cover: covers.get(row.id) ?? null,
    };
    if (section === "delivered") {
      const latest = done.find((d) => d.propertyId === row.id)!;
      const year = latest.completedOn.slice(0, 4);
      return {
        ...base,
        areaLabel: formatAreaRange(latest.areaSqft, latest.areaSqft),
        detail: `${latest.outcome === "sold" ? "Sold" : "Leased"} in ${year}`,
      };
    }
    const mine = open.filter((o) => o.propertyId === row.id && o.kind === section);
    const areas = mine.map((o) => o.areaSqft);
    const first = mine.find((o) => o.priceAmount !== null) ?? mine[0]!;
    const amount = first.priceAmount === null ? null : Number(first.priceAmount);
    return {
      ...base,
      areaLabel: formatAreaRange(Math.min(...areas), Math.max(...areas)),
      detail: formatPrice(amount, first.priceBasis),
    };
  });
}

function baseCardQuery(db: Database) {
  return db
    .select(cardColumns)
    .from(properties)
    .innerJoin(propertyTypes, eq(propertyTypes.id, properties.propertyTypeId))
    .innerJoin(locations, eq(locations.id, properties.locationId))
    .leftJoin(parentLocation, eq(parentLocation.id, locations.parentId));
}

export async function listSection(db: Database, section: Section, filters: SectionFilters = {}) {
  const where = and(
    published(),
    inSection(db, section, filters.minArea),
    filters.type ? eq(propertyTypes.slug, filters.type) : undefined,
    filters.city
      ? or(eq(locations.slug, filters.city), eq(parentLocation.slug, filters.city))
      : undefined,
  );
  const [counted] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(properties)
    .innerJoin(propertyTypes, eq(propertyTypes.id, properties.propertyTypeId))
    .innerJoin(locations, eq(locations.id, properties.locationId))
    .leftJoin(parentLocation, eq(parentLocation.id, locations.parentId))
    .where(where);
  const total = counted?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page ?? 1, pageCount);

  const rows = await baseCardQuery(db)
    .where(where)
    .orderBy(desc(properties.isFeatured), desc(properties.publishedAt), asc(properties.id))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return { items: await toCards(db, section, rows), total, page, pageCount };
}

export async function homeOverview(db: Database) {
  const sections = ["delivered", "lease", "sale"] as const;
  const overview = await Promise.all(
    sections.map(async (section) => {
      const result = await listSection(db, section);
      return { section, total: result.total, items: result.items.slice(0, 3) };
    }),
  );
  return overview;
}

export async function filterOptions(db: Database) {
  const [cities, types] = await Promise.all([
    db
      .select({ slug: locations.slug, name: locations.name })
      .from(locations)
      .where(eq(locations.kind, "city"))
      .orderBy(asc(locations.name)),
    db
      .select({ slug: propertyTypes.slug, name: propertyTypes.name })
      .from(propertyTypes)
      .orderBy(asc(propertyTypes.sortOrder), asc(propertyTypes.name)),
  ]);
  return { cities, types };
}

export async function getPublicProperty(db: Database, slug: string) {
  const [row] = await db
    .select({
      ...cardColumns,
      addressLine: properties.addressLine,
      postalCode: properties.postalCode,
      showFullAddress: properties.showFullAddress,
      latitude: properties.latitude,
      longitude: properties.longitude,
      summary: properties.summary,
      description: properties.description,
      totalAreaSqft: properties.totalAreaSqft,
      yearBuilt: properties.yearBuilt,
      floors: properties.floors,
      attributes: properties.attributes,
    })
    .from(properties)
    .innerJoin(propertyTypes, eq(propertyTypes.id, properties.propertyTypeId))
    .innerJoin(locations, eq(locations.id, properties.locationId))
    .leftJoin(parentLocation, eq(parentLocation.id, locations.parentId))
    .where(and(eq(properties.slug, slug), published(), or(openOffering(db), publicDelivery(db))))
    .limit(1);
  if (!row) return null;

  const [photos, open, done, definitions] = await Promise.all([
    db
      .select()
      .from(propertyMedia)
      .where(eq(propertyMedia.propertyId, row.id))
      .orderBy(desc(propertyMedia.isCover), asc(propertyMedia.sortOrder)),
    openOfferingsFor(db, [row.id]),
    publicDeliveriesFor(db, [row.id]),
    db
      .select()
      .from(attributeDefinitions)
      .where(eq(attributeDefinitions.isActive, true))
      .orderBy(asc(attributeDefinitions.sortOrder), asc(attributeDefinitions.label)),
  ]);

  const specifications = definitions.flatMap((definition) => {
    const value = row.attributes[definition.key];
    if (value === undefined) return [];
    const text =
      typeof value === "boolean"
        ? value
          ? "Yes"
          : "No"
        : [value, definition.unit].filter((part) => part !== null && part !== "").join(" ");
    return [{ label: definition.label, value: text }];
  });

  const exact = row.showFullAddress;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    typeName: row.typeName,
    place: place(row),
    summary: row.summary,
    description: row.description,
    totalAreaSqft: row.totalAreaSqft,
    yearBuilt: row.yearBuilt,
    floors: row.floors,
    address: exact ? [row.addressLine, row.postalCode].filter(Boolean).join(" ") || null : null,
    coordinates:
      exact && row.latitude !== null && row.longitude !== null
        ? { latitude: row.latitude, longitude: row.longitude }
        : null,
    photos: photos.map(toPhoto),
    offerings: open.map((o) => ({
      id: o.id,
      kind: o.kind,
      status: o.status,
      unitLabel: o.unitLabel,
      areaSqft: o.areaSqft,
      priceLabel: formatPrice(o.priceAmount === null ? null : Number(o.priceAmount), o.priceBasis),
      availableFrom: o.availableFrom,
    })),
    deliveries: done,
    specifications,
  };
}

export type PublicProperty = NonNullable<Awaited<ReturnType<typeof getPublicProperty>>>;

export async function listPublicSlugs(db: Database) {
  return db
    .select({ slug: properties.slug, updatedAt: properties.updatedAt })
    .from(properties)
    .where(and(published(), or(openOffering(db), publicDelivery(db))));
}
