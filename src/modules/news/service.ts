import "server-only";

import { randomBytes } from "node:crypto";

import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";

import type { Database } from "@/db/client";
import { newsItems, newsSources, subscribers } from "@/db/schema";
import { recordAudit } from "@/modules/audit/log";
import { type Actor, can } from "@/modules/auth/policy";
import { consumeRateLimit, hashIdentifier } from "@/modules/auth/rate-limit";
import { enqueueJob } from "@/modules/jobs/service";
import { DomainError, pgErrorCode } from "@/modules/shared/errors";
import { optionalDate, optionalText, requiredText } from "@/modules/shared/form";

import {
  clampBriefWords,
  isOlderThan24Hours,
  scoreCommercialRelevance,
  synthesizeBrief,
} from "./domain";
import { parseFeedXml } from "./rss";

export const newsSourceInput = z.object({
  name: requiredText(80, "Source name"),
  feedUrl: z.url("Enter a valid feed URL."),
  termsCheckedOn: optionalDate,
  notes: optionalText(300),
});

export const newsPublishInput = z.object({
  id: z.uuid(),
  status: z.enum(["draft", "published", "rejected"]),
  summary: requiredText(400, "Summary"),
  ourNote: optionalText(200),
});

export const newsManualInput = z.object({
  contentType: z.enum(["news", "article"]).default("news"),
  sourceName: requiredText(80, "Source name"),
  originalUrl: z.preprocess(
    (v) => (typeof v === "string" && !v.trim() ? null : v),
    z.url("Enter the original article URL.").nullable(),
  ),
  authorName: optionalText(80),
  headline: requiredText(220, "Headline"),
  summary: requiredText(400, "Summary"),
  body: optionalText(20_000),
  ourNote: optionalText(200),
  publishNow: z.preprocess((v) => v === "on" || v === true, z.boolean()),
});

export const subscribeEmailInput = z.object({
  email: z.preprocess(
    (v) => (typeof v === "string" ? v.trim().toLowerCase() : v),
    z.email("Enter a valid email address."),
  ),
  consent: z.literal("on", { error: "Please agree to receive updates." }),
});

function assertNews(actor: Actor) {
  if (!can(actor, "news:manage")) throw new DomainError("Not allowed.", "forbidden");
}

export async function listSourcesAndItems(db: Database, actor: Actor) {
  assertNews(actor);
  const [sources, items] = await Promise.all([
    db.select().from(newsSources).orderBy(desc(newsSources.createdAt)),
    db.select().from(newsItems).orderBy(desc(newsItems.sourcePublishedAt)).limit(60),
  ]);
  return { sources, items };
}

export async function createNewsSource(
  db: Database,
  actor: Actor,
  input: z.output<typeof newsSourceInput>,
) {
  assertNews(actor);
  try {
    await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(newsSources)
        .values(input)
        .returning({ id: newsSources.id });
      await recordAudit(tx, {
        actorId: actor.id,
        action: "news_source:create",
        entityType: "news_source",
        entityId: created!.id,
      });
    });
  } catch (error) {
    if (pgErrorCode(error) === "23505") {
      throw new DomainError("That feed URL is already configured.");
    }
    throw error;
  }
}

export async function toggleNewsSource(db: Database, actor: Actor, id: string, enabled: boolean) {
  assertNews(actor);
  await db.update(newsSources).set({ enabled }).where(eq(newsSources.id, id));
}

export async function ingestEnabledFeeds(db: Database, actor?: Actor) {
  if (actor) assertNews(actor);
  const sources = await db.select().from(newsSources).where(eq(newsSources.enabled, true));
  let added = 0;
  let failed = 0;

  for (const source of sources) {
    try {
      const response = await fetch(source.feedUrl, {
        headers: { "User-Agent": "AssetsXpertsNewsBot/1.0" },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const xml = await response.text();
      const parsed = parseFeedXml(xml);

      for (const item of parsed.slice(0, 20)) {
        const { score, tags } = scoreCommercialRelevance(item.title, item.description);
        if (score < 15) continue;
        const summary = synthesizeBrief(item.title, item.description);
        const inserted = await db
          .insert(newsItems)
          .values({
            sourceId: source.id,
            sourceName: source.name,
            originalUrl: item.url,
            headline: item.title,
            sourcePublishedAt: item.publishedAt,
            summary,
            tags,
            status: "draft",
            relevanceScore: score,
            isLate: isOlderThan24Hours(item.publishedAt),
          })
          .onConflictDoNothing({ target: newsItems.originalUrl })
          .returning({ id: newsItems.id });
        if (inserted.length > 0) added += 1;
      }

      await db
        .update(newsSources)
        .set({ consecutiveFailures: 0, lastFetchedAt: new Date() })
        .where(eq(newsSources.id, source.id));
    } catch {
      failed += 1;
      await db
        .update(newsSources)
        .set({
          consecutiveFailures: sql`${newsSources.consecutiveFailures} + 1`,
          lastFetchedAt: new Date(),
        })
        .where(eq(newsSources.id, source.id));
    }
  }
  return { checked: sources.length, added, failed };
}

export async function createManualNewsItem(
  db: Database,
  actor: Actor,
  input: z.output<typeof newsManualInput>,
) {
  assertNews(actor);
  const summary = clampBriefWords(input.summary, 40);
  const { score, tags } = scoreCommercialRelevance(input.headline, summary);
  const now = new Date();
  try {
    await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(newsItems)
        .values({
          contentType: input.contentType,
          sourceName: input.sourceName,
          originalUrl: input.originalUrl,
          authorName: input.authorName,
          headline: input.headline,
          sourcePublishedAt: now,
          summary,
          body: input.body,
          ourNote: input.ourNote,
          tags: tags.length ? tags : ["COMMERCIAL"],
          status: input.publishNow ? "published" : "draft",
          relevanceScore: Math.max(score, 20),
          publishedBy: input.publishNow ? actor.id : null,
          publishedAt: input.publishNow ? now : null,
        })
        .returning({ id: newsItems.id });
      await recordAudit(tx, {
        actorId: actor.id,
        action: input.publishNow ? "news:publish" : "news:create",
        entityType: "news_item",
        entityId: created!.id,
      });
    });
  } catch (error) {
    if (pgErrorCode(error) === "23505") {
      throw new DomainError("An insight with that source URL already exists.");
    }
    throw error;
  }
}

