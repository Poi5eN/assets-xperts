import { CompactLocationTrigger } from "@/components/property/compact-location-trigger";
import { FloorPlanSlot } from "@/components/property/floor-plan-slot";
import { HeroMosaicGallery } from "@/components/property/hero-mosaic-gallery";
import { PriceRequestForm } from "@/components/property/price-request-form";
import { CheckCircleIcon } from "@/components/ui/icons";
import { propertyCopy } from "@/content/pages";
import type { PublicProperty } from "@/modules/listings/public-queries";
import { formatDate, formatInr, formatMonth, formatSqft } from "@/modules/shared/format";

export type DetailMode = "lease" | "preleased";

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

function normalizeAddress(address: string | null, place: string): string {
  if (!address) return place;
  const lowerAddr = address.toLowerCase();
  const cityPart = place.split(",").pop()?.trim().toLowerCase() ?? "";
  return cityPart && lowerAddr.includes(cityPart) ? address : `${address}, ${place}`;
}

export function PropertyDetailView({
  property,
  mode,
  offeringId,
  phone,
  waHref,
}: {
  property: PublicProperty;
  mode: DetailMode;
  offeringId?: string;
  phone?: string;
  waHref: string | null;
  showMissingFields?: boolean;
}) {
  const isPreLeased = mode === "preleased";
  const primaryOffering = property.offerings[0];
  const deal = property.saleDeal;

  const missingLabel = "—";
  const addressLabel = normalizeAddress(property.address, property.place);
  const overview = conciseOverview(property.summary, property.description);

  const floorDisplay =
    property.floorLabel ||
    primaryOffering?.floorLabel ||
    (property.floors ? `${property.floors} floors` : missingLabel);

  const builtUpDisplay = property.builtUpSqft ? formatSqft(property.builtUpSqft) : missingLabel;
  const carpetDisplay = property.carpetAreaSqft
    ? formatSqft(property.carpetAreaSqft)
    : missingLabel;

  const totalLeasedDisplay = property.totalLeasedAreaSqft
    ? formatSqft(property.totalLeasedAreaSqft)
    : missingLabel;
  const areaOnOfferDisplay = primaryOffering?.areaSqft
    ? formatSqft(primaryOffering.areaSqft)
    : property.totalAreaSqft
      ? formatSqft(property.totalAreaSqft)
      : missingLabel;

  const leaseTerms = [
    {
      label: "Monthly rent",
      value: deal?.monthlyRentNote
        ? deal.monthlyRentNote
        : deal?.monthlyRent
          ? formatInr(deal.monthlyRent)
          : missingLabel,
    },
    {
      label: "Lease period",
      value: deal?.leaseTenureYears ? `${deal.leaseTenureYears} years` : missingLabel,
    },
    {
      label: "Lock-in period",
      value: deal?.lockInYears ? `${deal.lockInYears} years` : missingLabel,
    },
    {
      label: "Security deposit",
      value: deal?.securityDeposit || missingLabel,
    },
    {
      label: "Rent escalation",
      value: deal?.escalation || missingLabel,
    },
    {
      label: "Commencement date",
      value: deal?.commencementDate
        ? /^\d{4}-\d{2}$/.test(deal.commencementDate.trim())
          ? formatMonth(deal.commencementDate)
          : formatDate(new Date(deal.commencementDate))
        : missingLabel,
    },
  ];

  const tenantName = deal?.tenantName || property.publicTenantSummary;
  const tenantBrief = deal?.tenantBrief || (deal?.tenantName ? property.publicTenantSummary : null);

  return (
    <main id="main" className="min-w-0">
      {/* 1. Top Split: Building Context + Map (Left) & 4-Photo Gallery (Right) */}
      <section className="bg-sand border-line border-b py-5 lg:py-7">
        <div className="shell grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-3.5 lg:col-span-5">
            <div>
              <h1 className="display text-3xl sm:text-4xl lg:text-[2.5rem]">{property.name}</h1>
              {overview && <p className="text-muted mt-1.5 text-sm leading-snug">{overview}</p>}
            </div>

            <CompactLocationTrigger
              addressLabel={addressLabel}
              coordinates={property.coordinates}
              approximate={property.approximateLocation}
            />

            {/* Key Facts Block: Floor + grouped Area (Built-up & Carpet) */}
            <div className="border-line bg-paper grid grid-cols-1 gap-3 rounded-xl border p-3.5 text-xs sm:grid-cols-12 sm:text-sm">
              <dl className="border-line min-w-0 border-b pb-2.5 sm:col-span-4 sm:border-b-0 sm:pb-0">
                <dt className="text-muted text-[11px] font-medium">Floor</dt>
                <dd className="text-ink mt-1 font-semibold break-words">{floorDisplay}</dd>
              </dl>
              <div className="min-w-0 sm:col-span-8 sm:border-l sm:border-line sm:pl-4">
                <p className="text-muted text-[11px] font-medium">Area</p>
                <dl className="mt-1 grid grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <dt className="text-muted text-[11px]">Built-up</dt>
                    <dd className="text-ink font-semibold tabular-nums">{builtUpDisplay}</dd>
                  </div>
                  <div className="border-line min-w-0 border-l pl-3">
                    <dt className="text-muted text-[11px]">Carpet</dt>
                    <dd className="text-ink font-semibold tabular-nums">{carpetDisplay}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Tenant + 1-line description (Pre-leased Sale ONLY) */}
            {isPreLeased && (
              <div className="border-line bg-paper rounded-xl border p-3.5">
                <p className="text-muted text-[11px] font-medium">Tenant</p>
                <p className="text-ink mt-0.5 text-sm font-semibold">
                  {tenantName || missingLabel}
                </p>
                {tenantBrief && (
                  <p className="text-muted mt-1 text-xs leading-relaxed">{tenantBrief}</p>
                )}
              </div>
            )}

            {/* Nearby corporates & tenants */}
            {property.nearbyTenants.length > 0 && (
              <div>
                <p className="text-muted text-xs font-medium">Nearby occupants &amp; tenants</p>
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {property.nearbyTenants.map((tenant) => (
                    <li
                      key={tenant}
                      className="border-line bg-paper text-ink rounded-md border px-2.5 py-0.5 text-xs font-medium"
                    >
                      {tenant}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a href="#price-request" className="btn btn-primary">
                {propertyCopy.priceOnRequest}
              </a>
              {phone && (
                <a href={`tel:${phone.replace(/\s+/g, "")}`} className="btn btn-quiet">
                  Call
                </a>
              )}
              {waHref && (
                <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-quiet">
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <HeroMosaicGallery photos={property.photos} propertyName={property.name} />
          </div>
        </div>
      </section>

      {/* 2. Dark Band A: Building Features (+ Leased Area / Area on Offer for Pre-Leased) */}
      <section className="bg-ink border-b border-white/10 text-white" aria-labelledby="features-h">
        <div className="shell py-5 lg:py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-10">
            <h2 id="features-h" className="display shrink-0 text-base font-semibold lg:w-32">
              Features
            </h2>

            <div className="flex-1 space-y-4">
              {isPreLeased && (
                <dl className="grid gap-3 border-b border-white/15 pb-4 sm:grid-cols-3">
                  <div className="border-teal border-l-2 pl-3">
                    <dt className="text-xs text-white/65">Total leased area</dt>
                    <dd className="mt-0.5 text-sm font-semibold tabular-nums">
                      {totalLeasedDisplay}
                    </dd>
                  </div>
                  <div className="border-teal border-l-2 pl-3">
                    <dt className="text-xs text-white/65">Area on offer</dt>
                    <dd className="mt-0.5 text-sm font-semibold tabular-nums">
                      {areaOnOfferDisplay}
                    </dd>
                  </div>
                  {deal?.unitSizesNote && (
                    <div className="border-teal border-l-2 pl-3">
                      <dt className="text-xs text-white/65">Unit options</dt>
                      <dd className="mt-0.5 text-sm font-semibold">{deal.unitSizesNote}</dd>
                    </div>
                  )}
                </dl>
              )}

              {property.features.length > 0 ? (
                <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {property.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs leading-snug text-white/90 sm:text-sm"
                    >
                      <CheckCircleIcon className="text-teal mt-0.5 size-4 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-white/65">{missingLabel}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Dark Band B: Lease Terms (Pre-Leased Sale ONLY — no ROI, no ratio, no workstations) */}
      {isPreLeased && (
        <section
          className="bg-ink/95 border-b border-white/10 text-white"
          aria-labelledby="lease-terms-h"
        >
          <div className="shell py-5 lg:py-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-10">
              <h2 id="lease-terms-h" className="display shrink-0 text-base font-semibold lg:w-32">
                Lease terms
              </h2>
              <dl className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {leaseTerms.map((term) => (
                  <div key={term.label} className="border-teal/80 border-l-2 pl-3">
                    <dt className="text-[11px] font-medium text-white/65">{term.label}</dt>
                    <dd
                      className={`mt-0.5 text-xs font-semibold tabular-nums sm:text-sm ${
                        term.value === missingLabel || term.value === "—"
                          ? "text-white/55"
                          : "text-white"
                      }`}
                    >
                      {term.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      )}

      {/* 4. Floor Plan + Unified Price-on-Request Form */}
      <section className="shell py-8 lg:py-10">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            <FloorPlanSlot
              propertyName={property.name}
              floorLabel={property.floorLabel}
              src={property.floorPlanUrl}
            />
          </div>

          <aside id="price-request" className="min-w-0 lg:col-span-6">
            <div className="panel bg-sand flex h-full flex-col justify-between p-5 sm:p-6">
              <div>
                {isPreLeased && (
                  <div className="border-line bg-paper mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-2.5">
                    <span className="text-muted text-xs font-medium">Price / Consideration</span>
                    <span className="text-teal text-sm font-semibold">
                      To be discussed (On call)
                    </span>
                  </div>
                )}
                <h2 className="display text-lg font-semibold sm:text-xl">
                  {propertyCopy.priceOnRequest}
                </h2>
                <p className="text-muted mt-0.5 text-xs">
                  {propertyCopy.enquiryTitle(property.name)} Speak directly with the Assets Xperts
                  desk.
                </p>
              </div>

              <div className="mt-4 flex flex-1 flex-col">
                <PriceRequestForm
                  propertySlug={property.slug}
                  propertyName={property.name}
                  offeringId={offeringId}
                />
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
