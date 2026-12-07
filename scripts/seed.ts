/**
 * Loads clearly labelled sample data (real commercial photography from local curated
 * Unsplash assets + demo listings/insights/FAQs) so the site can be reviewed before live
 * inventory is added. Never runs in production.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import sharp from "sharp";

import * as schema from "../src/db/schema";
import { ownerAgreements } from "../src/db/schema/private";
import { reindexPublicKnowledge } from "../src/modules/assistant/indexer-core";

const { DATABASE_URL, MEDIA_DIR = "./storage" } = process.env;
if (!DATABASE_URL) throw new Error("DATABASE_URL is not set");
if (process.env.NODE_ENV === "production") throw new Error("Demo data must not run in production.");

const PHOTO_DIR = path.resolve(process.cwd(), "public/images/commercial");

async function loadCommercialPhoto(filename: string): Promise<Buffer> {
  const filePath = path.join(PHOTO_DIR, filename);
  const raw = await readFile(filePath);
  return sharp(raw)
    .resize(2400, 1600, { fit: "cover", position: "attention" })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
}

const sql = postgres(DATABASE_URL, { max: 1, onnotice: () => {} });
const db = drizzle(sql, { schema, casing: "snake_case" });

try {
  const existingProperties = await db.select().from(schema.properties);

  if (existingProperties.length === 0) {
    await db.transaction(async (tx) => {
      const types = await tx
        .insert(schema.propertyTypes)
        .values(
          ["Office", "Retail", "Industrial and warehouse", "Others"].map((name, i) => ({
            name,
            slug: name.toLowerCase().replace(/[^a-z]+/g, "-"),
            sortOrder: i,
          })),
        )
        .onConflictDoNothing()
        .returning();
      const [gurugram, noida] = await tx
        .insert(schema.locations)
        .values([
          { name: "Gurugram", slug: "gurugram", kind: "city" },
          { name: "Noida", slug: "noida", kind: "city" },
          { name: "Delhi", slug: "delhi", kind: "city" },
        ])
        .returning();
      const markets = await tx
        .insert(schema.locations)
        .values([
          {
            name: "Golf Course Extension Road",
            slug: "golf-course-extension-road-gurugram",
            kind: "micro_market",
            parentId: gurugram!.id,
          },
          {
            name: "Udyog Vihar",
            slug: "udyog-vihar-gurugram",
            kind: "micro_market",
            parentId: gurugram!.id,
          },
          { name: "Sector 62", slug: "sector-62-noida", kind: "micro_market", parentId: noida!.id },
        ])
        .returning();
      await tx.insert(schema.attributeDefinitions).values([
        { key: "parking_spaces", label: "Parking spaces", dataType: "number", sortOrder: 1 },
        { key: "power_backup", label: "Power backup", dataType: "boolean", sortOrder: 2 },
        { key: "fit_out", label: "Fit-out", dataType: "text", sortOrder: 3 },
        {
          key: "floor_plate",
          label: "Typical floor plate",
          dataType: "number",
          unit: "sq ft",
          sortOrder: 4,
        },
      ]);

      type Demo = {
        name: string;
        market: number;
        type: number;
        floors: number;
        preLeased?: boolean;
        publicTenantSummary?: string;
        photos: [string, string, string];
        offers: {
          kind: "lease" | "sale";
          unit: string;
          area: number;
          price?: number;
          basis?: "per_sqft_month" | "total";
          show?: boolean;
        }[];
        delivered?: {
          outcome: "leased" | "sold" | "asset_managed" | "interiors";
          on: string;
          area: number;
          headline: string;
        };
      };

      const demos: Demo[] = [
        {
          name: "Sample Tower Alpha",
          market: 0,
          type: 0,
          floors: 12,
          photos: ["hero-tower.jpg", "lobby-glass.jpg", "office-interior-1.jpg"],
          offers: [
            {
              kind: "lease",
              unit: "4th floor",
              area: 7600,
              price: 95,
              basis: "per_sqft_month",
              show: true,
            },
            { kind: "lease", unit: "5th floor", area: 7600 },
          ],
        },
        {
          name: "Sample Courtyard Block",
          market: 1,
          type: 0,
          floors: 5,
          photos: ["campus-building.jpg", "office-interior-2.jpg", "meeting-room.jpg"],
          offers: [{ kind: "lease", unit: "Ground floor", area: 5200 }],
        },
        {
          name: "Sample Park 62",
          market: 2,
          type: 3,
          floors: 8,
          photos: ["lobby-glass.jpg", "workspace-design.jpg", "exec-lounge.jpg"],
          offers: [{ kind: "lease", unit: "2nd floor", area: 9000 }],
        },
        {
          name: "Sample Exchange House",
          market: 0,
          type: 3,
          floors: 7,
          preLeased: true,
          publicTenantSummary: "Pre-leased to an enterprise technology services occupier",
          photos: ["campus-building.jpg", "exec-lounge.jpg", "lobby-glass.jpg"],
          offers: [
            {
              kind: "sale",
              unit: "Entire building",
              area: 48000,
              price: 420000000,
              basis: "total",
              show: true,
            },
          ],
        },
        {
          name: "Sample Works Yard",
          market: 1,
          type: 2,
          floors: 2,
          preLeased: true,
          publicTenantSummary: "Pre-leased Grade-A urban logistics and distribution facility",
          photos: ["warehouse-park.jpg", "campus-building.jpg", "office-interior-1.jpg"],
          offers: [{ kind: "sale", unit: "Entire unit", area: 22000 }],
        },
        {
          name: "Sample Atrium",
          market: 2,
          type: 0,
          floors: 10,
          photos: ["office-interior-1.jpg", "hero-tower.jpg", "meeting-room.jpg"],
          offers: [],
          delivered: {
            outcome: "leased",
            on: "2026-03-14",
            area: 31000,
            headline: "Full-wing institutional lease executed with broker channel partners.",
          },
        },
        {
          name: "Sample Corner Arcade",
          market: 0,
          type: 1,
          floors: 3,
          photos: ["retail-facade.jpg", "lobby-glass.jpg", "exec-lounge.jpg"],
          offers: [],
          delivered: {
            outcome: "sold",
            on: "2025-11-02",
            area: 12500,
            headline:
              "Structured pre-leased high-street retail asset transferred to family office.",
          },
        },
        {
          name: "Sample Business Square",
          market: 1,
          type: 0,
          floors: 6,
          photos: ["hero-tower.jpg", "office-interior-2.jpg", "campus-building.jpg"],
          offers: [],
          delivered: {
            outcome: "asset_managed",
            on: "2026-07-18",
            area: 28000,
            headline:
              "Ongoing facility upgrade, CAM governance, and multi-tenant lease administration.",
          },
        },
        {
          name: "Sample Studio Floor",
          market: 2,
          type: 0,
          floors: 4,
          photos: ["workspace-design.jpg", "meeting-room.jpg", "exec-lounge.jpg"],
          offers: [],
          delivered: {
            outcome: "interiors",
            on: "2026-09-05",
            area: 9500,
            headline: "Turnkey design-and-build workspace fit-out completed in 9 weeks.",
          },
        },
      ];

      for (const [index, demo] of demos.entries()) {
        const [property] = await tx
          .insert(schema.properties)
          .values({
            name: demo.name,
            slug: demo.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            propertyTypeId: types[demo.type]!.id,
            locationId: markets[demo.market]!.id,
            summary:
              "Sample commercial mandate prepared for design and platform review. Replace with verified building specifications before launch.",
            description:
              "Direct commercial asset managed by Assets Xperts across leasing preparedness, MEP readiness, broker walk-throughs, and long-term occupier upkeep. Replace this sample narrative in /admin/properties.",
            totalAreaSqft:
              Math.max(...demo.offers.map((o) => o.area), demo.delivered?.area ?? 0) * 2,
            yearBuilt: 2016 + (index % 8),
            floors: demo.floors,
            attributes: {
              parking_spaces: 45 + index * 14,
              power_backup: true,
              fit_out: demo.delivered?.outcome === "interiors" ? "Plug and play" : "Warm shell",
            },
            publishStatus: "published",
            publishedAt: new Date(Date.UTC(2026, 10, 25 - index)),
            isFeatured: index === 0,
            preLeased: demo.preLeased ?? false,
            publicTenantSummary: demo.publicTenantSummary ?? null,
          })
          .returning();
        await tx.insert(ownerAgreements).values({ propertyId: property!.id, basis: "owned" });
        for (const offer of demo.offers) {
          await tx.insert(schema.offerings).values({
            propertyId: property!.id,
            kind: offer.kind,
            unitLabel: offer.unit,
            areaSqft: offer.area,
            priceAmount: offer.price,
            priceBasis: offer.basis,
            priceVisible: offer.show ?? false,
          });
        }
        if (demo.delivered) {
          await tx.insert(schema.deliveries).values({
            propertyId: property!.id,
            outcome: demo.delivered.outcome,
            completedOn: demo.delivered.on,
            areaSqft: demo.delivered.area,
            headline: demo.delivered.headline,
          });
        }
        for (const [variant, photoFile] of demo.photos.entries()) {
          const key = `properties/${property!.id}/demo-${variant}.jpg`;
          const target = path.join(MEDIA_DIR, key);
          await mkdir(path.dirname(target), { recursive: true });
          await writeFile(target, await loadCommercialPhoto(photoFile));
          await tx.insert(schema.propertyMedia).values({
            propertyId: property!.id,
            storageKey: key,
            alt: `Sample commercial property photo of ${demo.name}, view ${variant + 1}`,
            width: 2400,
            height: 1600,
            sortOrder: variant + 1,
            isCover: variant === 0,
          });
        }
      }
    });
    console.log("Demo properties loaded with commercial photography.");
  } else {
    // Refresh existing demo property media on disk with crisp commercial photos
    const fallbackCycle = [
      "hero-tower.jpg",
      "office-interior-1.jpg",
      "campus-building.jpg",
      "lobby-glass.jpg",
      "warehouse-park.jpg",
      "workspace-design.jpg",
      "retail-facade.jpg",
      "meeting-room.jpg",
      "exec-lounge.jpg",
    ];
    for (const [pIdx, prop] of existingProperties.entries()) {
      const media = await db
        .select()
        .from(schema.propertyMedia)
        .where(eq(schema.propertyMedia.propertyId, prop.id));
      for (const [mIdx, item] of media.entries()) {
        if (!item.storageKey.includes("/demo-")) continue;
        const file = fallbackCycle[(pIdx + mIdx) % fallbackCycle.length]!;
        const target = path.join(MEDIA_DIR, item.storageKey);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, await loadCommercialPhoto(file));
      }
    }
    console.log("Refreshed demo property photography.");
  }

  // Seed sample commercial real estate news briefs if none exist yet
  if ((await db.$count(schema.newsItems)) === 0) {
    const now = Date.now();
    await db.insert(schema.newsItems).values([
      {
        sourceName: "Sample Desk Brief",
        originalUrl: "https://example.com/ncr-grade-a-office-demand",
        headline: "Delhi NCR Grade-A office leasing holds steady across Gurugram corridors",
        sourcePublishedAt: new Date(now - 3 * 60 * 60 * 1000),
        summary:
          "Sample brief: Technology and global capability centres continue absorbing warm-shell floor plates along Golf Course Extension Road and NH-48.",
        status: "published",
        relevanceScore: 85,
        publishedAt: new Date(now - 2 * 60 * 60 * 1000),
      },
      {
        sourceName: "Sample Desk Brief",
        originalUrl: "https://example.com/pre-leased-commercial-yields",
        headline: "Institutional buyers favour pre-leased commercial floors with locked tenures",
        sourcePublishedAt: new Date(now - 6 * 60 * 60 * 1000),
        summary:
          "Sample brief: Family offices and private investors prioritise stabilized commercial assets carrying documented institutional covenants and active asset management.",
        status: "published",
        relevanceScore: 82,
        publishedAt: new Date(now - 5 * 60 * 60 * 1000),
      },
      {
        sourceName: "Sample Desk Brief",
        originalUrl: "https://example.com/noida-fit-out-turnaround",
        headline: "Mid-size occupiers seek integrated interiors alongside flexible floor leases",
        sourcePublishedAt: new Date(now - 10 * 60 * 60 * 1000),
        summary:
          "Sample brief: Growing enterprises in Noida and Gurugram prefer single-point asset managers delivering both space readiness and turnkey workspace build-outs.",
        status: "published",
        relevanceScore: 78,
        publishedAt: new Date(now - 9 * 60 * 60 * 1000),
      },
    ]);
    console.log("Sample insights briefs loaded.");
  }

  // Index public knowledge into pgvector for the AI assistant
  await reindexPublicKnowledge(db);
  console.log("Public knowledge reindexed into pgvector.");
} finally {
  await sql.end();
}
