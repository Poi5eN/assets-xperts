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
    tag: "Acquisition & Repositioning",
    image: "/images/commercial/campus-building.jpg",
  },
  {
    number: "02",
    tag: "Design & Build-to-Suit",
    image: "/images/commercial/workspace-design.jpg",
  },
  {
    number: "03",
    tag: "Leasing & Asset Operations",
    image: "/images/commercial/office-interior-1.jpg",
  },
  {
    number: "04",
    tag: "Pre-Leased Exit & Yield",
    image: "/images/commercial/lobby-glass.jpg",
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

        <div className="border-line bg-stone relative hidden size-16 shrink-0 overflow-hidden rounded-lg border sm:block">
          <Image src={meta.image} alt="" fill sizes="64px" className="object-cover" />
        </div>
      </div>
    </button>
  );
}

export function LifecycleChain({ steps }: { steps: readonly LifecycleStep[] }) {
  const [activeIdx, setActiveIdx] = useState(0);

  const [step0, step1, step2, step3] = steps;
  if (!step0 || !step1 || !step2 || !step3) return null;

  return (
    <div className="mt-8">
      {/* Mobile / small-screen vertical sequence: 1 -> 2 -> 3 -> 4 */}
      <ol className="grid gap-2 md:hidden">
        {steps.map((step, idx) => (
          <li key={step.title} className="flex flex-col items-center gap-2">
            <StageCard
              step={step}
              index={idx}
              active={activeIdx === idx}
              onActivate={() => setActiveIdx(idx)}
            />
            {idx < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="border-line bg-paper text-teal inline-flex size-8 items-center justify-center rounded-full border"
              >
                <ArrowDownIcon className="size-4" />
              </span>
            )}
          </li>
        ))}
      </ol>

      {/* Desktop 2x2 clockwise chain:
          Top-Left (1)  --->  Top-Right (2)
             ^                     |
             |                     v
          Bottom-Left (4) <--- Bottom-Right (3)
      */}
      <div className="hidden md:grid md:grid-cols-[1fr_auto_1fr] md:items-stretch md:gap-3">
        {/* Row 1 Left: 1. Acquire and upgrade */}
        <div>
          <StageCard
            step={step0}
            index={0}
            active={activeIdx === 0}
            onActivate={() => setActiveIdx(0)}
          />
        </div>

        {/* Connector 1 -> 2 */}
        <div className="flex items-center justify-center px-1" aria-hidden="true">
          <span
            className={`inline-flex size-9 items-center justify-center rounded-full border transition-colors ${
              activeIdx === 0 || activeIdx === 1
                ? "border-teal bg-teal text-white"
                : "border-line bg-paper text-teal"
            }`}
          >
            <ArrowRightIcon className="size-4" />
          </span>
        </div>

        {/* Row 1 Right: 2. Interior design and build */}
        <div>
          <StageCard
            step={step1}
            index={1}
            active={activeIdx === 1}
            onActivate={() => setActiveIdx(1)}
          />
        </div>

        {/* Middle Connector Row: 4 -> 1 (left, up) and 2 -> 3 (right, down) */}
        <div className="flex items-center justify-center py-0.5" aria-hidden="true">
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
        </div>

        <div aria-hidden="true" />

        <div className="flex items-center justify-center py-0.5" aria-hidden="true">
          <span
            className={`inline-flex size-9 items-center justify-center rounded-full border transition-colors ${
              activeIdx === 1 || activeIdx === 2
                ? "border-teal bg-teal text-white"
                : "border-line bg-paper text-teal"
            }`}
          >
            <ArrowDownIcon className="size-4" />
          </span>
        </div>

        {/* Row 2 Left: 4. Sell pre-leased assets */}
        <div>
          <StageCard
            step={step3}
            index={3}
            active={activeIdx === 3}
            onActivate={() => setActiveIdx(3)}
          />
        </div>

        {/* Connector 3 -> 4 */}
        <div className="flex items-center justify-center px-1" aria-hidden="true">
          <span
            className={`inline-flex size-9 items-center justify-center rounded-full border transition-colors ${
              activeIdx === 2 || activeIdx === 3
                ? "border-teal bg-teal text-white"
                : "border-line bg-paper text-teal"
            }`}
          >
            <ArrowLeftIcon className="size-4" />
          </span>
        </div>

        {/* Row 2 Right: 3. Lease and manage */}
        <div>
          <StageCard
            step={step2}
            index={2}
            active={activeIdx === 2}
            onActivate={() => setActiveIdx(2)}
          />
        </div>
      </div>
    </div>
  );
}
