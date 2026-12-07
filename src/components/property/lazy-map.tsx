"use client";

import { useEffect, useRef, useState } from "react";

import { MapPinIcon } from "@/components/ui/icons";

export function LazyMap({
  latitude,
  longitude,
  addressLabel,
  approximate = false,
}: {
  latitude: number;
  longitude: number;
  addressLabel: string;
  approximate?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || loaded || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLoaded(true);
          observer.disconnect();
        }
      },
      { rootMargin: "120px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loaded]);

  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
  const embedSrc = `https://maps.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`;

  return (
    <div ref={containerRef} className="border-line bg-sand rounded-lg border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2 text-sm">
          <MapPinIcon className="text-teal mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">{addressLabel}</p>
            {approximate && <p className="text-muted text-xs">Approximate location</p>}
          </div>
        </div>
        <a
          href={mapsHref}
          target="_blank"
          rel="noreferrer"
          className="text-teal text-sm font-semibold underline underline-offset-4 whitespace-nowrap"
        >
          Open in Google Maps
        </a>
      </div>

      <div className="border-line bg-paper mt-3 overflow-hidden rounded-md border">
        {loaded ? (
          <iframe
            title={`Map showing ${addressLabel}`}
            src={embedSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-56 w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="hover:bg-sand/50 flex h-56 w-full cursor-pointer flex-col items-center justify-center gap-2 text-sm transition-colors"
          >
            <MapPinIcon className="text-teal size-6" />
            <span className="font-semibold">Load interactive map</span>
            <span className="text-muted text-xs tabular-nums">
              {latitude.toFixed(4)}, {longitude.toFixed(4)}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
