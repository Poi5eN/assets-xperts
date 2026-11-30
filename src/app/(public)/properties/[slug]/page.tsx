import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { EnquiryForm } from "@/components/property/enquiry-form";
import { Gallery } from "@/components/property/gallery";
import { SiteHeader } from "@/components/site/header";
import { sections } from "@/lib/site";
import { propertyBySlug } from "@/modules/listings/page-data";
import { formatAreaRange, formatMonth, formatSqft, todayIso } from "@/modules/shared/format";

type Props = PageProps<"/properties/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const property = await propertyBySlug((await params).slug);
  if (!property) return { title: "Property not found" };
  const cover = property.photos[0];
  return {
    title: `${property.name}, ${property.place}`,
    description: property.summary,
    alternates: { canonical: `/properties/${property.slug}` },
    openGraph: cover ? { images: [{ url: cover.src, alt: cover.alt }] } : undefined,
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

  return (
    <>
      <SiteHeader overlay />
      <main id="main">
        <section className="bg-ink relative flex min-h-[78dvh] items-end text-white">
          {cover && (
            <Image
              src={cover.src}
              alt={cover.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
              className="object-cover"
            />
          )}
          <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-black/30" />
          <div className="shell rise relative pt-40 pb-10">
            <Link
              href={sections[section].href}
              className="text-lamp text-sm font-semibold hover:underline"
            >
              {sections[section].title}
            </Link>
            <h1 className="display mt-3 max-w-4xl text-4xl sm:text-6xl lg:text-7xl">
              {property.name}
            </h1>
            <p className="mt-3 text-lg text-white/85">
              {property.address ? `${property.address}, ` : ""}
              {property.place}
            </p>
          </div>
        </section>

        {/* The facts a broker needs, before any prose. */}
        <dl className="bg-deep text-white">
          <div className="shell grid grid-cols-2 gap-x-6 gap-y-5 py-6 md:grid-cols-4">
            {facts.map(([label, value]) => (
              <div key={label} className="border-lamp border-l-2 pl-4">
                <dt className="text-xs text-white/65">{label}</dt>
                <dd className="display mt-1 text-lg tabular-nums sm:text-xl">{value}</dd>
              </div>
            ))}
          </div>
        </dl>

        <div className="shell grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex flex-col gap-14">
            {open.length > 0 && (
              <section aria-labelledby="on-offer">
                <h2 id="on-offer" className="display text-2xl">
                  On offer
                </h2>
                <ul className="border-line mt-4 border-t">
                  {open.map((offering) => (
                    <li
                      key={offering.id}
                      className="border-line grid gap-x-4 gap-y-1 border-b py-4 sm:grid-cols-[1.4fr_1fr_1fr]"
                    >
                      <div>
                        <p className="font-semibold">{offering.unitLabel}</p>
                        <p className="text-muted text-sm">
                          For {offering.kind}
                          {offering.status === "under_offer" ? " · Under offer" : ""}
                        </p>
                      </div>
                      <div>
                        <p className="tabular-nums">{formatSqft(offering.areaSqft)}</p>
                        <p className="text-muted text-sm">{available(offering.availableFrom)}</p>
                      </div>
                      <p className="font-medium sm:text-right">{offering.priceLabel}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {(property.summary || property.description) && (
              <section aria-labelledby="about">
                <h2 id="about" className="display text-2xl">
                  About the property
                </h2>
                {property.summary && <p className="mt-4 max-w-2xl text-lg">{property.summary}</p>}
                {property.description && (
                  <p className="text-muted mt-4 max-w-2xl whitespace-pre-line">
                    {property.description}
                  </p>
                )}
              </section>
            )}

            {property.photos.length > 0 && (
              <section aria-labelledby="photos">
                <h2 id="photos" className="display mb-4 text-2xl">
                  Photos
                </h2>
                <Gallery photos={property.photos} />
              </section>
            )}

            {details.length > 0 && (
              <section aria-labelledby="specifications">
                <h2 id="specifications" className="display text-2xl">
                  Specifications
                </h2>
                <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
                  {details.map(([label, value]) => (
                    <div
                      key={label}
                      className="border-line flex justify-between gap-4 border-b py-3"
                    >
                      <dt className="text-muted">{label}</dt>
                      <dd className="text-right font-medium">{value}</dd>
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
                    <li key={delivery.id} className="border-teal bg-mist border-l-4 p-4">
                      <p className="font-semibold">
                        {formatSqft(delivery.areaSqft)} {delivery.outcome},{" "}
                        {formatMonth(delivery.completedOn)}
                      </p>
                      {delivery.headline && <p className="text-muted">{delivery.headline}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {property.coordinates && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${property.coordinates.latitude},${property.coordinates.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-quiet self-start"
              >
                Open in Google Maps
              </a>
            )}
          </div>

          <aside id="enquire" className="lg:sticky lg:top-6 lg:self-start">
            <div className="panel">
              <h2 className="display text-xl">Enquire about this property</h2>
              <div className="mt-4">
                <EnquiryForm
                  propertySlug={property.slug}
                  offerings={open.map((o) => [o.id, `${o.unitLabel} (${o.kind})`] as const)}
                />
              </div>
            </div>
          </aside>
        </div>

        <a
          href="#enquire"
          className="btn btn-primary fixed inset-x-4 bottom-4 z-30 shadow-lg lg:hidden"
        >
          Enquire
        </a>
      </main>
    </>
  );
}
