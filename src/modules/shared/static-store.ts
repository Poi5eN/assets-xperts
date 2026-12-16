import "server-only";

import snapshot from "@/data/static-snapshot.json";
import type { SaleDealSummary } from "@/db/schema/catalog";
import {
  buildDeliveryStory,
  calculateGrossYield,
  DELIVERY_OUTCOME_LABELS,
  type DeliveryOutcome,
  type OfferingKind,
  type Section,
} from "@/modules/listings/domain";
import {
  PAGE_SIZE,
  type ListingCard,
  type Photo,
  type PublicProperty,
} from "@/modules/listings/public-queries";
import type { SectionFilters } from "@/modules/listings/validation";
import { formatAreaRange, formatPrice } from "@/modules/shared/format";

type RawSnapshot = typeof snapshot;

function toPhoto(m: RawSnapshot["media"][number]): Photo {
  const base = (
    process.env.NEXT_PUBLIC_MEDIA_BASE_URL ??
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL ??
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  return {
    id: m.id,
    src: base ? `${base}/${m.storage_key.replace(/^\/+/, "")}` : m.localSrc,
    alt: m.alt,
    width: m.width,
    height: m.height,
  };
}

function getPlace(locationId: string): { place: string; citySlug: string; microSlug: string } {
  const loc = snapshot.locs.find((l) => l.id === locationId);
  if (!loc) return { place: "Delhi NCR", citySlug: "", microSlug: "" };
  const parent = loc.parent_id ? snapshot.locs.find((l) => l.id === loc.parent_id) : null;
  return {
    place: parent ? `${loc.name}, ${parent.name}` : loc.name,
    citySlug: parent ? parent.slug : loc.slug,
    microSlug: loc.slug,
  };
}

function getType(typeId: string) {
  return snapshot.types.find((t) => t.id === typeId) ?? { slug: "office", name: "Office" };
}

export function staticFilterOptions() {
  const cities = snapshot.locs
    .filter((l) => l.kind === "city")
    .map((l) => ({ slug: l.slug, name: l.name }));
  const types = snapshot.types.map((t) => ({ slug: t.slug, name: t.name }));
  return { cities, types };
}

export function staticListSection(section: Section, filters: SectionFilters = {}) {
  const matched = snapshot.props.filter((p) => {
    const loc = getPlace(p.location_id);
    const type = getType(p.property_type_id);
    if (filters.type && type.slug !== filters.type) return false;
    if (filters.city && loc.citySlug !== filters.city && loc.microSlug !== filters.city)
      return false;

    if (section === "delivered") {
      return snapshot.deliveries.some(
        (d) => d.property_id === p.id && (!filters.minArea || d.area_sqft >= filters.minArea),
      );
    }
    return snapshot.offerings.some(
      (o) =>
        o.property_id === p.id &&
        o.kind === section &&
        (!filters.minArea || o.area_sqft >= filters.minArea),
    );
  });

  const total = matched.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page ?? 1, pageCount);
  const sliced = matched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const items: ListingCard[] = sliced.map((p) => {
    const { place } = getPlace(p.location_id);
    const type = getType(p.property_type_id);
    const propMedia = snapshot.media.filter((m) => m.property_id === p.id);
    const cover = propMedia[0] ? toPhoto(propMedia[0]) : null;

    const base = {
      id: p.id,
      slug: p.slug,
      name: p.name,
      typeName: type.name,
      place,
      cover,
      summary: p.summary,
      preLeased: p.pre_leased,
      publicTenantSummary: p.public_tenant_summary,
    };

    if (section === "delivered") {
      const latest = snapshot.deliveries.find((d) => d.property_id === p.id)!;
      const outcomes = (
        latest.outcomes?.length ? latest.outcomes : [latest.outcome]
      ) as DeliveryOutcome[];
      const outcomeLabel = outcomes.map((o) => DELIVERY_OUTCOME_LABELS[o]).join(" · ");
      const year = latest.completed_on.slice(0, 4);
      const clientName = latest.client_name_public ? latest.client_name : null;
      return {
        ...base,
        areaLabel: formatAreaRange(latest.area_sqft, latest.area_sqft),
        detail: clientName ? `Delivered to ${clientName}` : `${outcomeLabel} in ${year}`,
        delivery: {
          id: latest.id,
          outcome: latest.outcome as DeliveryOutcome,
          outcomeLabel,
          outcomes,
          completedOn: latest.completed_on,
          areaSqft: latest.area_sqft,
          floorLabel: latest.floor_label,
          clientName,
          storyLine: latest.story_line?.trim() || buildDeliveryStory(outcomes, clientName),
          videoUrls: latest.video_urls ?? [],
          headline: latest.headline,
          photo: cover,
        },
      };
    }

    const mine = snapshot.offerings.filter((o) => o.property_id === p.id && o.kind === section);
    const areas = mine.map((o) => o.area_sqft);
    const first = mine.find((o) => o.price_amount !== null) ?? mine[0]!;
    const amount =
      first.price_amount === null || !first.price_visible ? null : Number(first.price_amount);
    return {
      ...base,
      areaLabel: formatAreaRange(Math.min(...areas), Math.max(...areas)),
      detail: formatPrice(amount, first.price_basis as Parameters<typeof formatPrice>[1]),
    };
  });

  return { items, total, page, pageCount };
}

export function staticHomeOverview() {
  return (["delivered", "lease", "sale"] as const).map((section) => {
    const result = staticListSection(section);
    return {
      section,
      total: result.total,
      items: result.items.slice(0, section === "delivered" ? 4 : 3),
    };
  });
}

