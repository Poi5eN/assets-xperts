import "server-only";

import { randomBytes } from "node:crypto";

import { and, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { z } from "zod";

import type { Database } from "@/db/client";
import { broadcastDeliveries, broadcasts, subscribers } from "@/db/schema";
import { recordAudit } from "@/modules/audit/log";
import { type Actor, can } from "@/modules/auth/policy";
import { consumeRateLimit, hashIdentifier } from "@/modules/auth/rate-limit";
import { enqueueJob, processDueJobs } from "@/modules/jobs/service";
import { DomainError } from "@/modules/shared/errors";
import { optionalText, requiredText } from "@/modules/shared/form";

export function normalizeSubscriberAddress(
  channel: "email" | "whatsapp" | "sms",
  raw: string,
): string {
  const trimmed = raw.trim();
  if (channel === "email") {
    const parsed = z.email("Enter a valid email address.").safeParse(trimmed.toLowerCase());
    if (!parsed.success) throw new DomainError("Enter a valid email address.");
    return parsed.data;
  }
  const digits = trimmed.replace(/[^\d+]/g, "");
  const clean = digits.startsWith("+")
    ? digits
    : digits.length === 10
      ? `+91${digits}`
      : `+${digits}`;
  if (!/^\+\d{10,15}$/.test(clean)) {
    throw new DomainError("Enter a valid mobile number with country code (e.g. +9198...).");
  }
  return clean;
}

export const channelSubscribeInput = z.object({
  channel: z.enum(["whatsapp", "sms", "email"]),
  address: requiredText(120, "Contact"),
  consent: z.literal("on", { error: "Please agree to receive updates." }),
});

export const broadcastInput = z.object({
  channel: z.enum(["whatsapp", "sms", "email"]),
  title: requiredText(80, "Title"),
  messageBody: requiredText(500, "Message"),
  templateName: optionalText(80),
});

function assertBroadcast(actor: Actor) {
  if (!can(actor, "broadcast:send")) throw new DomainError("Not allowed.", "forbidden");
}

export async function subscribeChannel(
  db: Database,
  input: z.output<typeof channelSubscribeInput>,
  ip: string,
) {
  const allowed = await consumeRateLimit(db, `follow:${hashIdentifier(ip)}`, 6, 600);
  if (!allowed) {
    throw new DomainError(
      "Too many subscription attempts. Please try again in a few minutes.",
      "rate_limited",
    );
  }

  const address = normalizeSubscriberAddress(input.channel, input.address);
  const verificationToken = input.channel === "email" ? randomBytes(24).toString("hex") : null;
  const unsubscribeToken = randomBytes(24).toString("hex");
  const verifiedAt = input.channel === "email" ? null : new Date();

  await db.transaction(async (tx) => {
    await tx
      .insert(subscribers)
      .values({
        channel: input.channel,
        address,
        consentTextVersion: "v1-2026-11",
        consentedAt: new Date(),
        verificationToken,
        verifiedAt,
        unsubscribeToken,
      })
      .onConflictDoUpdate({
        target: [subscribers.channel, subscribers.address],
        set: {
          consentTextVersion: "v1-2026-11",
          consentedAt: new Date(),
          verificationToken,
          verifiedAt,
          unsubscribedAt: null,
        },
      });
    await enqueueJob(
      tx,
      input.channel === "email" ? "subscriber_double_opt_in" : "subscriber_welcome",
      { channel: input.channel, address, verificationToken },
    );
  });

  return { channel: input.channel, verified: verifiedAt !== null };
}

export async function optOutByAddress(
  db: Database,
  rawAddress: string,
  channel?: "whatsapp" | "sms" | "email",
): Promise<number> {
  const candidates = new Set<string>([rawAddress.trim().toLowerCase(), rawAddress.trim()]);
  const digits = rawAddress.replace(/[^\d+]/g, "");
  if (digits.length >= 10) {
    candidates.add(digits.startsWith("+") ? digits : `+${digits}`);
    if (digits.length === 10) candidates.add(`+91${digits}`);
  }

  let updatedCount = 0;
  for (const addr of candidates) {
    const whereClause = channel
      ? and(
          eq(subscribers.channel, channel),
          eq(subscribers.address, addr),
          isNull(subscribers.unsubscribedAt),
        )
      : and(eq(subscribers.address, addr), isNull(subscribers.unsubscribedAt));
    const rows = await db
      .update(subscribers)
      .set({ unsubscribedAt: new Date() })
      .where(whereClause)
      .returning({ id: subscribers.id });
    updatedCount += rows.length;
  }
  return updatedCount;
}

export async function dispatchBroadcast(db: Database, broadcastId: string) {
  const [broadcast] = await db.select().from(broadcasts).where(eq(broadcasts.id, broadcastId));
  if (!broadcast) return;

  const recipients = await db
    .select({
      id: subscribers.id,
      address: subscribers.address,
      unsubscribeToken: subscribers.unsubscribeToken,
    })
    .from(subscribers)
    .where(
      broadcast.channel === "email"
        ? and(
            eq(subscribers.channel, "email"),
            isNotNull(subscribers.verifiedAt),
            isNull(subscribers.unsubscribedAt),
          )
        : and(eq(subscribers.channel, broadcast.channel), isNull(subscribers.unsubscribedAt)),
    );

  const liveWebhook =
    broadcast.channel === "whatsapp"
      ? process.env.WHATSAPP_WEBHOOK_URL
      : broadcast.channel === "sms"
        ? process.env.SMS_WEBHOOK_URL
        : process.env.EMAIL_WEBHOOK_URL;

  let sentCount = 0;
  let failedCount = 0;

  for (const recipient of recipients) {
    let status = liveWebhook ? "sent" : "sandbox_recorded";
    let errorMsg: string | null = null;

    if (liveWebhook) {
      try {
        const res = await fetch(liveWebhook, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            channel: broadcast.channel,
            to: recipient.address,
            templateName: broadcast.templateName,
            message: `${broadcast.messageBody}\nReply STOP to unsubscribe.`,
          }),
        });
        if (!res.ok) {
          status = "failed";
          errorMsg = `Provider HTTP ${res.status}`;
        }
      } catch (err) {
        status = "failed";
        errorMsg = err instanceof Error ? err.message.slice(0, 200) : "Delivery error";
      }
    }

    await db.insert(broadcastDeliveries).values({
      broadcastId: broadcast.id,
      subscriberId: recipient.id,
      status,
      error: errorMsg,
    });

    if (status === "failed") failedCount += 1;
    else sentCount += 1;
  }

  await db
    .update(broadcasts)
    .set({
      status: failedCount > 0 && sentCount === 0 ? "failed" : "sent",
      recipientCount: recipients.length,
      sentCount,
      failedCount,
      sentAt: new Date(),
    })
    .where(eq(broadcasts.id, broadcast.id));
}

