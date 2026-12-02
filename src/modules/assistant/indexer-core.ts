import { createHash } from "node:crypto";

import { and, eq } from "drizzle-orm";

import type { Database } from "@/db/client";
import { aboutCopy } from "@/content/pages";
import { homeCopy } from "@/content/home";
import { faqEntries, knowledgeChunks, knowledgeSources, properties } from "@/db/schema";

import { chunkText, embedText384 } from "./domain";

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

async function upsertKnowledgeSource(
  db: Database,
  input: {
    kind: "property" | "page" | "faq" | "document";
    referenceId: string;
    title: string;
    url: string;
    asOfDate?: string | null;
    status: "draft" | "published" | "withdrawn";
    body: string;
    metadata?: { city?: string; type?: string; section?: string; propertyId?: string };
  },
) {
  const hash = sha256(`${input.title}\n${input.body}\n${input.asOfDate ?? ""}`);
  const existing = await db.query.knowledgeSources.findFirst({
    where: and(
      eq(knowledgeSources.kind, input.kind),
      eq(knowledgeSources.referenceId, input.referenceId),
    ),
  });

  if (existing && existing.contentHash === hash && existing.status === input.status) {
    return existing.id;
  }

  let sourceId = existing?.id;
  if (existing) {
    await db
      .update(knowledgeSources)
      .set({
        title: input.title,
        url: input.url,
        asOfDate: input.asOfDate ?? null,
        status: input.status,
        contentHash: hash,
        version: existing.version + 1,
        indexedAt: new Date(),
      })
      .where(eq(knowledgeSources.id, existing.id));
    await db.delete(knowledgeChunks).where(eq(knowledgeChunks.sourceId, existing.id));
  } else {
    const [created] = await db
      .insert(knowledgeSources)
      .values({
        kind: input.kind,
        referenceId: input.referenceId,
        title: input.title,
        url: input.url,
        asOfDate: input.asOfDate ?? null,
        status: input.status,
        contentHash: hash,
        indexedAt: new Date(),
      })
      .returning({ id: knowledgeSources.id });
    sourceId = created!.id;
  }

  if (input.status === "published") {
    const chunks = chunkText(input.title, input.body);
    if (chunks.length > 0) {
      await db.insert(knowledgeChunks).values(
        chunks.map((text, idx) => ({
          sourceId: sourceId!,
          chunkOrder: idx + 1,
          text,
          tokenCount: Math.ceil(text.split(/\s+/).length * 1.3),
          embedding: embedText384(text),
          metadata: input.metadata ?? {},
        })),
      );
    }
  }
  return sourceId!;
}

/** Reindexes all published public content (pages, FAQs, public property descriptions). */
export async function reindexPublicKnowledge(db: Database): Promise<{ indexed: number }> {
  let count = 0;

  await upsertKnowledgeSource(db, {
    kind: "page",
    referenceId: "about",
    title: "About Assets Xperts — Commercial Asset Management",
    url: "/about",
    status: "published",
    body: `${aboutCopy.body} ${aboutCopy.positioning} Services: ${homeCopy.services.items.map((s) => `${s.title}: ${s.body}`).join(" ")} Owner MOU steps: ${homeCopy.ownerSteps.steps.join(" ")}`,
  });
  count += 1;

  const faqs = await db.select().from(faqEntries);
  if (faqs.length === 0) {
    for (const faq of aboutCopy.faqs) {
      const [row] = await db
        .insert(faqEntries)
        .values({
          question: faq.q,
          answer: faq.a,
          status: "published",
          owner: "Stakeholder baseline",
          reviewedAt: new Date(),
        })
        .returning();
      await upsertKnowledgeSource(db, {
        kind: "faq",
        referenceId: row!.id,
        title: `FAQ: ${faq.q}`,
        url: "/about#faq-h",
        status: "published",
        body: `${faq.q} ${faq.a}`,
      });
      count += 1;
    }
  } else {
    for (const faq of faqs) {
      await upsertKnowledgeSource(db, {
        kind: "faq",
        referenceId: faq.id,
        title: `FAQ: ${faq.question}`,
        url: "/about#faq-h",
        status: faq.status,
        body: `${faq.question} ${faq.answer}`,
      });
      count += 1;
    }
  }

  const allProps = await db
    .select({
      id: properties.id,
      slug: properties.slug,
      name: properties.name,
      summary: properties.summary,
      description: properties.description,
      publicTenantSummary: properties.publicTenantSummary,
      publishStatus: properties.publishStatus,
    })
    .from(properties);

  for (const p of allProps) {
    const isPub = p.publishStatus === "published";
    await upsertKnowledgeSource(db, {
      kind: "property",
      referenceId: p.id,
      title: p.name,
      url: `/properties/${p.slug}`,
      status: isPub ? "published" : "withdrawn",
      body: [p.summary, p.description, p.publicTenantSummary].filter(Boolean).join(" "),
      metadata: { propertyId: p.id },
    });
    count += 1;
  }

  return { indexed: count };
}

export async function indexKnowledgeDocument(
  db: Database,
  input: {
    referenceId: string;
    title: string;
    asOfDate: string | null;
    status: "draft" | "published" | "withdrawn";
    body: string;
  },
) {
  return upsertKnowledgeSource(db, {
    kind: "document",
    referenceId: input.referenceId,
    title: input.title,
    url: "/about",
    asOfDate: input.asOfDate,
    status: input.status,
    body: input.body,
  });
}
