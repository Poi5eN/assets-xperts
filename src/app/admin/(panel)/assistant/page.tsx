import { AssistantAdminPanel } from "@/components/admin/assistant-panel";
import { adminAssistantData } from "@/modules/assistant/page-data";
import { requireActor } from "@/modules/auth/current";
import { can } from "@/modules/auth/policy";

export default async function AdminAssistantPage() {
  const actor = await requireActor("assistant:docs");
  const data = await adminAssistantData(actor);

  return (
    <>
      <h1 className="display text-3xl">AI Assistant</h1>
      <p className="text-muted mt-1 text-sm">
        Manage approved knowledge documents, staff FAQs, hybrid search index and daily limits.
      </p>
      <AssistantAdminPanel
        canBudget={can(actor, "assistant:budget")}
        settings={data.settings}
        sources={data.sources}
        faqs={data.faqs}
        recentMessages={data.recentMessages}
      />
    </>
  );
}
