import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";

import type { Database } from "@/db/client";
import { enquiries, offerings, properties } from "@/db/schema";
import { recordAudit } from "@/modules/audit/log";
import { type Actor, can } from "@/modules/auth/policy";
import { consumeRateLimit, hashIdentifier } from "@/modules/auth/rate-limit";
import { enqueueJob } from "@/modules/jobs/service";
import { DomainError } from "@/modules/shared/errors";

import type { EnquiryInput } from "./validation";

export async function createEnquiry(db: Database, input: EnquiryInput, ip: string) {
  const allowed = await consumeRateLimit(db, `enquiry:${hashIdentifier(ip)}`, 5, 600);
  if (!allowed) {
    throw new DomainError(
      "You have sent several enquiries just now. Please try again in a few minutes.",
      "rate_limited",
    );
  }
  const {
    propertySlug,
    offeringId,
    name,
    phone,
    email,
    company,
    areaSqft,
    location,
    audience,
    message,
  } = input;
  const specParts = [
    location ? `Location: ${location}` : null,
    areaSqft ? `Area: ${areaSqft} sq ft` : null,
  ].filter(Boolean);
  const fullMessage =
    specParts.length > 0 ? [specParts.join(" · "), message].filter(Boolean).join("\n") : message;

  // Never trust ids from the page: link only to something that is public.
  const property = propertySlug
    ? await db.query.properties.findFirst({
        where: and(eq(properties.slug, propertySlug), eq(properties.publishStatus, "published")),
        columns: { id: true },
      })
    : undefined;
  const offering =
    property && offeringId
      ? await db.query.offerings.findFirst({
          where: and(eq(offerings.id, offeringId), eq(offerings.propertyId, property.id)),
          columns: { id: true },
        })
      : undefined;

  await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(enquiries)
      .values({
        name,
        phone,
        email,
        company,
        audience,
        message: fullMessage,
        propertyId: property?.id ?? null,
        offeringId: offering?.id ?? null,
        consentedAt: new Date(),
      })
      .returning({ id: enquiries.id });

    await enqueueJob(tx, "enquiry_alert", {
      enquiryId: created!.id,
      audience,
      propertyId: property?.id ?? null,
    });
  });
}

export const ENQUIRY_STATUSES = ["new", "contacted", "qualified", "closed", "spam"] as const;
export const ENQUIRY_PAGE_SIZE = 25;

export async function listEnquiries(
  db: Database,
  actor: Actor,
  filters: { status?: string; page?: number },
) {
  if (!can(actor, "enquiry:manage")) throw new DomainError("Not allowed.", "forbidden");
  const status = z.enum(ENQUIRY_STATUSES).safeParse(filters.status);
  const where = status.success ? eq(enquiries.status, status.data) : undefined;
  const total = await db.$count(enquiries, where);
  const pageCount = Math.max(1, Math.ceil(total / ENQUIRY_PAGE_SIZE));
  const page = Math.min(Math.max(1, filters.page || 1), pageCount);
  const rows = await db
    .select({ enquiry: enquiries, propertyName: properties.name, propertyId: properties.id })
    .from(enquiries)
    .leftJoin(properties, eq(properties.id, enquiries.propertyId))
    .where(where)
    .orderBy(desc(enquiries.createdAt))
    .limit(ENQUIRY_PAGE_SIZE)
    .offset((page - 1) * ENQUIRY_PAGE_SIZE);
  return { rows, total, page, pageCount };
}

export async function updateEnquiry(
  db: Database,
  actor: Actor,
  id: string,
  change: { status: (typeof ENQUIRY_STATUSES)[number]; internalNotes: string | null },
) {
  if (!can(actor, "enquiry:manage")) throw new DomainError("Not allowed.", "forbidden");
  await db.transaction(async (tx) => {
    const [current] = await tx.select().from(enquiries).where(eq(enquiries.id, id)).for("update");
    if (!current) throw new DomainError("That enquiry no longer exists.", "not_found");
    const responded = change.status !== "new" && change.status !== "spam";
    await tx
      .update(enquiries)
      .set({
        ...change,
        assignedTo: actor.id,
        firstRespondedAt: current.firstRespondedAt ?? (responded ? new Date() : null),
      })
      .where(eq(enquiries.id, id));
    await recordAudit(tx, {
      actorId: actor.id,
      action: `status:${change.status}`,
      entityType: "enquiry",
      entityId: id,
    });
  });
}
