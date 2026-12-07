import "server-only";

import { desc, eq } from "drizzle-orm";
import { z } from "zod";

import { type Database, getDb } from "@/db/client";
import { properties, socialPosts } from "@/db/schema";
import { recordAudit } from "@/modules/audit/log";
import type { Actor } from "@/modules/auth/policy";
import { mediaUrl } from "@/modules/media/url";
import { optionalText, requiredText } from "@/modules/shared/form";

export const SOCIAL_PLATFORMS = ["linkedin", "instagram", "facebook", "advertisement"] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  facebook: "Facebook",
  advertisement: "Advertisement",
};

export const socialPostInput = z.object({
  platform: z.enum(SOCIAL_PLATFORMS),
  caption: requiredText(600, "Caption"),
  postUrl: z.url("Enter a valid post URL."),
  publishedDate: z.iso.date("Enter the post date."),
  imageStorageKey: optionalText(300),
  propertyId: z.preprocess((v) => (v === "" || v === undefined ? null : v), z.uuid().nullable()),
});

export async function listPublicSocialPosts(db: Database, platform?: string) {
  const validPlatform = z.enum(SOCIAL_PLATFORMS).safeParse(platform);
  const rows = await db
    .select({
      id: socialPosts.id,
      platform: socialPosts.platform,
      caption: socialPosts.caption,
      imageStorageKey: socialPosts.imageStorageKey,
      postUrl: socialPosts.postUrl,
      publishedDate: socialPosts.publishedDate,
      propertySlug: properties.slug,
      propertyName: properties.name,
    })
    .from(socialPosts)
    .leftJoin(properties, eq(properties.id, socialPosts.propertyId))
    .where(
      validPlatform.success
        ? eq(socialPosts.platform, validPlatform.data)
        : eq(socialPosts.isPublished, true),
    )
    .orderBy(desc(socialPosts.publishedDate), desc(socialPosts.createdAt));

  return rows
    .filter((r) => !validPlatform.success || r.platform === validPlatform.data)
    .map((r) => ({
      ...r,
      imageSrc: r.imageStorageKey
        ? r.imageStorageKey.startsWith("/") || r.imageStorageKey.startsWith("http")
          ? r.imageStorageKey
          : mediaUrl(r.imageStorageKey)
        : null,
    }));
}

export async function listAdminSocialPosts(db: Database) {
  return db
    .select()
    .from(socialPosts)
    .orderBy(desc(socialPosts.publishedDate), desc(socialPosts.createdAt));
}

export async function createSocialPost(
  db: Database,
  actor: Actor,
  input: z.output<typeof socialPostInput>,
) {
  const [created] = await db
    .insert(socialPosts)
    .values({ ...input, isPublished: true })
    .returning({ id: socialPosts.id });
  await recordAudit(db, {
    actorId: actor.id,
    action: "social:create",
    entityType: "social_post",
    entityId: created!.id,
  });
}

export async function createSocialPostFromWebhook(
  input: z.output<typeof socialPostInput>,
  db: Database = getDb(),
) {
  const [created] = await db
    .insert(socialPosts)
    .values({ ...input, isPublished: true })
    .returning({ id: socialPosts.id });
  return created?.id ?? null;
}

export async function deleteSocialPost(db: Database, actor: Actor, id: string) {
  await db.delete(socialPosts).where(eq(socialPosts.id, id));
  await recordAudit(db, {
    actorId: actor.id,
    action: "social:delete",
    entityType: "social_post",
    entityId: id,
  });
}
