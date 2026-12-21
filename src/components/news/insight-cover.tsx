"use client";

import Image from "next/image";
import { useState } from "react";

const FALLBACK_COVERS = [
  "/images/commercial/campus-building.jpg",
  "/images/commercial/lobby-glass.jpg",
  "/images/commercial/office-interior-1.jpg",
  "/images/commercial/hero-tower.jpg",
  "/images/commercial/workspace-design.jpg",
] as const;

export function InsightCover({
  src,
  fallbackIndex,
  sourceLabel,
}: {
  src?: string | null;
  fallbackIndex: number;
  sourceLabel: string;
}) {
  const [failed, setFailed] = useState(false);
  const useRemote = Boolean(src && /^https?:\/\//i.test(src) && !failed);
  const fallbackSrc = FALLBACK_COVERS[fallbackIndex % FALLBACK_COVERS.length]!;

  return (
    <div className="bg-sand relative aspect-[16/9] w-full overflow-hidden">
      {useRemote ? (
        // External publisher thumbnails have dynamic unknown hosts; use plain img with graceful fallback.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src!}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]"
        />
      ) : (
        <Image
          src={fallbackSrc}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
      <span className="bg-paper/92 text-teal border-line/60 absolute bottom-3 left-3 max-w-[85%] truncate rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-sm">
        {sourceLabel}
      </span>
    </div>
  );
}
