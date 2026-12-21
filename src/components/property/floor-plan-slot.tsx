"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { RulerIcon, XIcon } from "@/components/ui/icons";

export function FloorPlanSlot({
  propertyName,
  floorLabel,
  src,
}: {
  propertyName: string;
  floorLabel?: string | null;
  src?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <section
        aria-labelledby="floor-plan-h"
        className="border-line bg-paper flex h-full flex-col justify-between rounded-xl border p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="floor-plan-h" className="display text-lg font-semibold sm:text-xl">
              Floor plan
            </h2>
            <p className="text-muted mt-0.5 text-xs">
              {floorLabel ? `${propertyName} — ${floorLabel}` : propertyName}
            </p>
          </div>
          {src && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="border-line bg-sand hover:border-teal text-teal cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors"
            >
              Expand plan
            </button>
          )}
        </div>

        {src ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Expand floor plan for ${propertyName}`}
            className="border-line bg-sand group relative mt-4 aspect-[4/3] w-full flex-1 cursor-pointer overflow-hidden rounded-lg border text-left"
          >
            <Image
              src={src}
              alt={`${propertyName} floor plan`}
              fill
              sizes="(min-width: 1024px) 44vw, 100vw"
              className="object-contain p-2 transition-transform duration-300 motion-safe:group-hover:scale-[1.02]"
            />
          </button>
        ) : (
          <div className="border-line bg-sand/70 mt-4 flex min-h-56 flex-1 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
            <span className="border-line bg-paper text-teal inline-flex size-10 items-center justify-center rounded-lg border">
              <RulerIcon className="size-5" />
            </span>
            <p className="text-ink mt-3 text-sm font-semibold">Floor plan awaited</p>
            <p className="text-muted mt-1 max-w-xs text-xs leading-relaxed">
              Detailed CAD / floor plate layout is available on request from our commercial desk.
            </p>
          </div>
        )}
      </section>

      {src && (
        <dialog
          ref={dialogRef}
          aria-label={`Floor plan for ${propertyName}`}
          onClose={() => setOpen(false)}
          onClick={(e) => {
            if (e.target === dialogRef.current) setOpen(false);
          }}
          className="bg-ink/95 m-auto h-[min(92dvh,820px)] w-[min(95vw,70rem)] overflow-hidden rounded-2xl border border-white/15 p-4 text-white backdrop:bg-black/80 sm:p-6"
        >
          <div className="flex h-full min-h-0 flex-col gap-3">
            <div className="flex shrink-0 items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{propertyName} — Floor plan</p>
                {floorLabel && <p className="truncate text-xs text-white/70">{floorLabel}</p>}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close floor plan"
                className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <XIcon className="size-4" />
              </button>
            </div>
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-white">
              <Image
                src={src}
                alt={`${propertyName} floor plan enlarged`}
                fill
                sizes="92vw"
                className="object-contain p-3"
              />
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
