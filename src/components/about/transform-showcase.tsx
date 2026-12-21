"use client";

import Image from "next/image";
import { useState } from "react";

import {
  ArrowRightIcon,
  BuildingIcon,
  CheckCircleIcon,
  TrendingUpIcon,
} from "@/components/ui/icons";

export interface TransformItem {
  readonly before: string;
  readonly beforeNote: string;
  readonly after: string;
  readonly afterNote: string;
  readonly stageTag: string;
}

function TreeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="6" height="6" rx="1" />
      <rect x="15" y="3" width="6" height="6" rx="1" />
      <rect x="15" y="15" width="6" height="6" rx="1" />
      <path d="M9 6h6" />
      <path d="M6 9v9h9" />
    </svg>
  );
}

function DormantIcon({ index }: { index: number }) {
  if (index === 0) {
    return <BuildingIcon className="text-muted size-4 shrink-0" />;
  }
  if (index === 1) {
    return <TrendingUpIcon className="text-muted size-4 shrink-0 opacity-70" />;
  }
  return <BuildingIcon className="text-muted size-4 shrink-0 opacity-70" />;
}

function ActiveIcon({ index }: { index: number }) {
  if (index === 0) {
    return <BuildingIcon className="size-4 shrink-0" />;
  }
  if (index === 1) {
    return <TrendingUpIcon className="size-4 shrink-0" />;
  }
  return <CheckCircleIcon className="size-4 shrink-0" />;
}

export function TransformShowcase({
  items,
}: {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  items: readonly TransformItem[];
}) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  return (
    <div className="py-2">
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-0">
        {/* Root Node (Left Anchor) */}
        <div className="flex items-center justify-start lg:col-span-3 lg:justify-end">
          <div className="bg-ink relative inline-flex w-full items-center gap-3.5 overflow-hidden rounded-lg px-5 py-4 text-white shadow-lg sm:w-auto">
            <Image
              src="/images/commercial/hero-tower.jpg"
              alt=""
              fill
              sizes="280px"
              className="object-cover opacity-25"
              aria-hidden="true"
            />
            <div className="relative z-10 flex items-center gap-3.5">
              <span className="bg-teal flex size-10 shrink-0 items-center justify-center rounded text-white">
                <TreeIcon />
              </span>
              <h2 className="display text-xl font-semibold whitespace-nowrap text-white">
                We transform
              </h2>
            </div>
          </div>
        </div>

        {/* SVG Curved Tree Branches (Desktop — solid lines) */}
        <div
          className="pointer-events-none hidden h-[260px] items-center justify-center lg:col-span-2 lg:flex"
          aria-hidden="true"
        >
          <svg
            className="h-full w-full overflow-visible"
            viewBox="0 0 180 260"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M 0 130 C 72 130, 96 34, 180 34"
              stroke="currentColor"
              strokeWidth="1.75"
              className={`transition-colors duration-150 ${
                activeIdx === 0 ? "text-teal" : "text-line"
              }`}
            />
            <path
              d="M 0 130 L 180 130"
              stroke="currentColor"
              strokeWidth="1.75"
              className={`transition-colors duration-150 ${
                activeIdx === 1 ? "text-teal" : "text-line"
              }`}
            />
            <path
              d="M 0 130 C 72 130, 96 226, 180 226"
              stroke="currentColor"
              strokeWidth="1.75"
              className={`transition-colors duration-150 ${
                activeIdx === 2 ? "text-teal" : "text-line"
              }`}
            />
            <circle cx="0" cy="130" r="5" className="fill-teal" />
            <circle
              cx="180"
              cy="34"
              r="4"
              className={`transition-colors duration-150 ${
                activeIdx === 0 ? "fill-teal" : "fill-stone"
              }`}
            />
            <circle
              cx="180"
              cy="130"
              r="4"
              className={`transition-colors duration-150 ${
                activeIdx === 1 ? "fill-teal" : "fill-stone"
              }`}
            />
            <circle
              cx="180"
              cy="226"
              r="4"
              className={`transition-colors duration-150 ${
                activeIdx === 2 ? "fill-teal" : "fill-stone"
              }`}
            />
          </svg>
        </div>

        {/* 3 Transformation Branches */}
        <div className="flex flex-col gap-5 lg:col-span-7 lg:gap-7">
          {items.slice(0, 3).map((item, idx) => {
            const isHighlighted = activeIdx === idx;
            return (
              <div
                key={item.before}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
                onFocus={() => setActiveIdx(idx)}
                onBlur={() => setActiveIdx(null)}
                tabIndex={0}
                className="group grid grid-cols-1 items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 sm:grid-cols-11"
              >
                {/* Dormant Node */}
                <div
                  className={`border-line bg-sand/60 text-muted flex items-center gap-2.5 rounded-lg border px-4 py-3 transition-colors duration-150 sm:col-span-4 ${
                    isHighlighted ? "border-ink/35" : "group-hover:border-ink/35"
                  }`}
                >
                  <DormantIcon index={idx} />
                  <span className="text-sm font-semibold sm:text-base">{item.before}</span>
                </div>

                {/* Action Bridge (animated dashed line between boxes) */}
                <div className="text-teal flex items-center justify-center gap-1 py-1 sm:col-span-3 sm:py-0">
                  <svg
                    className={`hidden h-2 flex-1 sm:block ${
                      isHighlighted ? "text-teal" : "text-line group-hover:text-teal"
                    }`}
                    viewBox="0 0 40 4"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="0"
                      y1="2"
                      x2="40"
                      y2="2"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="animate-branch"
                    />
                  </svg>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap shadow-xs transition-colors duration-150 ${
                      isHighlighted
                        ? "border-teal bg-teal text-white"
                        : "border-line bg-paper text-teal group-hover:border-teal group-hover:bg-teal group-hover:text-white"
                    }`}
                  >
                    <span>{item.stageTag}</span>
                    <ArrowRightIcon className="size-3.5 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5" />
                  </span>
                  <svg
                    className={`hidden h-2 flex-1 sm:block ${
                      isHighlighted ? "text-teal" : "text-line group-hover:text-teal"
                    }`}
                    viewBox="0 0 40 4"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="0"
                      y1="2"
                      x2="40"
                      y2="2"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="animate-branch"
                    />
                  </svg>
                </div>

                {/* Active Outcome Node */}
                <div
                  className={`bg-teal flex items-center gap-2.5 rounded-lg px-4 py-3 text-white shadow-md transition-all duration-150 sm:col-span-4 ${
                    isHighlighted
                      ? "bg-teal-dark -translate-y-0.5"
                      : "group-hover:bg-teal-dark group-hover:-translate-y-0.5"
                  }`}
                >
                  <ActiveIcon index={idx} />
                  <span className="text-sm font-semibold sm:text-base">{item.after}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
