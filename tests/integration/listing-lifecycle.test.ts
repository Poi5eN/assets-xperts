/**
 * Runs against a real Postgres. Set TEST_DATABASE_URL to a disposable database: the
 * suite drops and recreates its schemas.
 */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { closeDb, type Database, getDb } from "@/db/client";
import { locations, propertyTypes, users } from "@/db/schema";
import { getAgreement, saveAgreement } from "@/modules/agreements/service";
import { hashPassword } from "@/modules/auth/password";
import type { Actor } from "@/modules/auth/policy";
import { findActor, signIn } from "@/modules/auth/service";
import { createEnquiry, listEnquiries } from "@/modules/enquiries/service";
import { getPublicProperty, listSection } from "@/modules/listings/public-queries";
import * as listings from "@/modules/listings/service";
import { offeringInput, propertyInput } from "@/modules/listings/validation";
import { addPhoto, findServableMedia, removePhoto } from "@/modules/media/service";
import { setUserActive } from "@/modules/users/service";

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Set TEST_DATABASE_URL to a disposable Postgres database.");

let db: Database;
let admin: Actor;
let editor: Actor;
let mediaDir: string;
let propertyId: string;
let slug: string;
let offeringId: string;

const photo = () =>
  sharp({ create: { width: 1600, height: 1000, channels: 3, background: "#123456" } })
    .png()
    .toBuffer();

beforeAll(async () => {
  mediaDir = await mkdtemp(path.join(tmpdir(), "ax-media-"));
  Object.assign(process.env, {
    DATABASE_URL: url,
    MEDIA_DIR: mediaDir,
    IP_HASH_SALT: "integration-test-salt",
  });
  db = getDb();
  await db.execute(sql`drop schema if exists public cascade`);
  await db.execute(sql`drop schema if exists private cascade`);
  await db.execute(sql`drop schema if exists drizzle cascade`);
  await db.execute(sql`create schema public`);
  await migrate(db, { migrationsFolder: "./drizzle" });

  const passwordHash = await hashPassword("integration-password");
  const [a, e] = await db
    .insert(users)
    .values([
      { email: "admin@example.test", name: "Admin", role: "admin", passwordHash },
      { email: "editor@example.test", name: "Editor", role: "editor", passwordHash },
    ])
    .returning();
  admin = a!;
  editor = e!;
});

afterAll(async () => {
  await closeDb();
  await rm(mediaDir, { recursive: true, force: true });
});

