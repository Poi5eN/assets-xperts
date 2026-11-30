import "server-only";

import { createHash } from "node:crypto";

import { and, eq, gt, lt, sql } from "drizzle-orm";

import type { Database } from "@/db/client";
import { rateLimitEvents } from "@/db/schema";
import { env } from "@/env";

/** Hashes personal identifiers before they are stored. */
export function hashIdentifier(value: string): string {
  return createHash("sha256").update(`${env().IP_HASH_SALT}:${value}`).digest("hex").slice(0, 32);
}

/**
 * Records an attempt and reports whether it is within the limit.
 * An advisory lock serialises concurrent attempts on the same bucket.
 */
export async function consumeRateLimit(
  db: Database,
  bucket: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const since = new Date(Date.now() - windowSeconds * 1000);
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${bucket}))`);
    await tx
      .delete(rateLimitEvents)
      .where(and(eq(rateLimitEvents.bucket, bucket), lt(rateLimitEvents.createdAt, since)));
    const used = await tx.$count(
      rateLimitEvents,
      and(eq(rateLimitEvents.bucket, bucket), gt(rateLimitEvents.createdAt, since)),
    );
    if (used >= limit) return false;
    await tx.insert(rateLimitEvents).values({ bucket });
    return true;
  });
}
