"use client";

import Image from "next/image";
import { useState } from "react";

import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon } from "@/components/ui/icons";

export interface LifecycleStep {
  readonly title: string;
  readonly body: string;
}

const STAGE_META = [
  {
    number: "01",
    tag: "Building Upgrade",
    image: "/images/commercial/campus-building.jpg",
  },
  {
    number: "02",
    tag: "Design & Fit-out",
    image: "/images/commercial/workspace-design.jpg",
  },
  {
    number: "03",
    tag: "Corporate Leasing",
    image: "/images/commercial/what-lease-handshake.jpg",
  },
  {
    number: "04",
    tag: "Asset Monetization",
    image: "/images/commercial/what-monetize-yield.jpg",
  },
] as const;

function StageCard({
  step,
  index,
  active,
  onActivate,
}: {
  step: LifecycleStep;
  index: number;
  active: boolean;
  onActivate: () => void;
}) {
  const meta = STAGE_META[index] ?? STAGE_META[0];
  return (
    <button
      type="button"
      onClick={onActivate}
      onMouseEnter={onActivate}
      aria-pressed={active}
      className={`group flex h-full w-full flex-col justify-between rounded-xl border p-5 text-left transition-colors duration-200 sm:p-6 ${
        active ? "border-teal bg-paper shadow-md" : "border-line bg-paper hover:border-teal/50"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex size-7 shrink-0 items-center justify-center rounded-md border text-xs font-bold tabular-nums transition-colors ${
                active
                  ? "border-teal bg-teal text-white"
                  : "border-teal/40 bg-sand text-teal group-hover:border-teal"
              }`}
            >
              {index + 1}
            </span>
            <span className="text-muted text-xs font-medium">{meta.tag}</span>
          </div>
          <h3 className="display text-ink mt-3 text-lg font-semibold leading-snug sm:text-xl">
            {step.title}
          </h3>
          <p className="text-muted mt-2 text-sm leading-relaxed">{step.body}</p>
        </div>

        <div className="border-line bg-stone relative hidden aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-lg border sm:block lg:w-36">
          <Image src={meta.image} alt={meta.tag} fill sizes="128px" className="object-cover" />
        </div>
      </div>
    </button>
  );
}

/**
 * DOM order is strictly 1 -> 2 -> 3 -> 4 for screen readers and mobile.
 * On desktop (`md:`), CSS `order-*` arranges the 2x2 clockwise circuit:
 *   Row 1: [1] ---> [2]
 *   Row 2: [↑]      [↓]
 *   Row 3: [4] <--- [3]
 */
export function LifecycleChain({ steps }: { steps: readonly LifecycleStep[] }) {
  const [activeIdx, setActiveIdx] = useState(0);

  const [step0, step1, step2, step3] = steps;
  if (!step0 || !step1 || !step2 || !step3) return null;

  return (
    <div className="mt-8">
      <ol className="grid gap-2 md:grid-cols-[1fr_auto_1fr] md:items-stretch md:gap-3">
        {/* Step 1: DOM #1 -> Visual Top-Left (md:order-1) */}
        <li className="md:order-1">
          <StageCard
            step={step0}
            index={0}
            active={activeIdx === 0}
            onActivate={() => setActiveIdx(0)}
          />
        </li>

        {/* Mobile 1 -> 2 & Desktop 1 -> 2 arrow (md:order-2) */}
        <li
          aria-hidden="true"
          className="flex items-center justify-center py-0.5 md:order-2 md:px-1 md:py-0"
        >
          <span className="border-line bg-paper text-teal inline-flex size-8 items-center justify-center rounded-full border md:hidden">
            <ArrowDownIcon className="size-4" />
          </span>
          <span
            className={`hidden size-9 items-center justify-center rounded-full border transition-colors md:inline-flex ${
              activeIdx === 0 || activeIdx === 1
                ? "border-teal bg-teal text-white"
                : "border-line bg-paper text-teal"
            }`}
          >
            <ArrowRightIcon className="size-4" />
          </span>
        </li>

        {/* Step 2: DOM #2 -> Visual Top-Right (md:order-3) */}
        <li className="md:order-3">
          <StageCard
            step={step1}
            index={1}
            active={activeIdx === 1}
            onActivate={() => setActiveIdx(1)}
          />
        </li>

        {/* Mobile 2 -> 3 & Desktop 2 -> 3 vertical arrow (md:order-6, middle right) */}
        <li aria-hidden="true" className="flex items-center justify-center py-0.5 md:order-6">
          <span
            className={`inline-flex size-8 items-center justify-center rounded-full border transition-colors md:size-9 ${
              activeIdx === 1 || activeIdx === 2
                ? "border-teal bg-teal text-white"
                : "border-line bg-paper text-teal"
            }`}
          >
            <ArrowDownIcon className="size-4" />
          </span>
        </li>

        {/* Step 3: DOM #3 -> Visual Bottom-Right (md:order-9) */}
        <li className="md:order-9">
          <StageCard
            step={step2}
            index={2}
            active={activeIdx === 2}
            onActivate={() => setActiveIdx(2)}
          />
        </li>

        {/* Mobile 3 -> 4 & Desktop 3 -> 4 arrow (md:order-8, bottom center) */}
        <li
          aria-hidden="true"
          className="flex items-center justify-center py-0.5 md:order-8 md:px-1 md:py-0"
        >
          <span className="border-line bg-paper text-teal inline-flex size-8 items-center justify-center rounded-full border md:hidden">
            <ArrowDownIcon className="size-4" />
          </span>
          <span
            className={`hidden size-9 items-center justify-center rounded-full border transition-colors md:inline-flex ${
              activeIdx === 2 || activeIdx === 3
                ? "border-teal bg-teal text-white"
                : "border-line bg-paper text-teal"
            }`}
          >
            <ArrowLeftIcon className="size-4" />
          </span>
        </li>

        {/* Step 4: DOM #4 -> Visual Bottom-Left (md:order-7) */}
        <li className="md:order-7">
          <StageCard
            step={step3}
            index={3}
            active={activeIdx === 3}
            onActivate={() => setActiveIdx(3)}
          />
        </li>

        {/* Desktop-only return cycle cue 4 -> 1 (md:order-4) & spacer (md:order-5) */}
        <li
          aria-hidden="true"
          className="hidden items-center justify-center py-0.5 md:order-4 md:flex"
        >
          <span
            title="Reinvest & repeat cycle"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              activeIdx === 3 || activeIdx === 0
                ? "border-teal/50 bg-paper text-teal"
                : "border-line bg-paper/70 text-muted"
            }`}
          >
            <ArrowUpIcon className="size-3.5" />
            <span>Next asset cycle</span>
          </span>
        </li>
        <li aria-hidden="true" className="hidden md:order-5 md:block" />
      </ol>
    </div>
  );
}
