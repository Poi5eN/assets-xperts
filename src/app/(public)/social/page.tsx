import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { SociableKitEmbed } from "@/components/social/sociablekit-embed";
import { SocialFeedGrid } from "@/components/social/social-feed-grid";
import { site } from "@/content/site";
import { formatDate } from "@/modules/shared/format";
import { publicSocialPosts } from "@/modules/social/page-data";
import { SOCIAL_PLATFORM_LABELS, SOCIAL_PLATFORMS } from "@/modules/social/service";

export const metadata: Metadata = {
  title: "Social media",
  description: `Posts, campaigns and property updates from ${site.name} across LinkedIn, Instagram and Facebook.`,
};

export default async function SocialMediaPage({ searchParams }: PageProps<"/social">) {
  await connection();
  const rawPlatform = (await searchParams).platform;
  const activePlatform = Array.isArray(rawPlatform) ? rawPlatform[0] : rawPlatform;
  const posts = await publicSocialPosts(activePlatform);

  const widgetIds: Partial<Record<"linkedin" | "instagram" | "facebook", string>> = {
    linkedin: process.env.NEXT_PUBLIC_SOCIABLEKIT_LINKEDIN_ID?.trim() || undefined,
    instagram: process.env.NEXT_PUBLIC_SOCIABLEKIT_INSTAGRAM_ID?.trim() || undefined,
    facebook: process.env.NEXT_PUBLIC_SOCIABLEKIT_FACEBOOK_ID?.trim() || undefined,
  };
  const embedPlatform =
    activePlatform === "linkedin" || activePlatform === "instagram" || activePlatform === "facebook"
      ? activePlatform
      : !activePlatform && widgetIds.linkedin
        ? "linkedin"
        : null;
  const activeWidgetId = embedPlatform ? widgetIds[embedPlatform] : undefined;

  return (
    <main id="main">
      <section className="bg-sand border-line border-b py-7 lg:py-9">
        <div className="shell flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="display text-4xl sm:text-5xl">
              Social <span className="font-bold">media</span>
            </h1>
            <p className="text-muted mt-2 max-w-xl text-base leading-relaxed">
              Updates, workspace handovers, and commercial mandates across LinkedIn, Instagram, and
              Facebook.
            </p>
          </div>

          <nav aria-label="Filter by platform" className="flex flex-wrap items-center gap-2">
            <Link
              href="/social"
              className={`inline-flex min-h-9 items-center rounded-full border px-4 py-1 text-xs font-semibold transition-colors sm:text-sm ${
                !activePlatform
                  ? "border-teal bg-teal text-white"
                  : "border-line bg-paper text-ink hover:border-teal/50"
              }`}
            >
              All
            </Link>
            {SOCIAL_PLATFORMS.map((platform) => (
              <Link
                key={platform}
                href={`/social?platform=${platform}`}
                className={`inline-flex min-h-9 items-center rounded-full border px-4 py-1 text-xs font-semibold transition-colors sm:text-sm ${
                  activePlatform === platform
                    ? "border-teal bg-teal text-white"
                    : "border-line bg-paper text-ink hover:border-teal/50"
                }`}
              >
                {SOCIAL_PLATFORM_LABELS[platform]}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="shell py-8 lg:py-10">
        {embedPlatform && activeWidgetId ? (
          <SociableKitEmbed
            platform={embedPlatform}
            widgetId={activeWidgetId}
            label={SOCIAL_PLATFORM_LABELS[embedPlatform]}
          />
        ) : (
          <SocialFeedGrid
            posts={posts.map((post) => ({
              id: post.id,
              platformLabel: SOCIAL_PLATFORM_LABELS[post.platform],
              caption: post.caption,
              postUrl: post.postUrl,
              publishedDate: post.publishedDate,
              dateLabel: formatDate(new Date(post.publishedDate)),
              imageSrc: post.imageSrc,
              propertySlug: post.propertySlug,
              propertyName: post.propertyName,
            }))}
          />
        )}
      </section>
    </main>
  );
}
