"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ArrowRightIcon, XIcon } from "@/components/ui/icons";

export interface SocialPostCardItem {
  id: string;
  platformLabel: string;
  caption: string;
  postUrl: string;
  publishedDate: string;
  dateLabel: string;
  imageSrc: string | null;
  propertySlug: string | null;
  propertyName: string | null;
}

export function SocialFeedGrid({ posts }: { posts: SocialPostCardItem[] }) {
  const [selected, setSelected] = useState<SocialPostCardItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) dialog.showModal();
    else if (!selected && dialog.open) dialog.close();
  }, [selected]);

  if (posts.length === 0) {
    return (
      <div className="panel bg-sand text-center">
        <p className="text-muted">No social posts published here yet.</p>
      </div>
    );
  }

  return (
    <>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <li key={post.id}>
            <article className="border-line bg-paper hover:border-teal/50 flex h-full flex-col overflow-hidden rounded-xl border transition-colors">
              {post.imageSrc && (
                <button
                  type="button"
                  onClick={() => setSelected(post)}
                  aria-label={`Preview ${post.platformLabel} post`}
                  className="bg-sand border-line group relative aspect-[16/10] w-full overflow-hidden border-b text-left"
                >
                  <Image
                    src={post.imageSrc}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                  <span
                    aria-hidden="true"
                    className="bg-ink/0 group-hover:bg-ink/15 pointer-events-none absolute inset-0 transition-colors"
                  />
                </button>
              )}
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div>
                  <div className="text-muted flex items-center justify-between gap-2 text-xs font-medium">
                    <span className="bg-sand border-line text-teal rounded-md border px-2.5 py-0.5 font-semibold">
                      {post.platformLabel}
                    </span>
                    <time dateTime={post.publishedDate} className="tabular-nums">
                      {post.dateLabel}
                    </time>
                  </div>
                  <p className="text-ink mt-3 text-sm leading-relaxed">{post.caption}</p>
                </div>
                <div className="border-line flex flex-wrap items-center justify-between gap-3 border-t pt-3.5 text-sm">
                  <button
                    type="button"
                    onClick={() => setSelected(post)}
                    className="text-ink hover:text-teal text-xs font-semibold underline underline-offset-4"
                  >
                    Quick view
                  </button>
                  <div className="flex items-center gap-3">
                    {post.propertySlug && post.propertyName && (
                      <Link
                        href={`/properties/${post.propertySlug}`}
                        className="text-muted hover:text-ink text-xs underline underline-offset-4"
                      >
                        {post.propertyName}
                      </Link>
                    )}
                    <a
                      href={post.postUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-teal inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4"
                    >
                      <span>Open on {post.platformLabel}</span>
                      <ArrowRightIcon className="size-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Social post preview"
        onClose={() => setSelected(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSelected(null);
        }}
        className="bg-paper m-auto max-h-[90dvh] w-[min(92vw,42rem)] overflow-y-auto rounded-2xl border border-black/10 p-5 shadow-xl backdrop:bg-black/75 sm:p-6"
      >
        {selected && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="bg-sand border-line text-teal rounded-md border px-2.5 py-1 font-semibold">
                  {selected.platformLabel}
                </span>
                <span className="text-muted tabular-nums">{selected.dateLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close preview"
                className="border-line bg-sand hover:bg-stone inline-flex size-9 items-center justify-center rounded-full border"
              >
                <XIcon className="size-4" />
              </button>
            </div>

            {selected.imageSrc && (
              <div className="bg-sand relative aspect-[16/10] w-full overflow-hidden rounded-xl">
                <Image
                  src={selected.imageSrc}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 40rem, 90vw"
                  className="object-cover"
                />
              </div>
            )}

            <p className="text-ink text-base leading-relaxed">{selected.caption}</p>

            <div className="border-line flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              {selected.propertySlug && selected.propertyName ? (
                <Link
                  href={`/properties/${selected.propertySlug}`}
                  className="btn btn-quiet text-xs"
                >
                  View {selected.propertyName}
                </Link>
              ) : (
                <span />
              )}
              <a
                href={selected.postUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary inline-flex items-center gap-1.5"
              >
                <span>Open on {selected.platformLabel}</span>
                <ArrowRightIcon className="size-4" />
              </a>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
