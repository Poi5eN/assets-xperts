import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { type DetailMode, PropertyDetailView } from "@/components/property/property-detail-view";
import { site, whatsappUrl } from "@/content/site";
import { propertyBySlug } from "@/modules/listings/page-data";

type Props = PageProps<"/properties/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const property = await propertyBySlug((await params).slug);
  if (!property || property.offerings.length === 0) return { title: "Property not found" };
  const cover = property.photos[0];
  const title = `${property.name}, ${property.place}`;
  const description = property.summary || `${title} — ${site.tagline}`;
  return {
    title,
    description,
    alternates: { canonical: `/properties/${property.slug}` },
    openGraph: {
      type: "article",
      title: `${title} | ${site.name} — ${site.tagline}`,
      description,
      images: cover ? [{ url: cover.src, alt: cover.alt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${site.name} — ${site.tagline}`,
      description,
      images: cover ? [cover.src] : undefined,
    },
  };
}

export default async function PropertyPage({ params, searchParams }: Props) {
  await connection();
  const property = await propertyBySlug((await params).slug);
  if (!property || property.offerings.length === 0) {
    notFound();
  }

  const rawFrom = (await searchParams).from;
  const from = Array.isArray(rawFrom) ? rawFrom[0] : rawFrom;

  const hasLease = property.offerings.some((o) => o.kind === "lease");
  const hasSale = property.preLeased && property.offerings.some((o) => o.kind === "sale");

  const mode: DetailMode =
    from === "lease" && hasLease
      ? "lease"
      : from === "sale" && hasSale
        ? "preleased"
        : hasSale && !hasLease
          ? "preleased"
          : "lease";

  const activeOffering =
    property.offerings.find((o) => o.kind === (mode === "preleased" ? "sale" : "lease")) ??
    property.offerings[0];

  const phone = process.env.CONTACT_PHONE?.trim() || undefined;
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  const propertyUrl = `${siteUrl}/properties/${property.slug}`;
  const waHref = whatsappUrl(
    phone,
    `Hi ${site.name}, I'm interested in ${property.name}, ${property.place}. ${propertyUrl}`,
  );
  const showMissingFields = process.env.SHOW_MISSING_FIELDS !== "false";

  return (
    <PropertyDetailView
      property={property}
      mode={mode}
      offeringId={activeOffering?.id}
      phone={phone}
      waHref={waHref}
      showMissingFields={showMissingFields}
    />
  );
}
