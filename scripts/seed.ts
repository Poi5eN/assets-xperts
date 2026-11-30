/**
 * Loads clearly fictional demo content so the interface can be reviewed before real data
 * arrives. Images are generated illustrations, not photographs of real buildings.
 * Safe to re-run: it does nothing once any property exists.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import sharp from "sharp";

import * as schema from "../src/db/schema";
import { ownerAgreements } from "../src/db/schema/private";

const { DATABASE_URL, MEDIA_DIR = "./storage" } = process.env;
if (!DATABASE_URL) throw new Error("DATABASE_URL is not set");
if (process.env.NODE_ENV === "production") throw new Error("Demo data must not run in production.");

/** Deterministic pseudo-random numbers, so every machine gets the same pictures. */
function random(seed: number) {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
}

function illustration(seed: number, variant: number): string {
  const next = random(seed * 97 + variant * 13 + 1);
  const skies = [
    ["#0b2a3f", "#d98a5b"],
    ["#06222a", "#4f9c98"],
    ["#1b2442", "#c27c8e"],
    ["#0f3b4a", "#e3b778"],
  ];
  const [top, bottom] = skies[(seed + variant) % skies.length]!;
  const W = 2400;
  const H = 1600;
  const parts: string[] = [];
  for (let i = 0; i < 9; i += 1) {
    const w = 180 + next() * 260;
    const h = 250 + next() * 520;
    parts.push(
      `<rect x="${i * 290 - 80}" y="${H - 160 - h}" width="${w}" height="${h}" fill="#102f36" opacity="0.55"/>`,
    );
  }
  const width = 900 + next() * 500;
  const height = 900 + next() * 380;
  const x = (W - width) / 2 + (variant - 1) * 160;
  const y = H - 150 - height;
  parts.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#0a2025"/>`);
  parts.push(
    `<rect x="${x + width * 0.62}" y="${y - 90}" width="${width * 0.28}" height="90" fill="#0d2a30"/>`,
  );
  const columns = 8 + Math.floor(next() * 6);
  const rows = 10 + Math.floor(next() * 6);
  const cw = (width - 60) / columns;
  const rh = (height - 80) / rows;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < columns; c += 1) {
      const lit = next();
      const fill = lit > 0.74 ? "#f4b860" : lit > 0.6 ? "#ffe1ad" : "#1d4a52";
      parts.push(
        `<rect x="${x + 36 + c * cw}" y="${y + 36 + r * rh}" width="${cw - 12}" height="${rh - 22}" fill="${fill}" opacity="${lit > 0.6 ? 0.92 : 0.75}"/>`,
      );
    }
    parts.push(
      `<rect x="${x - 14}" y="${y + 24 + (r + 1) * rh}" width="${width + 28}" height="6" fill="#17383f"/>`,
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/>
    </linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#s)"/>
    ${parts.join("")}
    <rect y="${H - 150}" width="${W}" height="150" fill="#06161a"/>
  </svg>`;
}

const sql = postgres(DATABASE_URL, { max: 1, onnotice: () => {} });
const db = drizzle(sql, { schema, casing: "snake_case" });

try {
  if (await db.$count(schema.properties)) {
    console.log("Properties already exist; nothing seeded.");
  } else {
    await db.transaction(async (tx) => {
      const types = await tx
        .insert(schema.propertyTypes)
        .values(
          ["Office building", "Retail", "Industrial and warehouse", "Mixed-use commercial"].map(
            (name, i) => ({
              name,
              slug: name.toLowerCase().replace(/[^a-z]+/g, "-"),
              sortOrder: i,
            }),
          ),
        )
        .onConflictDoNothing()
        .returning();
      const [gurugram, noida] = await tx
        .insert(schema.locations)
        .values([
          { name: "Gurugram", slug: "gurugram", kind: "city" },
          { name: "Noida", slug: "noida", kind: "city" },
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
        offers: {
          kind: "lease" | "sale";
          unit: string;
          area: number;
          price?: number;
          basis?: "per_sqft_month" | "total";
          show?: boolean;
        }[];
        delivered?: { outcome: "leased" | "sold"; on: string; area: number };
      };
      const demos: Demo[] = [
        {
          name: "Sample Tower Alpha",
          market: 0,
          type: 0,
          floors: 12,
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
          offers: [{ kind: "lease", unit: "Ground floor", area: 5200 }],
        },
        {
          name: "Sample Park 62",
          market: 2,
          type: 3,
          floors: 8,
          offers: [{ kind: "lease", unit: "2nd floor", area: 9000 }],
        },
        {
          name: "Sample Exchange House",
          market: 0,
          type: 3,
          floors: 7,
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
          offers: [{ kind: "sale", unit: "Entire unit", area: 22000 }],
        },
        {
          name: "Sample Atrium",
          market: 2,
          type: 0,
          floors: 10,
          offers: [],
          delivered: { outcome: "leased", on: "2026-03-14", area: 31000 },
        },
        {
          name: "Sample Corner Arcade",
          market: 0,
          type: 1,
          floors: 3,
          offers: [],
          delivered: { outcome: "sold", on: "2025-11-02", area: 12500 },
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
            summary: "Demonstration listing with invented details, for design review only.",
            description:
              "Replace this with the real description: access and frontage, floor efficiency, building services, current fit-out and what has recently been improved.",
            totalAreaSqft:
              Math.max(...demo.offers.map((o) => o.area), demo.delivered?.area ?? 0) * 2,
            yearBuilt: 2012 + index,
            floors: demo.floors,
            attributes: {
              parking_spaces: 40 + index * 12,
              power_backup: true,
              fit_out: "Warm shell",
            },
            publishStatus: "published",
            publishedAt: new Date(Date.UTC(2026, 9, 20 - index)),
            isFeatured: index === 0,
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
            headline: "Invented example of completed work.",
          });
        }
        for (let variant = 0; variant < 3; variant += 1) {
          const key = `properties/${property!.id}/demo-${variant}.jpg`;
          const target = path.join(MEDIA_DIR, key);
          await mkdir(path.dirname(target), { recursive: true });
          await writeFile(
            target,
            await sharp(Buffer.from(illustration(index + 1, variant)))
              .jpeg({ quality: 86 })
              .toBuffer(),
          );
          await tx.insert(schema.propertyMedia).values({
            propertyId: property!.id,
            storageKey: key,
            alt: `Illustration of ${demo.name}, view ${variant + 1} (not a photograph)`,
            width: 2400,
            height: 1600,
            sortOrder: variant + 1,
            isCover: variant === 0,
          });
        }
      }
    });
    console.log("Demo data loaded.");
  }
} finally {
  await sql.end();
}
