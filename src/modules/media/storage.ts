import "server-only";

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { env } from "@/env";

/**
 * Dual-mode storage driver: uses Supabase Storage REST API when SUPABASE_URL and
 * SUPABASE_SERVICE_ROLE_KEY are configured (serverless/Vercel), falling back to local disk
 * otherwise (local dev and integration tests).
 */

function supabaseConfig() {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_STORAGE_BUCKET } = env();
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return null;
  return {
    url: SUPABASE_URL.replace(/\/$/, ""),
    key: SUPABASE_SERVICE_ROLE_KEY,
    bucket: SUPABASE_STORAGE_BUCKET || "assets-xperts-media",
  };
}

function contentTypeFor(key: string): string {
  const lower = key.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

function resolveKey(key: string): string {
  const root = path.resolve(/* turbopackIgnore: true */ env().MEDIA_DIR);
  const target = path.resolve(root, key);
  if (!target.startsWith(root + path.sep)) throw new Error("Invalid storage key");
  return target;
}

export async function putFile(key: string, content: Buffer): Promise<void> {
  const sb = supabaseConfig();
  if (sb) {
    const res = await fetch(`${sb.url}/storage/v1/object/${sb.bucket}/${key}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${sb.key}`,
        apikey: sb.key,
        "content-type": contentTypeFor(key),
        "x-upsert": "true",
      },
      body: new Uint8Array(content),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Supabase Storage upload failed (${res.status}): ${errText}`);
    }
    return;
  }

  const target = resolveKey(key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content, { flag: "wx" });
}

export async function getFile(key: string): Promise<Buffer | null> {
  const sb = supabaseConfig();
  if (sb) {
    const res = await fetch(`${sb.url}/storage/v1/object/${sb.bucket}/${key}`, {
      headers: {
        Authorization: `Bearer ${sb.key}`,
        apikey: sb.key,
      },
    });
    if (res.status === 404 || res.status === 400) return null;
    if (!res.ok) throw new Error(`Supabase Storage read failed (${res.status})`);
    return Buffer.from(await res.arrayBuffer());
  }

  try {
    return await readFile(resolveKey(key));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/** Best effort: a leftover file is harmless, a failed request after commit is not. */
export async function removeFiles(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  const sb = supabaseConfig();
  if (sb) {
    try {
      await fetch(`${sb.url}/storage/v1/object/${sb.bucket}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${sb.key}`,
          apikey: sb.key,
          "content-type": "application/json",
        },
        body: JSON.stringify({ prefixes: keys }),
      });
    } catch (error) {
      console.error("Could not delete Supabase media", error);
    }
    return;
  }

  const results = await Promise.allSettled(keys.map((key) => rm(resolveKey(key), { force: true })));
  for (const result of results) {
    if (result.status === "rejected") console.error("Could not delete media", result.reason);
  }
}
