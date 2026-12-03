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
  const ActiveIcon = PILLAR_ICONS[activeIndex] ?? BuildingIcon;

  return (
    <section className="shell py-12 lg:py-16" aria-labelledby="pillars-h">
      <SectionHeader
        id="pillars-h"
        title={homeCopy.pillars.title}
        boldSuffix={homeCopy.pillars.boldSuffix}
        subtitle={homeCopy.pillars.subtitle}
      />

      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12">
        <div
          className="border-line divide-line divide-y border-y lg:col-span-5"
          role="tablist"
          aria-orientation="vertical"
        >
          {items.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`group flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-4 text-left transition-[background-color,color] duration-200 sm:px-5 ${
                  isSelected ? "bg-sand text-ink" : "hover:bg-sand/50 text-ink"
                }`}
              >
                <div className="min-w-0">
                  <h3
                    className={`text-base font-semibold leading-snug transition-colors ${
                      isSelected ? "text-teal" : "group-hover:text-teal"
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p className="text-muted mt-1 text-sm leading-relaxed">{item.short}</p>
                </div>
                <ArrowRightIcon
                  className={`size-4 shrink-0 transition-transform duration-200 ${
                    isSelected
                      ? "text-teal translate-x-0.5"
                      : "text-muted/60 group-hover:text-teal motion-safe:group-hover:translate-x-0.5"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          key={active.id}
          className="border-line bg-sand rise flex flex-col justify-between gap-6 rounded-lg border p-7 sm:p-10 lg:col-span-7"
        >
          <div>
            <span className="bg-paper text-teal border-line inline-flex size-10 items-center justify-center rounded-md border">
              <ActiveIcon className="size-5" />
            </span>
            <h3 className="display mt-5 text-2xl font-semibold sm:text-3xl">{active.title}</h3>
            <p className="text-muted mt-3 max-w-xl text-base leading-relaxed">{active.detail}</p>
          </div>
          <div>
            <Link href={active.ctaHref} className="btn btn-primary group">
              <span>{active.ctaLabel}</span>
              <ArrowRightIcon className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
