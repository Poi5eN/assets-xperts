import "server-only";

import { getDb } from "@/db/client";
import type { Actor } from "@/modules/auth/policy";
import { isStaticDataMode } from "@/modules/shared/static-mode";
import { staticPublicInsights } from "@/modules/shared/static-store";

import { fetchCachedRealtimeNews } from "./newsdata";
import {
  ingestEnabledFeeds,
  listPublicInsights,
  listSourcesAndItems,
  unsubscribeByToken,
  verifySubscriberToken,
} from "./service";

function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export const publicInsights = async (limit = 30) => {
  const [rawBaseItems, rawLiveItems] = await Promise.all([
    isStaticDataMode()
      ? Promise.resolve(staticPublicInsights(limit))
      : listPublicInsights(getDb(), limit),
    fetchCachedRealtimeNews(),
  ]);

  const baseItems = rawBaseItems.map((item) => ({
    ...item,
    imageUrl:
      "imageUrl" in item && typeof item.imageUrl === "string" && item.imageUrl.trim()
        ? item.imageUrl
        : null,
  }));

  // Next.js unstable_cache JSON-serializes Date instances to ISO strings.
  const liveItems = rawLiveItems.map((item) => ({
    ...item,
    imageUrl: item.imageUrl ?? null,
    sourcePublishedAt: toDate(item.sourcePublishedAt) ?? new Date(0),
    publishedAt: toDate(item.publishedAt),
  }));

  if (liveItems.length === 0) return baseItems;

  const seenUrls = new Set<string>();
  const merged = [...liveItems, ...baseItems].filter((item) => {
    const key = item.originalUrl ?? item.id;
    if (seenUrls.has(key)) return false;
    seenUrls.add(key);
    return true;
  });

  merged.sort((a, b) => {
    const bTime = toDate(b.sourcePublishedAt)?.getTime() ?? 0;
    const aTime = toDate(a.sourcePublishedAt)?.getTime() ?? 0;
    return bTime - aTime;
  });
  return merged.slice(0, limit);
};
export const adminInsightsData = (actor: Actor) => listSourcesAndItems(getDb(), actor);
export const verifySubscription = (token: string) => verifySubscriberToken(getDb(), token);
export const unsubscribeSubscription = (token: string) => unsubscribeByToken(getDb(), token);
export const runNewsFeedCron = () =>
  ingestEnabledFeeds(getDb(), {
    id: "00000000-0000-0000-0000-000000000000",
    email: "cron@assetsxperts.com",
    name: "Scheduled Feed Worker",
    role: "admin",
  });
