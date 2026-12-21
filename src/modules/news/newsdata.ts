import "server-only";

import { unstable_cache } from "next/cache";

export interface ExternalNewsBrief {
  id: string;
  contentType: "news";
  sourceName: string;
  authorName: null;
  originalUrl: string;
  imageUrl: string | null;
  headline: string;
  summary: string;
  body: null;
  ourNote: null;
  sourcePublishedAt: Date;
  publishedAt: Date;
}

function sanitizeImageUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  return trimmed;
}

/** Free-tier NewsData query is strictly capped at 100 characters. */
export const NEWSDATA_CRE_QUERY =
  '"real estate" OR "office space" OR REIT OR RERA OR leasing OR coworking';

const NOISE_SOURCES = new Set(["einpresswire", "abnewswire", "openpr", "menafn"]);
const NOISE_TITLE_PATTERNS = [
  /box office/i,
  /stocks to watch/i,
  /punta gorda/i,
  /florida/i,
  /blueberry/i,
  /cricketer/i,
  /^\s*rp data/i,
];
const REAL_ESTATE_TITLE_RE =
  /\b(real estate|commercial|office space|grade[\s-]?a|reit|rera|leasing|lease|coworking|credai|warehouse|logistics|retail space|property|developers?)\b/i;

function stripText(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#8377;/g, "₹")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchFromWorker(workerUrl: string): Promise<ExternalNewsBrief[]> {
  const res = await fetch(workerUrl, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    items?: Array<{
      id?: string;
      title?: string;
      summary?: string;
      url?: string;
      imageUrl?: string | null;
      source?: string;
      publishedAt?: string;
    }>;
  };
  return (data.items ?? [])
    .filter((item) => item.title && item.url)
    .map((item, idx) => {
      const pubDate = item.publishedAt ? new Date(item.publishedAt) : new Date();
      return {
        id: item.id ?? `worker-${idx}`,
        contentType: "news" as const,
        sourceName: item.source || "Market Desk",
        authorName: null,
        originalUrl: item.url!,
        imageUrl: sanitizeImageUrl(item.imageUrl),
        headline: stripText(item.title!),
        summary: stripText(item.summary || item.title!).slice(0, 320),
        body: null,
        ourNote: null,
        sourcePublishedAt: Number.isNaN(pubDate.getTime()) ? new Date() : pubDate,
        publishedAt: Number.isNaN(pubDate.getTime()) ? new Date() : pubDate,
      };
    });
}

async function fetchFromNewsData(apiKey: string): Promise<ExternalNewsBrief[]> {
  const url = new URL("https://newsdata.io/api/1/latest");
  url.searchParams.set("apikey", apiKey);
  url.searchParams.set("country", "in");
  url.searchParams.set("language", "en");
  url.searchParams.set("category", "business");
  url.searchParams.set("removeduplicate", "1");
  url.searchParams.set("size", "10");
  url.searchParams.set("qInTitle", NEWSDATA_CRE_QUERY);

  const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
  if (!res.ok) return [];

  const data = (await res.json()) as {
    results?: Array<{
      article_id?: string;
      title?: string;
      description?: string | null;
      link?: string;
      image_url?: string | null;
      source_name?: string;
      source_id?: string;
      pubDate?: string;
    }>;
  };

  return (data.results ?? [])
    .filter((item) => {
      if (!item.title || !item.link) return false;
      const sourceId = (item.source_id ?? "").toLowerCase();
      if (NOISE_SOURCES.has(sourceId)) return false;
      if (NOISE_TITLE_PATTERNS.some((re) => re.test(item.title!))) return false;
      if (!REAL_ESTATE_TITLE_RE.test(item.title)) return false;
      return true;
    })
    .map((item, idx) => {
      const pubDate = item.pubDate ? new Date(item.pubDate) : new Date();
      const safeDate = Number.isNaN(pubDate.getTime()) ? new Date() : pubDate;
      return {
        id: item.article_id ?? `newsdata-${idx}`,
        contentType: "news" as const,
        sourceName: item.source_name || item.source_id || "NewsData",
        authorName: null,
        originalUrl: item.link!,
        imageUrl: sanitizeImageUrl(item.image_url),
        headline: stripText(item.title!),
        summary: stripText(item.description || item.title!).slice(0, 320),
        body: null,
        ourNote: null,
        sourcePublishedAt: safeDate,
        publishedAt: safeDate,
      };
    });
}

const getCachedRealtimeNews = unstable_cache(
  async (): Promise<ExternalNewsBrief[]> => {
    const workerUrl = process.env.NEXT_PUBLIC_NEWS_URL?.trim();
    if (workerUrl) {
      try {
        const items = await fetchFromWorker(workerUrl);
        if (items.length > 0) return items;
      } catch {
        // Fall through to NewsData or snapshot
      }
    }

    const apiKey = process.env.NEWSDATA_API_KEY?.trim();
    if (apiKey) {
      try {
        return await fetchFromNewsData(apiKey);
      } catch {
        return [];
      }
    }

    return [];
  },
  ["realtime-cre-news-v2"],
  { revalidate: 14400 }, // 4-hour shared cache: max 6 NewsData calls/day (3% of 200 free credits)
);

export async function fetchCachedRealtimeNews(): Promise<ExternalNewsBrief[]> {
  if (!process.env.NEXT_PUBLIC_NEWS_URL?.trim() && !process.env.NEWSDATA_API_KEY?.trim()) {
    return [];
  }
  return getCachedRealtimeNews();
}
