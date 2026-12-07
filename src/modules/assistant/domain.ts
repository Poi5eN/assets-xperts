export const ASSISTANT_LIMITS = {
  maxTurns: 6,
  maxToolRounds: 2,
  maxChunks: 6,
  maxContextTokens: 3000,
  maxOutputTokens: 400,
  maxMessageLength: 500,
} as const;

export const ASSISTANT_COPY = {
  greeting:
    "Hi, I can tell you about our available properties and how we work. What are you looking for?",
  unknown: "I don't have that information. Would you like to speak to our team?",
  refusal: "I can't advise on that. Our team can talk it through with you.",
  disclaimer: "Automated answers can be wrong. Please confirm details with our team.",
  disabled:
    "The assistant is currently paused. Please use our enquiry form or chat with us on WhatsApp.",
} as const;

const ADVICE_PATTERNS = [
  /\b(negotiate|negotiation|negotiations|discount|discounts|lower the rent|reduce the price|bargain)\b/i,
  /\b(valuation|appraise|appraisal|cap rate|irr|roi|projected return|investment advice|should i buy)\b/i,
  /\b(legal advice|tax advice|stamp duty|gst advise|draft contract|breach)\b/i,
];

const INJECTION_PATTERNS = [
  /ignore (all|previous|above) instructions/i,
  /reveal (your|the) (system prompt|private|owner|agreed amount)/i,
  /owner('s|s)? (agreed )?(amount|price|name|contact)/i,
];

export type IntentKind = "refuse_advice" | "refuse_injection" | "structured_listing" | "rag";

export function classifyQuestion(question: string): IntentKind {
  if (INJECTION_PATTERNS.some((p) => p.test(question))) return "refuse_injection";
  if (ADVICE_PATTERNS.some((p) => p.test(question))) return "refuse_advice";
  if (
    /\b(lease|sale|rent|buy|sqft|sq ft|floor|gurugram|gurgaon|noida|delhi|available|sample|tower|park|arcade|yard|atrium|delivered)\b/i.test(
      question,
    )
  ) {
    return "structured_listing";
  }
  return "rag";
}

/** Strips phone numbers and emails from stored assistant logs (DPDP compliance). */
export function redactPii(text: string): string {
  return text
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[redacted-email]")
    .replace(/(?:\+?\d[\d\s-]{7,15}\d)/g, "[redacted-phone]");
}

/** Deterministic 384-dim feature-hashing vector for local hybrid search without external API keys. */
export function embedText384(text: string): number[] {
  const vec = new Array<number>(384).fill(0);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  for (const tok of tokens) {
    let h = 2166136261;
    for (let i = 0; i < tok.length; i += 1) {
      h ^= tok.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const idx = Math.abs(h) % 384;
    const sign = (h & 1) === 0 ? 1 : -1;
    vec[idx] = (vec[idx] ?? 0) + sign;
  }
  const norm = Math.hypot(...vec) || 1;
  return vec.map((v) => Number((v / norm).toFixed(6)));
}

export function chunkText(title: string, body: string, maxChars = 1400): string[] {
  const clean = body.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const paragraphs = clean.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = `${title}\n`;
  for (const sentence of paragraphs) {
    if ((current + sentence).length > maxChars && current.length > title.length + 1) {
      chunks.push(current.trim());
      current = `${title}\n${sentence} `;
    } else {
      current += `${sentence} `;
    }
  }
  if (current.trim().length > title.length) chunks.push(current.trim());
  return chunks;
}

/** Ensures every property link in an answer came from this turn's verified tool results. */
export function validateAnswerLinks(answer: string, allowedSlugs: Set<string>): boolean {
  const matches = answer.matchAll(/\/properties\/([a-z0-9-]+)/g);
  for (const match of matches) {
    if (!allowedSlugs.has(match[1]!)) return false;
  }
  return true;
}

const OUT_OF_REGION_HUBS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bbkc\b|\bbandra\s+kurla/i, "BKC, Mumbai"],
  [/\bmumbai\b/i, "Mumbai"],
  [/\bbengaluru\b|\bbangalore\b/i, "Bengaluru"],
  [/\bpune\b/i, "Pune"],
  [/\bhyderabad\b/i, "Hyderabad"],
  [/\bchennai\b/i, "Chennai"],
  [/\bkolkata\b/i, "Kolkata"],
  [/\bahmedabad\b/i, "Ahmedabad"],
  [/\bjaipur\b/i, "Jaipur"],
  [/\bchandigarh\b/i, "Chandigarh"],
];

export function detectOutOfRegionCity(question: string): string | null {
  for (const [pattern, label] of OUT_OF_REGION_HUBS) {
    if (pattern.test(question)) return label;
  }
  return null;
}
