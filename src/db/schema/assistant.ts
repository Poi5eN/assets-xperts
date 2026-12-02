import { sql } from "drizzle-orm";
import {
  boolean,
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
  vector,
} from "drizzle-orm/pg-core";

import { createdAt, id, timestamps } from "./columns";

export const knowledgeKind = pgEnum("knowledge_kind", ["property", "page", "faq", "document"]);
export const knowledgeStatus = pgEnum("knowledge_status", ["draft", "published", "withdrawn"]);
export const assistantOutcome = pgEnum("assistant_outcome", [
  "answered",
  "refused",
  "handoff",
  "error",
]);

export const knowledgeSources = pgTable(
  "knowledge_sources",
  {
    id: id(),
    kind: knowledgeKind().notNull(),
    referenceId: text(),
    title: text().notNull(),
    url: text().notNull(),
    asOfDate: date({ mode: "string" }),
    status: knowledgeStatus().notNull().default("draft"),
    contentHash: text().notNull(),
    version: integer().notNull().default(1),
    indexedAt: timestamp({ withTimezone: true }),
    ...timestamps(),
  },
  (t) => [
    index("knowledge_sources_status_idx").on(t.status, t.kind),
    uniqueIndex("knowledge_sources_kind_ref_uidx").on(t.kind, t.referenceId),
  ],
);

export const knowledgeChunks = pgTable(
  "knowledge_chunks",
  {
    id: id(),
    sourceId: uuid()
      .notNull()
      .references(() => knowledgeSources.id, { onDelete: "cascade" }),
    chunkOrder: integer().notNull(),
    text: text().notNull(),
    tokenCount: integer().notNull(),
    embedding: vector({ dimensions: 384 }).notNull(),
    embeddingModel: text().notNull().default("ax-hash-384-v1"),
    metadata: jsonb()
      .$type<{ city?: string; type?: string; section?: string; propertyId?: string }>()
      .notNull()
      .default({}),
    createdAt: createdAt(),
  },
  (t) => [
    index("knowledge_chunks_source_idx").on(t.sourceId, t.chunkOrder),
    index("knowledge_chunks_fts_idx").using("gin", sql`to_tsvector('english', ${t.text})`),
  ],
);

export const faqEntries = pgTable("faq_entries", {
  id: id(),
  question: text().notNull(),
  answer: text().notNull(),
  status: knowledgeStatus().notNull().default("draft"),
  owner: text(),
  reviewedAt: timestamp({ withTimezone: true }),
  ...timestamps(),
});

export const assistantSettings = pgTable("assistant_settings", {
  id: id(),
  enabled: boolean().notNull().default(true),
  dailyTokenBudget: integer().notNull().default(250_000),
  dailyCostCapUsd: numeric({ precision: 10, scale: 4, mode: "number" }).notNull().default(5),
  ...timestamps(),
});

export const assistantSessions = pgTable("assistant_sessions", {
  id: id(),
  ipHash: text().notNull(),
  consentShown: boolean().notNull().default(true),
  startedAt: createdAt(),
});

export const assistantMessages = pgTable(
  "assistant_messages",
  {
    id: id(),
    sessionId: uuid()
      .notNull()
      .references(() => assistantSessions.id, { onDelete: "cascade" }),
    role: text().notNull(),
    redactedText: text().notNull(),
    toolCalls: jsonb().$type<string[]>().notNull().default([]),
    citedSourceIds: jsonb().$type<string[]>().notNull().default([]),
    model: text().notNull().default("grounded-v1"),
    inputTokens: integer().notNull().default(0),
    cachedTokens: integer().notNull().default(0),
    outputTokens: integer().notNull().default(0),
    costUsd: numeric({ precision: 10, scale: 6, mode: "number" }).notNull().default(0),
    latencyMs: integer().notNull().default(0),
    outcome: assistantOutcome().notNull().default("answered"),
    createdAt: createdAt(),
  },
  (t) => [index("assistant_messages_session_idx").on(t.sessionId, t.createdAt)],
);

export const assistantFeedback = pgTable("assistant_feedback", {
  id: id(),
  messageId: uuid()
    .notNull()
    .references(() => assistantMessages.id, { onDelete: "cascade" }),
  helpful: boolean().notNull(),
  note: text(),
  createdAt: createdAt(),
});

export const answerCache = pgTable(
  "answer_cache",
  {
    id: id(),
    questionHash: text().notNull(),
    contentVersion: integer().notNull(),
    answer: text().notNull(),
    sources: jsonb()
      .$type<Array<{ id: string; title: string; url: string }>>()
      .notNull()
      .default([]),
    hits: integer().notNull().default(0),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("answer_cache_hash_ver_uidx").on(t.questionHash, t.contentVersion)],
);
