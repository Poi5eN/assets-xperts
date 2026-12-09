import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { users } from "./auth";
import { offerings, properties } from "./catalog";
import { createdAt, id, timestamps } from "./columns";

export const audience = pgEnum("audience", [
  "broker",
  "investor",
  "owner",
  "lease_out",
  "occupier",
  "builder",
  "contractor",
  "other",
]);
export const enquiryStatus = pgEnum("enquiry_status", [
  "new",
  "contacted",
  "qualified",
  "closed",
  "spam",
]);

export const enquiries = pgTable(
  "enquiries",
  {
    id: id(),
    propertyId: uuid().references(() => properties.id, { onDelete: "set null" }),
    offeringId: uuid().references(() => offerings.id, { onDelete: "set null" }),
    name: text().notNull(),
    phone: text(),
    email: text(),
    company: text(),
    audience: audience().notNull(),
    message: text(),
    status: enquiryStatus().notNull().default("new"),
    internalNotes: text(),
    consentedAt: timestamp({ withTimezone: true }).notNull(),
    /** First time the enquiry left "new": drives the response-time metric. */
    firstRespondedAt: timestamp({ withTimezone: true }),
    assignedTo: uuid().references(() => users.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [
    index("enquiries_status_idx").on(t.status, t.createdAt),
    index("enquiries_property_idx").on(t.propertyId),
    check("enquiries_contactable", sql`${t.phone} is not null or ${t.email} is not null`),
  ],
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    actorId: uuid().references(() => users.id, { onDelete: "set null" }),
    action: text().notNull(),
    entityType: text().notNull(),
    entityId: text().notNull(),
    /** Names of changed fields and non-confidential context only. */
    detail: jsonb().$type<Record<string, unknown>>().notNull().default({}),
    createdAt: createdAt(),
  },
  (t) => [index("audit_entity_idx").on(t.entityType, t.entityId, t.createdAt)],
);

export const jobStatus = pgEnum("job_status", ["pending", "processing", "completed", "failed"]);

export const jobs = pgTable(
  "jobs",
  {
    id: id(),
    type: text().notNull(),
    payload: jsonb().$type<Record<string, unknown>>().notNull().default({}),
    status: jobStatus().notNull().default("pending"),
    attempts: integer().notNull().default(0),
    maxAttempts: integer().notNull().default(5),
    lastError: text(),
    runAfter: timestamp({ withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp({ withTimezone: true }),
    ...timestamps(),
  },
  (t) => [index("jobs_status_run_idx").on(t.status, t.runAfter)],
);
