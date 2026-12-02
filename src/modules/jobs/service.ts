import "server-only";

import { and, asc, eq, lte, sql } from "drizzle-orm";

import type { Database, Executor } from "@/db/client";
import { jobs } from "@/db/schema";

export async function enqueueJob(
  db: Executor,
  type: string,
  payload: Record<string, unknown>,
  options: { maxAttempts?: number; runAfter?: Date } = {},
) {
  const [created] = await db
    .insert(jobs)
    .values({
      type,
      payload,
      maxAttempts: options.maxAttempts ?? 5,
      runAfter: options.runAfter ?? new Date(),
    })
    .returning({ id: jobs.id });
  return created!.id;
}

export type JobHandler = (payload: Record<string, unknown>) => Promise<void>;

/** Claims due jobs sequentially so retries and failures are always recorded in Postgres. */
export async function processDueJobs(
  db: Database,
  handlers: Record<string, JobHandler>,
  limit = 10,
) {
  const due = await db
    .select()
    .from(jobs)
    .where(and(eq(jobs.status, "pending"), lte(jobs.runAfter, new Date())))
    .orderBy(asc(jobs.runAfter), asc(jobs.createdAt))
    .limit(limit);

  let completed = 0;
  let failed = 0;

  for (const job of due) {
    const [claimed] = await db
      .update(jobs)
      .set({ status: "processing", attempts: sql`${jobs.attempts} + 1` })
      .where(and(eq(jobs.id, job.id), eq(jobs.status, "pending")))
      .returning();
    if (!claimed) continue;

    const handler = handlers[claimed.type];
    try {
      if (!handler) throw new Error(`No handler registered for job type "${claimed.type}".`);
      await handler(claimed.payload);
      await db
        .update(jobs)
        .set({ status: "completed", completedAt: new Date(), lastError: null })
        .where(eq(jobs.id, claimed.id));
      completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const exhausted = claimed.attempts >= claimed.maxAttempts;
      const backoffMs = Math.min(60 * 60 * 1000, Math.pow(2, claimed.attempts) * 15_000);
      await db
        .update(jobs)
        .set({
          status: exhausted ? "failed" : "pending",
          lastError: message.slice(0, 1000),
          runAfter: exhausted ? claimed.runAfter : new Date(Date.now() + backoffMs),
        })
        .where(eq(jobs.id, claimed.id));
      failed += 1;
    }
  }

  return { claimed: due.length, completed, failed };
}
