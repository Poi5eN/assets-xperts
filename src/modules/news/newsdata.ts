import "server-only";

import { unstable_cache } from "next/cache";

import { scoreCommercialRelevance } from "./domain";

export interface ExternalNewsBrief {
  id: string;
  contentType: "news";
  sourceName: string;
  authorName: null;
  originalUrl: string;
  headline: string;
  summary: string;
  body: null;
  ourNote: null;
  sourcePublishedAt: Date;
  publishedAt: Date;
}

/** Free-tier NewsData query is strictly capped at 100 characters. */
export const NEWSDATA_CRE_QUERY =
  "(office OR commercial OR leasing OR REIT) AND (Gurugram OR Noida OR Delhi OR NCR)";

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
  url.searchParams.set("size", "10");
  url.searchParams.set("q", NEWSDATA_CRE_QUERY);

  const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
  if (!res.ok) return [];

  const data = (await res.json()) as {
    results?: Array<{
      article_id?: string;
      title?: string;
      description?: string | null;
      link?: string;
      source_name?: string;
      source_id?: string;
      pubDate?: string;
    }>;
  };

  return (data.results ?? [])
    .filter((item) => {
      if (!item.title || !item.link) return false;
      const { score } = scoreCommercialRelevance(item.title, item.description ?? "");
      return score > 0;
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
  ["realtime-cre-news-v1"],
  { revalidate: 14400 }, // 4-hour shared cache: max 6 NewsData calls/day (3% of 200 free credits)
);

export async function fetchCachedRealtimeNews(): Promise<ExternalNewsBrief[]> {
  if (!process.env.NEXT_PUBLIC_NEWS_URL?.trim() && !process.env.NEWSDATA_API_KEY?.trim()) {
    return [];
  }
  return getCachedRealtimeNews();
}
