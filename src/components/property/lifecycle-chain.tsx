import { Fragment } from "react";

import { ArrowDownIcon, ArrowRightIcon } from "@/components/ui/icons";

export interface LifecycleStep {
  readonly title: string;
  readonly body: string;
}

export function LifecycleChain({ steps }: { steps: readonly LifecycleStep[] }) {
  return (
    <ol className="mt-8 grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:gap-2">
      {steps.map((step, idx) => (
        <Fragment key={step.title}>
          <li className="border-line bg-paper flex flex-col justify-between rounded-lg border p-5">
            <div>
              <span className="border-teal text-teal inline-flex size-7 items-center justify-center rounded-md border text-xs font-bold tabular-nums">
                {idx + 1}
              </span>
              <h3 className="mt-3 text-base font-semibold leading-snug">{step.title}</h3>
              <p className="text-muted mt-2 text-sm leading-relaxed">{step.body}</p>
            </div>
          </li>
          {idx < steps.length - 1 && (
            <li
              aria-hidden="true"
              className="text-teal flex items-center justify-center py-0.5 lg:px-1 lg:py-0"
            >
              <ArrowDownIcon className="size-4 lg:hidden" />
              <ArrowRightIcon className="hidden size-4 lg:block" />
            </li>
          )}
        </Fragment>
      ))}
    </ol>
  );
}
