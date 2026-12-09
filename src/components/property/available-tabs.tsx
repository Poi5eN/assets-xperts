"use client";

import Link from "next/link";
import { useState } from "react";

import { ArrowRightIcon } from "@/components/ui/icons";
import { homeCopy } from "@/content/home";
import type { ListingCard as Card } from "@/modules/listings/public-queries";

import { ListingCard } from "./listing-card";

export function AvailableTabs({
  lease,
  sale,
}: {
  lease: { total: number; items: Card[] };
  sale: { total: number; items: Card[] };
}) {
  const initialTab = lease.items.length > 0 ? "lease" : "sale";
  const [tab, setTab] = useState<"lease" | "sale">(initialTab);
  const current = tab === "lease" ? lease : sale;

  if (lease.total === 0 && sale.total === 0) {
    return (
      <section className="shell py-10 lg:py-14" aria-labelledby="available-now-h">
        <h2 id="available-now-h" className="display text-3xl sm:text-4xl">
          {homeCopy.available.title}{" "}
          <span className="font-semibold">{homeCopy.available.boldSuffix}</span>
        </h2>
        <div className="panel bg-sand mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-muted text-base">New space coming soon. Tell us what you need.</p>
          <Link href="/contact" className="btn btn-primary shrink-0">
            Enquire
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="shell py-10 lg:py-14" aria-labelledby="available-now-h">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="available-now-h" className="display text-3xl sm:text-4xl">
            {homeCopy.available.title}{" "}
            <span className="font-semibold">{homeCopy.available.boldSuffix}</span>
          </h2>
          <p className="text-muted mt-2 text-base">{homeCopy.available.subtitle}</p>
          <div
            className="bg-sand border-line mt-4 inline-flex rounded-full border p-1"
            role="tablist"
          >
            {lease.total > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={tab === "lease"}
                onClick={() => setTab("lease")}
                className={`min-h-10 cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition-[background-color,color,box-shadow] duration-200 ${
                  tab === "lease" ? "bg-teal text-white shadow-xs" : "text-ink hover:bg-stone/60"
                }`}
              >
                For lease ({lease.total})
              </button>
            )}
            {sale.total > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={tab === "sale"}
                onClick={() => setTab("sale")}
                className={`min-h-10 cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition-[background-color,color,box-shadow] duration-200 ${
                  tab === "sale" ? "bg-teal text-white shadow-xs" : "text-ink hover:bg-stone/60"
                }`}
              >
                For sale ({sale.total})
              </button>
            )}
          </div>
        </div>

        <Link
          href={tab === "lease" ? "/lease" : "/sale"}
          className="text-teal hover:text-teal-dark group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
        >
          <span>{homeCopy.available.viewAll}</span>
          <ArrowRightIcon className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
        </Link>
      </div>

      <ul key={tab} className="rise mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {current.items.map((card, index) => (
          <li key={card.id}>
            <ListingCard card={card} section={tab} priority={index < 3} />
          </li>
        ))}
      </ul>
    </section>
  );
}
