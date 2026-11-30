import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/env";

import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
/** Accepted by queries that must work both inside and outside a transaction. */
export type Executor = Database | Transaction;

const globalForDb = globalThis as unknown as { axDb?: { db: Database; sql: postgres.Sql } };

function connect() {
  const sql = postgres(env().DATABASE_URL, { max: 10, onnotice: () => {} });
  return { sql, db: drizzle(sql, { schema, casing: "snake_case" }) };
}

/** One pool per process; survives hot reloads in development. */
export function getDb(): Database {
  globalForDb.axDb ??= connect();
  return globalForDb.axDb.db;
}

export async function closeDb(): Promise<void> {
  await globalForDb.axDb?.sql.end();
  globalForDb.axDb = undefined;
}