export async function updateNewsStatus(
  db: Database,
  actor: Actor,
  input: z.output<typeof newsPublishInput>,
) {
  assertNews(actor);
  const summary = clampBriefWords(input.summary, 40);
  await db.transaction(async (tx) => {
    const [existing] = await tx.select().from(newsItems).where(eq(newsItems.id, input.id));
    if (!existing) throw new DomainError("That insight no longer exists.", "not_found");
    await tx
      .update(newsItems)
      .set({
        status: input.status,
        summary,
        ourNote: input.ourNote,
        publishedBy: input.status === "published" ? actor.id : existing.publishedBy,
        publishedAt:
          input.status === "published"
            ? (existing.publishedAt ?? new Date())
            : existing.publishedAt,
      })
      .where(eq(newsItems.id, input.id));
    await recordAudit(tx, {
      actorId: actor.id,
      action: `news:${input.status}`,
      entityType: "news_item",
      entityId: input.id,
    });
  });
}

export async function listPublicInsights(db: Database, limit = 30) {
  return db
    .select({
      id: newsItems.id,
      contentType: newsItems.contentType,
      sourceName: newsItems.sourceName,
      originalUrl: newsItems.originalUrl,
      authorName: newsItems.authorName,
      headline: newsItems.headline,
      sourcePublishedAt: newsItems.sourcePublishedAt,
      summary: newsItems.summary,
      body: newsItems.body,
      ourNote: newsItems.ourNote,
      tags: newsItems.tags,
      publishedAt: newsItems.publishedAt,
    })
    .from(newsItems)
    .where(eq(newsItems.status, "published"))
    .orderBy(desc(newsItems.publishedAt), desc(newsItems.sourcePublishedAt))
    .limit(limit);
}

export async function subscribeByEmail(db: Database, email: string, ip: string) {
  const allowed = await consumeRateLimit(db, `subscribe:${hashIdentifier(ip)}`, 5, 600);
  if (!allowed) {
    throw new DomainError(
      "Too many subscription attempts. Please try again in a few minutes.",
      "rate_limited",
    );
  }
  const verificationToken = randomBytes(24).toString("hex");
  const unsubscribeToken = randomBytes(24).toString("hex");

  await db.transaction(async (tx) => {
    await tx
      .insert(subscribers)
      .values({
        channel: "email",
        address: email,
        consentTextVersion: "v1-2026-11",
        consentedAt: new Date(),
        verificationToken,
        unsubscribeToken,
      })
      .onConflictDoUpdate({
        target: [subscribers.channel, subscribers.address],
        set: {
          consentTextVersion: "v1-2026-11",
          consentedAt: new Date(),
          verificationToken,
          unsubscribedAt: null,
        },
      });
    await enqueueJob(tx, "subscriber_double_opt_in", { email, verificationToken });
  });

  return { verificationToken };
}

export async function verifySubscriberToken(db: Database, token: string): Promise<boolean> {
  if (!token) return false;
  const [updated] = await db
    .update(subscribers)
    .set({ verifiedAt: new Date(), verificationToken: null, unsubscribedAt: null })
    .where(and(eq(subscribers.verificationToken, token), isNull(subscribers.unsubscribedAt)))
    .returning({ id: subscribers.id });
  return Boolean(updated);
}

export async function unsubscribeByToken(db: Database, token: string): Promise<boolean> {
  if (!token) return false;
  const [updated] = await db
    .update(subscribers)
    .set({ unsubscribedAt: new Date() })
    .where(eq(subscribers.unsubscribeToken, token))
    .returning({ id: subscribers.id });
  return Boolean(updated);
}
