"use client";

import { useEffect, useState } from "react";

import { MapPinIcon, XIcon } from "@/components/ui/icons";

export function CompactLocationTrigger({
  addressLabel,
  coordinates,
  approximate = false,
}: {
  addressLabel: string;
  coordinates: { latitude: number; longitude: number } | null;
  approximate?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!coordinates) {
    return (
      <p className="text-muted mt-2.5 flex items-center gap-1.5 text-sm sm:text-base">
        <MapPinIcon className="text-teal size-4 shrink-0" />
        <span>{addressLabel}</span>
      </p>
    );
  }

  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${coordinates.latitude},${coordinates.longitude}`;
  const inlineEmbedSrc = `https://maps.google.com/maps?q=${coordinates.latitude},${coordinates.longitude}&z=14&output=embed`;
  const modalEmbedSrc = `https://maps.google.com/maps?q=${coordinates.latitude},${coordinates.longitude}&z=15&output=embed`;

  return (
    <>
      <div className="border-line bg-paper mt-2.5 w-full min-w-0 overflow-hidden rounded-xl border">
        <div className="bg-paper flex min-w-0 items-center justify-between gap-2 px-3 py-1.5">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <MapPinIcon className="text-teal size-4 shrink-0" />
            <span className="text-ink truncate text-xs font-semibold sm:text-sm">
              {addressLabel}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={mapsHref}
              target="_blank"
              rel="noreferrer"
              className="text-muted hover:text-ink text-xs font-medium transition-colors"
            >
              Google Maps
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="bg-sand hover:bg-stone text-teal cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition-colors"
            >
              Expand
            </button>
          </div>
        </div>

        <div className="border-line bg-sand h-24 w-full overflow-hidden border-t sm:h-28">
          <iframe
            title={`Location map for ${addressLabel}`}
            src={inlineEmbedSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0"
          />
        </div>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Map for ${addressLabel}`}
          className="bg-ink/75 fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-paper border-line w-full max-w-3xl overflow-hidden rounded-xl border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-sand border-line flex items-center justify-between gap-4 border-b px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-ink truncate text-sm font-semibold">{addressLabel}</p>
                {approximate && <p className="text-muted text-xs">Approximate location</p>}
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="text-teal text-xs font-semibold underline underline-offset-4 whitespace-nowrap"
                >
                  Open in Google Maps
                </a>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close map"
                  className="hover:bg-stone text-ink inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors"
                >
                  <XIcon className="size-4" />
                </button>
              </div>
            </div>
            <div className="bg-sand h-80 w-full sm:h-[28rem]">
              <iframe
                title={`Expanded map showing ${addressLabel}`}
                src={modalEmbedSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
