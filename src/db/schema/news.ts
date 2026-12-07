import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { users } from "./auth";
import { id, timestamps } from "./columns";

export const newsStatus = pgEnum("news_status", ["new", "draft", "published", "rejected"]);
export const newsContentType = pgEnum("news_content_type", ["news", "article"]);
export const subscriberChannel = pgEnum("subscriber_channel", ["email", "whatsapp", "sms"]);
export const broadcastStatus = pgEnum("broadcast_status", ["draft", "queued", "sent", "failed"]);

export const newsSources = pgTable("news_sources", {
  id: id(),
  name: text().notNull(),
  feedUrl: text().notNull().unique(),
  enabled: boolean().notNull().default(true),
  termsCheckedOn: date({ mode: "string" }),
  notes: text(),
  consecutiveFailures: integer().notNull().default(0),
  lastFetchedAt: timestamp({ withTimezone: true }),
  ...timestamps(),
});

export const newsItems = pgTable(
  "news_items",
  {
    id: id(),
    sourceId: uuid().references(() => newsSources.id, { onDelete: "set null" }),
    contentType: newsContentType().notNull().default("news"),
    sourceName: text().notNull(),
    originalUrl: text().unique(),
    headline: text().notNull(),
    sourcePublishedAt: timestamp({ withTimezone: true }).notNull(),
    summary: text().notNull(),
    body: text(),
    coverImageKey: text(),
    authorName: text(),
    ourNote: text(),
    tags: text().array().notNull().default([]),
    status: newsStatus().notNull().default("draft"),
    relevanceScore: integer().notNull().default(0),
    isLate: boolean().notNull().default(false),
    publishedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    publishedAt: timestamp({ withTimezone: true }),
    ...timestamps(),
  },
  (t) => [
    index("news_items_status_pub_idx").on(t.status, t.publishedAt),
    index("news_items_source_idx").on(t.sourceId),
  ],
);

export const subscribers = pgTable(
  "subscribers",
  {
    id: id(),
    channel: subscriberChannel().notNull(),
    address: text().notNull(),
    consentTextVersion: text().notNull(),
    consentedAt: timestamp({ withTimezone: true }).notNull(),
    verificationToken: text(),
    verifiedAt: timestamp({ withTimezone: true }),
    unsubscribeToken: text().notNull().unique(),
    unsubscribedAt: timestamp({ withTimezone: true }),
    ...timestamps(),
  },
  (t) => [uniqueIndex("subscribers_channel_address_uidx").on(t.channel, t.address)],
);

export const broadcasts = pgTable("broadcasts", {
  id: id(),
  channel: subscriberChannel().notNull(),
  title: text().notNull(),
  messageBody: text().notNull(),
  templateName: text(),
  status: broadcastStatus().notNull().default("draft"),
  recipientCount: integer().notNull().default(0),
  sentCount: integer().notNull().default(0),
  failedCount: integer().notNull().default(0),
  createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
  sentAt: timestamp({ withTimezone: true }),
  ...timestamps(),
});

export const broadcastDeliveries = pgTable(
  "broadcast_deliveries",
  {
    id: id(),
    broadcastId: uuid()
      .notNull()
      .references(() => broadcasts.id, { onDelete: "cascade" }),
    subscriberId: uuid()
      .notNull()
      .references(() => subscribers.id, { onDelete: "cascade" }),
    status: text().notNull(),
    error: text(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("broadcast_deliveries_broadcast_idx").on(t.broadcastId)],
);
