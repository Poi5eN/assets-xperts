"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import {
  ArrowRightIcon,
  BriefcaseIcon,
  BuildingIcon,
  HandshakeIcon,
  KeyRoundIcon,
  RulerIcon,
  TrendingUpIcon,
} from "@/components/ui/icons";

export interface WhyUsItem {
  readonly lead: string;
  readonly detail: string;
}

const PILLAR_MEDIA = [
  {
    tag: "Direct mandate",
    image: "/images/commercial/campus-building.jpg",
    alt: "Commercial tower exterior managed directly by Assets Xperts",
  },
  {
    tag: "Leasing velocity",
    image: "/images/commercial/lobby-glass.jpg",
    alt: "Modern corporate lobby ready for tenant viewings",
  },
  {
    tag: "Pre-leased exits",
    image: "/images/commercial/hero-tower.jpg",
    alt: "Income-producing commercial real estate assets in Delhi NCR",
  },
  {
    tag: "Turnkey interiors",
    image: "/images/commercial/workspace-design.jpg",
    alt: "Custom build-to-suit commercial office interior",
  },
  {
    tag: "Single-roof ops",
    image: "/images/commercial/office-interior-1.jpg",
    alt: "Operational commercial floor maintained by Assets Xperts",
  },
  {
    tag: "Aligned capital",
    image: "/images/commercial/exec-lounge.jpg",
    alt: "Executive commercial lounge co-invested and upgraded",
  },
] as const;

const PILLAR_ICONS = [
  KeyRoundIcon,
  HandshakeIcon,
  TrendingUpIcon,
  RulerIcon,
  BuildingIcon,
  BriefcaseIcon,
] as const;

export function WhyUsShowcase({
  title,
  boldSuffix,
  subtitle,
  items,
}: {
  title: string;
  boldSuffix: string;
  subtitle: string;
  items: readonly WhyUsItem[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const currentItem = items[activeIdx] ?? items[0];
  const currentMedia = PILLAR_MEDIA[activeIdx] ?? PILLAR_MEDIA[0];

  return (
    <div className="shell grid items-stretch gap-7 lg:grid-cols-12">
      {/* Left: Interactive architectural dark-teal showcase */}
      <div className="bg-ink flex flex-col justify-between overflow-hidden rounded-2xl text-white lg:col-span-5">
        <div className="p-7 sm:p-8">
          {/* <p className="text-teal text-xs font-semibold">The Assets Xperts difference</p> */}
          <h2 id="about-why-h" className="display mt-2.5 text-3xl text-white sm:text-4xl">
            {title} <span className="font-bold">{boldSuffix}</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">{subtitle}</p>
        </div>

        {/* Live spotlight card synced to active pillar */}
        <div className="mx-6 overflow-hidden rounded-xl border border-white/15 bg-white/5 sm:mx-8">
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <Image
              src={currentMedia.image}
              alt={currentMedia.alt}
              fill
              sizes="(min-width: 1024px) 38vw, 100vw"
              className="object-cover"
            />
            <span className="bg-ink/85 absolute top-3 left-3 rounded-md px-2.5 py-1 text-xs font-semibold text-white">
              0{activeIdx + 1} · {currentMedia.tag}
            </span>
          </div>
          {currentItem && (
            <div className="min-h-[5.75rem] p-4">
              <p className="line-clamp-1 text-sm font-semibold text-white">{currentItem.lead}</p>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/75">
                {currentItem.detail}
              </p>
            </div>
          )}
        </div>

        <div className="p-7 pt-6 sm:p-8 sm:pt-6">
          <Link
            href="/contact"
            className="btn btn-primary group inline-flex w-full items-center justify-center gap-2 sm:w-auto"
          >
            <span>Discuss your building</span>
            <ArrowRightIcon className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* Right: Interactive 6-pillar selector grid */}
      <ul className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
        {items.map((item, idx) => {
          const active = idx === activeIdx;
          const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length]!;
          return (
            <li key={item.lead} className="flex">
              <button
                type="button"
                onClick={() => setActiveIdx(idx)}
                onMouseEnter={() => setActiveIdx(idx)}
                aria-pressed={active}
                className={`group flex w-full cursor-pointer flex-col justify-between gap-4 rounded-xl border p-5 text-left transition-colors duration-200 ${
                  active
                    ? "border-teal bg-paper shadow-sm"
                    : "border-line bg-paper/80 hover:border-teal/45 hover:bg-paper"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-3">
                  <span
                    className={`inline-flex size-9 items-center justify-center rounded-lg border transition-colors ${
                      active
                        ? "border-teal bg-teal text-white"
                        : "border-line bg-sand text-teal group-hover:border-teal/40"
                    }`}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span
                    className={`display text-xl font-bold tabular-nums transition-colors ${
                      active ? "text-teal" : "text-ink/25 group-hover:text-teal/55"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                </div>

                <div>
                  <h3
                    className={`text-base font-semibold leading-snug transition-colors ${
                      active ? "text-teal" : "text-ink"
                    }`}
                  >
                    {item.lead}
                  </h3>
                  <p className="text-muted mt-1.5 text-sm leading-relaxed">{item.detail}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
