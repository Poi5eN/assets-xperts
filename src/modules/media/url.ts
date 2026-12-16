/** One place to change when media moves to object storage or a CDN (Cloudflare R2). */
export function mediaUrl(storageKey: string): string {
  const base = (
    process.env.NEXT_PUBLIC_MEDIA_BASE_URL ??
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL ??
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  if (base) {
    return `${base}/${storageKey.replace(/^\/+/, "")}`;
  }
  return `/media/${storageKey}`;
}
