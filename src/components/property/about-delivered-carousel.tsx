"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

import { ArrowLeftIcon, ArrowRightIcon, MapPinIcon } from "@/components/ui/icons";
import type { ListingCard as Card } from "@/modules/listings/public-queries";

export function AboutDeliveredCarousel({ items }: { items: Card[] }) {
  const railRef = useRef<HTMLUListElement>(null);

  if (items.length === 0) return null;

  function slide(dir: -1 | 1) {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(340, Math.round(el.clientWidth * 0.72));
    if (dir === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 16) {
      el.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    if (dir === -1 && el.scrollLeft <= 16) {
      el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
      return;
    }
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  }

  return (
    <section className="bg-sand py-12 lg:py-16" aria-labelledby="about-delivered-h">
      <div className="shell">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="about-delivered-h" className="display text-3xl sm:text-4xl">
              Delivered across <span className="font-bold">Delhi NCR</span>
            </h2>
            <p className="text-muted mt-2 max-w-2xl text-base leading-relaxed">
              Completed leasing, interiors, asset management and pre-leased exits across Delhi NCR.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => slide(-1)}
              aria-label="Scroll delivered showcase left"
              className="border-line bg-paper hover:border-teal hover:text-teal inline-flex size-10 items-center justify-center rounded-full border transition-colors"
            >
              <ArrowLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => slide(1)}
              aria-label="Scroll delivered showcase right"
              className="border-line bg-paper hover:border-teal hover:text-teal inline-flex size-10 items-center justify-center rounded-full border transition-colors"
            >
              <ArrowRightIcon className="size-4" />
            </button>
          </div>
        </div>

        <ul
          ref={railRef}
          className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((card) => (
            <li key={card.id} className="w-[85vw] shrink-0 snap-start sm:w-[22rem] lg:w-[24rem]">
              <Link
                href={`/properties/${card.slug}`}
                className="card-interactive group flex h-full flex-col overflow-hidden"
              >
                <div className="bg-stone relative aspect-[16/10] w-full overflow-hidden">
                  {card.cover ? (
                    <Image
                      src={card.cover.src}
                      alt={card.cover.alt || card.name}
                      fill
                      sizes="(min-width: 1024px) 24rem, (min-width: 640px) 22rem, 85vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="text-muted flex h-full items-center justify-center text-xs">
                      Photo pending
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <div className="text-teal flex items-center gap-1.5 text-xs font-semibold">
                      <MapPinIcon className="size-3.5 shrink-0" />
                      <span>{card.place}</span>
                    </div>
                    <h3 className="display group-hover:text-teal mt-1.5 text-xl font-semibold transition-colors">
                      {card.name}
                    </h3>
                    <p className="text-muted mt-1 text-sm">{card.typeName}</p>
                  </div>

                  <div className="border-line flex items-center justify-between border-t pt-3 text-sm">
                    <span className="font-semibold tabular-nums">{card.areaLabel}</span>
                    <span className="text-teal inline-flex items-center gap-1 font-semibold">
                      <span>View project</span>
                      <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-end">
          <Link
            href="/delivered"
            className="text-teal hover:text-teal-dark inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
          >
            <span>View all delivered properties</span>
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