export function staticGetPublicProperty(slug: string): PublicProperty | null {
  const row = snapshot.props.find((p) => p.slug === slug);
  if (!row) return null;
  const { place } = getPlace(row.location_id);
  const type = getType(row.property_type_id);
  const photos = snapshot.media.filter((m) => m.property_id === row.id).map(toPhoto);
  const open = snapshot.offerings.filter((o) => o.property_id === row.id);
  const done = snapshot.deliveries.filter((d) => d.property_id === row.id);
  const deal = row.sale_deal_summary as SaleDealSummary | null;
  const publicRent = deal?.monthlyRentPublic ? (deal.monthlyRent ?? null) : null;
  const publicPrice = deal?.askingPricePublic ? (deal.askingPrice ?? null) : null;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    typeName: type.name,
    place,
    preLeased: row.pre_leased,
    publicTenantSummary: row.public_tenant_summary,
    summary: row.summary,
    description: row.description,
    totalAreaSqft: row.total_area_sqft,
    yearBuilt: row.year_built,
    floors: row.floors,
    connectivity: row.connectivity ?? [],
    nearbyTenants: row.nearby_tenants ?? [],
    features: row.features ?? [],
    saleDeal: deal
      ? {
          tenantName: deal.tenantNamePublic ? (deal.tenantName ?? null) : null,
          tenantBrief: deal.tenantBriefPublic ? (deal.tenantBrief ?? null) : null,
          minAreaSqft: deal.areaPublic ? (deal.minAreaSqft ?? null) : null,
          maxAreaSqft: deal.areaPublic ? (deal.maxAreaSqft ?? null) : null,
          monthlyRent: publicRent,
          securityDeposit: deal.securityDepositPublic ? (deal.securityDeposit ?? null) : null,
          leaseTenureYears: deal.leaseTenurePublic ? (deal.leaseTenureYears ?? null) : null,
          lockInYears: deal.lockInPublic ? (deal.lockInYears ?? null) : null,
          escalation: deal.escalationPublic ? (deal.escalation ?? null) : null,
          askingPrice: publicPrice,
          grossYieldPercent: deal.showRoi ? calculateGrossYield(publicRent, publicPrice) : null,
        }
      : null,
    address: row.show_full_address
      ? [row.address_line, row.postal_code].filter(Boolean).join(" ") || null
      : null,
    approximateLocation: !row.show_full_address,
    coordinates:
      row.latitude !== null && row.longitude !== null
        ? { latitude: Number(row.latitude), longitude: Number(row.longitude) }
        : null,
    photos,
    offerings: open.map((o) => ({
      id: o.id,
      kind: o.kind as OfferingKind,
      status: o.status as "available" | "under_offer",
      unitLabel: o.unit_label,
      floorLabel: o.floor_label,
      areaSqft: o.area_sqft,
      superAreaSqft: o.super_area_sqft,
      carpetAreaSqft: o.carpet_area_sqft,
      coveredAreaSqft: o.covered_area_sqft,
      priceLabel: formatPrice(
        o.price_amount === null || !o.price_visible ? null : Number(o.price_amount),
        o.price_basis as Parameters<typeof formatPrice>[1],
      ),
      availableFrom: o.available_from,
    })),
    deliveries: done.map((d) => {
      const outcomes = (d.outcomes?.length ? d.outcomes : [d.outcome]) as DeliveryOutcome[];
      const clientName = d.client_name_public ? d.client_name : null;
      return {
        id: d.id,
        propertyId: d.property_id,
        outcome: d.outcome as DeliveryOutcome,
        outcomes,
        completedOn: d.completed_on,
        areaSqft: d.area_sqft,
        floorLabel: d.floor_label,
        clientName,
        builderName: d.builder_name_public ? d.builder_name : null,
        ownerName: d.owner_name_public ? d.owner_name : null,
        storyLine: d.story_line?.trim() || buildDeliveryStory(outcomes, clientName),
        videoUrls: d.video_urls ?? [],
        headline: d.headline,
        mediaId: d.media_id,
      };
    }),
    specifications: [],
  };
}

export function staticListPublicSlugs() {
  return snapshot.props.map((p) => ({
    slug: p.slug,
    updatedAt: new Date(p.updated_at),
  }));
}

export function staticPublicInsights(limit = 30) {
  return snapshot.news.slice(0, limit).map((n) => ({
    id: n.id,
    contentType: n.content_type as "news" | "article",
    sourceName: n.source_name,
    authorName: n.author_name,
    originalUrl: n.original_url,
    headline: n.headline,
    summary: n.summary,
    body: n.body,
    ourNote: null,
    sourcePublishedAt: new Date(n.source_published_at),
    publishedAt: n.published_at ? new Date(n.published_at) : null,
  }));
}

export function staticPublicSocialPosts(platform?: string) {
  return snapshot.social
    .filter((s) => !platform || s.platform === platform)
    .map((s) => ({
      id: s.id,
      platform: s.platform as "linkedin" | "instagram" | "facebook" | "advertisement",
      caption: s.caption,
      imageStorageKey: s.image_storage_key,
      postUrl: s.post_url,
      publishedDate: s.published_date,
      propertySlug: null,
      propertyName: null,
      imageSrc: s.image_storage_key,
    }));
}

export function staticPublicRelationships() {
  return snapshot.rels.map((r) => ({
    id: r.id,
    name: r.name,
    kind: r.kind as "builder" | "tenant",
    logoUrl: r.logo_url,
    sortOrder: r.sort_order,
  }));
}
