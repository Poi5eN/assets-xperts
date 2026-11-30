import "server-only";

import { getDb } from "@/db/client";
import { getActor } from "@/modules/auth/current";

import { findServableMedia } from "./service";
import { getFile } from "./storage";

/** Returns the bytes only if this visitor may see them. */
export async function readMedia(storageKey: string) {
  // The database is the allow-list, so a crafted path never reaches the file system.
  const media = await findServableMedia(getDb(), storageKey);
  if (!media) return null;
  const isPublic = media.status === "published";
  if (!isPublic && !(await getActor())) return null;
  const file = await getFile(storageKey);
  return file ? { file, isPublic } : null;
}
