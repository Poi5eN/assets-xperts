import "server-only";

import { cache } from "react";

import { getDb } from "@/db/client";

import type { Section } from "./domain";
import * as queries from "./public-queries";
import { sectionFilters } from "./validation";

/* Thin server entry points so pages never handle a database connection. */

export async function listingsForSection(
  section: Section,
  search: Record<string, string | string[] | undefined>,
) {
  const db = getDb();
  const filters = sectionFilters.parse(search);
  const [results, options] = await Promise.all([
    queries.listSection(db, section, filters),
    queries.filterOptions(db),
  ]);
  return { filters, results, options };
}

export const homeData = () => queries.homeOverview(getDb());

/** Cached per request: metadata and the page share one read. */
export const propertyBySlug = cache((slug: string) => queries.getPublicProperty(getDb(), slug));

export const publicSlugs = () => queries.listPublicSlugs(getDb());
