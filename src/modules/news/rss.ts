export type ParsedFeedItem = {
  title: string;
  url: string;
  publishedAt: Date;
  description: string;
};

function decodeEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tagValue(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? decodeEntities(match[1] ?? "") : "";
}

function atomLink(block: string): string {
  const attr = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*>/i);
  if (attr?.[1]) return attr[1].trim();
  return tagValue(block, "link");
}

/** Parses RSS 2.0 or Atom XML feeds without extra parser dependencies. */
export function parseFeedXml(xml: string): ParsedFeedItem[] {
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  const entryMatches = itemMatches.length ? [] : (xml.match(/<entry\b[\s\S]*?<\/entry>/gi) ?? []);
  const rawEntries = itemMatches.length ? itemMatches : entryMatches;

  const parsed: ParsedFeedItem[] = [];
  for (const block of rawEntries) {
    const title = tagValue(block, "title");
    const url = atomLink(block);
    const dateRaw =
      tagValue(block, "pubDate") || tagValue(block, "updated") || tagValue(block, "published");
    const description =
      tagValue(block, "description") || tagValue(block, "summary") || tagValue(block, "content");
    if (!title || !url) continue;
    try {
      const safeUrl = new URL(url);
      if (safeUrl.protocol !== "https:" && safeUrl.protocol !== "http:") continue;
    } catch {
      continue;
    }
    const date = dateRaw ? new Date(dateRaw) : new Date();
    parsed.push({
      title: title.slice(0, 220),
      url,
      publishedAt: Number.isNaN(date.getTime()) ? new Date() : date,
      description: description.slice(0, 1200),
    });
  }
  return parsed;
}
