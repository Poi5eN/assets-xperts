import { NextResponse } from "next/server";
import { z } from "zod";

import { handleOptOutWebhook } from "@/modules/notifications/page-data";

const optOutPayload = z.object({
  address: z.string().trim().min(3).max(120).optional(),
  from: z.string().trim().min(3).max(120).optional(),
  keyword: z.string().trim().max(40).optional(),
  body: z.string().trim().max(200).optional(),
  channel: z.enum(["whatsapp", "sms", "email"]).optional(),
});

const STOP_WORDS = new Set(["stop", "unsubscribe", "optout", "opt-out", "cancel"]);

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = optOutPayload.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid opt-out payload." }, { status: 400 });
    }
    const addr = parsed.data.address ?? parsed.data.from;
    if (!addr) {
      return NextResponse.json({ error: "Missing address or sender number." }, { status: 400 });
    }
    const text = (parsed.data.keyword ?? parsed.data.body ?? "STOP").trim().toLowerCase();
    if (!STOP_WORDS.has(text)) {
      return NextResponse.json({ ok: true, optedOut: 0, ignored: true });
    }
    const optedOut = await handleOptOutWebhook(addr, parsed.data.channel);
    return NextResponse.json({ ok: true, optedOut });
  } catch {
    return NextResponse.json({ error: "Unable to process opt-out." }, { status: 400 });
  }
}
