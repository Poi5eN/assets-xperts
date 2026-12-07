import type { Metadata } from "next";

import { ScrollToTop } from "@/components/site/scroll-to-top";
import { site } from "@/lib/site";

import "./globals.css";

export function generateMetadata(): Metadata {
  const indexable = process.env.ALLOW_INDEXING === "true";
  return {
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    title: {
      default: `${site.name} — ${site.tagline}`,
      template: `%s | ${site.name} — ${site.tagline}`,
    },
    description: site.description,
    icons: { icon: "/favicon.svg" },
    robots: { index: indexable, follow: indexable },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: `${site.name} — ${site.tagline}`,
      description: site.description,
      images: [{ url: "/images/commercial/hero-tower.jpg", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${site.name} — ${site.tagline}`,
      description: site.description,
      images: ["/images/commercial/hero-tower.jpg"],
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN">
      <body>
        <ScrollToTop />
        {children}
      </body>
    </html>
  );
}
