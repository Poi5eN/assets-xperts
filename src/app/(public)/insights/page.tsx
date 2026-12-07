import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { SubscribeForm } from "@/components/news/subscribe-form";
import { ArrowRightIcon } from "@/components/ui/icons";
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

  const grouped = new Map<string, typeof items>();
  for (const item of items) {
    const dayKey = formatDate(item.publishedAt ?? item.sourcePublishedAt);
    const list = grouped.get(dayKey) ?? [];
    list.push(item);
    grouped.set(dayKey, list);
  }

  return (
    <section className="shell py-12 lg:py-16" aria-label="Published briefs">
      <div className="flex flex-col gap-12">
        {Array.from(grouped.entries()).map(([dateLabel, dayItems]) => (
          <section key={dateLabel} aria-label={dateLabel}>
            <h2 className="border-line text-muted border-b pb-2 text-sm font-semibold">
              {dateLabel}
            </h2>
            <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {dayItems.map((item) => (
                <li
                  key={item.id}
                  className="card-interactive flex flex-col justify-between gap-4 p-6"
                >
                  <div>
                    <div className="text-muted flex items-center justify-between gap-2 text-xs font-medium">
                      <span>
                        {item.contentType === "article"
                          ? item.authorName || "Assets Xperts"
                          : item.sourceName}
                      </span>
                      <span className="tabular-nums">{formatTimeAgo(item.sourcePublishedAt)}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold leading-snug">{item.headline}</h3>
                    <p className="text-muted mt-3 text-sm leading-relaxed">{item.summary}</p>
                    {item.body && (
                      <p className="text-muted mt-3 whitespace-pre-line text-sm leading-relaxed">
                        {item.body}
                      </p>
                    )}
                    {item.ourNote && (
                      <p className="bg-sand mt-3 rounded-lg p-3 text-xs leading-relaxed">
                        <span className="font-semibold">Why it matters:</span> {item.ourNote}
                      </p>
                    )}
                  </div>
                  {item.originalUrl && (
                    <a
                      href={item.originalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-teal hover:text-teal-dark group inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
                    >
                      <span>Read at {item.sourceName}</span>
                      <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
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
