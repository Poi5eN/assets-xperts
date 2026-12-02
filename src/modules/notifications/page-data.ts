import "server-only";

import { getDb } from "@/db/client";
import type { Actor } from "@/modules/auth/policy";

import { listUpdatesOverview, optOutByAddress } from "./service";

export const adminUpdatesData = (actor: Actor) => listUpdatesOverview(getDb(), actor);
export const handleOptOutWebhook = (address: string, channel?: "whatsapp" | "sms" | "email") =>
  optOutByAddress(getDb(), address, channel);
