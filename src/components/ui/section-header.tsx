import Link from "next/link";

import { ArrowRightIcon } from "./icons";

export function SectionHeader({
  id,
  title,
  boldSuffix,
  subtitle,
  action,
}: {
  id: string;
  title: string;
  boldSuffix?: string;
  subtitle?: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h2 id={id} className="display text-3xl sm:text-4xl">
          {title}
          {boldSuffix ? (
            <>
              {" "}
              <span className="font-semibold">{boldSuffix}</span>
            </>
          ) : null}
        </h2>
        {subtitle && <p className="text-muted mt-2 text-base leading-relaxed">{subtitle}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="text-teal hover:text-teal-dark group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
        >
          <span>{action.label}</span>
          <ArrowRightIcon className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
