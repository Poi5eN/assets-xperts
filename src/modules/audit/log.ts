import "server-only";

import type { Executor } from "@/db/client";
import { auditLog } from "@/db/schema";

export async function recordAudit(
  db: Executor,
  entry: {
    actorId: string;
    action: string;
    entityType:
      | "property"
      | "offering"
      | "media"
      | "agreement"
      | "enquiry"
      | "user"
      | "taxonomy"
      | "news_source"
      | "news_item"
      | "assistant_settings"
      | "knowledge_source"
      | "faq_entry"
      | "broadcast"
      | "social_post"
      | "relationship";
    entityId: string;
    detail?: Record<string, unknown>;
  },
): Promise<void> {
  await db.insert(auditLog).values(entry);
}
