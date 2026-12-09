"use client";

import { useMemo, useState } from "react";

import { ArrowRightIcon } from "@/components/ui/icons";

export interface PublicInsightCard {
  id: string;
  contentType: "news" | "article";
  sourceName: string;
  authorName: string | null;
  originalUrl: string | null;
  headline: string;
  summary: string;
  body: string | null;
  timeAgoLabel: string;
  dateLabel: string;
}

const FILTER_TABS = [
  { key: "all", label: "All briefs" },
  { key: "news", label: "Market news" },
  { key: "article", label: "Policy & analysis" },
] as const;

export function InsightsExplorer({ items }: { items: PublicInsightCard[] }) {
  const [kind, setKind] = useState<"all" | "news" | "article">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (kind !== "all" && item.contentType !== kind) return false;
      if (!q) return true;
      return (
        item.headline.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.sourceName.toLowerCase().includes(q)
      );
    });
  }, [items, kind, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, PublicInsightCard[]>();
    for (const item of filtered) {
      const list = map.get(item.dateLabel) ?? [];
      list.push(item);
      map.set(item.dateLabel, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <section className="shell py-10 lg:py-14" aria-label="Published briefs">
      <div className="bg-sand/70 border-line flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Filter insights by type" className="flex flex-wrap gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = kind === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setKind(tab.key)}
                className={`min-h-10 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-teal text-white"
                    : "bg-paper border-line text-ink hover:border-teal/50 border"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search headlines or sources..."
            aria-label="Search insights"
            className="field mt-0 min-w-56 sm:w-64"
          />
          <span className="text-muted shrink-0 text-xs font-medium tabular-nums">
            {filtered.length} {filtered.length === 1 ? "brief" : "briefs"}
          </span>
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="panel bg-sand mt-8 text-center">
          <p className="text-muted text-sm">No briefs match your current filter.</p>
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-10">
          {grouped.map(([dateLabel, dayItems]) => (
            <section key={dateLabel} aria-label={dateLabel}>
              <h2 className="border-line text-muted border-b pb-2 text-sm font-semibold">
                {dateLabel}
              </h2>
              <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {dayItems.map((item) => (
                  <li
                    key={item.id}
                    className="border-line bg-paper hover:border-teal/60 flex flex-col justify-between overflow-hidden rounded-xl border transition-colors"
                  >
                    <div>
                      <div className="bg-sand/55 border-line flex items-center justify-between gap-2 border-b px-5 py-3 text-xs">
                        <span className="text-teal font-semibold">
                          {item.contentType === "article"
                            ? item.authorName || item.sourceName
                            : item.sourceName}
                        </span>
                        <span className="text-muted tabular-nums">{item.timeAgoLabel}</span>
                      </div>
                      <div className="p-5">
                        <h3 className="display text-ink text-lg font-semibold leading-snug">
                          {item.headline}
                        </h3>
                        <p className="text-muted mt-2.5 text-sm leading-relaxed">{item.summary}</p>
                        {item.body && (
                          <p className="text-muted mt-3 whitespace-pre-line text-sm leading-relaxed">
                            {item.body}
                          </p>
                        )}
                      </div>
                    </div>
                    {item.originalUrl && (
                      <div className="border-line border-t px-5 py-3.5">
                        <a
                          href={item.originalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-teal hover:text-teal-dark group inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
                        >
                          <span>Read at {item.sourceName}</span>
                          <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
                        </a>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
