/** Pure business rules. No I/O, so they are cheap to unit test. */

export type OfferingKind = "lease" | "sale";
export type OfferingStatus = "available" | "under_offer" | "closed" | "withdrawn";
export type DeliveryOutcome = "leased" | "sold" | "asset_managed" | "interiors";
export type Section = OfferingKind | "delivered";
export type AgreementState = "missing" | "valid" | "expired";

export const DELIVERY_OUTCOME_LABELS: Record<DeliveryOutcome, string> = {
  leased: "Leased",
  sold: "Sold",
  asset_managed: "Asset managed",
  interiors: "Interiors delivered",
};

export const OPEN_STATUSES = ["available", "under_offer"] as const satisfies OfferingStatus[];

export const isOpenStatus = (status: OfferingStatus) =>
  (OPEN_STATUSES as readonly OfferingStatus[]).includes(status);

/** `closed` is reachable only by recording a delivery, never by editing a status. */
const transitions: Record<OfferingStatus, readonly OfferingStatus[]> = {
  available: ["under_offer", "withdrawn"],
  under_offer: ["available", "withdrawn"],
  withdrawn: ["available"],
  closed: [],
};

export const nextStatuses = (from: OfferingStatus) => transitions[from];

export type ReadinessInput = {
  summary: string | null;
  photoCount: number;
  hasCover: boolean;
  hasCoordinates: boolean;
  openOfferings: number;
  openSaleOfferings: number;
  preLeased: boolean;
  publicDeliveries: number;
  agreement: AgreementState;
};

export type ReadinessItem = { key: string; label: string; done: boolean };

/** What a property needs before, and for as long as, it is public. */
export function publishReadiness(input: ReadinessInput): ReadinessItem[] {
  return [
    { key: "summary", label: "Short summary written", done: Boolean(input.summary?.trim()) },
    {
      key: "photos",
      label: "At least one photo, with a cover chosen",
      done: input.photoCount > 0 && input.hasCover,
    },
    {
      key: "coordinates",
      label: "Location coordinates (latitude and longitude) set",
      done: input.hasCoordinates,
    },
    {
      key: "offer",
      label: "An open lease or sale offering, or a public delivery",
      done: input.openOfferings > 0 || input.publicDeliveries > 0,
    },
    {
      key: "sale_preleased",
      label: "Marked pre-leased before a sale offering can publish",
      done: input.openSaleOfferings === 0 || input.preLeased,
    },
    {
      key: "basis",
      label: "Owned or MOU basis recorded by an admin, in date if anything is on offer",
      // A completed deal may still be showcased after the MOU that covered it has lapsed.
      done:
        input.agreement === "valid" || (input.agreement === "expired" && input.openOfferings === 0),
    },
  ];
}

export const missingForPublish = (input: ReadinessInput) =>
  publishReadiness(input).filter((item) => !item.done);

/** Gross yield (%) = (annual rent / asking price) * 100. Computed on read, never stored. */
export function calculateGrossYield(
  monthlyRent: number | null | undefined,
  askingPrice: number | null | undefined,
): number | null {
  if (
    typeof monthlyRent !== "number" ||
    typeof askingPrice !== "number" ||
    !Number.isFinite(monthlyRent) ||
    !Number.isFinite(askingPrice) ||
    monthlyRent <= 0 ||
    askingPrice <= 0
  ) {
    return null;
  }
  return Number((((monthlyRent * 12) / askingPrice) * 100).toFixed(2));
}

export const DELIVERY_CARD_TAGLINE = "Built to suit and leased";

export function shouldExposeInSection(input: {
  section: Section;
  isActive: boolean;
  preLeased: boolean;
  hasOpenOffering: boolean;
  hasPublicDelivery: boolean;
}): boolean {
  if (!input.isActive) return false;
  if (input.section === "delivered") return input.hasPublicDelivery;
  if (input.section === "sale" && !input.preLeased) return false;
  return input.hasOpenOffering;
}

export function buildDeliveryStory(
  outcomes: readonly DeliveryOutcome[],
  clientName?: string | null,
): string {
  const target = clientName?.trim();
  const has = (o: DeliveryOutcome) => outcomes.includes(o);
  if (has("leased") && has("sold")) {
    return target
      ? `Leased to ${target} and sold as a pre-leased asset.`
      : "Leased and sold as a pre-leased asset.";
  }
  if (has("interiors") && !has("leased") && !has("sold")) {
    return target
      ? `Interiors designed and built for ${target}.`
      : "Interiors designed and built for occupier.";
  }
  if (has("sold") && !has("leased")) {
    return target ? `Sold as a pre-leased asset for ${target}.` : "Sold as a pre-leased asset.";
  }
  if (has("asset_managed") && !has("leased")) {
    return target ? `Asset managed for ${target}.` : "Asset managed under mandate.";
  }
  return target ? `Leased to ${target}.` : "Leased and delivered.";
}
