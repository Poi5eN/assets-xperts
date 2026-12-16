"use client";

import Image from "next/image";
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

const INSIGHT_COVERS = [
  "/images/commercial/campus-building.jpg",
  "/images/commercial/lobby-glass.jpg",
  "/images/commercial/office-interior-1.jpg",
  "/images/commercial/hero-tower.jpg",
  "/images/commercial/workspace-design.jpg",
] as const;

function decodeSummary(text: string): string {
  return text
    .replaceAll("&#8377;", "₹")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&rsquo;", "’")
    .replaceAll("&lsquo;", "‘")
    .replace(/\s+/g, " ")
    .trim();
}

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

  return (
    <section className="shell py-10 lg:py-12" aria-label="Published briefs">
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
                className={`min-h-10 cursor-pointer rounded-lg px-3.5 text-xs font-semibold transition-colors ${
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

      {filtered.length === 0 ? (
        <div className="panel bg-sand mt-8 text-center">
          <p className="text-muted text-sm">No briefs match your current filter.</p>
        </div>
      ) : (
        <ul className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => {
            const coverSrc = INSIGHT_COVERS[idx % INSIGHT_COVERS.length]!;
            const cleanSummary = decodeSummary(item.summary);
            const sourceLabel =
              item.contentType === "article" ? item.authorName || item.sourceName : item.sourceName;

            return (
              <li
                key={item.id}
                className="group border-line bg-paper hover:border-teal/60 flex flex-col justify-between rounded-xl border p-4 transition-colors duration-200"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-teal truncate font-semibold">{sourceLabel}</span>
                    <span className="text-muted shrink-0 font-medium tabular-nums">
                      {item.dateLabel} · {item.timeAgoLabel}
                    </span>
                  </div>

                  <div className="mt-3 flex items-start gap-3">
                    <h3 className="display text-ink min-w-0 flex-1 line-clamp-2 text-base font-semibold leading-snug">
                      {item.headline}
                    </h3>
                    <div className="bg-sand border-line relative size-14 shrink-0 overflow-hidden rounded-lg border">
                      <Image src={coverSrc} alt="" fill sizes="56px" className="object-cover" />
                    </div>
                  </div>

                  <p className="text-muted mt-2.5 line-clamp-2 text-xs leading-relaxed sm:text-sm">
                    {cleanSummary}
                  </p>
                </div>

                {item.originalUrl && (
                  <div className="border-line mt-3.5 border-t pt-2.5">
                    <a
                      href={item.originalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-teal hover:text-teal-dark inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4 sm:text-sm"
                    >
                      <span>Read at {item.sourceName}</span>
                      <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
                    </a>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
