import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/env";

import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
/** Accepted by queries that must work both inside and outside a transaction. */
export type Executor = Database | Transaction;

const globalForDb = globalThis as unknown as {
  axDb?: { db: Database; sql: postgres.Sql; lastUsedAt: number };
};

function connect() {
  const { DATABASE_URL, DB_SCHEMA } = env();
  const isVercel = Boolean(process.env.VERCEL);
  const isPooler = DATABASE_URL.includes(":6543") || isVercel;
  const sql = postgres(DATABASE_URL, {
    max: isVercel ? 5 : 10,
    idle_timeout: 20,
    max_lifetime: 60 * 5,
    connect_timeout: 10,
    fetch_types: false,
    prepare: isPooler ? false : true,
    onnotice: () => {},
    connection:
      DB_SCHEMA && DB_SCHEMA !== "public"
        ? { search_path: `${DB_SCHEMA}, public, extensions` }
        : undefined,
  });
  return { sql, db: drizzle(sql, { schema, casing: "snake_case" }), lastUsedAt: Date.now() };
}

/**
 * One pool per process; discards connections that sat idle across a serverless freeze
 * so half-open TLS sockets never hang until the platform timeout.
 */
export function getDb(): Database {
  const now = Date.now();
  if (process.env.VERCEL && globalForDb.axDb && now - globalForDb.axDb.lastUsedAt > 45_000) {
    void globalForDb.axDb.sql.end({ timeout: 5 }).catch(() => {});
    globalForDb.axDb = undefined;
  }
  globalForDb.axDb ??= connect();
  globalForDb.axDb.lastUsedAt = now;
  return globalForDb.axDb.db;
}

export async function closeDb(): Promise<void> {
  await globalForDb.axDb?.sql.end();
  globalForDb.axDb = undefined;
}
