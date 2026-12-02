import "server-only";

import { and, eq, sql } from "drizzle-orm";

import type { Database } from "@/db/client";
import { knowledgeChunks, knowledgeSources } from "@/db/schema";

import { ASSISTANT_LIMITS, embedText384 } from "./domain";

export type RetrievedChunk = {
  sourceId: string;
  title: string;
  url: string;
  asOfDate: string | null;
  text: string;
  score: number;
};

/** Hybrid PostgreSQL FTS + pgvector cosine distance merged with Reciprocal Rank Fusion. */
export async function retrieveHybridChunks(
  db: Database,
  query: string,
  limit = ASSISTANT_LIMITS.maxChunks,
): Promise<RetrievedChunk[]> {
  const vec = `[${embedText384(query).join(",")}]`;

  const [vectorRows, ftsRows] = await Promise.all([
    db
      .select({
        chunkId: knowledgeChunks.id,
        sourceId: knowledgeSources.id,
        title: knowledgeSources.title,
        url: knowledgeSources.url,
        asOfDate: knowledgeSources.asOfDate,
        text: knowledgeChunks.text,
      })
      .from(knowledgeChunks)
      .innerJoin(knowledgeSources, eq(knowledgeSources.id, knowledgeChunks.sourceId))
      .where(eq(knowledgeSources.status, "published"))
      .orderBy(sql`${knowledgeChunks.embedding} <=> ${vec}::vector`)
      .limit(10),

    db
      .select({
        chunkId: knowledgeChunks.id,
        sourceId: knowledgeSources.id,
        title: knowledgeSources.title,
        url: knowledgeSources.url,
        asOfDate: knowledgeSources.asOfDate,
        text: knowledgeChunks.text,
      })
      .from(knowledgeChunks)
      .innerJoin(knowledgeSources, eq(knowledgeSources.id, knowledgeChunks.sourceId))
      .where(
        and(
          eq(knowledgeSources.status, "published"),
          sql`to_tsvector('english', ${knowledgeChunks.text}) @@ plainto_tsquery('english', ${query})`,
        ),
      )
      .orderBy(
        sql`ts_rank(to_tsvector('english', ${knowledgeChunks.text}), plainto_tsquery('english', ${query})) DESC`,
      )
      .limit(10),
  ]);

  const k = 60;
  const rrf = new Map<string, RetrievedChunk>();

  vectorRows.forEach((row, rank) => {
    rrf.set(row.chunkId, {
      sourceId: row.sourceId,
      title: row.title,
      url: row.url,
      asOfDate: row.asOfDate,
      text: row.text,
      score: 1 / (k + rank + 1),
    });
  });

  ftsRows.forEach((row, rank) => {
    const existing = rrf.get(row.chunkId);
    const add = 1 / (k + rank + 1);
    if (existing) {
      existing.score += add;
    } else {
      rrf.set(row.chunkId, {
        sourceId: row.sourceId,
        title: row.title,
        url: row.url,
        asOfDate: row.asOfDate,
        text: row.text,
        score: add,
      });
    }
  });

  return Array.from(rrf.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
