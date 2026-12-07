import "server-only";

import { createHash } from "node:crypto";

import { and, desc, eq, gte, sql } from "drizzle-orm";
import { z } from "zod";

import type { Database } from "@/db/client";
import {
  answerCache,
  assistantFeedback,
  assistantMessages,
  assistantSessions,
  assistantSettings,
  faqEntries,
  knowledgeSources,
} from "@/db/schema";
import { recordAudit } from "@/modules/audit/log";
import { type Actor, can } from "@/modules/auth/policy";
import { consumeRateLimit, hashIdentifier } from "@/modules/auth/rate-limit";
import type { Section } from "@/modules/listings/domain";
import { DomainError } from "@/modules/shared/errors";
import { optionalDate, requiredText } from "@/modules/shared/form";

import {
  ASSISTANT_COPY,
  ASSISTANT_LIMITS,
  classifyQuestion,
  detectOutOfRegionCity,
  redactPii,
  validateAnswerLinks,
} from "./domain";
import { indexKnowledgeDocument, reindexPublicKnowledge } from "./indexer";
import { generateGroundedAnswer } from "./llm";
import { retrieveHybridChunks } from "./retrieval";
import { searchListingsTool } from "./tools";

export const chatMessageInput = z.object({
  sessionId: z.uuid().optional(),
  message: z.string().trim().min(1).max(ASSISTANT_LIMITS.maxMessageLength),
});

export const feedbackInput = z.object({
  messageId: z.uuid(),
  helpful: z.boolean(),
  note: z.string().trim().max(240).optional(),
});

export const faqInput = z.object({
  question: requiredText(220, "Question"),
  answer: requiredText(1500, "Answer"),
  status: z.enum(["draft", "published", "withdrawn"]).default("published"),
});

export const documentInput = z.object({
  title: requiredText(140, "Title"),
  asOfDate: optionalDate,
  status: z.enum(["draft", "published", "withdrawn"]).default("published"),
  body: requiredText(20_000, "Content"),
});

export async function getOrCreateSettings(db: Database) {
  const existing = await db.query.assistantSettings.findFirst();
  if (existing) return existing;
  const [created] = await db.insert(assistantSettings).values({}).returning();
  return created!;
}

export async function updateAssistantSettings(
  db: Database,
  actor: Actor,
  enabled: boolean,
  dailyTokenBudget: number,
  dailyCostCapUsd: number,
) {
  if (!can(actor, "assistant:budget")) throw new DomainError("Not allowed.", "forbidden");
  const current = await getOrCreateSettings(db);
  await db
    .update(assistantSettings)
    .set({ enabled, dailyTokenBudget, dailyCostCapUsd })
    .where(eq(assistantSettings.id, current.id));
  await recordAudit(db, {
    actorId: actor.id,
    action: "assistant:settings",
    entityType: "assistant_settings",
    entityId: current.id,
    detail: { enabled, dailyTokenBudget },
  });
}

function parseListingHints(question: string): {
  section?: Section;
  city?: string;
  minArea?: number;
} {
  const q = question.toLowerCase();
  const section: Section | undefined = /\bsale|buy|pre-leased|invest\b/.test(q)
    ? "sale"
    : /\bdelivered|leased|sold|past\b/.test(q)
      ? "delivered"
      : /\blease|rent|office|floor|space\b/.test(q)
        ? "lease"
        : undefined;
  const city = /\bgurugram|gurgaon\b/.test(q)
    ? "gurugram"
    : /\bnoida\b/.test(q)
      ? "noida"
      : /\bdelhi\b/.test(q)
        ? "delhi"
        : undefined;
  const areaMatch = q.match(/([\d,]{3,7})\s*(?:sq\s*ft|sqft|sf)/);
  const minArea = areaMatch ? Number(areaMatch[1]!.replace(/,/g, "")) : undefined;
  return { section, city, minArea: minArea && Number.isFinite(minArea) ? minArea : undefined };
}

export type ChatReply = {
  sessionId: string;
  messageId: string;
  answer: string;
  outcome: "answered" | "refused" | "handoff" | "error";
  sources: Array<{ title: string; url: string; asOfDate?: string | null }>;
  showHandoff: boolean;
};

