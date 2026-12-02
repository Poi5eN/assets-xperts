"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import { getDb } from "@/db/client";
import { authorize } from "@/modules/auth/current";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm } from "@/modules/shared/form";

import * as service from "./service";

const saved = (message: string): FormState => {
  revalidatePath("/", "layout");
  revalidatePath("/insights");
  revalidatePath("/admin/insights");
  return { status: "success", message };
};

export async function createSourceAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("news:manage");
    const parsed = parseForm(service.newsSourceInput, data);
    if (!parsed.ok) return parsed.state;
    await service.createNewsSource(getDb(), actor, parsed.data);
    return saved("News source added.");
  });
}

export async function toggleSourceAction(
  sourceId: string,
  enabled: boolean,
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("news:manage");
    await service.toggleNewsSource(getDb(), actor, z.uuid().parse(sourceId), enabled);
    return saved(enabled ? "Feed enabled." : "Feed paused.");
  });
}

export async function pollFeedsAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("news:manage");
    const result = await service.ingestEnabledFeeds(getDb(), actor);
    return saved(
      `Checked ${result.checked} feed(s): ${result.added} new draft(s), ${result.failed} failure(s).`,
    );
  });
}

export async function createManualNewsAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("news:manage");
    const parsed = parseForm(service.newsManualInput, data);
    if (!parsed.ok) return parsed.state;
    await service.createManualNewsItem(getDb(), actor, parsed.data);
    return saved(parsed.data.publishNow ? "Brief published." : "Draft saved.");
  });
}

export async function updateNewsStatusAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("news:manage");
    const parsed = parseForm(service.newsPublishInput, data);
    if (!parsed.ok) return parsed.state;
    await service.updateNewsStatus(getDb(), actor, parsed.data);
    return saved(`Updated to ${parsed.data.status}.`);
  });
}

export async function subscribeEmailAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const parsed = parseForm(service.subscribeEmailInput, data);
    if (!parsed.ok) return parsed.state;
    const h = await headers();
    const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    await service.subscribeByEmail(getDb(), parsed.data.email, ip);
    return {
      status: "success",
      message: "Check your inbox to confirm your daily commercial real estate digest.",
    };
  });
}
