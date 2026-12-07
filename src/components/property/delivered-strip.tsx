"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { ArrowLeftIcon, ArrowRightIcon, XIcon } from "@/components/ui/icons";
import { homeCopy } from "@/content/home";
import type { ListingCard as Card } from "@/modules/listings/public-queries";
import { formatSqft } from "@/modules/shared/format";

export function DeliveredStrip({ items }: { items: Card[] }) {
  const [selected, setSelected] = useState<Card | null>(null);
  const [paused, setPaused] = useState(false);
  const stripRef = useRef<HTMLUListElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (paused || selected || items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const el = stripRef.current;
      if (!el) return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + 360, behavior: "smooth" });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, selected, items.length]);

  const openDrawer = useCallback((card: Card, trigger?: HTMLButtonElement) => {
    if (trigger) openerRef.current = trigger;
    setSelected(card);
    window.history.replaceState(null, "", `#delivered-${card.slug}`);
  }, []);

  const closeDrawer = useCallback(() => {
    setSelected(null);
    if (window.location.hash.startsWith("#delivered-")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    openerRef.current?.focus();
  }, []);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith("#delivered-")) {
        const slug = hash.replace("#delivered-", "");
        const match = items.find((i) => i.slug === slug);
        if (match) setSelected(match);
      }
    };
    const frame = requestAnimationFrame(syncHash);
    window.addEventListener("hashchange", syncHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", syncHash);
    };
  }, [items]);

  useEffect(() => {
    if (!selected) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, closeDrawer]);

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
          {items.map((item) => (
            <li key={item.id} className="w-[82vw] shrink-0 snap-start sm:w-[22rem]">
              <button
                type="button"
                onClick={(e) => openDrawer(item, e.currentTarget)}
                className="border-line bg-paper group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border text-left shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="bg-stone relative aspect-[16/10] w-full overflow-hidden">
                  {item.cover && (
                    <Image
                      src={item.cover.src}
                      alt={item.cover.alt}
                      fill
                      sizes="(min-width: 640px) 22rem, 82vw"
                      className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
                    />
                  )}
                  {item.delivery && (
                    <span className="bg-ink absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold text-white">
                      {item.delivery.outcomeLabel}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                  <div>
                    <p className="text-muted text-xs">{item.place}</p>
                    <h3 className="mt-1 text-lg font-semibold">
                      {item.delivery?.clientName ?? item.name}
                    </h3>
                  </div>
                  <div className="text-muted flex items-center justify-between gap-3 text-sm tabular-nums">
                    <span>{item.areaLabel}</span>
                    <span>{item.delivery?.clientName ? item.name : item.detail}</span>
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {selected && (
        <div
          className="bg-ink/55 fixed inset-0 z-50 flex items-end justify-end sm:items-stretch"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delivered-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDrawer();
          }}
        >
          <div className="bg-paper flex max-h-[90dvh] w-full flex-col overflow-y-auto rounded-t-2xl p-6 shadow-2xl sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                {selected.delivery && (
                  <span className="bg-ink inline-block rounded-full px-3 py-1 text-xs font-semibold text-white">
                    {selected.delivery.outcomeLabel}
                  </span>
                )}
                <h3 id="delivered-drawer-title" className="display mt-3 text-2xl">
                  {selected.name}
                </h3>
                <p className="text-muted mt-1 text-sm">{selected.place}</p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close delivered property details"
                className="border-line hover:bg-sand inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors"
              >
                <XIcon className="size-4" />
              </button>
            </div>

            {selected.cover && (
              <div className="bg-stone relative mt-5 aspect-[16/10] w-full overflow-hidden rounded-2xl">
                <Image
                  src={selected.cover.src}
                  alt={selected.cover.alt}
                  fill
                  sizes="(min-width: 640px) 28rem, 100vw"
                  className="object-cover"
                />
              </div>
            )}

            <dl className="border-line mt-6 grid grid-cols-2 gap-4 border-y py-4 text-sm">
              <div>
                <dt className="text-muted text-xs">Scope</dt>
                <dd className="mt-1 font-semibold">
                  {selected.delivery?.floorLabel || "Whole building"}
                </dd>
              </div>
              <div>
                <dt className="text-muted text-xs">Area delivered</dt>
                <dd className="mt-1 font-semibold tabular-nums">
                  {selected.delivery ? formatSqft(selected.delivery.areaSqft) : selected.areaLabel}
                </dd>
              </div>
              {selected.delivery?.clientName && (
                <div>
                  <dt className="text-muted text-xs">Delivered to</dt>
                  <dd className="mt-1 font-semibold">{selected.delivery.clientName}</dd>
                </div>
              )}
              <div>
                <dt className="text-muted text-xs">Type</dt>
                <dd className="mt-1 font-semibold">{selected.typeName}</dd>
              </div>
            </dl>

            {selected.delivery?.storyLine && (
              <p className="text-ink mt-4 text-sm leading-relaxed font-medium">
                {selected.delivery.storyLine}
              </p>
            )}

            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <Link href={`/properties/${selected.slug}`} className="btn btn-primary flex-1">
                View property page
              </Link>
              <Link href="/contact" className="btn btn-quiet">
                Enquire
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
