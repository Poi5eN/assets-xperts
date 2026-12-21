"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { ArrowRightIcon } from "@/components/ui/icons";

const FACEBOOK_PAGE_URL = "https://www.facebook.com/assetsxperts/";

export type FacebookHighlight = {
  id: string;
  caption: string;
  dateLabel: string;
  postUrl: string;
  imageSrc?: string | null;
};

export function FacebookPageEmbed({ highlights = [] }: { highlights?: FacebookHighlight[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "150px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const src = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
    FACEBOOK_PAGE_URL,
  )}&tabs=timeline&width=500&height=740&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`;

  return (
    <div ref={containerRef} className="grid grid-cols-1 gap-6 lg:grid-cols-[500px_1fr]">
      <div className="border-line bg-paper flex min-h-[740px] w-full justify-center overflow-hidden rounded-xl border">
        {visible ? (
          <iframe
            src={src}
            title="Assets Xperts Facebook timeline"
            width={500}
            height={740}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            className="h-[740px] w-full max-w-[500px] overflow-hidden border-0"
          />
        ) : (
          <div className="text-muted flex h-[740px] w-full items-center justify-center text-sm">
            Loading Facebook feed…
          </div>
        )}
      </div>

      <div className="border-line bg-sand/45 flex flex-col justify-between gap-6 rounded-xl border p-6 sm:p-8">
        <div className="space-y-4">
          <p className="text-teal text-xs font-semibold tracking-[0.14em] uppercase">
            Official Page
          </p>
          <h3 className="display text-3xl leading-tight">
            Follow <span className="font-bold">Assets Xperts</span> on Facebook
          </h3>
          <p className="text-muted max-w-xl text-sm leading-relaxed">
            Property showcases, commercial investment insights, and Delhi NCR leasing updates.
            Facebook limits embedded timelines to 500px width, so click any post on the left—or
            browse our highlights below—to view the full post on Facebook.
          </p>

          {highlights.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {highlights.slice(0, 4).map((post) => (
                <a
                  key={post.id}
                  href={post.postUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="border-line bg-paper group hover:border-teal/50 flex flex-col overflow-hidden rounded-lg border transition-colors"
                >
                  {post.imageSrc ? (
                    <div className="bg-sand relative aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={post.imageSrc}
                        alt=""
                        fill
                        sizes="(max-width: 1024px) 100vw, 35vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <span className="text-muted text-xs">{post.dateLabel}</span>
                    <p className="text-ink line-clamp-3 text-sm leading-snug">{post.caption}</p>
                    <span className="text-teal mt-auto inline-flex items-center gap-1 text-xs font-semibold">
                      View on Facebook
                      <ArrowRightIcon className="size-3" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          ) : null}
        </div>

        <div className="border-line flex flex-wrap items-center justify-between gap-4 border-t pt-5">
          <div className="text-muted text-xs">
            Direct link:{" "}
            <a
              href={FACEBOOK_PAGE_URL}
              target="_blank"
              rel="noreferrer"
              className="text-ink hover:text-teal underline underline-offset-4"
            >
              facebook.com/assetsxperts
            </a>
          </div>
          <a
            href={FACEBOOK_PAGE_URL}
            target="_blank"
            rel="noreferrer"
            className="bg-teal hover:bg-teal-dark inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            <span>Open Facebook Page</span>
            <ArrowRightIcon className="size-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
