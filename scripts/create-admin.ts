/**
 * Creates the first admin. Reads ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD from the
 * environment so the password never appears in shell history or in the repository.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { users } from "../src/db/schema/auth";
import { hashPassword, PASSWORD_MIN_LENGTH } from "../src/modules/auth/password";

const { DATABASE_URL, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, DB_SCHEMA } = process.env;
if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  throw new Error("Set DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD (see .env.example).");
}
if (ADMIN_PASSWORD.length < PASSWORD_MIN_LENGTH) {
  throw new Error(`ADMIN_PASSWORD needs at least ${PASSWORD_MIN_LENGTH} characters.`);
}

const sql = postgres(DATABASE_URL, {
  max: 1,
  connection:
    DB_SCHEMA && DB_SCHEMA !== "public"
      ? { search_path: `${DB_SCHEMA}, public, extensions` }
      : undefined,
});
try {
  const created = await drizzle(sql, { casing: "snake_case" })
    .insert(users)
    .values({
      name: ADMIN_NAME || "Administrator",
      email: ADMIN_EMAIL.trim().toLowerCase(),
      passwordHash: await hashPassword(ADMIN_PASSWORD),
      role: "admin",
    })
    .onConflictDoNothing()
    .returning({ id: users.id });
  console.log(created.length ? "Admin created." : "That email already exists; nothing changed.");
} finally {
  await sql.end();
}
