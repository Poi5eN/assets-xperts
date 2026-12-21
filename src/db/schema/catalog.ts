import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { users } from "./auth";
import { createdAt, id, timestamps } from "./columns";

export const locationKind = pgEnum("location_kind", ["city", "micro_market"]);
export const attributeType = pgEnum("attribute_type", ["text", "number", "boolean"]);
export const publishStatus = pgEnum("publish_status", ["draft", "published", "archived"]);
export const offeringKind = pgEnum("offering_kind", ["lease", "sale"]);
export const offeringStatus = pgEnum("offering_status", [
  "available",
  "under_offer",
  "closed",
  "withdrawn",
]);
export const priceBasis = pgEnum("price_basis", [
  "per_sqft_month",
  "per_month",
  "per_sqft",
  "total",
]);
export const deliveryOutcome = pgEnum("delivery_outcome", [
  "leased",
  "sold",
  "asset_managed",
  "interiors",
]);

/* Lookup tables rather than enums: the business adds these without a deployment. */

export const propertyTypes = pgTable("property_types", {
  id: id(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  sortOrder: integer().notNull().default(0),
});

export const locations = pgTable(
  "locations",
  {
    id: id(),
    slug: text().notNull().unique(),
    name: text().notNull(),
    kind: locationKind().notNull(),
    parentId: uuid().references((): AnyPgColumn => locations.id, { onDelete: "restrict" }),
  },
  (t) => [
    check(
      "locations_parent_rule",
      sql`(${t.kind} = 'city' and ${t.parentId} is null) or (${t.kind} = 'micro_market' and ${t.parentId} is not null)`,
    ),
    index("locations_parent_idx").on(t.parentId),
  ],
);

/** Describes the optional specifications stored in `properties.attributes`. */
export const attributeDefinitions = pgTable(
  "attribute_definitions",
  {
    id: id(),
    key: text().notNull().unique(),
    label: text().notNull(),
    dataType: attributeType().notNull(),
    unit: text(),
    sortOrder: integer().notNull().default(0),
    isActive: boolean().notNull().default(true),
  },
  (t) => [check("attribute_key_format", sql`${t.key} ~ '^[a-z][a-z0-9_]*$'`)],
);

export type AttributeValues = Record<string, string | number | boolean>;

export type SaleDealSummary = {
  tenantName?: string;
  tenantNamePublic?: boolean;
  tenantBrief?: string;
  tenantBriefPublic?: boolean;
  minAreaSqft?: number;
  maxAreaSqft?: number;
  areaPublic?: boolean;
  unitSizesNote?: string;
  unitSizesPublic?: boolean;
  monthlyRent?: number;
  monthlyRentNote?: string;
  monthlyRentPublic?: boolean;
  securityDeposit?: string;
  securityDepositPublic?: boolean;
  leaseTenureYears?: number;
  leaseTenurePublic?: boolean;
  lockInYears?: number;
  lockInPublic?: boolean;
  escalation?: string;
  escalationPublic?: boolean;
  commencementDate?: string;
  commencementDatePublic?: boolean;
  askingPrice?: number;
  askingPricePublic?: boolean;
  /** @deprecated ROI is never exposed on public pages per Dec 18 stakeholder rule. */
  showRoi?: boolean;
};

/** A physical asset. What is offered on it, and what was completed, live in child tables. */
export const properties = pgTable(
  "properties",
  {
    id: id(),
    slug: text().notNull().unique(),
    name: text().notNull(),
    propertyTypeId: uuid()
      .notNull()
      .references(() => propertyTypes.id, { onDelete: "restrict" }),
    locationId: uuid()
      .notNull()
      .references(() => locations.id, { onDelete: "restrict" }),
    addressLine: text(),
    postalCode: text(),
    /** Off by default: an owner may not consent to the exact address being public. */
    showFullAddress: boolean().notNull().default(false),
    latitude: numeric({ precision: 9, scale: 6, mode: "number" }),
    longitude: numeric({ precision: 9, scale: 6, mode: "number" }),
    summary: text(),
    description: text(),
    /** Canonical unit is square feet. Convert at the edges. */
    totalAreaSqft: integer(),
    yearBuilt: integer(),
    floors: integer(),
    attributes: jsonb().$type<AttributeValues>().notNull().default({}),
    publishStatus: publishStatus().notNull().default("draft"),
    isActive: boolean().notNull().default(true),
    publishedAt: timestamp({ withTimezone: true }),
    /**
     * Open offerings are hidden after this date. Maintained by the agreements module from the
     * confidential MOU expiry, so public queries never need to read private tables.
     */
    listingValidUntil: date({ mode: "string" }),
    isFeatured: boolean().notNull().default(false),
    /** Sale offerings may publish only when the asset is already leased and income-producing. */
    preLeased: boolean().notNull().default(false),
    /** Optional public tenant description (e.g. "Multinational technology occupier"); never confidential identity without consent. */
    publicTenantSummary: text(),
    /** Lease/building bullet lists (Slices 6 & 7). */
    connectivity: text().array().notNull().default([]),
    nearbyTenants: text().array().notNull().default([]),
    features: text().array().notNull().default([]),
    /** Pre-leased sale deal summary with per-field public switches (Slice 7). */
    saleDealSummary: jsonb().$type<SaleDealSummary>(),
    /** Optimistic concurrency token for admin edits. */
    version: integer().notNull().default(1),
    createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
    updatedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [
    index("properties_status_idx").on(t.publishStatus, t.publishedAt),
    index("properties_location_idx").on(t.locationId),
    index("properties_type_idx").on(t.propertyTypeId),
    index("properties_attributes_idx").using("gin", t.attributes),
    check("properties_area_positive", sql`${t.totalAreaSqft} is null or ${t.totalAreaSqft} > 0`),
    check("properties_latitude_range", sql`${t.latitude} is null or abs(${t.latitude}) <= 90`),
    check("properties_longitude_range", sql`${t.longitude} is null or abs(${t.longitude}) <= 180`),
  ],
);

/** Something currently marketed on a property. One property can carry many. */
export const offerings = pgTable(
  "offerings",
  {
    id: id(),
    propertyId: uuid()
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    kind: offeringKind().notNull(),
    status: offeringStatus().notNull().default("available"),
    /** For example "3rd floor" or "Entire building". */
    unitLabel: text().notNull(),
    floorLabel: text(),
    areaSqft: integer().notNull(),
    superAreaSqft: integer(),
    carpetAreaSqft: integer(),
    coveredAreaSqft: integer(),
    priceAmount: numeric({ precision: 14, scale: 2, mode: "number" }),
    priceBasis: priceBasis(),
    /** When false the public sees "Price on request" and never receives the amount. */
    priceVisible: boolean().notNull().default(false),
    availableFrom: date({ mode: "string" }),
    ...timestamps(),
  },
  (t) => [
    index("offerings_property_idx").on(t.propertyId),
    index("offerings_kind_status_idx").on(t.kind, t.status),
    check("offerings_area_positive", sql`${t.areaSqft} > 0`),
    check("offerings_price_positive", sql`${t.priceAmount} is null or ${t.priceAmount} > 0`),
    check("offerings_price_pair", sql`(${t.priceAmount} is null) = (${t.priceBasis} is null)`),
    check(
      "offerings_visible_needs_price",
      sql`not ${t.priceVisible} or ${t.priceAmount} is not null`,
    ),
    check(
      "offerings_basis_matches_kind",
      sql`${t.priceBasis} is null
        or (${t.kind} = 'lease' and ${t.priceBasis} in ('per_sqft_month', 'per_month'))
        or (${t.kind} = 'sale' and ${t.priceBasis} in ('per_sqft', 'total'))`,
    ),
  ],
);

/** A completed lease or sale. Public rows power the "Delivered" section. */
export const deliveries = pgTable(
  "deliveries",
  {
    id: id(),
    propertyId: uuid()
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    /** Unique: an offering can be completed only once. */
    offeringId: uuid()
      .unique()
      .references(() => offerings.id, { onDelete: "set null" }),
    outcome: deliveryOutcome().notNull(),
    outcomes: text().array().notNull().default([]),
    completedOn: date({ mode: "string" }).notNull(),
    areaSqft: integer().notNull(),
    floorLabel: text(),
    clientName: text(),
    clientNamePublic: boolean().notNull().default(false),
    builderName: text(),
    builderNamePublic: boolean().notNull().default(false),
    ownerName: text(),
    ownerNamePublic: boolean().notNull().default(false),
    storyLine: text(),
    videoUrls: text().array().notNull().default([]),
    headline: text(),
    mediaId: uuid().references((): AnyPgColumn => propertyMedia.id, { onDelete: "set null" }),
    isPublic: boolean().notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [
    index("deliveries_property_idx").on(t.propertyId),
    index("deliveries_public_idx").on(t.isPublic, t.completedOn),
    check("deliveries_area_positive", sql`${t.areaSqft} > 0`),
  ],
);

export const propertyMedia = pgTable(
  "property_media",
  {
    id: id(),
    propertyId: uuid()
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    storageKey: text().notNull().unique(),
    alt: text().notNull(),
    width: integer().notNull(),
    height: integer().notNull(),
    sortOrder: integer().notNull().default(0),
    isCover: boolean().notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    index("property_media_property_idx").on(t.propertyId, t.sortOrder),
    uniqueIndex("property_media_one_cover")
      .on(t.propertyId)
      .where(sql`${t.isCover}`),
  ],
);
