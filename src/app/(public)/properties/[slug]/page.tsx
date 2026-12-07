import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { EnquiryForm } from "@/components/property/enquiry-form";
import { Gallery } from "@/components/property/gallery";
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

export default async function PropertyPage({ params }: Props) {
  await connection();
  const property = await propertyBySlug((await params).slug);
  if (!property) notFound();

  const cover = property.photos[0];
  const open = property.offerings;
  const section = open[0]?.kind ?? "delivered";
  const today = todayIso();
  const available = (date: string | null) =>
    date && date > today ? `From ${formatMonth(date)}` : "Ready now";

  /* Delivered-only property: concise one-screen detail (Slice 3). */
  if (section === "delivered" && property.deliveries.length > 0) {
    const primary = property.deliveries[0]!;
    const galleryPhotos = property.photos.slice(0, 4);
    return (
      <main id="main" className="shell py-8 lg:py-10">
        {galleryPhotos.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {galleryPhotos.map((photo, index) => (
              <div
                key={photo.id}
                className="bg-stone border-line relative aspect-[16/10] overflow-hidden rounded-lg border"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  priority={index === 0}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/delivered"
                className="bg-sand border-line text-teal inline-flex min-h-8 items-center rounded-md border px-2.5 py-1 text-xs font-semibold hover:underline"
              >
                Delivered
              </Link>
              <span className="text-muted text-xs font-medium">{property.typeName}</span>
            </div>
            <h1 className="display mt-3 text-3xl sm:text-4xl">{property.name}</h1>
            <p className="text-muted mt-1 text-base">{property.place}</p>

            <dl className="border-line mt-5 grid grid-cols-2 gap-4 border-y py-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted text-xs">Scope</dt>
                <dd className="mt-1 font-semibold">{primary.floorLabel || "Whole building"}</dd>
              </div>
              <div>
                <dt className="text-muted text-xs">Area delivered</dt>
                <dd className="mt-1 font-semibold tabular-nums">{formatSqft(primary.areaSqft)}</dd>
              </div>
              {primary.clientName && (
                <div>
                  <dt className="text-muted text-xs">Delivered to</dt>
                  <dd className="mt-1 font-semibold">{primary.clientName}</dd>
                </div>
              )}
            </dl>

            <p className="text-ink mt-4 text-base font-medium leading-relaxed">
              {primary.storyLine}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link href="/contact" className="btn btn-primary">
                Enquire
              </Link>
              <SharePropertyButton title={property.name} place={property.place} />
            </div>
          </div>

          {property.coordinates && (
            <div className="lg:col-span-5">
              <LazyMap
                latitude={property.coordinates.latitude}
                longitude={property.coordinates.longitude}
                addressLabel={property.address || property.place}
                approximate={property.approximateLocation}
              />
            </div>
          )}
        </div>
      </main>
    );
  }

  const areas = open.map((o) => o.areaSqft);
  const earliest = open.map((o) => o.availableFrom ?? today).sort()[0] ?? null;
  const facts: [string, string][] = [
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
    ["Type", property.typeName],
  ];
  const details: [string, string][] = [
    ...(property.yearBuilt
      ? ([["Year built", String(property.yearBuilt)]] as [string, string][])
      : []),
    ...(property.floors ? ([["Floors", String(property.floors)]] as [string, string][]) : []),
    ...property.specifications.map((s) => [s.label, s.value] as [string, string]),
  ];

  const deal = property.saleDeal;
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

  const phone = process.env.CONTACT_PHONE?.trim() || undefined;
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  const propertyUrl = `${siteUrl}/properties/${property.slug}`;
  const waHref = whatsappUrl(
    phone,
    `Hi ${site.name}, I'm interested in ${property.name}, ${property.place}. ${propertyUrl}`,
  );

  return (
    <main id="main" className="pb-20 lg:pb-0">
      <section className="bg-sand border-line border-b py-10 lg:py-14">
        <div className="shell grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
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
                <span className="text-teal text-xs font-semibold">Buy and earn from day one.</span>
              )}
            </div>
            <h1 className="display mt-4 text-4xl sm:text-5xl">{property.name}</h1>
            <p className="text-muted mt-3 text-lg">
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

          {cover && (
            <div className="bg-stone border-line relative aspect-[16/10] overflow-hidden rounded-lg border lg:col-span-6">
              <Image
                src={cover.src}
                alt={cover.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </section>

      {/* Key facts bar */}
      <dl className="bg-ink text-white">
        <div className="shell grid grid-cols-2 gap-x-6 gap-y-5 py-6 md:grid-cols-4">
          {facts.map(([label, value]) => {
            const Icon =
              label === "Area on offer"
                ? AreaIcon
                : label === "Availability"
                  ? CalendarIcon
                  : label === "Building area"
                    ? LayersIcon
                    : BuildingIcon;
            return (
              <div key={label} className="border-teal border-l-2 pl-4">
                <dt className="flex items-center gap-1.5 text-xs text-white/70">
                  <Icon className="text-teal size-3.5" />
                  <span>{label}</span>
                </dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums sm:text-xl">{value}</dd>
              </div>
            );
          })}
        </div>
      </dl>

      <div className="shell grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-12">
          {open.length > 0 && (
            <section aria-labelledby="on-offer">
              <h2 id="on-offer" className="display text-2xl">
                Available space
              </h2>
              <ul className="border-line mt-4 border-t">
                {open.map((offering) => (
                  <li
                    key={offering.id}
                    className="border-line grid gap-x-4 gap-y-2 border-b py-4 sm:grid-cols-[1.4fr_1.1fr_1fr_auto] sm:items-center"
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
                      {offering.carpetAreaSqft && (
                        <p className="text-muted tabular-nums">
                          Carpet {formatSqft(offering.carpetAreaSqft)}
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

          {property.description && (
            <section aria-labelledby="about">
              <h2 id="about" className="display text-2xl">
                About this building
              </h2>
              <p className="text-muted mt-4 max-w-2xl whitespace-pre-line">
                {property.description}
              </p>
            </section>
          )}

          {property.photos.length > 0 && (
            <section aria-labelledby="photos">
              <h2 id="photos" className="display mb-4 text-2xl">
                Gallery
              </h2>
              <Gallery photos={property.photos} />
            </section>
          )}

          {property.connectivity.length > 0 && (
            <section aria-labelledby="connectivity">
              <h2 id="connectivity" className="display text-2xl">
                Connectivity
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
                Nearby tenants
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
                Building facts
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
