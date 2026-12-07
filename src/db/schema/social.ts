import { boolean, date, integer, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core";

import { properties } from "./catalog";
import { id, timestamps } from "./columns";

export const socialPlatform = pgEnum("social_platform", [
  "linkedin",
  "instagram",
  "facebook",
  "advertisement",
]);

export const socialPosts = pgTable("social_posts", {
  id: id(),
  platform: socialPlatform().notNull(),
  caption: text().notNull(),
  imageStorageKey: text(),
  postUrl: text().notNull(),
  publishedDate: date({ mode: "string" }).notNull(),
  propertyId: uuid().references(() => properties.id, { onDelete: "set null" }),
  isPublished: boolean().notNull().default(true),
  sortOrder: integer().notNull().default(0),
  ...timestamps(),
});
