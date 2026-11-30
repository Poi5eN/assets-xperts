import { readMedia } from "@/modules/media/serve";

export async function GET(_request: Request, { params }: RouteContext<"/media/[...key]">) {
  const media = await readMedia((await params).key.join("/"));
  if (!media) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(media.file), {
    headers: {
      "Content-Type": "image/jpeg",
      // Short for public files so that unpublishing takes effect quickly.
      "Cache-Control": media.isPublic ? "public, max-age=3600" : "private, no-store",
    },
  });
}
