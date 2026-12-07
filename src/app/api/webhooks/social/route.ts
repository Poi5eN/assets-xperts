import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

import { todayIso } from "@/modules/shared/format";
import { createSocialPostFromWebhook, SOCIAL_PLATFORMS } from "@/modules/social/service";

const webhookPayload = z.object({
  platform: z.enum(SOCIAL_PLATFORMS),
  caption: z.string().trim().min(1).max(600),
  postUrl: z.url(),
  publishedDate: z.iso.date().optional(),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  propertyId: z.uuid().optional().nullable(),
});

function verifySecret(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const secret = process.env.SOCIAL_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "SOCIAL_WEBHOOK_SECRET is not configured." },
      { status: 503 },
    );
  }

  const headerSecret =
    request.headers.get("x-webhook-secret") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    null;

  if (!verifySecret(headerSecret, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = webhookPayload.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const id = await createSocialPostFromWebhook({
    platform: data.platform,
    caption: data.caption,
    postUrl: data.postUrl,
    publishedDate: data.publishedDate ?? todayIso(),
    imageStorageKey: data.imageUrl ?? null,
    propertyId: data.propertyId ?? null,
  });

  revalidatePath("/social");
  revalidatePath("/admin/social");

  return NextResponse.json({ ok: true, id }, { status: 201 });
}
