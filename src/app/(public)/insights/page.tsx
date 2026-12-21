import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { InsightsExplorer } from "@/components/news/insights-explorer";
import { SubscribeForm } from "@/components/news/subscribe-form";
import { InsightsGridSkeleton } from "@/components/ui/loading";
import { formatTimeAgo } from "@/modules/news/domain";
import { publicInsights } from "@/modules/news/page-data";
import { formatDate } from "@/modules/shared/format";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Commercial real estate and policy news in India, briefly and on the day it breaks, with links to the original.",
};

async function InsightsFeedBody() {
  const items = await publicInsights(12);

  if (items.length === 0) {
    return (
      <section className="shell py-12 lg:py-16" aria-label="Published briefs">
        <div className="panel bg-sand max-w-xl">
          <h2 className="text-lg font-semibold">No briefs published yet</h2>
          <p className="text-muted mt-2 text-sm">
            Same-day commercial property and policy briefs appear here once reviewed by our team.
            Subscribe above to receive them when published.
          </p>
        </div>
      </section>
    );
  }

  const cards = items.map((item) => ({
    id: item.id,
    contentType: item.contentType,
    sourceName: item.sourceName,
    authorName: item.authorName,
    originalUrl: item.originalUrl,
    imageUrl: item.imageUrl,
    headline: item.headline,
    summary: item.summary,
    body: item.body,
    timeAgoLabel: formatTimeAgo(item.sourcePublishedAt),
    dateLabel: formatDate(item.publishedAt ?? item.sourcePublishedAt),
  }));

  return <InsightsExplorer items={cards} />;
}

export default async function InsightsPage() {
  await connection();

  return (
    <main id="main">
      <section className="bg-sand border-line border-b py-7 lg:py-9">
        <div className="shell grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="display text-4xl sm:text-5xl">Insights</h1>
            <p className="text-muted mt-3 max-w-2xl text-base leading-relaxed sm:text-lg">
              Real estate news that matters to commercial property in India, briefly and on the day
              it breaks, with links to the original.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
              <li className="border-line bg-paper text-ink rounded-full border px-3 py-1">
                Delhi NCR commercial
              </li>
              <li className="border-line bg-paper text-ink rounded-full border px-3 py-1">
                RBI &amp; RERA policy
              </li>
              <li className="border-line bg-paper text-ink rounded-full border px-3 py-1">
                Yields &amp; leasing
              </li>
            </ul>
          </div>
          <div className="panel bg-paper p-4 sm:p-5 lg:col-span-5">
            <h2 className="text-base font-semibold sm:text-lg">Daily real estate brief</h2>
            <p className="text-muted mt-0.5 text-xs sm:text-sm">
              Get the day&apos;s commercial real estate news in your inbox.
            </p>
            <div className="mt-3">
              <SubscribeForm />
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<InsightsGridSkeleton count={6} />}>
        <InsightsFeedBody />
      </Suspense>
    </main>
  );
}
