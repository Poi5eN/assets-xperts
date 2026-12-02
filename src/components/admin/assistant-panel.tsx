"use client";

import {
  ActionForm,
  CheckField,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/ui/form";
import {
  reindexKnowledgeAction,
  saveAssistantSettingsAction,
  saveDocumentAction,
  saveFaqAction,
} from "@/modules/assistant/actions";
import { formatDate } from "@/modules/shared/format";

type Props = {
  canBudget: boolean;
  settings: { enabled: boolean; dailyTokenBudget: number; dailyCostCapUsd: number };
  sources: Array<{
    id: string;
    kind: string;
    title: string;
    status: string;
    asOfDate: string | null;
  }>;
  faqs: Array<{ id: string; question: string; status: string }>;
  recentMessages: Array<{
    id: string;
    redactedText: string;
    outcome: string;
    model: string;
    latencyMs: number;
    createdAt: Date;
  }>;
};

export function AssistantAdminPanel({ canBudget, settings, sources, faqs, recentMessages }: Props) {
  return (
    <div className="mt-6 flex flex-col gap-6">
      <section className="panel flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Knowledge index ({sources.length} sources)</h2>
          <p className="text-muted text-sm">
            Only published public pages, FAQs, listings and approved documents are indexed.
          </p>
        </div>
        <ActionForm action={reindexKnowledgeAction}>
          <SubmitButton className="btn btn-primary">Reindex public content</SubmitButton>
        </ActionForm>
      </section>

      {canBudget && (
        <section className="panel" aria-labelledby="settings-h">
          <h2 id="settings-h" className="text-lg font-semibold">
            Kill switch and daily budget
          </h2>
          <ActionForm
            action={saveAssistantSettingsAction}
            className="mt-4 grid gap-3 sm:grid-cols-2"
          >
            <CheckField
              label="Assistant enabled on the public site"
              name="enabled"
              defaultChecked={settings.enabled}
              className="col-span-full"
            />
            <TextField
              label="Daily token budget"
              name="dailyTokenBudget"
              type="number"
              defaultValue={settings.dailyTokenBudget}
              required
            />
            <TextField
              label="Daily cost cap (USD)"
              name="dailyCostCapUsd"
              type="number"
              defaultValue={settings.dailyCostCapUsd}
              required
            />
            <div className="col-span-full">
              <SubmitButton>Save settings</SubmitButton>
            </div>
          </ActionForm>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel" aria-labelledby="doc-h">
          <h2 id="doc-h" className="text-lg font-semibold">
            Add knowledge document
          </h2>
          <ActionForm action={saveDocumentAction} replaceOnSuccess className="mt-4 grid gap-3">
            <TextField label="Document title" name="title" required />
            <TextField label="As of date" name="asOfDate" type="date" />
            <SelectField
              label="Status"
              name="status"
              options={[
                ["published", "Published"],
                ["draft", "Draft"],
                ["withdrawn", "Withdrawn"],
              ]}
              defaultValue="published"
            />
            <TextArea label="Approved text (copied from PDF/note)" name="body" rows={5} required />
            <SubmitButton className="btn btn-primary">Index document</SubmitButton>
          </ActionForm>
        </section>

        <section className="panel" aria-labelledby="faq-h">
          <h2 id="faq-h" className="text-lg font-semibold">
            Add staff FAQ ({faqs.length})
          </h2>
          <ActionForm action={saveFaqAction} replaceOnSuccess className="mt-4 grid gap-3">
            <TextField label="Question" name="question" required />
            <TextArea label="Approved answer" name="answer" rows={4} required />
            <SelectField
              label="Status"
              name="status"
              options={[
                ["published", "Published"],
                ["draft", "Draft"],
              ]}
              defaultValue="published"
            />
            <SubmitButton className="btn btn-primary">Save FAQ</SubmitButton>
          </ActionForm>
        </section>
      </div>

      <section className="panel" aria-labelledby="logs-h">
        <h2 id="logs-h" className="text-lg font-semibold">
          Recent assistant replies ({recentMessages.length})
        </h2>
        {recentMessages.length === 0 ? (
          <p className="text-muted mt-3 text-sm">No visitor conversations logged yet.</p>
        ) : (
          <ul className="border-line mt-3 border-t">
            {recentMessages.map((msg) => (
              <li key={msg.id} className="border-line border-b py-3 text-sm">
                <div className="text-muted flex flex-wrap justify-between gap-2 text-xs">
                  <span>
                    {msg.outcome} · {msg.model} · {msg.latencyMs}ms
                  </span>
                  <span>{formatDate(msg.createdAt)}</span>
                </div>
                <p className="mt-1">{msg.redactedText.slice(0, 220)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
