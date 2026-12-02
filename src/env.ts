import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().startsWith("postgres"),
  /** Salt for hashing visitor IPs used in rate limiting. */
  IP_HASH_SALT: z.string().min(16),
  /** Directory for uploaded media. Replace the storage driver before serverless hosting. */
  MEDIA_DIR: z.string().default("./storage"),
  SITE_URL: z.url().default("http://localhost:3000"),
  /** Search engines are blocked unless this is exactly "true". */
  ALLOW_INDEXING: z.enum(["true", "false"]).default("false"),
  CONTACT_PHONE: z.string().default(""),
  CONTACT_EMAIL: z.string().default(""),
  DB_SCHEMA: z.string().default("public"),
  DB_PRIVATE_SCHEMA: z.string().default("private"),
  SUPABASE_URL: z.string().default(""),
  SUPABASE_SERVICE_ROLE_KEY: z.string().default(""),
  SUPABASE_STORAGE_BUCKET: z.string().default("assets-xperts-media"),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

/** Parsed lazily so that `next build` does not require runtime secrets. */
export function env(): Env {
  if (!cached) {
    const parsed = schema.safeParse(process.env);
    if (!parsed.success) {
      throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
    }
    cached = parsed.data;
  }
  return cached;
}
