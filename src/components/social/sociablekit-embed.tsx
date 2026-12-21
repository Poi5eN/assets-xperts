"use client";

import { useEffect, useRef, useState } from "react";

import { ArrowRightIcon } from "@/components/ui/icons";

const WIDGET_PATHS: Record<"linkedin" | "instagram" | "facebook", string> = {
  linkedin: "linkedin-page-posts",
  instagram: "instagram-profile",
  facebook: "facebook-page-posts",
};

const PLATFORM_FOLLOW_URLS: Record<"linkedin" | "instagram" | "facebook", string> = {
  linkedin: "https://www.linkedin.com/company/assets-xperts/home/",
  instagram: "https://www.instagram.com/assetsxperts",
  facebook: "https://www.facebook.com/assetsxperts/",
};

export function SociableKitEmbed({
  platform,
  widgetId,
  label,
}: {
  platform: "linkedin" | "instagram" | "facebook";
  widgetId: string;
  label: string;
}) {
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

  const src = `https://widgets.sociablekit.com/${WIDGET_PATHS[platform]}/iframe/${encodeURIComponent(widgetId)}`;

  return (
    <div ref={containerRef} className="flex flex-col gap-4">
      <div className="border-line bg-paper min-h-[760px] w-full overflow-hidden rounded-xl border">
        {visible ? (
          <iframe
            src={src}
            title={`${label} feed`}
            loading="lazy"
            className="h-[920px] w-full border-0"
          />
        ) : (
          <div className="text-muted flex h-[760px] items-center justify-center text-sm">
            Loading {label} feed…
          </div>
        )}
      </div>
      <div className="flex justify-end">
        <a
          href={PLATFORM_FOLLOW_URLS[platform]}
          target="_blank"
          rel="noreferrer"
          className="text-teal hover:text-teal-dark inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
        >
          <span>Follow us on {label}</span>
          <ArrowRightIcon className="size-3.5" />
        </a>
      </div>
    </div>
  );
}
