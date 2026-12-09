import "server-only";

import { cache } from "react";

import { getDb } from "@/db/client";
import { isStaticDataMode } from "@/modules/shared/static-mode";
import {
  staticFilterOptions,
  staticGetPublicProperty,
  staticHomeOverview,
  staticListPublicSlugs,
  staticListSection,
} from "@/modules/shared/static-store";

import type { Section } from "./domain";
import * as queries from "./public-queries";
import { sectionFilters } from "./validation";

/* Thin server entry points so pages never handle a database connection. */

export async function listingsForSection(
  section: Section,
  search: Record<string, string | string[] | undefined>,
) {
  const filters = sectionFilters.parse(search);
  if (isStaticDataMode()) {
    return {
      filters,
      results: staticListSection(section, filters),
      options: staticFilterOptions(),
    };
  }
  const db = getDb();
  const [results, options] = await Promise.all([
    queries.listSection(db, section, filters),
    queries.filterOptions(db),
  ]);
  return { filters, results, options };
}

export const homeData = async () =>
  isStaticDataMode() ? staticHomeOverview() : queries.homeOverview(getDb());

/** Cached per request: metadata and the page share one read. */
export const propertyBySlug = cache(async (slug: string) =>
  isStaticDataMode() ? staticGetPublicProperty(slug) : queries.getPublicProperty(getDb(), slug),
);

export const publicSlugs = async () =>
  isStaticDataMode() ? staticListPublicSlugs() : queries.listPublicSlugs(getDb());
