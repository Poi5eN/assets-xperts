import "server-only";

import { ASSISTANT_COPY, ASSISTANT_LIMITS } from "./domain";
import type { RetrievedChunk } from "./retrieval";
import type { ListingToolItem } from "./tools";

export type AssistantModelResult = {
  answer: string;
  model: string;
  inputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  costUsd: number;
};

const SYSTEM_PROMPT = [
  "You are the Assets Xperts website assistant.",
  "Assets Xperts is a commercial asset manager in Delhi NCR; it is not a broker or consultant. Brokers are channel partners.",
  "Answer ONLY from the provided listings and approved knowledge chunks.",
  "Never invent properties, prices, yields, addresses or owner terms. If information is missing, say you do not have it and offer to connect the visitor with the team.",
  "Keep answers concise (under 140 words) and cite source titles.",
].join(" ");

export async function generateGroundedAnswer(params: {
  question: string;
  listings: ListingToolItem[];
  chunks: RetrievedChunk[];
}): Promise<AssistantModelResult> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const contextText = [
    params.listings.length
      ? `LIVE LISTINGS:\n${params.listings
          .map(
            (l) =>
              `- ${l.name} (${l.section}, ${l.typeName}, ${l.place}, ${l.areaLabel}, ${l.detail}${l.preLeased ? ", Pre-leased" : ""}) -> ${l.url}`,
          )
          .join("\n")}`
      : "LIVE LISTINGS: None matching directly.",
    params.chunks.length
      ? `APPROVED KNOWLEDGE:\n${params.chunks
          .map(
            (c, i) =>
              `[${i + 1}] ${c.title}${c.asOfDate ? ` (as of ${c.asOfDate})` : ""} (${c.url}):\n${c.text}`,
          )
          .join("\n\n")}`
      : "APPROVED KNOWLEDGE: None matched.",
  ].join("\n\n");

  if (apiKey) {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          max_tokens: ASSISTANT_LIMITS.maxOutputTokens,
          temperature: 0.1,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `${contextText}\n\nQuestion: ${params.question}` },
          ],
        }),
        signal: AbortSignal.timeout(12_000),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
          usage?: { prompt_tokens?: number; completion_tokens?: number };
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) {
          const inTok = data.usage?.prompt_tokens ?? 0;
          const outTok = data.usage?.completion_tokens ?? 0;
          return {
            answer: text,
            model: "gpt-4o-mini",
            inputTokens: inTok,
            cachedTokens: 0,
            outputTokens: outTok,
            costUsd: Number(((inTok * 0.15 + outTok * 0.6) / 1_000_000).toFixed(6)),
          };
        }
      }
    } catch {
      // Fall through to grounded deterministic synthesizer
    }
  }

  // Deterministic grounded synthesizer when no external LLM key is configured
  const q = params.question.toLowerCase();
  if (
    /\b(mumbai|bkc|bangalore|bengaluru|pune|hyderabad|chennai|kolkata)\b/i.test(q) &&
    params.listings.length === 0
  ) {
    return {
      answer:
        "We don't have properties listed in that city. Assets Xperts focuses on commercial property in Delhi NCR. Would you like to speak to our team?",
      model: "grounded-deterministic-v1",
      inputTokens: Math.ceil(contextText.length / 4),
      cachedTokens: 0,
      outputTokens: 32,
      costUsd: 0,
    };
  }

  if (
    params.listings.length > 0 &&
    /\b(lease|sale|rent|buy|space|floor|sqft|sq ft|gurugram|gurgaon|noida|delhi|available|sample|tower|delivered)\b/i.test(
      q,
    )
  ) {
    const lines = params.listings
      .slice(0, 4)
      .map(
        (l) =>
          `• ${l.name} (${l.place}) — ${l.areaLabel}, ${l.detail}${l.preLeased ? " · Pre-leased" : ""} (${l.url})`,
      );
    return {
      answer: `Here are matching commercial properties we own or manage:\n${lines.join("\n")}`,
      model: "grounded-deterministic-v1",
      inputTokens: Math.ceil(contextText.length / 4),
      cachedTokens: 0,
      outputTokens: 60,
      costUsd: 0,
    };
  }

  if (params.chunks.length > 0) {
    const top = params.chunks[0]!;
    const excerpt = top.text.split("\n").slice(1).join(" ").trim() || top.text;
    const asOf = top.asOfDate ? ` (as of ${top.asOfDate})` : "";
    return {
      answer: `${excerpt.slice(0, 360)}${asOf}`,
      model: "grounded-deterministic-v1",
      inputTokens: Math.ceil(contextText.length / 4),
      cachedTokens: 0,
      outputTokens: 50,
      costUsd: 0,
    };
  }

  return {
    answer: ASSISTANT_COPY.unknown,
    model: "grounded-deterministic-v1",
    inputTokens: 40,
    cachedTokens: 0,
    outputTokens: 16,
    costUsd: 0,
  };
}
