import { sql } from "drizzle-orm";
import { check, date, numeric, pgEnum, pgSchema, text, uuid } from "drizzle-orm/pg-core";

import { users } from "./auth";
import { properties } from "./catalog";
import { timestamps } from "./columns";

export const ownershipBasis = pgEnum("ownership_basis", ["owned", "mou"]);

/** Separate Postgres schema: access can later be revoked from a read-only or public DB role. */
export const privateSchema = pgSchema(process.env.DB_PRIVATE_SCHEMA || "private");

export const ownerAgreements = privateSchema.table(
  "owner_agreements",
  {
    propertyId: uuid()
      .primaryKey()
      .references(() => properties.id, { onDelete: "cascade" }),
    basis: ownershipBasis().notNull(),
    ownerName: text(),
    ownerContact: text(),
    /** Confidential: what the owner is paid on sale. Never exposed publicly. */
    agreedOwnerAmount: numeric({ precision: 14, scale: 2, mode: "number" }),
    signedOn: date({ mode: "string" }),
    expiresOn: date({ mode: "string" }),
    notes: text(),
    updatedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [
    check(
      "owner_agreements_mou_fields",
      sql`${t.basis} <> 'mou' or (${t.ownerName} is not null and ${t.signedOn} is not null)`,
    ),
    check(
      "owner_agreements_dates",
      sql`${t.expiresOn} is null or ${t.signedOn} is null or ${t.expiresOn} >= ${t.signedOn}`,
    ),
  ],
);
