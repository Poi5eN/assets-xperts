import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";

import { ArrowRightIcon } from "@/components/ui/icons";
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
        {posts.length === 0 ? (
          <div className="panel bg-sand text-center">
            <p className="text-muted">No social posts published here yet.</p>
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <li key={post.id}>
                <article className="border-line bg-paper flex h-full flex-col overflow-hidden rounded-lg border">
                  {post.imageSrc && (
                    <div className="bg-sand border-line relative aspect-[16/10] w-full overflow-hidden border-b">
                      <Image
                        src={post.imageSrc}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div>
                      <div className="text-muted flex items-center justify-between gap-2 text-xs font-medium">
                        <span className="bg-sand text-ink rounded-md px-2 py-0.5 font-semibold">
                          {SOCIAL_PLATFORM_LABELS[post.platform]}
                        </span>
                        <time dateTime={post.publishedDate} className="tabular-nums">
                          {formatDate(new Date(post.publishedDate))}
                        </time>
                      </div>
                      <p className="text-ink mt-3 text-sm leading-relaxed">{post.caption}</p>
                    </div>
                    <div className="border-line flex flex-wrap items-center justify-between gap-3 border-t pt-3.5 text-sm">
                      <a
                        href={post.postUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"
                      >
                        <span>View post</span>
                        <ArrowRightIcon className="size-3.5" />
                      </a>
                      {post.propertySlug && post.propertyName && (
                        <Link
                          href={`/properties/${post.propertySlug}`}
                          className="text-muted hover:text-ink underline underline-offset-4"
                        >
                          {post.propertyName}
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
