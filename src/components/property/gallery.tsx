"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import type { Photo } from "@/modules/listings/public-queries";

/** Thumbnails plus a native <dialog>, which provides focus trapping and Escape for free. */
export function Gallery({ photos }: { photos: Photo[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const photo = photos[index];
  const step = (delta: number) => setIndex((i) => (i + delta + photos.length) % photos.length);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {photos.map((item, i) => (
          <li key={item.id} className="first:col-span-2 first:row-span-2">
            <button
              type="button"
              onClick={() => {
                setIndex(i);
                dialog.current?.showModal();
              }}
              className="bg-sand relative block aspect-4/3 h-full w-full cursor-zoom-in overflow-hidden rounded-2xl"
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover transition-opacity hover:opacity-90"
              />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        aria-label="Photo viewer"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
        className="bg-ink m-0 h-dvh max-h-none w-screen max-w-none p-4 text-white"
      >
        {photo && (
          <div className="flex h-full flex-col gap-4">
            <div className="relative flex-1">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm" aria-live="polite">
                {index + 1} of {photos.length}: {photo.alt}
              </p>
              <div className="flex gap-2">
                {photos.length > 1 && (
                  <>
                    <button type="button" onClick={() => step(-1)} className="btn btn-quiet">
                      Previous
                    </button>
                    <button type="button" onClick={() => step(1)} className="btn btn-quiet">
                      Next
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => dialog.current?.close()}
                  className="btn btn-primary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
