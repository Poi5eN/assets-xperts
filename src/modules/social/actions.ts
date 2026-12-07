"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDb } from "@/db/client";
import { authorize } from "@/modules/auth/current";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm } from "@/modules/shared/form";

import * as service from "./service";

export async function createSocialPostAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("news:manage");
    const parsed = parseForm(service.socialPostInput, data);
    if (!parsed.ok) return parsed.state;
    await service.createSocialPost(getDb(), actor, parsed.data);
    revalidatePath("/social");
    revalidatePath("/admin/social");
    return { status: "success", message: "Social post added." };
  });
}

export async function deleteSocialPostAction(
  id: string,
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("news:manage");
    await service.deleteSocialPost(getDb(), actor, z.uuid().parse(id));
    revalidatePath("/social");
    revalidatePath("/admin/social");
    return { status: "success", message: "Removed." };
  });
}

function extractMeta(html: string, keys: string[]): string | null {
  for (const key of keys) {
    const pattern1 = new RegExp(
      `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
      "i",
    );
    const pattern2 = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
      "i",
    );
    const match = html.match(pattern1) ?? html.match(pattern2);
    if (match?.[1]) return match[1].trim();
  }
  return null;
}

export async function fetchSocialPreviewAction(rawUrl: string): Promise<{
  ok: boolean;
  caption?: string;
  imageUrl?: string;
  error?: string;
}> {
  await authorize("news:manage");
  const parsed = z.url().safeParse(rawUrl.trim());
  if (!parsed.success) {
    return { ok: false, error: "Enter a valid http(s) URL first." };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(parsed.data, {
      signal: controller.signal,
      headers: { "User-Agent": "AssetsXpertsBot/1.0 (+https://assetsxperts.com)" },
    });
    clearTimeout(timer);
    if (!res.ok) {
      return { ok: false, error: `Target returned HTTP ${res.status}.` };
    }
    const html = (await res.text()).slice(0, 120_000);
    const caption =
      extractMeta(html, ["og:description", "twitter:description", "description"]) ??
      extractMeta(html, ["og:title", "twitter:title"]) ??
      undefined;
    const imageUrl = extractMeta(html, ["og:image", "twitter:image"]) ?? undefined;
    if (!caption && !imageUrl) {
      return { ok: false, error: "No Open Graph tags found on that page." };
    }
    return { ok: true, caption: caption?.slice(0, 600), imageUrl };
  } catch {
    return { ok: false, error: "Could not fetch metadata from that URL." };
  }
}
