import "server-only";

import type { Database } from "@/db/client";
import type { Section } from "@/modules/listings/domain";
import { getPublicProperty, listSection } from "@/modules/listings/public-queries";

export type ListingToolItem = {
  slug: string;
  name: string;
  section: Section;
  typeName: string;
  place: string;
  areaLabel: string;
  detail: string;
  preLeased: boolean;
  url: string;
};

/** Wraps public-queries.ts only; never touches private owner terms. */
export async function searchListingsTool(
  db: Database,
  params: { section?: Section; city?: string; minArea?: number },
): Promise<ListingToolItem[]> {
  const targetSections: Section[] = params.section
    ? [params.section]
    : ["lease", "sale", "delivered"];

  const results = await Promise.all(
    targetSections.map(async (sec) => {
      const res = await listSection(db, sec, {
        city: params.city,
        minArea: params.minArea,
      });
      return res.items.map((item) => ({
        slug: item.slug,
        name: item.name,
        section: sec,
        typeName: item.typeName,
        place: item.place,
        areaLabel: item.areaLabel,
        detail: item.detail,
        preLeased: item.preLeased,
        url: `/properties/${item.slug}`,
      }));
    }),
  );

  return results.flat().slice(0, 8);
}

export async function getPropertyTool(db: Database, slug: string) {
  const prop = await getPublicProperty(db, slug);
  if (!prop) return null;
  return {
    slug: prop.slug,
    name: prop.name,
    typeName: prop.typeName,
    place: prop.place,
    preLeased: prop.preLeased,
    summary: prop.summary,
    offerings: prop.offerings.map((o) => ({
      kind: o.kind,
      unitLabel: o.unitLabel,
      areaSqft: o.areaSqft,
      priceLabel: o.priceLabel,
      status: o.status,
    })),
    deliveries: prop.deliveries.map((d) => ({
      outcome: d.outcome,
      areaSqft: d.areaSqft,
      completedOn: d.completedOn,
    })),
    url: `/properties/${prop.slug}`,
  };
}
