import type { Metadata } from "next";

import { site } from "@/lib/site";

import "./globals.css";

export function generateMetadata(): Metadata {
  const indexable = process.env.ALLOW_INDEXING === "true";
  return {
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
    description: site.description,
    robots: { index: indexable, follow: indexable },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
