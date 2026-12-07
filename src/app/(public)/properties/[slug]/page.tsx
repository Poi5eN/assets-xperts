import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { EnquiryForm } from "@/components/property/enquiry-form";
import { HeroMosaicGallery } from "@/components/property/hero-mosaic-gallery";
import { LazyMap } from "@/components/property/lazy-map";
import { SharePropertyButton } from "@/components/property/share-button";
import { AreaIcon, BuildingIcon, CalendarIcon, LayersIcon } from "@/components/ui/icons";
import { propertyCopy } from "@/content/pages";
import { sections, site, whatsappUrl } from "@/content/site";
import { DELIVERY_OUTCOME_LABELS } from "@/modules/listings/domain";
import { propertyBySlug } from "@/modules/listings/page-data";
import {
  formatAreaRange,
  formatInr,
  formatMonth,
  formatSqft,
  todayIso,
} from "@/modules/shared/format";

type Props = PageProps<"/properties/[slug]">;

function conciseOverview(summary: string | null, description: string | null): string | null {
  const raw = (summary || description || "").trim();
  if (!raw) return null;
  const firstParagraph = raw.split(/\n+/)[0]?.trim() ?? raw;
  if (firstParagraph.length <= 220) return firstParagraph;
  const sentences = firstParagraph.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length > 0) {
    return sentences.slice(0, 2).join(" ").trim();
  }
  return `${firstParagraph.slice(0, 217).trimEnd()}…`;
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

