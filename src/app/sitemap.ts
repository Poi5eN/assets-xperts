import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { sections } from "@/lib/site";
import { publicSlugs } from "@/modules/listings/page-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = process.env.SITE_URL || "http://localhost:3000";
  const pages = [
    "/",
    ...Object.values(sections).map((s) => s.href),
    "/about",
    "/insights",
    "/contact",
  ];
  return [
    ...pages.map((path) => ({ url: new URL(path, base).href })),
    ...(await publicSlugs()).map((property) => ({
      url: new URL(`/properties/${property.slug}`, base).href,
      lastModified: property.updatedAt,
    })),
  ];
}
