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
  const items = await publicInsights(40);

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
      <section className="bg-sand border-line border-b py-10 lg:py-14">
        <div className="shell grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="display text-4xl sm:text-5xl">Insights</h1>
            <p className="text-muted mt-4 max-w-2xl text-lg leading-relaxed">
              Real estate news that matters to commercial property in India, briefly and on the day
              it breaks, with links to the original.
            </p>
          </div>
          <div className="panel lg:col-span-5">
            <h2 className="text-lg font-semibold">Daily real estate brief</h2>
            <p className="text-muted mt-1 text-sm">
              Get the day&apos;s commercial real estate news in your inbox.
            </p>
            <div className="mt-4">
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