function MetricsBar({ facts }: { facts: [string, string][] }) {
  return (
    <dl className="bg-ink text-white">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-4 py-5 sm:grid-cols-3 lg:grid-cols-4">
        {facts.slice(0, 8).map(([label, value]) => {
          const Icon =
            label.includes("Area") || label.includes("Super") || label.includes("Carpet")
              ? AreaIcon
              : label.includes("Availability") || label.includes("Completed")
                ? CalendarIcon
                : label.includes("Building") || label.includes("Space") || label.includes("Floors")
                  ? LayersIcon
                  : BuildingIcon;
          return (
            <div key={label} className="border-teal border-l-2 pl-3.5">
              <dt className="flex items-center gap-1.5 text-xs text-white/70">
                <Icon className="text-teal size-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </dt>
              <dd className="mt-1 truncate text-base font-semibold tabular-nums sm:text-lg">
                {value}
              </dd>
            </div>
          );
        })}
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
  const today = todayIso();
  const available = (date: string | null) =>
    date && date > today ? `From ${formatMonth(date)}` : "Ready now";
  const overviewText = conciseOverview(property.summary, property.description);

  const phone = process.env.CONTACT_PHONE?.trim() || undefined;
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  const propertyUrl = `${siteUrl}/properties/${property.slug}`;
  const waHref = whatsappUrl(
    phone,
    `Hi ${site.name}, I'm interested in ${property.name}, ${property.place}. ${propertyUrl}`,
  );

  const details: [string, string][] = [
    ...(property.yearBuilt
      ? ([["Year built", String(property.yearBuilt)]] as [string, string][])
      : []),
    ...(property.floors ? ([["Floors", String(property.floors)]] as [string, string][]) : []),
    ...property.specifications.map((s) => [s.label, s.value] as [string, string]),
  ];

  /* Delivered-only property: hero + 4-image mosaic + 6-8 metric black bar in initial viewport */
  if (section === "delivered" && property.deliveries.length > 0) {
    const primary = property.deliveries[0]!;
    const deliveredFacts: [string, string][] = [
      ["Outcome", DELIVERY_OUTCOME_LABELS[primary.outcome]],
      ["Space", primary.floorLabel || "Whole building"],
      ["Area delivered", formatSqft(primary.areaSqft)],
      [
        "Building area",
        property.totalAreaSqft ? formatSqft(property.totalAreaSqft) : formatSqft(primary.areaSqft),
      ],
      ["Property type", property.typeName],
      ["Completed", formatMonth(primary.completedOn)],
      ["Location", property.place],
      ...(primary.clientName
        ? ([["Tenant / Client", primary.clientName]] as [string, string][])
        : property.floors
          ? ([["Floors", `${property.floors} floors`]] as [string, string][])
          : []),
    ];

    const attributions: [string, string][] = [
      ...(primary.clientName
        ? ([["Tenant / Client", primary.clientName]] as [string, string][])
        : []),
      ...(primary.builderName ? ([["Builder", primary.builderName]] as [string, string][]) : []),
      ...(primary.ownerName ? ([["Owner", primary.ownerName]] as [string, string][]) : []),
      ["Space", primary.floorLabel || "Whole building"],
    ];

    return (
      <main id="main" className="pb-20 lg:pb-0">
        <section className="bg-sand border-line flex min-h-[calc(100dvh-4.5rem)] flex-col justify-between border-b">
          <div className="shell flex flex-1 items-center py-8 lg:py-10">
            <div className="grid w-full items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/delivered"
                    className="bg-paper border-line text-teal inline-flex min-h-8 items-center rounded-md border px-2.5 py-1 text-xs font-semibold hover:underline"
                  >
                    Delivered
                  </Link>
                  <span className="text-muted text-xs font-medium">{property.typeName}</span>
                </div>

                <h1 className="display mt-3 text-3xl sm:text-4xl lg:text-5xl">{property.name}</h1>
                <p className="text-muted mt-2 text-base">
                  {property.address ? `${property.address}, ` : ""}
                  {property.place}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <a href="#enquire" className="btn btn-primary">
                    Enquire
                  </a>
                  <SharePropertyButton title={property.name} place={property.place} />
                </div>

                <div className="border-line mt-6 border-t pt-4">
                  <p className="text-ink text-sm font-medium leading-relaxed sm:text-base">
                    {primary.storyLine}
                  </p>
                  <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs">
                    {attributions.map(([label, value]) => (
                      <div key={label} className="flex items-center gap-1.5">
                        <dt className="text-muted">{label}:</dt>
                        <dd className="text-ink font-semibold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              <div className="lg:col-span-7">
                <HeroMosaicGallery photos={property.photos} propertyName={property.name} />
              </div>
            </div>
          </div>

          <MetricsBar facts={deliveredFacts} />
        </section>

        <div className="shell grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex flex-col gap-10">
            {overviewText && (
              <section aria-labelledby="overview-h">
                <h2 id="overview-h" className="display text-2xl">
                  Overview
                </h2>
                <p className="text-muted mt-3 max-w-2xl leading-relaxed">{overviewText}</p>
              </section>
            )}

            {property.coordinates && (
              <section aria-labelledby="location-h">
                <h2 id="location-h" className="display mb-4 text-2xl">
                  Location
                </h2>
                <LazyMap
                  latitude={property.coordinates.latitude}
                  longitude={property.coordinates.longitude}
                  addressLabel={property.address || property.place}
                  approximate={property.approximateLocation}
                />
              </section>
            )}

            {property.connectivity.length > 0 && (
              <section aria-labelledby="connectivity">
                <h2 id="connectivity" className="display text-2xl">
                  Connectivity &amp; access
                </h2>
                <ul className="border-line mt-4 grid gap-2 border-t pt-4 sm:grid-cols-2">
                  {property.connectivity.map((item) => (
                    <li key={item} className="text-muted text-sm leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {property.nearbyTenants.length > 0 && (
              <section aria-labelledby="nearby-tenants">
                <h2 id="nearby-tenants" className="display text-2xl">
                  Nearby corporates &amp; tenants
                </h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {property.nearbyTenants.map((tenant) => (
                    <li
                      key={tenant}
                      className="border-line bg-sand rounded-md border px-3 py-1.5 text-sm font-medium"
                    >
                      {tenant}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {property.features.length > 0 && (
              <section aria-labelledby="features">
                <h2 id="features" className="display text-2xl">
                  Building features
                </h2>
                <ul className="border-line mt-4 grid gap-2 border-t pt-4 sm:grid-cols-2">
                  {property.features.map((feat) => (
                    <li key={feat} className="text-muted text-sm leading-relaxed">
                      {feat}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {details.length > 0 && (
              <section aria-labelledby="specifications">
                <h2 id="specifications" className="display text-2xl">
                  Highlights &amp; Specifications
                </h2>
                <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
                  {details.map(([label, value]) => (
                    <div
                      key={label}
                      className="border-line flex justify-between gap-4 border-b py-3"
                    >
                      <dt className="text-muted">{label}</dt>
                      <dd className="text-right font-medium tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <section aria-labelledby="delivered-here">
              <h2 id="delivered-here" className="display text-2xl">
                Delivered here
              </h2>
              <ul className="mt-4 flex flex-col gap-3">
                {property.deliveries.map((delivery) => (
                  <li key={delivery.id} className="border-line bg-sand rounded-lg border p-5">
                    <p className="font-semibold tabular-nums">
                      {delivery.floorLabel || "Whole building"} · {formatSqft(delivery.areaSqft)} ·{" "}
                      {formatMonth(delivery.completedOn)}
                    </p>
                    <p className="text-muted mt-1">{delivery.storyLine}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside id="enquire" className="lg:sticky lg:top-24 lg:self-start">
            <div className="panel bg-sand">
              <h2 className="display text-xl">{propertyCopy.enquiryTitle(property.name)}</h2>
              <p className="text-muted mt-2 text-sm">{propertyCopy.enquiryLine}</p>
              <div className="mt-4">
                <EnquiryForm propertySlug={property.slug} offerings={[]} />
              </div>
            </div>
          </aside>
        </div>
      </main>
    );
  }

  /* Lease & Sale property detail page */
  const areas = open.map((o) => o.areaSqft);
  const earliest = open.map((o) => o.availableFrom ?? today).sort()[0] ?? null;
  const primaryOffering = open[0];
  const deal = property.saleDeal;

  const leaseOrSaleFacts: [string, string][] = [
    ...(areas.length
      ? ([["Area on offer", formatAreaRange(Math.min(...areas), Math.max(...areas))]] as [
          string,
          string,
        ][])
      : []),
    ...(open.length ? ([["Availability", available(earliest)]] as [string, string][]) : []),
    ...(property.totalAreaSqft
      ? ([["Building area", formatSqft(property.totalAreaSqft)]] as [string, string][])
      : []),
    ["Property type", property.typeName],
    ...(primaryOffering?.floorLabel
      ? ([["Space", primaryOffering.floorLabel]] as [string, string][])
      : property.floors
        ? ([["Floors", `${property.floors} floors`]] as [string, string][])
        : []),
    ...(primaryOffering?.superAreaSqft
      ? ([["Super area", formatSqft(primaryOffering.superAreaSqft)]] as [string, string][])
      : []),
    ...(primaryOffering?.carpetAreaSqft
      ? ([["Carpet area", formatSqft(primaryOffering.carpetAreaSqft)]] as [string, string][])
      : []),
    ...(primaryOffering?.coveredAreaSqft
      ? ([["Covered area", formatSqft(primaryOffering.coveredAreaSqft)]] as [string, string][])
      : []),
    ...(section === "sale" &&
    deal?.grossYieldPercent !== null &&
    deal?.grossYieldPercent !== undefined
      ? ([["Gross ROI", `${deal.grossYieldPercent}%`]] as [string, string][])
      : primaryOffering?.priceLabel
        ? ([["Indicative terms", primaryOffering.priceLabel]] as [string, string][])
        : []),
  ];

  const saleDealRows: [string, string][] = deal
    ? [
        ...(deal.tenantName ? ([["Tenant", deal.tenantName]] as [string, string][]) : []),
        ...(deal.minAreaSqft || deal.maxAreaSqft
          ? ([
              [
                "Area",
                formatAreaRange(
                  deal.minAreaSqft ?? deal.maxAreaSqft!,
                  deal.maxAreaSqft ?? deal.minAreaSqft!,
                ),
              ],
            ] as [string, string][])
          : []),
        ...(deal.monthlyRent
          ? ([["Monthly rent", formatInr(deal.monthlyRent)]] as [string, string][])
          : []),
        ...(deal.securityDeposit
          ? ([["Security deposit", deal.securityDeposit]] as [string, string][])
          : []),
        ...(deal.leaseTenureYears
          ? ([["Lease tenure", `${deal.leaseTenureYears} years`]] as [string, string][])
          : []),
        ...(deal.lockInYears
          ? ([["Lock-in", `${deal.lockInYears} years`]] as [string, string][])
          : []),
        ...(deal.escalation ? ([["Escalation", deal.escalation]] as [string, string][]) : []),
        ...(deal.askingPrice
          ? ([["Price", formatInr(deal.askingPrice)]] as [string, string][])
          : []),
        ...(deal.grossYieldPercent !== null
          ? ([["Gross yield at asking price", `${deal.grossYieldPercent}%`]] as [string, string][])
          : []),
      ]
    : [];

  return (
    <main id="main" className="pb-20 lg:pb-0">
      <section className="bg-sand border-line flex min-h-[calc(100dvh-4.5rem)] flex-col justify-between border-b">
        <div className="shell flex flex-1 items-center py-8 lg:py-10">
          <div className="grid w-full items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={sections[section].href}
                  className="bg-paper border-line text-teal inline-flex min-h-8 items-center rounded-md border px-3 py-1 text-xs font-semibold hover:underline"
                >
                  {sections[section].title}
                </Link>
                {property.preLeased && (
                  <span className="bg-stone text-ink inline-flex min-h-8 items-center rounded-md px-3 py-1 text-xs font-semibold">
                    {propertyCopy.preLeasedBadge}
                  </span>
                )}
                {section === "sale" && (
                  <span className="text-teal text-xs font-semibold">
                    Buy and earn from day one.
                  </span>
                )}
              </div>

              <h1 className="display mt-4 text-3xl sm:text-4xl lg:text-5xl">{property.name}</h1>
              <p className="text-muted mt-2.5 text-base sm:text-lg">
                {property.address ? `${property.address}, ` : ""}
                {property.place}
              </p>

              {property.publicTenantSummary && (
                <p className="text-ink mt-3 text-sm font-medium">{property.publicTenantSummary}</p>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#enquire" className="btn btn-primary">
                  Enquire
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

        <MetricsBar facts={leaseOrSaleFacts} />
      </section>

      <div className="shell grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-12">
          {overviewText && (
            <section aria-labelledby="about">
              <h2 id="about" className="display text-2xl">
                Overview
              </h2>
              <p className="text-muted mt-3 max-w-2xl leading-relaxed">{overviewText}</p>
            </section>
          )}

          {property.coordinates && (
            <section aria-labelledby="location-h">
              <h2 id="location-h" className="display mb-4 text-2xl">
                Location
              </h2>
              <LazyMap
                latitude={property.coordinates.latitude}
                longitude={property.coordinates.longitude}
                addressLabel={property.address || property.place}
                approximate={property.approximateLocation}
              />
            </section>
          )}

          {open.length > 0 && (
            <section aria-labelledby="on-offer">
              <h2 id="on-offer" className="display text-2xl">
                Available space &amp; floor options
              </h2>
              <ul className="border-line mt-4 border-t">
                {open.map((offering) => (
                  <li
                    key={offering.id}
                    className="border-line grid gap-x-4 gap-y-2 border-b py-4 sm:grid-cols-[1.4fr_1.2fr_1fr_auto] sm:items-center"
                  >
                    <div>
                      <p className="font-semibold">{offering.floorLabel || offering.unitLabel}</p>
                      <p className="text-muted text-sm">
                        For {offering.kind}
                        {offering.status === "under_offer" ? ", under offer" : ""}
                      </p>
                    </div>
                    <div className="text-sm">
                      <p className="font-medium tabular-nums">
                        {offering.superAreaSqft
                          ? `Super ${formatSqft(offering.superAreaSqft)}`
                          : formatSqft(offering.areaSqft)}
                      </p>
                      {(offering.carpetAreaSqft || offering.coveredAreaSqft) && (
                        <p className="text-muted tabular-nums">
                          {[
                            offering.carpetAreaSqft
                              ? `Carpet ${formatSqft(offering.carpetAreaSqft)}`
                              : null,
                            offering.coveredAreaSqft
                              ? `Covered ${formatSqft(offering.coveredAreaSqft)}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      <p className="text-muted">{available(offering.availableFrom)}</p>
                    </div>
                    <p className="font-semibold tabular-nums sm:text-right">
                      {offering.priceLabel}
                    </p>
                    <a href="#enquire" className="btn btn-pill text-xs">
                      Enquire
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {section === "sale" && (saleDealRows.length > 0 || deal?.tenantBrief) && (
            <section aria-labelledby="deal-summary">
              <h2 id="deal-summary" className="display text-2xl">
                Deal summary
              </h2>
              {deal?.tenantBrief && (
                <p className="text-muted mt-3 max-w-2xl leading-relaxed">{deal.tenantBrief}</p>
              )}
              {saleDealRows.length > 0 && (
                <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
                  {saleDealRows.map(([label, value]) => (
                    <div
                      key={label}
                      className="border-line flex justify-between gap-4 border-b py-3"
                    >
                      <dt className="text-muted">{label}</dt>
                      <dd className="text-right font-semibold tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          )}

          {property.connectivity.length > 0 && (
            <section aria-labelledby="connectivity">
              <h2 id="connectivity" className="display text-2xl">
                Connectivity &amp; access
              </h2>
              <ul className="border-line mt-4 grid gap-2 border-t pt-4 sm:grid-cols-2">
                {property.connectivity.map((item) => (
                  <li key={item} className="text-muted text-sm leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {property.nearbyTenants.length > 0 && (
            <section aria-labelledby="nearby-tenants">
              <h2 id="nearby-tenants" className="display text-2xl">
                Nearby corporates &amp; tenants
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {property.nearbyTenants.map((tenant) => (
                  <li
                    key={tenant}
                    className="border-line bg-sand rounded-md border px-3 py-1.5 text-sm font-medium"
                  >
                    {tenant}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {property.features.length > 0 && (
            <section aria-labelledby="features">
              <h2 id="features" className="display text-2xl">
                Building features
              </h2>
              <ul className="border-line mt-4 grid gap-2 border-t pt-4 sm:grid-cols-2">
                {property.features.map((feat) => (
                  <li key={feat} className="text-muted text-sm leading-relaxed">
                    {feat}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {details.length > 0 && (
            <section aria-labelledby="specifications">
              <h2 id="specifications" className="display text-2xl">
                Highlights &amp; Specifications
              </h2>
              <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
                {details.map(([label, value]) => (
                  <div key={label} className="border-line flex justify-between gap-4 border-b py-3">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-right font-medium tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {property.deliveries.length > 0 && (
            <section aria-labelledby="delivered">
              <h2 id="delivered" className="display text-2xl">
                Delivered here
              </h2>
              <ul className="mt-4 flex flex-col gap-3">
                {property.deliveries.map((delivery) => (
                  <li key={delivery.id} className="border-line bg-sand rounded-lg border p-5">
                    <p className="font-semibold tabular-nums">
                      {DELIVERY_OUTCOME_LABELS[delivery.outcome]}, {formatSqft(delivery.areaSqft)},{" "}
                      {formatMonth(delivery.completedOn)}
                    </p>
                    <p className="text-muted mt-1">{delivery.storyLine}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside id="enquire" className="lg:sticky lg:top-24 lg:self-start">
          <div className="panel bg-sand">
            <h2 className="display text-xl">{propertyCopy.enquiryTitle(property.name)}</h2>
            <p className="text-muted mt-2 text-sm">{propertyCopy.enquiryLine}</p>
            <div className="mt-4">
              <EnquiryForm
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
