import { describe, expect, it } from "vitest";

import { agreementInput } from "@/modules/agreements/validation";
import { hashPassword, verifyPassword } from "@/modules/auth/password";
import { can } from "@/modules/auth/policy";
import { AUDIENCES, enquiryInput, intentToAudience } from "@/modules/enquiries/validation";
import { mediaUrl } from "@/modules/media/url";
import { NEWSDATA_CRE_QUERY } from "@/modules/news/newsdata";
import { assertCanPublishRelationship } from "@/modules/relationships/service";
import {
  buildDeliveryStory,
  calculateGrossYield,
  missingForPublish,
  nextStatuses,
  shouldExposeInSection,
  type ReadinessInput,
} from "@/modules/listings/domain";
import {
  offeringInput,
  parseAttributes,
  parseSaleDealSummary,
  sectionFilters,
} from "@/modules/listings/validation";
import { formatInr, formatPrice, slugify, todayIso } from "@/modules/shared/format";

const ready: ReadinessInput = {
  summary: "Office floor near the metro",
  photoCount: 2,
  hasCover: true,
  hasCoordinates: true,
  openOfferings: 1,
  openSaleOfferings: 0,
  preLeased: false,
  publicDeliveries: 0,
  agreement: "valid",
};
const missing = (change: Partial<ReadinessInput>) =>
  missingForPublish({ ...ready, ...change }).map((item) => item.key);

describe("publish rules", () => {
  it("passes a complete listing", () => expect(missing({})).toEqual([]));

  it("needs a summary, a cover photo, coordinates, something to show and a recorded basis", () => {
    expect(
      missing({
        summary: "  ",
        hasCover: false,
        hasCoordinates: false,
        openOfferings: 0,
        agreement: "missing",
      }),
    ).toEqual(["summary", "photos", "coordinates", "offer", "basis"]);
  });

  it("refuses publishing without location coordinates", () => {
    expect(missing({ hasCoordinates: false })).toEqual(["coordinates"]);
  });

  it("calculates gross yield at asking price from monthly rent and price", () => {
    expect(calculateGrossYield(250_000, 50_000_000)).toBe(6);
    expect(calculateGrossYield(0, 50_000_000)).toBeNull();
    expect(calculateGrossYield(250_000, null)).toBeNull();
  });

  it("builds delivery story lines from outcomes and client name", () => {
    expect(buildDeliveryStory(["leased"], "Acme Corp")).toBe("Leased to Acme Corp.");
    expect(buildDeliveryStory(["leased", "sold"], "Acme Corp")).toBe(
      "Leased to Acme Corp and sold as a pre-leased asset.",
    );
    expect(buildDeliveryStory(["interiors"], "Barbeque Nation")).toBe(
      "Interiors designed and built for Barbeque Nation.",
    );
  });

  it("requires pre-leased status before a sale offering can publish", () => {
    expect(missing({ openSaleOfferings: 1, preLeased: false })).toEqual(["sale_preleased"]);
    expect(missing({ openSaleOfferings: 1, preLeased: true })).toEqual([]);
  });

  it("blocks offerings on an expired MOU but allows a delivered showcase", () => {
    expect(missing({ agreement: "expired" })).toEqual(["basis"]);
    expect(missing({ agreement: "expired", openOfferings: 0, publicDeliveries: 1 })).toEqual([]);
  });

  it("never lets a status edit close an offering", () => {
    expect(nextStatuses("available")).not.toContain("closed");
    expect(nextStatuses("under_offer")).not.toContain("closed");
    expect(nextStatuses("closed")).toEqual([]);
  });

  it("blocks non-pre-leased and inactive assets from public sale listings", () => {
    expect(
      shouldExposeInSection({
        section: "sale",
        isActive: true,
        preLeased: false,
        hasOpenOffering: true,
        hasPublicDelivery: true,
      }),
    ).toBe(false);
    expect(
      shouldExposeInSection({
        section: "lease",
        isActive: true,
        preLeased: false,
        hasOpenOffering: true,
        hasPublicDelivery: true,
      }),
    ).toBe(true);
    expect(
      shouldExposeInSection({
        section: "lease",
        isActive: false,
        preLeased: false,
        hasOpenOffering: true,
        hasPublicDelivery: false,
      }),
    ).toBe(false);
    expect(
      shouldExposeInSection({
        section: "sale",
        isActive: true,
        preLeased: true,
        hasOpenOffering: true,
        hasPublicDelivery: false,
      }),
    ).toBe(true);
  });

  it("parses commencement date and unit size note in sale deal summary without exposing ROI", () => {
    const fd = new FormData();
    fd.set("deal.commencementDate", "2024-06-01");
    fd.set("deal.commencementDatePublic", "on");
    fd.set("deal.unitSizesNote", "535 & 850 sq ft multiples");
    fd.set("deal.unitSizesPublic", "on");
    fd.set("deal.showRoi", "on");
    const parsed = parseSaleDealSummary(fd);
    expect(parsed).toMatchObject({
      commencementDate: "2024-06-01",
      commencementDatePublic: true,
      unitSizesNote: "535 & 850 sq ft multiples",
      unitSizesPublic: true,
    });
    expect(parsed?.showRoi).toBeUndefined();
  });
});

