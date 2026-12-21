"use client";

import { useEffect, useRef, useState } from "react";

import { ArrowRightIcon } from "@/components/ui/icons";

const INSTAGRAM_URL = "https://www.instagram.com/assetsxperts";

export function CommonNinjaInstagramEmbed({ widgetId }: { widgetId: string }) {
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

  const src = `https://widgets.commoninja.com/iframe/${encodeURIComponent(widgetId)}`;

  return (
    <div ref={containerRef} className="flex flex-col gap-4">
      <div className="border-line bg-paper min-h-[720px] w-full overflow-hidden rounded-xl border">
        {visible ? (
          <iframe
            src={src}
            title="Assets Xperts Instagram feed"
            loading="lazy"
            className="h-[780px] w-full border-0"
          />
        ) : (
          <div className="text-muted flex h-[720px] items-center justify-center text-sm">
            Loading Instagram feed…
          </div>
        )}
      </div>
      <div className="flex justify-end">
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noreferrer"
          className="text-teal hover:text-teal-dark inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
        >
          <span>Follow us on Instagram</span>
          <ArrowRightIcon className="size-3.5" />
        </a>
      </div>
    </div>
  );
}
