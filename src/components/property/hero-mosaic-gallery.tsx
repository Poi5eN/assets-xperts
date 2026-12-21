"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { ArrowLeftIcon, ArrowRightIcon, XIcon } from "@/components/ui/icons";
import type { Photo } from "@/modules/listings/public-queries";

export function HeroMosaicGallery({
  photos,
  propertyName,
}: {
  photos: Photo[];
  propertyName: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const count = photos.length;

  const openModal = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const closeModal = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const step = useCallback(
    (delta: number) => {
      if (count === 0) return;
      setActiveIndex((prev) => (prev === null ? 0 : (prev + delta + count) % count));
    },
    [count],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeIndex !== null && !dialog.open) {
      dialog.showModal();
    } else if (activeIndex === null && dialog.open) {
      dialog.close();
    }
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, step]);

  if (count === 0) {
    return (
      <div className="bg-stone border-line flex aspect-[16/10] items-center justify-center rounded-xl border text-sm text-neutral-500">
        Property photography pending
      </div>
    );
  }

  const visiblePhotos = photos.slice(0, 4);
  const extraCount = Math.max(0, count - 4);
  const current = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <div
        className={`grid gap-2.5 sm:gap-3 ${
          visiblePhotos.length === 1
            ? "grid-cols-1"
            : visiblePhotos.length === 3
              ? "grid-cols-2 sm:grid-rows-2"
              : "grid-cols-2"
        }`}
      >
        {visiblePhotos.map((photo, idx) => {
          const isLastWithMore = idx === 3 && extraCount > 0;
          const isThreeLead = visiblePhotos.length === 3 && idx === 0;
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => openModal(idx)}
              aria-label={
                isLastWithMore
                  ? `Open gallery: view all ${count} photos of ${propertyName}`
                  : `View photo ${idx + 1} of ${propertyName}`
              }
              className={`bg-stone border-line group relative overflow-hidden rounded-xl border text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isThreeLead
                  ? "col-span-2 aspect-[16/10] sm:col-span-1 sm:row-span-2 sm:aspect-auto sm:h-full"
                  : "aspect-[16/10]"
              }`}
            >
              <Image
                src={photo.src}
                alt={photo.alt || `${propertyName} view ${idx + 1}`}
                fill
                priority={idx === 0}
                sizes={
                  visiblePhotos.length === 1
                    ? "(min-width: 1024px) 58vw, 100vw"
                    : "(min-width: 1024px) 28vw, 50vw"
                }
                className="object-cover"
              />
              {isLastWithMore ? (
                <span className="bg-ink/75 hover:bg-ink/85 absolute inset-0 flex flex-col items-center justify-center gap-1 text-white transition-colors">
                  <span className="display text-2xl font-bold tabular-nums sm:text-3xl">
                    +{extraCount}
                  </span>
                  <span className="text-xs font-medium text-white/90">View all {count} photos</span>
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="bg-ink/0 group-hover:bg-ink/15 pointer-events-none absolute inset-0 transition-colors"
                />
              )}
            </button>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={`${propertyName} photo gallery`}
        onClose={closeModal}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeModal();
        }}
        className="bg-ink/95 m-auto h-[min(90dvh,780px)] w-[min(94vw,72rem)] overflow-hidden rounded-2xl border border-white/10 p-4 text-white backdrop:bg-black/80 sm:p-6"
      >
        {current && activeIndex !== null && (
          <div className="flex h-full min-h-0 flex-col gap-3 sm:gap-4">
            <div className="flex shrink-0 items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{propertyName}</p>
                <p className="truncate text-xs text-white/70 tabular-nums">
                  Photo {activeIndex + 1} of {count}
                  {current.alt ? ` — ${current.alt}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close gallery"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <XIcon className="size-4" />
              </button>
            </div>

            <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-black/40">
              <Image
                src={current.src}
                alt={current.alt || `${propertyName} view ${activeIndex + 1}`}
                fill
                sizes="90vw"
                className="object-contain"
              />

              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous photo"
                    className="bg-ink/80 hover:bg-ink absolute top-1/2 left-3 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-white transition-colors"
                  >
                    <ArrowLeftIcon className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next photo"
                    className="bg-ink/80 hover:bg-ink absolute top-1/2 right-3 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-white transition-colors"
                  >
                    <ArrowRightIcon className="size-4" />
                  </button>
                </>
              )}
            </div>

            {count > 1 && (
              <div className="flex shrink-0 gap-2 overflow-x-auto pb-1">
                {photos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Select photo ${idx + 1}`}
                    className={`relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-opacity sm:w-24 ${
                      idx === activeIndex
                        ? "border-teal opacity-100"
                        : "border-transparent opacity-60 hover:opacity-90"
                    }`}
                  >
                    <Image src={photo.src} alt="" fill sizes="96px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
