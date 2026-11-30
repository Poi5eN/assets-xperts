import "server-only";

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { env } from "@/env";

/**
 * Local-disk storage driver. These three functions are the whole contract: implement them
 * against S3, R2 or Vercel Blob before deploying anywhere without a persistent disk.
 */

function resolveKey(key: string): string {
  const root = path.resolve(/* turbopackIgnore: true */ env().MEDIA_DIR);
  const target = path.resolve(root, key);
  if (!target.startsWith(root + path.sep)) throw new Error("Invalid storage key");
  return target;
}

export async function putFile(key: string, content: Buffer): Promise<void> {
  const target = resolveKey(key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content, { flag: "wx" });
}

export async function getFile(key: string): Promise<Buffer | null> {
  try {
    return await readFile(resolveKey(key));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/** Best effort: a leftover file is harmless, a failed request after commit is not. */
export async function removeFiles(keys: string[]): Promise<void> {
  const results = await Promise.allSettled(keys.map((key) => rm(resolveKey(key), { force: true })));
  for (const result of results) {
    if (result.status === "rejected") console.error("Could not delete media", result.reason);
  }
}
