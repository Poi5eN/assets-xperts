import Link from "next/link";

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
  const items = homeCopy.pillars.items;

  return (
    <section className="shell py-10 lg:py-12" aria-labelledby="pillars-h">
      <SectionHeader
        id="pillars-h"
        title={homeCopy.pillars.title}
        boldSuffix={homeCopy.pillars.boldSuffix}
        subtitle={homeCopy.pillars.subtitle}
      />

      <ul className="border-line divide-line mt-7 divide-y border-y">
        {items.map((item, idx) => {
          const Icon = PILLAR_ICONS[idx] ?? BuildingIcon;
          return (
            <li key={item.id}>
              <Link
                href={item.ctaHref}
                className="group hover:bg-sand/60 grid items-center gap-3 px-3 py-4 transition-colors duration-150 sm:px-4 lg:grid-cols-12 lg:gap-6 lg:py-4.5"
              >
                <div className="flex items-center gap-3 lg:col-span-4">
                  <Icon className="text-teal size-5 shrink-0" />
                  <h3 className="group-hover:text-teal text-base font-semibold transition-colors">
                    {item.title}
                  </h3>
                </div>

                <p className="text-muted text-sm leading-relaxed lg:col-span-6">{item.detail}</p>

                <div className="flex items-center lg:col-span-2 lg:justify-end">
                  <span className="text-teal inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4 whitespace-nowrap">
                    <span>{item.ctaLabel}</span>
                    <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