describe("validation", () => {
  const offering = { kind: "lease", unitLabel: "4th floor", areaSqft: "7600" };

  it("accepts an offering without a price", () => {
    expect(offeringInput.parse(offering)).toMatchObject({
      priceAmount: null,
      priceVisible: false,
    });
  });

  it("rejects a sale basis on a lease, and showing a missing price", () => {
    expect(
      offeringInput.safeParse({ ...offering, priceAmount: "100", priceBasis: "total" }).success,
    ).toBe(false);
    expect(offeringInput.safeParse({ ...offering, priceVisible: "on" }).success).toBe(false);
  });

  it("requires consent and one way to reply to an enquiry", () => {
    const base = { name: "A", audience: "broker", consent: "on" };
    expect(enquiryInput.safeParse({ ...base, phone: "+91 98765 43210" }).success).toBe(true);
    expect(enquiryInput.safeParse(base).success).toBe(false);
    expect(
      enquiryInput.safeParse({ ...base, phone: "98765 43210", consent: undefined }).success,
    ).toBe(false);
    expect(enquiryInput.safeParse({ ...base, phone: "call me" }).success).toBe(false);
  });

  it("requires owner and signing date for an MOU", () => {
    expect(agreementInput.safeParse({ basis: "mou" }).success).toBe(false);
    expect(agreementInput.safeParse({ basis: "owned" }).success).toBe(true);
  });

  it("ignores hostile query strings", () => {
    expect(
      sectionFilters.parse({ city: "'; drop table", minArea: "-4", page: "abc", type: ["a", "b"] }),
    ).toEqual({ type: "a" });
  });

  it("types attributes from their definitions and keeps retired values", () => {
    const form = new FormData();
    form.set("attr.parking", "12");
    form.set("attr.backup", "false");
    form.set("attr.unknown", "x");
    const result = parseAttributes(
      [
        { key: "parking", label: "Parking", dataType: "number", unit: null },
        { key: "backup", label: "Backup", dataType: "boolean", unit: null },
      ],
      form,
      { retired: "kept" },
    );
    expect(result).toEqual({ values: { retired: "kept", parking: 12, backup: false }, errors: {} });
  });
});

describe("formatting", () => {
  it("uses lakh and crore", () => {
    expect(formatInr(42_00_00_000)).toBe("₹42 Cr");
    expect(formatInr(2_50_000)).toBe("₹2.5 L");
    expect(formatPrice(95, "per_sqft_month")).toBe("₹95 per sq ft a month");
    expect(formatPrice(null, null)).toBe("Price on request");
  });

  it("makes URL-safe slugs", () =>
    expect(slugify("  Café Tower, Phase 2! ")).toBe("cafe-tower-phase-2"));

  it("dates in India time", () => {
    expect(todayIso(new Date("2026-11-26T20:00:00Z"))).toBe("2026-11-27");
  });
});

describe("security primitives", () => {
  it("hashes passwords with a unique salt", async () => {
    const [a, b] = await Promise.all([
      hashPassword("correct horse"),
      hashPassword("correct horse"),
    ]);
    expect(a).not.toBe(b);
    await expect(verifyPassword("correct horse", a)).resolves.toBe(true);
    await expect(verifyPassword("wrong horse", a)).resolves.toBe(false);
    await expect(verifyPassword("x", "garbage")).resolves.toBe(false);
  });

  it("keeps owner terms, users and deletion admin-only", () => {
    const editor = { role: "editor" as const };
    for (const permission of ["agreement:manage", "user:manage", "listing:delete"] as const) {
      expect(can(editor, permission)).toBe(false);
    }
    expect(can(editor, "listing:publish")).toBe(true);
  });

  it("maps enquiry intents and includes all 7 18-Dec stakeholder roles", () => {
    expect(AUDIENCES.map(([, label]) => label)).toEqual([
      "Buyer",
      "Seller",
      "Wanting to lease out property",
      "Looking for space on lease",
      "Channel partner",
      "Fit-out contractor",
      "Others",
    ]);
    expect(intentToAudience("have-building")).toBe("lease_out");
    expect(intentToAudience("want-to-buy")).toBe("investor");
    expect(intentToAudience("sell-asset")).toBe("owner");
    expect(intentToAudience("lease-out")).toBe("lease_out");
    expect(intentToAudience("broker")).toBe("broker");
    expect(intentToAudience("unknown")).toBeUndefined();
    expect(
      enquiryInput.safeParse({
        name: "Rohan",
        phone: "+91 98765 43210",
        audience: "investor",
        propertySlug: "iconic-corenthum-sector-62-noida",
        consent: "on",
      }).success,
    ).toBe(true);
  });

  it("refuses publishing a relationship without permission_confirmed", () => {
    expect(() =>
      assertCanPublishRelationship({ isPublished: true, permissionConfirmed: false }),
    ).toThrow(/permission/i);
    expect(() =>
      assertCanPublishRelationship({ isPublished: true, permissionConfirmed: true }),
    ).not.toThrow();
    expect(() =>
      assertCanPublishRelationship({ isPublished: false, permissionConfirmed: false }),
    ).not.toThrow();
  });

  it("keeps NewsData free-tier query <= 100 chars and resolves R2 mediaUrl", () => {
    expect(NEWSDATA_CRE_QUERY.length).toBeLessThanOrEqual(100);
    expect(mediaUrl("properties/abc/hero.jpg")).toBe("/media/properties/abc/hero.jpg");
    process.env.NEXT_PUBLIC_MEDIA_BASE_URL = "https://media.assetsxperts.in/";
    expect(mediaUrl("properties/abc/hero.jpg")).toBe(
      "https://media.assetsxperts.in/properties/abc/hero.jpg",
    );
    delete process.env.NEXT_PUBLIC_MEDIA_BASE_URL;
  });
});
