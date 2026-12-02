const COMMERCIAL_KEYWORDS = [
  "commercial",
  "office",
  "leasing",
  "lease",
  "reit",
  "warehousing",
  "logistics",
  "retail",
  "coworking",
  "flex space",
  "grade-a",
  "grade a",
  "gcc",
  "rera",
  "gurugram",
  "gurgaon",
  "noida",
  "delhi",
  "ncr",
  "asset management",
  "yield",
  "fit-out",
];

const EXCLUDE_KEYWORDS = ["residential", "2bhk", "3bhk", "apartment", "villa", "home loan"];

export function scoreCommercialRelevance(
  headline: string,
  description: string,
): {
  score: number;
  tags: string[];
} {
  const hay = `${headline} ${description}`.toLowerCase();
  if (EXCLUDE_KEYWORDS.some((kw) => hay.includes(kw)) && !hay.includes("commercial")) {
    return { score: 0, tags: [] };
  }
  const tags: string[] = [];
  let score = 0;
  for (const kw of COMMERCIAL_KEYWORDS) {
    if (hay.includes(kw)) {
      score += kw === "ncr" || kw === "gurugram" || kw === "noida" || kw === "delhi" ? 25 : 15;
      if (tags.length < 3) tags.push(kw.toUpperCase());
    }
  }
  return { score: Math.min(100, score), tags };
}

export function isOlderThan24Hours(publishedAt: Date, now = new Date()): boolean {
  return now.getTime() - publishedAt.getTime() > 24 * 60 * 60 * 1000;
}

/** Enforces the <= 40-word copyright-safe fresh summary ceiling from docs/NEWS.md. */
export function clampBriefWords(text: string, maxWords = 40): string {
  const words = text.trim().replace(/\s+/g, " ").split(" ").filter(Boolean);
  if (words.length <= maxWords) return words.join(" ");
  return `${words.slice(0, maxWords - 1).join(" ")}…`;
}

export function synthesizeBrief(headline: string, description: string): string {
  const clean = description.replace(/\s+/g, " ").trim();
  if (!clean) {
    return clampBriefWords(`Update on ${headline}. Read the full report at the source.`);
  }
  const firstSentence = clean.split(/(?<=[.!?])\s+/)[0] ?? clean;
  return clampBriefWords(firstSentence, 38);
}

export function formatTimeAgo(date: Date, now = new Date()): string {
  const diffMin = Math.max(1, Math.floor((now.getTime() - date.getTime()) / 60_000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}
