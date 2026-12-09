import { boolean, integer, pgEnum, pgTable, text } from "drizzle-orm/pg-core";

import { id, timestamps } from "./columns";

export const relationshipKind = pgEnum("relationship_kind", ["builder", "tenant"]);

export const relationships = pgTable("relationships", {
  id: id(),
  name: text().notNull(),
  kind: relationshipKind().notNull().default("tenant"),
  logoUrl: text(),
  sortOrder: integer().notNull().default(0),
  isPublished: boolean().notNull().default(false),
  permissionConfirmed: boolean().notNull().default(false),
  ...timestamps(),
});
