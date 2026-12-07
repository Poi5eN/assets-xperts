import "server-only";

import { ASSISTANT_COPY, ASSISTANT_LIMITS, detectOutOfRegionCity } from "./domain";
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
  "Assets Xperts manages commercial assets across Delhi, Gurugram and Noida: acquiring and upgrading buildings, designing and building interiors, leasing through broker and corporate networks, managing operations, and selling pre-leased assets.",
  "Answer ONLY from the provided listings and approved knowledge chunks.",
  "If a location is outside Delhi, Gurugram and Noida (for example Mumbai or BKC), say clearly we do not have properties there and never list Gurugram or Noida properties as matching that city.",
  "Answer every part of a multi-part question; for market rent questions without a dated uploaded document, say 'I don't have current figures for that; our team can help.'",
  "Never invent properties, prices, yields, addresses or owner terms.",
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
  const outOfRegion = detectOutOfRegionCity(params.question);
  const asksMarketRent = /\b(rent|rental|rate|asking rate|market rate)\b/i.test(q);
  const hasMarketDoc = params.chunks.some((c) =>
    /\b(rent|psf|per sq|cyber city|market)\b/i.test(c.text),
  );

  if (outOfRegion) {
    const parts = [
      `We don't have anything in ${outOfRegion}. We work in Delhi, Gurugram and Noida.`,
    ];
    if (asksMarketRent && !hasMarketDoc) {
      parts.push("I don't have current market rent figures for that; our team can help.");
    }
    return {
      answer: parts.join(" "),
      model: "grounded-deterministic-v1",
      inputTokens: Math.ceil(contextText.length / 4),
      cachedTokens: 0,
      outputTokens: 38,
      costUsd: 0,
    };
  }

  if (asksMarketRent && !hasMarketDoc && params.listings.length === 0) {
    return {
      answer: "I don't have current figures for that; our team can help.",
      model: "grounded-deterministic-v1",
      inputTokens: Math.ceil(contextText.length / 4),
      cachedTokens: 0,
      outputTokens: 16,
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
