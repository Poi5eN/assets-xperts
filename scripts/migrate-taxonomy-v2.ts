import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "../src/db/schema";

const { DATABASE_URL, DB_SCHEMA } = process.env;
if (!DATABASE_URL) throw new Error("DATABASE_URL is not set");

const sql = postgres(DATABASE_URL, {
  max: 1,
  prepare: false,
  onnotice: () => {},
  connection:
    DB_SCHEMA && DB_SCHEMA !== "public"
      ? { search_path: `${DB_SCHEMA}, public, extensions` }
      : undefined,
});

const db = drizzle(sql, { schema, casing: "snake_case" });

try {
  await db.transaction(async (tx) => {
    // 1. Rename "Office building" -> "Office"
    const officeOld = await tx.query.propertyTypes.findFirst({
      where: eq(schema.propertyTypes.name, "Office building"),
    });
    if (officeOld) {
      const officeTarget = await tx.query.propertyTypes.findFirst({
        where: eq(schema.propertyTypes.slug, "office"),
      });
      if (officeTarget && officeTarget.id !== officeOld.id) {
        await tx
          .update(schema.properties)
          .set({ propertyTypeId: officeTarget.id })
          .where(eq(schema.properties.propertyTypeId, officeOld.id));
        await tx.delete(schema.propertyTypes).where(eq(schema.propertyTypes.id, officeOld.id));
      } else {
        await tx
          .update(schema.propertyTypes)
          .set({ name: "Office", slug: "office" })
          .where(eq(schema.propertyTypes.id, officeOld.id));
      }
    }

    // 2. Fold "Mixed-use commercial" -> "Others"
    const mixedOld = await tx.query.propertyTypes.findFirst({
      where: eq(schema.propertyTypes.name, "Mixed-use commercial"),
    });
    let others = await tx.query.propertyTypes.findFirst({
      where: eq(schema.propertyTypes.slug, "others"),
    });
    if (!others) {
      if (mixedOld) {
        [others] = await tx
          .update(schema.propertyTypes)
          .set({ name: "Others", slug: "others", sortOrder: 3 })
          .where(eq(schema.propertyTypes.id, mixedOld.id))
          .returning();
      } else {
        [others] = await tx
          .insert(schema.propertyTypes)
          .values({ name: "Others", slug: "others", sortOrder: 3 })
          .returning();
      }
    } else if (mixedOld && mixedOld.id !== others.id) {
      await tx
        .update(schema.properties)
        .set({ propertyTypeId: others.id })
        .where(eq(schema.properties.propertyTypeId, mixedOld.id));
      await tx.delete(schema.propertyTypes).where(eq(schema.propertyTypes.id, mixedOld.id));
    }

    // 3. Ensure "Delhi" city exists in locations
    const delhi = await tx.query.locations.findFirst({
      where: eq(schema.locations.slug, "delhi"),
    });
    if (!delhi) {
      await tx.insert(schema.locations).values({
        name: "Delhi",
        slug: "delhi",
        kind: "city",
      });
    }
  });

  console.log("Slice 1 taxonomy migration complete.");
} finally {
  await sql.end();
}
