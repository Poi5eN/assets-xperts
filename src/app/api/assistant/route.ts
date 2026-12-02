import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { askVisitorAssistant, submitAssistantFeedback } from "@/modules/assistant/page-data";
import { chatMessageInput, feedbackInput } from "@/modules/assistant/service";
import { DomainError } from "@/modules/shared/errors";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const h = await headers();
    const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

    if (body && typeof body === "object" && "helpful" in body) {
      const parsedFb = feedbackInput.safeParse(body);
      if (!parsedFb.success) {
        return NextResponse.json({ error: "Invalid feedback." }, { status: 400 });
      }
      await submitAssistantFeedback(parsedFb.data);
      return NextResponse.json({ ok: true });
    }

    const parsed = chatMessageInput.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a short question." }, { status: 400 });
    }

    const reply = await askVisitorAssistant(parsed.data, ip);
    return NextResponse.json(reply);
  } catch (error) {
    if (error instanceof DomainError) {
      const status = error.code === "rate_limited" ? 429 : 400;
      return NextResponse.json({ error: error.message }, { status });
    }
    return NextResponse.json(
      { error: "Something went wrong. Please use the contact form." },
      { status: 500 },
    );
  }
}
