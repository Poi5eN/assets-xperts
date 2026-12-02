import "server-only";

import { getDb } from "@/db/client";
import type { Actor } from "@/modules/auth/policy";

import {
  listPublicInsights,
  listSourcesAndItems,
  unsubscribeByToken,
  verifySubscriberToken,
} from "./service";

export const publicInsights = (limit = 30) => listPublicInsights(getDb(), limit);
export const adminInsightsData = (actor: Actor) => listSourcesAndItems(getDb(), actor);
export const verifySubscription = (token: string) => verifySubscriberToken(getDb(), token);
export const unsubscribeSubscription = (token: string) => unsubscribeByToken(getDb(), token);