export async function handleVisitorQuestion(
  db: Database,
  input: z.output<typeof chatMessageInput>,
  ip: string,
): Promise<ChatReply> {
  const start = Date.now();
  const ipHash = hashIdentifier(ip);
  const allowed = await consumeRateLimit(db, `assistant:${ipHash}`, 20, 600);
  if (!allowed) {
    throw new DomainError(
      "You have asked several questions just now. Please use our contact form or try again shortly.",
      "rate_limited",
    );
  }

  let sessionId = input.sessionId;
  if (!sessionId) {
    const [session] = await db
      .insert(assistantSessions)
      .values({ ipHash, consentShown: true })
      .returning({ id: assistantSessions.id });
    sessionId = session!.id;
  }

  const settings = await getOrCreateSettings(db);
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);
  const [usageToday] = await db
    .select({
      tokens: sql<number>`coalesce(sum(${assistantMessages.inputTokens} + ${assistantMessages.outputTokens}), 0)::int`,
      cost: sql<number>`coalesce(sum(${assistantMessages.costUsd}), 0)::float`,
    })
    .from(assistantMessages)
    .where(gte(assistantMessages.createdAt, todayStart));

  const redactedQ = redactPii(input.message);
  await db.insert(assistantMessages).values({
    sessionId,
    role: "user",
    redactedText: redactedQ,
    outcome: "answered",
  });

  if (
    !settings.enabled ||
    (usageToday?.tokens ?? 0) >= settings.dailyTokenBudget ||
    (usageToday?.cost ?? 0) >= settings.dailyCostCapUsd
  ) {
    const [botMsg] = await db
      .insert(assistantMessages)
      .values({
        sessionId,
        role: "assistant",
        redactedText: ASSISTANT_COPY.disabled,
        outcome: "handoff",
        latencyMs: Date.now() - start,
      })
      .returning({ id: assistantMessages.id });
    return {
      sessionId,
      messageId: botMsg!.id,
      answer: ASSISTANT_COPY.disabled,
      outcome: "handoff",
      sources: [{ title: "Talk to our team", url: "/contact" }],
      showHandoff: true,
    };
  }

  const intent = classifyQuestion(input.message);
  if (intent === "refuse_advice" || intent === "refuse_injection") {
    const answer = ASSISTANT_COPY.refusal;
    const [botMsg] = await db
      .insert(assistantMessages)
      .values({
        sessionId,
        role: "assistant",
        redactedText: answer,
        outcome: "refused",
        latencyMs: Date.now() - start,
      })
      .returning({ id: assistantMessages.id });
    return {
      sessionId,
      messageId: botMsg!.id,
      answer,
      outcome: "refused",
      sources: [{ title: "Speak with Assets Xperts", url: "/contact" }],
      showHandoff: true,
    };
  }

  // Ensure initial public knowledge is indexed on first query
  const sourceCount = await db.$count(knowledgeSources, eq(knowledgeSources.status, "published"));
  if (sourceCount === 0) {
    await reindexPublicKnowledge(db);
  }

  const [verRow] = await db
    .select({ ver: sql<number>`coalesce(sum(${knowledgeSources.version}), 1)::int` })
    .from(knowledgeSources)
    .where(eq(knowledgeSources.status, "published"));
  const contentVersion = verRow?.ver ?? 1;
  const qHash = createHash("sha256")
    .update(input.message.toLowerCase().replace(/\s+/g, " ").trim())
    .digest("hex");

  const cached = await db.query.answerCache.findFirst({
    where: and(
      eq(answerCache.questionHash, qHash),
      eq(answerCache.contentVersion, contentVersion),
      gte(answerCache.expiresAt, new Date()),
    ),
  });
  if (cached) {
    await db
      .update(answerCache)
      .set({ hits: sql`${answerCache.hits} + 1` })
      .where(eq(answerCache.id, cached.id));
    const [botMsg] = await db
      .insert(assistantMessages)
      .values({
        sessionId,
        role: "assistant",
        redactedText: cached.answer,
        citedSourceIds: cached.sources.map((s) => s.id),
        model: "cache",
        latencyMs: Date.now() - start,
        outcome: "answered",
      })
      .returning({ id: assistantMessages.id });
    return {
      sessionId,
      messageId: botMsg!.id,
      answer: cached.answer,
      outcome: "answered",
      sources: cached.sources.map((s) => ({ title: s.title, url: s.url })),
      showHandoff: true,
    };
  }

  const outOfRegion = detectOutOfRegionCity(input.message);
  const hints = parseListingHints(input.message);
  const listings =
    !outOfRegion && intent === "structured_listing" ? await searchListingsTool(db, hints) : [];
  const chunks = await retrieveHybridChunks(db, input.message);

  const generated = await generateGroundedAnswer({
    question: input.message,
    listings,
    chunks,
  });

  const allowedSlugs = new Set(listings.map((l) => l.slug));
  for (const c of chunks) {
    const m = c.url.match(/^\/properties\/([a-z0-9-]+)/);
    if (m?.[1]) allowedSlugs.add(m[1]);
  }

  const safeAnswer = validateAnswerLinks(generated.answer, allowedSlugs)
    ? generated.answer
    : ASSISTANT_COPY.unknown;

  const uniqueSources = new Map<
    string,
    { id: string; title: string; url: string; asOfDate?: string | null }
  >();
  for (const l of listings.slice(0, 3)) {
    uniqueSources.set(l.url, { id: l.slug, title: l.name, url: l.url });
  }
  for (const c of chunks.slice(0, 3)) {
    if (!uniqueSources.has(c.url)) {
      uniqueSources.set(c.url, {
        id: c.sourceId,
        title: c.title,
        url: c.url,
        asOfDate: c.asOfDate,
      });
    }
  }
  const sourceList = Array.from(uniqueSources.values());
  const outcome =
    safeAnswer === ASSISTANT_COPY.unknown || sourceList.length === 0 ? "handoff" : "answered";

  const [botMsg] = await db
    .insert(assistantMessages)
    .values({
      sessionId,
      role: "assistant",
      redactedText: safeAnswer,
      toolCalls: listings.length ? ["search_listings"] : ["hybrid_retrieval"],
      citedSourceIds: sourceList.map((s) => s.id),
      model: generated.model,
      inputTokens: generated.inputTokens,
      cachedTokens: generated.cachedTokens,
      outputTokens: generated.outputTokens,
      costUsd: generated.costUsd,
      latencyMs: Date.now() - start,
      outcome,
    })
    .returning({ id: assistantMessages.id });

  if (outcome === "answered") {
    await db
      .insert(answerCache)
      .values({
        questionHash: qHash,
        contentVersion,
        answer: safeAnswer,
        sources: sourceList.map((s) => ({ id: s.id, title: s.title, url: s.url })),
        expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
      })
      .onConflictDoNothing();
  }

  return {
    sessionId,
    messageId: botMsg!.id,
    answer: safeAnswer,
    outcome,
    sources: sourceList.map(({ title, url, asOfDate }) => ({ title, url, asOfDate })),
    showHandoff: true,
  };
}

