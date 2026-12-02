"use client";

import Link from "next/link";
import { useState } from "react";

import {
  ArrowRightIcon,
  BuildingIcon,
  CheckCircleIcon,
  HandshakeIcon,
  ShieldCheckIcon,
} from "@/components/ui/icons";
import { SectionHeader } from "@/components/ui/section-header";
import { homeCopy } from "@/content/home";

const PILLAR_ICONS = [ShieldCheckIcon, BuildingIcon, HandshakeIcon, CheckCircleIcon] as const;

export function ValuePillars() {
  const [activeIndex, setActiveIndex] = useState(0);
  const items = homeCopy.pillars.items;
  const active = items[activeIndex] ?? items[0]!;

  return (
    <section className="shell py-10 lg:py-14" aria-labelledby="pillars-h">
      <SectionHeader
        id="pillars-h"
        title={homeCopy.pillars.title}
        boldSuffix={homeCopy.pillars.boldSuffix}
        subtitle={homeCopy.pillars.subtitle}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" role="tablist">
        {items.map((item, idx) => {
          const Icon = PILLAR_ICONS[idx] ?? BuildingIcon;
          const isSelected = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveIndex(idx)}
              className={`group flex min-h-28 cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 ${
                isSelected
                  ? "border-teal bg-sand shadow-sm ring-1 ring-teal/20"
                  : "border-line bg-paper hover:border-stone hover:bg-sand/50 shadow-2xs"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`inline-flex size-10 items-center justify-center rounded-xl transition-colors ${
                    isSelected ? "bg-teal text-white" : "bg-sand text-teal group-hover:bg-stone/70"
                  }`}
                >
                  <Icon className="size-5" />
                </span>
                <span className="text-muted text-xs font-semibold tabular-nums">0{idx + 1}</span>
              </div>
              <div className="mt-4">
                <h3 className="text-base font-semibold leading-snug">{item.title}</h3>
                <p className="text-muted mt-1 text-sm leading-relaxed">{item.short}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        key={active.id}
        className="border-line bg-sand rise mt-4 flex flex-col items-start justify-between gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center sm:px-8"
      >
        <div className="max-w-2xl">
          <p className="text-ink text-base font-semibold">{active.title}</p>
          <p className="text-muted mt-1 text-sm leading-relaxed sm:text-base">{active.detail}</p>
        </div>
        <Link href={active.ctaHref} className="btn btn-primary group shrink-0">
          <span>{active.ctaLabel}</span>
          <ArrowRightIcon className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
