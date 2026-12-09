import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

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

  return (
    <main id="main">
      <section className="bg-sand border-line border-b py-12 lg:py-16">
        <div className="shell">
          <h1 className="display text-4xl sm:text-5xl">
            Social <span className="font-bold">media</span>
          </h1>
          <p className="text-muted mt-3 max-w-2xl">
            Recent LinkedIn, Instagram, Facebook posts and pre-leased asset advertisements from{" "}
            {site.name}.
          </p>

          <nav aria-label="Filter by platform" className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/social"
              className={`inline-flex min-h-10 items-center rounded-md border px-4 py-1.5 text-sm font-semibold transition-colors ${
                !activePlatform
                  ? "border-teal bg-teal text-white"
                  : "border-line bg-paper text-ink hover:bg-stone/50"
              }`}
            >
              All
            </Link>
            {SOCIAL_PLATFORMS.map((platform) => (
              <Link
                key={platform}
                href={`/social?platform=${platform}`}
                className={`inline-flex min-h-10 items-center rounded-md border px-4 py-1.5 text-sm font-semibold transition-colors ${
                  activePlatform === platform
                    ? "border-teal bg-teal text-white"
                    : "border-line bg-paper text-ink hover:bg-stone/50"
                }`}
              >
                {SOCIAL_PLATFORM_LABELS[platform]}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="shell py-12 lg:py-16">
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
      </section>
    </main>
  );
}