describe("a listing from draft to delivered", () => {
  it("creates unique slugs, also under concurrency", async () => {
    const [type] = await db
      .insert(propertyTypes)
      .values({ name: "Office", slug: "office" })
      .returning();
    const [city] = await db
      .insert(locations)
      .values({ name: "Gurugram", slug: "gurugram", kind: "city" })
      .returning();
    const input = propertyInput.parse({
      name: "Test Tower",
      propertyTypeId: type!.id,
      locationId: city!.id,
      summary: "A test building",
      addressLine: "1 Secret Road",
    });
    const created = await Promise.all([
      listings.createProperty(db, editor, input),
      listings.createProperty(db, editor, input),
    ]);
    expect(created.map((c) => c.slug).sort()).toEqual(["test-tower", "test-tower-2"]);
    ({ id: propertyId, slug } = created[0]!);
  });

  it("refuses to publish until every rule is met", async () => {
    await expect(listings.setPublishStatus(db, editor, propertyId, "published")).rejects.toThrow(
      /Missing/,
    );
    offeringId = await listings.saveOffering(
      db,
      editor,
      propertyId,
      offeringInput.parse({
        kind: "lease",
        unitLabel: "Floor 1",
        areaSqft: 5000,
        priceAmount: 99,
        priceBasis: "per_sqft_month",
      }),
    );
    await addPhoto(db, editor, propertyId, await photo(), "Front");
    await expect(listings.setPublishStatus(db, editor, propertyId, "published")).rejects.toThrow(
      /basis/i,
    );
    await saveAgreement(db, admin, propertyId, {
      basis: "mou",
      ownerName: "Confidential Owner",
      ownerContact: null,
      agreedOwnerAmount: 12345678,
      signedOn: "2026-01-01",
      expiresOn: "2099-01-01",
      notes: null,
    });
    await listings.setPublishStatus(db, editor, propertyId, "published");
    expect((await listSection(db, "lease")).total).toBe(1);
  });

  it("never exposes hidden prices, hidden addresses or owner terms", async () => {
    const property = await getPublicProperty(db, slug);
    expect(property!.offerings[0]!.priceLabel).toBe("Price on request");
    expect(property!.address).toBeNull();
    const everything = JSON.stringify([property, await listSection(db, "lease")]);
    for (const secret of ["Confidential Owner", "12345678", "Secret Road", '"99']) {
      expect(everything).not.toContain(secret);
    }
  });

  it("keeps owner terms from editors", async () => {
    await expect(getAgreement(db, editor, propertyId)).rejects.toThrow(/admin/i);
  });

  it("filters by city and area", async () => {
    expect((await listSection(db, "lease", { city: "gurugram", minArea: 5000 })).total).toBe(1);
    expect((await listSection(db, "lease", { minArea: 5001 })).total).toBe(0);
    expect((await listSection(db, "lease", { city: "noida" })).total).toBe(0);
    expect((await listSection(db, "sale")).total).toBe(0);
  });

  it("hides open offerings once the MOU has expired", async () => {
    const terms = (await getAgreement(db, admin, propertyId))!;
    await saveAgreement(db, admin, propertyId, { ...terms, expiresOn: "2026-02-01" });
    expect((await listSection(db, "lease")).total).toBe(0);
    expect(await getPublicProperty(db, slug)).toBeNull();
    await saveAgreement(db, admin, propertyId, { ...terms, expiresOn: "2099-01-01" });
  });

  it("will not let an edit break a live listing", async () => {
    await expect(
      listings.setOfferingStatus(db, editor, propertyId, offeringId, "withdrawn"),
    ).rejects.toThrow(/Unpublish/);
    const media = await db.query.propertyMedia.findFirst();
    await expect(removePhoto(db, editor, propertyId, media!.id)).rejects.toThrow(/Unpublish/);
  });

  it("rejects a stale edit", async () => {
    const current = await db.query.properties.findFirst({
      where: (t, { eq }) => eq(t.id, propertyId),
    });
    const input = propertyInput.parse({ ...stripNulls(current!), summary: "Updated" });
    await listings.updateProperty(db, editor, propertyId, current!.version, input, {});
    await expect(
      listings.updateProperty(db, editor, propertyId, current!.version, input, {}),
    ).rejects.toThrow(/Someone else/);
  });

  it("moves a completed offering to Delivered exactly once", async () => {
    const delivery = {
      outcome: "leased" as const,
      completedOn: "2026-06-01",
      areaSqft: 5000,
      headline: null,
      isPublic: true,
    };
    const results = await Promise.allSettled([
      listings.recordDelivery(db, editor, propertyId, delivery, offeringId),
      listings.recordDelivery(db, editor, propertyId, delivery, offeringId),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual(["fulfilled", "rejected"]);
    expect((await listSection(db, "lease")).total).toBe(0);
    expect((await listSection(db, "delivered")).total).toBe(1);
  });

  it("serves photos publicly only while published", async () => {
    const media = (await db.query.propertyMedia.findFirst())!;
    expect((await findServableMedia(db, media.storageKey))?.status).toBe("published");
    await listings.setPublishStatus(db, editor, propertyId, "draft");
    expect((await findServableMedia(db, media.storageKey))?.status).toBe("draft");
    expect(await getPublicProperty(db, slug)).toBeNull();
  });

  it("protects listings with history from deletion", async () => {
    await expect(listings.deleteDraftProperty(db, admin, propertyId)).rejects.toThrow(/Archive/);
  });
});

describe("enquiries", () => {
  const enquiry = {
    name: "Broker",
    phone: "9876543210",
    email: null,
    company: null,
    audience: "broker" as const,
    message: null,
    consent: true,
    propertySlug: "test-tower",
    offeringId: null,
  };

  it("does not link to an unpublished property, and rate limits by visitor", async () => {
    for (let i = 0; i < 5; i += 1) await createEnquiry(db, enquiry, "203.0.113.7");
    await expect(createEnquiry(db, enquiry, "203.0.113.7")).rejects.toThrow(/several/);
    const { rows, total } = await listEnquiries(db, editor, {});
    expect(total).toBe(5);
    expect(rows[0]!.propertyId).toBeNull();
  });
});

describe("accounts", () => {
  it("signs in, then loses the session on deactivation", async () => {
    const credentials = { email: "EDITOR@example.test", ip: "198.51.100.1" };
    await expect(signIn(db, { ...credentials, password: "nope" })).rejects.toThrow(/incorrect/);
    const { token } = await signIn(db, { ...credentials, password: "integration-password" });
    expect((await findActor(db, token))?.id).toBe(editor.id);
    await setUserActive(db, admin, editor.id, false);
    expect(await findActor(db, token)).toBeNull();
  });

  it("keeps at least the acting admin active", async () => {
    await expect(setUserActive(db, admin, admin.id, false)).rejects.toThrow(/own account/);
  });

  it("locks out repeated guessing", async () => {
    const attempt = () =>
      signIn(db, { email: "admin@example.test", password: "wrong", ip: "198.51.100.2" });
    for (let i = 0; i < 8; i += 1) await expect(attempt()).rejects.toThrow(/incorrect/);
    await expect(attempt()).rejects.toThrow(/Too many/);
  });
});

/** Turns a stored row back into form-like input, where empty means omitted. */
function stripNulls(row: object) {
  return Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null));
}
