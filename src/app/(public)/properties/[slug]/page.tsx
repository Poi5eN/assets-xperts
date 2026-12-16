import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { CompactLocationTrigger } from "@/components/property/compact-location-trigger";
import { EnquiryForm } from "@/components/property/enquiry-form";
import { HeroMosaicGallery } from "@/components/property/hero-mosaic-gallery";
import { SharePropertyButton } from "@/components/property/share-button";
import { propertyCopy } from "@/content/pages";
import { site, whatsappUrl } from "@/content/site";
import { DELIVERY_OUTCOME_LABELS } from "@/modules/listings/domain";
import { propertyBySlug } from "@/modules/listings/page-data";
import { formatAreaRange, formatInr, formatMonth, formatSqft } from "@/modules/shared/format";

type Props = PageProps<"/properties/[slug]">;

function conciseOverview(summary: string | null, description: string | null): string | null {
  const raw = (summary || description || "").trim();
  if (!raw) return null;
  const firstParagraph = raw.split(/\n+/)[0]?.trim() ?? raw;
  if (firstParagraph.length <= 180) return firstParagraph;
  const sentences = firstParagraph.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length > 0) {
    return sentences.slice(0, 2).join(" ").trim();
  }
  return `${firstParagraph.slice(0, 177).trimEnd()}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const property = await propertyBySlug((await params).slug);
  if (!property) return { title: "Property not found" };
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

type MetricFact = {
  label: string;
  value: string;
  href?: string;
};

function CompactMetricsBar({ facts }: { facts: MetricFact[] }) {
  return (
    <dl className="bg-ink text-white">
      <div className="mx-auto grid w-full max-w-[1380px] grid-cols-2 gap-x-4 gap-y-2 px-4 py-2.5 sm:grid-cols-4 sm:px-6 lg:grid-cols-7 lg:px-8">
        {facts.map((item) => (
          <div key={item.label} className="border-teal/80 min-w-0 border-l-2 pl-2.5">
            <dt className="text-[11px] leading-tight font-medium text-white/65">{item.label}</dt>
            <dd className="mt-0.5 text-xs leading-snug font-semibold tabular-nums sm:text-[13px]">
              {item.href ? (
                <a
                  href={item.href}
                  className="text-white underline decoration-teal underline-offset-4 transition-colors hover:text-sand"
                >
                  {item.value}
                </a>
              ) : (
                <span className={item.value === "—" ? "text-white/45" : "text-white"}>
                  {item.value}
                </span>
              )}
            </dd>
          </div>
        ))}
      </div>
    </dl>
  );
}

export default async function PropertyPage({ params }: Props) {
  await connection();
  const property = await propertyBySlug((await params).slug);
  if (!property) notFound();

  const open = property.offerings;
  const section = open[0]?.kind ?? "delivered";
  const primaryOffering = open[0];
  const primaryDelivery = property.deliveries[0];
  const deal = property.saleDeal;

  const phone = process.env.CONTACT_PHONE?.trim() || undefined;
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  const propertyUrl = `${siteUrl}/properties/${property.slug}`;
  const waHref = whatsappUrl(
    phone,
    `Hi ${site.name}, I'm interested in ${property.name}, ${property.place}. ${propertyUrl}`,
  );

  const clientDisplay =
    deal?.tenantName ||
    primaryDelivery?.clientName ||
    property.publicTenantSummary ||
    "Pending details";
  const spaceDisplay =
    primaryOffering?.floorLabel ||
    primaryOffering?.unitLabel ||
    primaryDelivery?.floorLabel ||
    "Whole building";

  const shortHeroIntro =
    section === "delivered" && primaryDelivery
      ? primaryDelivery.storyLine
      : conciseOverview(property.summary, property.description);

  const areas = open.map((o) => o.areaSqft);
  const areaDisplay = areas.length
    ? formatAreaRange(Math.min(...areas), Math.max(...areas))
    : primaryDelivery
      ? formatSqft(primaryDelivery.areaSqft)
      : property.totalAreaSqft
        ? formatSqft(property.totalAreaSqft)
        : "—";

  const priceDisplay = deal?.askingPrice
    ? formatInr(deal.askingPrice)
    : primaryOffering?.priceLabel || propertyCopy.priceOnRequest;

  const leasedAreaDisplay =
    deal?.minAreaSqft || deal?.maxAreaSqft
      ? formatAreaRange(
          deal.minAreaSqft ?? deal.maxAreaSqft!,
          deal.maxAreaSqft ?? deal.minAreaSqft!,
        )
      : property.preLeased
        ? areaDisplay
        : "—";

  const powerEscalatorsMatch =
    property.features.find((f) => /power|dg|backup|escalator|lift/i.test(f)) ??
    property.specifications.find((s) => /power|backup|escalator|lift/i.test(s.label))?.value ??
    "—";

  const parkingMatch =
    property.features.find((f) => /parking/i.test(f)) ??
    property.specifications.find((s) => /parking/i.test(s.label))?.value ??
    "—";

  const facts: MetricFact[] =
    section === "delivered" && primaryDelivery
      ? [
          { label: "Outcome", value: DELIVERY_OUTCOME_LABELS[primaryDelivery.outcome] },
          { label: "Completed", value: formatMonth(primaryDelivery.completedOn) },
          { label: "Space", value: primaryDelivery.floorLabel || "Whole building" },
          { label: "Area delivered", value: formatSqft(primaryDelivery.areaSqft) },
          {
            label: "Building area",
            value: property.totalAreaSqft ? formatSqft(property.totalAreaSqft) : "—",
          },
          { label: "Client / Tenant", value: primaryDelivery.clientName || "—" },
          {
            label: "Builder / Owner",
            value: primaryDelivery.builderName || primaryDelivery.ownerName || "—",
          },
        ]
      : [
          {
            label: "Building area",
            value: property.totalAreaSqft ? formatSqft(property.totalAreaSqft) : "—",
          },
          {
            label: "Total Leasable Area",
            value: primaryOffering?.superAreaSqft
              ? formatSqft(primaryOffering.superAreaSqft)
              : areaDisplay,
          },
          { label: "Total Leased Area", value: leasedAreaDisplay },
          { label: "Area on offer", value: areaDisplay },
          { label: "Floor", value: property.floors ? `${property.floors} floors` : "—" },
          { label: "Floor offer", value: spaceDisplay },
          { label: "Parking", value: parkingMatch },
          { label: "Power Backup / Escalators", value: powerEscalatorsMatch },
          {
            label: "Monthly rent",
            value: deal?.monthlyRent ? formatInr(deal.monthlyRent) : "—",
          },
          { label: "Security deposit", value: deal?.securityDeposit || "—" },
          { label: "Rent escalation", value: deal?.escalation || "—" },
          {
            label: "Lock-in period",
            value: deal?.lockInYears ? `${deal.lockInYears} yrs` : "—",
          },
          {
            label: "Lease period",
            value: deal?.leaseTenureYears ? `${deal.leaseTenureYears} yrs` : "—",
          },
          {
            label: "Gross ROI",
            value:
              deal?.grossYieldPercent !== null && deal?.grossYieldPercent !== undefined
                ? `${deal.grossYieldPercent}%`
                : "—",
          },
        ];

  const addressLabel = property.address ? `${property.address}, ${property.place}` : property.place;
  const fullOverview =
    property.description && property.description.trim() !== shortHeroIntro
      ? conciseOverview(property.description, null)
      : null;

  return (
    <main id="main" className="pb-20 lg:pb-0">
      {/* 1. Hero Split + Compact Financial/Parameter Bar */}
      <section className="bg-sand border-line flex min-h-[calc(100dvh-4.5rem)] flex-col justify-between border-b">
        <div className="shell flex flex-1 items-center py-4 lg:py-5">
          <div className="grid w-full items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h1 className="display text-3xl sm:text-4xl lg:text-[2.6rem]">{property.name}</h1>

              <CompactLocationTrigger
                addressLabel={addressLabel}
                coordinates={property.coordinates}
                approximate={property.approximateLocation}
              />

              <dl className="border-line mt-3 grid grid-cols-2 gap-3 border-y py-2 text-xs sm:text-sm">
                <div>
                  <dt className="text-muted text-xs font-medium">Client / Tenant</dt>
                  <dd className="text-ink mt-0.5 truncate font-semibold">{clientDisplay}</dd>
                </div>
                <div>
                  <dt className="text-muted text-xs font-medium">Space / Floor</dt>
                  <dd className="text-ink mt-0.5 truncate font-semibold">{spaceDisplay}</dd>
                </div>
              </dl>

              {property.nearbyTenants.length > 0 && (
                <div className="mt-2.5">
                  <p className="text-muted text-xs font-medium">Nearby corporates &amp; tenants</p>
                  <ul className="mt-1 flex flex-wrap gap-1.5">
                    {property.nearbyTenants.map((tenant) => (
                      <li
                        key={tenant}
                        className="border-line bg-paper rounded-md border px-2 py-0.5 text-xs font-medium text-ink"
                      >
                        {tenant}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {shortHeroIntro && (
                <p className="text-muted mt-2.5 text-sm leading-snug">{shortHeroIntro}</p>
              )}

              <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                <a href="#enquire" className="btn btn-primary">
                  {priceDisplay}
                </a>
                {waHref && (
                  <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-quiet">
                    WhatsApp
                  </a>
                )}
                <SharePropertyButton title={property.name} place={property.place} />
              </div>
            </div>

            <div className="lg:col-span-7">
              <HeroMosaicGallery photos={property.photos} propertyName={property.name} />
            </div>
          </div>
        </div>

        <CompactMetricsBar facts={facts} />
      </section>

      {/* 2. Single-Screen Lower Section: Concise Details (Left) + 2-Column Enquiry Form (Right) */}
      <div className="shell grid items-stretch gap-8 py-6 lg:grid-cols-12 lg:py-8">
        <div className="flex flex-col gap-5 lg:col-span-6">
          {(fullOverview || deal?.tenantBrief) && (
            <section aria-labelledby="overview-h">
              <h2 id="overview-h" className="display text-xl sm:text-2xl">
                Overview
              </h2>
              {fullOverview && (
                <p className="text-muted mt-1.5 text-sm leading-relaxed">{fullOverview}</p>
              )}
              {deal?.tenantBrief && (
                <p className="text-ink mt-1.5 text-sm leading-relaxed">{deal.tenantBrief}</p>
              )}
            </section>
          )}

          {(property.connectivity.length > 0 || property.features.length > 0) && (
            <div className="grid gap-5 sm:grid-cols-2">
              {property.connectivity.length > 0 && (
                <section aria-labelledby="connectivity">
                  <h2 id="connectivity" className="display text-lg font-semibold">
                    Connectivity
                  </h2>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {property.connectivity.map((item) => (
                      <li key={item} className="text-muted text-xs leading-relaxed sm:text-sm">
                        • {item}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {property.features.length > 0 && (
                <section aria-labelledby="features">
                  <h2 id="features" className="display text-lg font-semibold">
                    Building features
                  </h2>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {property.features.map((feat) => (
                      <li key={feat} className="text-muted text-xs leading-relaxed sm:text-sm">
                        • {feat}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}

          {section !== "delivered" && property.deliveries.length > 0 && (
            <section aria-labelledby="delivered-here">
              <h2 id="delivered-here" className="display text-lg font-semibold">
                Delivered here
              </h2>
              <ul className="mt-2.5 flex flex-col gap-2">
                {property.deliveries.map((delivery) => (
                  <li
                    key={delivery.id}
                    className="border-line bg-sand rounded-lg border p-3.5 text-sm"
                  >
                    <p className="font-semibold tabular-nums">
                      {DELIVERY_OUTCOME_LABELS[delivery.outcome]} · {formatSqft(delivery.areaSqft)}{" "}
                      · {formatMonth(delivery.completedOn)}
                    </p>
                    <p className="text-muted mt-0.5 text-xs">{delivery.storyLine}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside id="enquire" className="h-full lg:col-span-6">
          <div className="panel bg-sand flex h-full flex-col p-4 sm:p-5">
            <div>
              <h2 className="display text-lg sm:text-xl">
                {propertyCopy.enquiryTitle(property.name)}
              </h2>
              <p className="text-muted mt-0.5 text-xs">{propertyCopy.enquiryLine}</p>
            </div>
            <div className="mt-3 flex flex-1 flex-col">
              <EnquiryForm
                compact
                propertySlug={property.slug}
                offerings={open.map((o) => [o.id, `${o.unitLabel} (${o.kind})`] as const)}
              />
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky mobile broker action bar */}
      <div className="border-line bg-paper fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t px-4 py-2.5 shadow-lg lg:hidden">
        {phone && (
          <a href={`tel:${phone.replace(/\s+/g, "")}`} className="btn btn-quiet flex-1">
            Call
          </a>
        )}
        {waHref && (
          <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-quiet flex-1">
            WhatsApp
          </a>
        )}
        <a href="#enquire" className="btn btn-primary flex-[1.3]">
          Enquire
        </a>
      </div>
    </main>
  );
}
