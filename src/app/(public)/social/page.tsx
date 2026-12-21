import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { CommonNinjaInstagramEmbed } from "@/components/social/commonninja-instagram-embed";
import { FacebookPageEmbed } from "@/components/social/facebook-page-embed";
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
  const commonNinjaInstagramId =
    process.env.NEXT_PUBLIC_COMMONNINJA_INSTAGRAM_ID?.trim() || undefined;
  const singleEmbedPlatform =
    activePlatform === "linkedin" || activePlatform === "instagram" || activePlatform === "facebook"
      ? activePlatform
      : null;
  const activeWidgetId = singleEmbedPlatform ? widgetIds[singleEmbedPlatform] : undefined;
  const liveEmbedsAll = (["linkedin", "instagram", "facebook"] as const).filter((p) =>
    Boolean(widgetIds[p]),
  );
  const gridPostsForAll = activePlatform
    ? posts
    : posts.filter(
        (post) =>
          post.platform !== "facebook" &&
          !(post.platform === "instagram" && commonNinjaInstagramId) &&
          !widgetIds[post.platform as "linkedin" | "instagram" | "facebook"],
      );
  const facebookHighlights = posts
    .filter((post) => post.platform === "facebook")
    .map((post) => ({
      id: post.id,
      caption: post.caption,
      dateLabel: formatDate(new Date(post.publishedDate)),
      postUrl: post.postUrl,
      imageSrc: post.imageSrc,
    }));

  return (
    <main id="main">
      <section className="bg-sand border-line border-b py-7 lg:py-9">
        <div className="shell flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="display text-4xl sm:text-5xl">
              Social <span className="font-bold">media</span>
            </h1>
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

      <section className="shell space-y-10 py-8 lg:py-10">
        {singleEmbedPlatform && activeWidgetId ? (
          <SociableKitEmbed
            platform={singleEmbedPlatform}
            widgetId={activeWidgetId}
            label={SOCIAL_PLATFORM_LABELS[singleEmbedPlatform]}
          />
        ) : singleEmbedPlatform === "instagram" && commonNinjaInstagramId ? (
          <CommonNinjaInstagramEmbed widgetId={commonNinjaInstagramId} />
        ) : singleEmbedPlatform === "facebook" ? (
          <FacebookPageEmbed highlights={facebookHighlights} />
        ) : !activePlatform && (liveEmbedsAll.length > 0 || Boolean(commonNinjaInstagramId)) ? (
          <>
            {liveEmbedsAll.map((platform) => (
              <div key={platform} className="space-y-4">
                <h2 className="display text-2xl">
                  Latest on <span className="font-bold">{SOCIAL_PLATFORM_LABELS[platform]}</span>
                </h2>
                <SociableKitEmbed
                  platform={platform}
                  widgetId={widgetIds[platform]!}
                  label={SOCIAL_PLATFORM_LABELS[platform]}
                />
              </div>
            ))}
            {!widgetIds.instagram && commonNinjaInstagramId ? (
              <div className="space-y-4">
                <h2 className="display text-2xl">
                  Latest on <span className="font-bold">Instagram</span>
                </h2>
                <CommonNinjaInstagramEmbed widgetId={commonNinjaInstagramId} />
              </div>
            ) : null}
            {!widgetIds.facebook ? (
              <div className="space-y-4">
                <h2 className="display text-2xl">
                  Latest on <span className="font-bold">Facebook</span>
                </h2>
                <FacebookPageEmbed highlights={facebookHighlights} />
              </div>
            ) : null}
            {gridPostsForAll.length > 0 ? (
              <div className="space-y-4">
                <h2 className="display text-2xl">
                  Campaigns & <span className="font-bold">highlights</span>
                </h2>
                <SocialFeedGrid
                  posts={gridPostsForAll.map((post) => ({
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
              </div>
            ) : null}
          </>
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