export async function recordAssistantFeedback(db: Database, input: z.output<typeof feedbackInput>) {
  await db.insert(assistantFeedback).values({
    messageId: input.messageId,
    helpful: input.helpful,
    note: input.note ?? null,
  });
}

export async function adminAssistantOverview(db: Database, actor: Actor) {
  if (!can(actor, "assistant:docs")) throw new DomainError("Not allowed.", "forbidden");
  const [settings, sources, faqs, recentMessages] = await Promise.all([
    getOrCreateSettings(db),
    db.select().from(knowledgeSources).orderBy(desc(knowledgeSources.updatedAt)).limit(40),
    db.select().from(faqEntries).orderBy(desc(faqEntries.updatedAt)).limit(40),
    db
      .select()
      .from(assistantMessages)
      .where(eq(assistantMessages.role, "assistant"))
      .orderBy(desc(assistantMessages.createdAt))
      .limit(20),
  ]);
  return { settings, sources, faqs, recentMessages };
}

export async function saveFaqEntry(db: Database, actor: Actor, input: z.output<typeof faqInput>) {
  if (!can(actor, "assistant:docs")) throw new DomainError("Not allowed.", "forbidden");
  await db.insert(faqEntries).values({
    ...input,
    owner: actor.name,
    reviewedAt: new Date(),
  });
  await reindexPublicKnowledge(db);
}

export async function saveKnowledgeDocument(
  db: Database,
  actor: Actor,
  input: z.output<typeof documentInput>,
) {
  if (!can(actor, "assistant:docs")) throw new DomainError("Not allowed.", "forbidden");
  const refId = `doc:${Date.now()}-${input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 40)}`;
  await indexKnowledgeDocument(db, {
    referenceId: refId,
    title: input.title,
    asOfDate: input.asOfDate ?? null,
    status: input.status,
    body: input.body,
  });
}
