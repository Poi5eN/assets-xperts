"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/icons";
import { homeCopy } from "@/content/home";
import type { ListingCard as Card } from "@/modules/listings/public-queries";

import { DeliveredSnapshotCard } from "./delivered-snapshot-card";

export function DeliveredStrip({ items }: { items: Card[] }) {
  const [paused, setPaused] = useState(false);
  const stripRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (paused || items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const el = stripRef.current;
      if (!el) return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + 360, behavior: "smooth" });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, items.length]);

  if (items.length === 0) return null;

  function scrollStrip(dir: -1 | 1) {
    stripRef.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
  }

  return (
    <section className="bg-sand border-line border-y py-10 lg:py-14" aria-labelledby="delivered-h">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="delivered-h" className="display text-3xl sm:text-4xl">
              {homeCopy.delivered.title}{" "}
              <span className="font-semibold">{homeCopy.delivered.boldSuffix}</span>
            </h2>
            <p className="text-muted mt-2 max-w-xl">{homeCopy.delivered.line}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollStrip(-1)}
              aria-label="Scroll delivered properties left"
              className="btn btn-quiet size-11 p-0"
            >
              <ArrowLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollStrip(1)}
              aria-label="Scroll delivered properties right"
              className="btn btn-quiet size-11 p-0"
            >
              <ArrowRightIcon className="size-4" />
            </button>
            <Link href="/delivered" className="btn btn-quiet ml-1">
              All delivered
            </Link>
          </div>
        </div>

        <ul
          ref={stripRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          className="mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2"
        >
          {items.map((item, idx) => (
            <li key={item.id} className="w-[82vw] shrink-0 snap-start sm:w-[22rem]">
              <DeliveredSnapshotCard card={item} compact priority={idx < 3} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
