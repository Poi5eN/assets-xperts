"use client";

import Link from "next/link";
import { useState } from "react";

import { ArrowRightIcon, CheckCircleIcon } from "@/components/ui/icons";
import { SectionHeader } from "@/components/ui/section-header";
import { homeCopy } from "@/content/home";

export function OwnerJourney({
  surface = "paper",
  headingId = "owner-steps-h",
}: {
  surface?: "paper" | "sand";
  headingId?: string;
}) {
  const [activeStage, setActiveStage] = useState(0);
  const stages = homeCopy.ownerSteps.stages;
  const active = stages[activeStage] ?? stages[0]!;
  const progressScale = activeStage / Math.max(stages.length - 1, 1);

  return (
    <section
      className={
        surface === "sand" ? "bg-sand border-line border-y py-12 lg:py-16" : "shell py-12 lg:py-16"
      }
      aria-labelledby={headingId}
    >
      <div className={surface === "sand" ? "shell" : undefined}>
        <SectionHeader
          id={headingId}
          title={homeCopy.ownerSteps.title}
          boldSuffix={homeCopy.ownerSteps.boldSuffix}
          subtitle={homeCopy.ownerSteps.subtitle}
          action={{ label: homeCopy.ownerSteps.ctaLabel, href: homeCopy.ownerSteps.ctaHref }}
        />

        {/* Desktop horizontal connected journey rail */}
        <div className="mt-10">
          <div className="relative hidden lg:block" aria-hidden="true">
            <div className="bg-line absolute top-4 right-[12.5%] left-[12.5%] h-px" />
            <div
              className="bg-teal absolute top-4 right-[12.5%] left-[12.5%] h-0.5 origin-left transition-transform duration-300"
              style={{ transform: `scaleX(${progressScale})` }}
            />
          </div>

          <ol className="relative grid items-stretch gap-6 lg:grid-cols-4 lg:gap-6">
            {stages.map((item, idx) => {
              const isCompleted = idx < activeStage;
              const isCurrent = idx === activeStage;
              const isReached = idx <= activeStage;
              return (
                <li key={item.stage} className="relative flex lg:flex lg:flex-col">
                  {/* Mobile vertical connector line */}
                  {idx < stages.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`absolute top-9 bottom-[-1.5rem] left-4 w-px lg:hidden ${
                        isCompleted ? "bg-teal" : "bg-line"
                      }`}
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    aria-current={isCurrent ? "step" : undefined}
                    className="group flex h-full w-full cursor-pointer items-start gap-4 rounded-lg text-left lg:flex-col lg:items-stretch lg:gap-0"
                  >
                    <span
                      className={`relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-md border text-xs font-bold tabular-nums transition-[background-color,border-color,color] duration-200 ${
                        isCurrent
                          ? "border-teal bg-teal text-white"
                          : isReached
                            ? "border-teal bg-paper text-teal"
                            : "border-line bg-paper text-muted group-hover:border-ink/40 group-hover:text-ink"
                      }`}
                    >
                      {idx + 1}
                    </span>

                    <div
                      className={`flex flex-1 flex-col justify-between rounded-lg border p-5 transition-[border-color,background-color] duration-200 lg:mt-5 ${
                        isCurrent
                          ? surface === "sand"
                            ? "border-teal bg-paper"
                            : "border-teal bg-sand"
                          : surface === "sand"
                            ? "border-line bg-paper/70 hover:border-ink/30 hover:bg-paper"
                            : "border-line bg-paper hover:border-ink/30 hover:bg-sand/50"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3
                            className={`text-base font-semibold transition-colors ${
                              isCurrent ? "text-teal" : "text-ink group-hover:text-teal"
                            }`}
                          >
                            {item.stage}
                          </h3>
                          {isCompleted && <CheckCircleIcon className="text-teal size-4 shrink-0" />}
                        </div>
                        <p className="text-muted mt-2 text-sm leading-relaxed">{item.body}</p>
                      </div>
                      <p className="border-line text-ink mt-4 border-t pt-3 text-xs font-semibold">
                        {item.milestone}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Active journey milestone bar */}
        <div
          className={`border-line mt-6 flex flex-col items-start justify-between gap-4 rounded-lg border px-6 py-4 sm:flex-row sm:items-center ${
            surface === "sand" ? "bg-paper" : "bg-sand"
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="text-teal font-semibold tabular-nums">
              Stage {activeStage + 1} of {stages.length}
            </span>
            <span className="text-ink font-semibold">{active.stage}</span>
            <span className="text-muted">{active.milestone}</span>
          </div>
          <Link href={homeCopy.ownerSteps.ctaHref} className="btn btn-primary group shrink-0">
            <span>{homeCopy.ownerSteps.ctaLabel}</span>
            <ArrowRightIcon className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
