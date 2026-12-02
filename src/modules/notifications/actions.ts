"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { getDb } from "@/db/client";
import { authorize } from "@/modules/auth/current";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm } from "@/modules/shared/form";

import {
  broadcastInput,
  channelSubscribeInput,
  createAndQueueBroadcast,
  subscribeChannel,
} from "./service";

export async function followUpdatesAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const parsed = parseForm(channelSubscribeInput, data);
    if (!parsed.ok) return parsed.state;
    const h = await headers();
    const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const res = await subscribeChannel(getDb(), parsed.data, ip);
    return {
      status: "success",
      message: res.verified
        ? `Subscribed on ${res.channel.toUpperCase()}. Reply STOP anytime to opt out.`
        : "Check your email to confirm your commercial real estate digest.",
    };
  });
}

export async function sendBroadcastAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("broadcast:send");
    const parsed = parseForm(broadcastInput, data);
    if (!parsed.ok) return parsed.state;
    await createAndQueueBroadcast(getDb(), actor, parsed.data);
    revalidatePath("/admin/updates");
    return { status: "success", message: "Update queued and processed." };
  });
}