export async function createAndQueueBroadcast(
  db: Database,
  actor: Actor,
  input: z.output<typeof broadcastInput>,
) {
  assertBroadcast(actor);

  const [countRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(subscribers)
    .where(
      input.channel === "email"
        ? and(
            eq(subscribers.channel, "email"),
            isNotNull(subscribers.verifiedAt),
            isNull(subscribers.unsubscribedAt),
          )
        : and(eq(subscribers.channel, input.channel), isNull(subscribers.unsubscribedAt)),
    );

  const recipientCount = Number(countRow?.count ?? 0);
  if (recipientCount === 0) {
    throw new DomainError(
      `No opted-in ${input.channel} subscribers yet. Share the Insights or Follow prompt first.`,
    );
  }

  const broadcastId = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(broadcasts)
      .values({
        channel: input.channel,
        title: input.title,
        messageBody: input.messageBody,
        templateName: input.templateName,
        status: "queued",
        recipientCount,
        createdBy: actor.id,
      })
      .returning({ id: broadcasts.id });

    await enqueueJob(tx, "send_broadcast", { broadcastId: created!.id });
    await recordAudit(tx, {
      actorId: actor.id,
      action: "broadcast:queue",
      entityType: "broadcast",
      entityId: created!.id,
      detail: { channel: input.channel, recipientCount },
    });
    return created!.id;
  });

  await processDueJobs(db, {
    send_broadcast: async (payload) => {
      if (typeof payload.broadcastId === "string") {
        await dispatchBroadcast(db, payload.broadcastId);
      }
    },
    subscriber_double_opt_in: async () => {},
    subscriber_welcome: async () => {},
    enquiry_alert: async () => {},
  });

  return broadcastId;
}

export async function listUpdatesOverview(db: Database, actor: Actor) {
  assertBroadcast(actor);
  const [subscriberStats, history] = await Promise.all([
    db
      .select({
        channel: subscribers.channel,
        active: sql<number>`count(*) filter (where ${subscribers.unsubscribedAt} is null and (${subscribers.channel} != 'email' or ${subscribers.verifiedAt} is not null))::int`,
        pending: sql<number>`count(*) filter (where ${subscribers.unsubscribedAt} is null and ${subscribers.channel} = 'email' and ${subscribers.verifiedAt} is null)::int`,
        unsubscribed: sql<number>`count(*) filter (where ${subscribers.unsubscribedAt} is not null)::int`,
      })
      .from(subscribers)
      .groupBy(subscribers.channel),
    db.select().from(broadcasts).orderBy(desc(broadcasts.createdAt)).limit(30),
  ]);

  return {
    subscriberStats,
    history,
    providersConfigured: {
      whatsapp: Boolean(process.env.WHATSAPP_WEBHOOK_URL),
      sms: Boolean(process.env.SMS_WEBHOOK_URL),
      email: Boolean(process.env.EMAIL_WEBHOOK_URL),
    },
  };
}
