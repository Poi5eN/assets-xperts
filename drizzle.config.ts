import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/*.ts",
  out: "./drizzle",
  casing: "snake_case",
  schemaFilter: ["public", "private"],
  dbCredentials: { url: process.env.DATABASE_URL ?? "postgres://localhost:5432/assets_xperts" },
});
