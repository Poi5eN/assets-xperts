import "server-only";

import sharp from "sharp";

import { DomainError } from "@/modules/shared/errors";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MIN_WIDTH = 1200;
const ACCEPTED = new Set(["jpeg", "png", "webp"]);

/**
 * Decodes and re-encodes every upload. That verifies the content (not the file name),
 * applies camera rotation, caps the size and strips metadata such as GPS position.
 */
export async function normaliseImage(input: Buffer) {
  if (input.byteLength > MAX_UPLOAD_BYTES) throw new DomainError("Photos must be under 10 MB.");
  try {
    const source = sharp(input, { limitInputPixels: 60_000_000, failOn: "error" });
    const { format } = await source.metadata();
    if (!format || !ACCEPTED.has(format)) {
      throw new DomainError("Upload a JPEG, PNG or WebP photo.");
    }
    const { data, info } = await source
      .rotate()
      .resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 84, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });
    if (info.width < MIN_WIDTH) {
      throw new DomainError(
        `This photo is ${info.width}px wide. Use one at least ${MIN_WIDTH}px wide.`,
      );
    }
    return { data, width: info.width, height: info.height };
  } catch (error) {
    if (error instanceof DomainError) throw error;
    throw new DomainError("That file could not be read as a photo.");
  }
}
