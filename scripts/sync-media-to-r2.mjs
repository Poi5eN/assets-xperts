#!/usr/bin/env node
/**
 * Uploads static property & partner images to Cloudflare R2 with 1-year immutable caching.
 * Prerequisite: `npx wrangler login` (free Cloudflare CLI, no extra npm packages needed).
 *
 * Usage:
 *   R2_BUCKET=ax-media node scripts/sync-media-to-r2.mjs
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const bucket = process.env.R2_BUCKET?.trim() || "ax-media";
const snapshotPath = path.resolve("src/data/static-snapshot.json");
const snapshot = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));

const CONTENT_TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

function putObject(objectKey, localFile) {
  const ext = path.extname(localFile).toLowerCase();
  const contentType = CONTENT_TYPES[ext] || "application/octet-stream";
  execFileSync(
    "npx",
    [
      "--yes",
      "wrangler",
      "r2",
      "object",
      "put",
      `${bucket}/${objectKey}`,
      `--file=${localFile}`,
      `--content-type=${contentType}`,
      "--cache-control=public, max-age=31536000, immutable",
      "--remote",
    ],
    { stdio: "inherit" },
  );
}

let uploaded = 0;
for (const m of snapshot.media) {
  const localFile = path.resolve("public", m.localSrc.replace(/^\/+/, ""));
  if (!fs.existsSync(localFile)) {
    console.warn("Missing local file:", localFile);
    continue;
  }
  putObject(m.storage_key, localFile);
  uploaded++;
}

console.log(`Synced ${uploaded} property media objects to R2 bucket "${bucket}".`);
