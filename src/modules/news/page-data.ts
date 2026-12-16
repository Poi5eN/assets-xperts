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

export const publicInsights = async (limit = 30) => {
  const [baseItems, liveItems] = await Promise.all([
    isStaticDataMode()
      ? Promise.resolve(staticPublicInsights(limit))
      : listPublicInsights(getDb(), limit),
    fetchCachedRealtimeNews(),
  ]);

  if (liveItems.length === 0) return baseItems;

  const seenUrls = new Set<string>();
  const merged = [...liveItems, ...baseItems].filter((item) => {
    const key = item.originalUrl ?? item.id;
    if (seenUrls.has(key)) return false;
    seenUrls.add(key);
    return true;
  });

  merged.sort((a, b) => b.sourcePublishedAt.getTime() - a.sourcePublishedAt.getTime());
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
