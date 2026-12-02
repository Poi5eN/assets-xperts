"use client";

import { ActionForm, SelectField, SubmitButton, TextArea, TextField } from "@/components/ui/form";
import { sendBroadcastAction } from "@/modules/notifications/actions";

type UpdatesOverview = {
  subscriberStats: Array<{
    channel: "email" | "whatsapp" | "sms";
    active: number;
    pending: number;
    unsubscribed: number;
  }>;
  history: Array<{
    id: string;
    channel: "email" | "whatsapp" | "sms";
    title: string;
    messageBody: string;
    templateName: string | null;
    status: "draft" | "queued" | "sent" | "failed";
    recipientCount: number;
    sentCount: number;
    failedCount: number;
    createdAt: Date;
    sentAt: Date | null;
  }>;
  providersConfigured: {
    whatsapp: boolean;
    sms: boolean;
    email: boolean;
  };
};

export function UpdatesPanel({ data }: { data: UpdatesOverview }) {
  const byChannel = new Map(data.subscriberStats.map((row) => [row.channel, row]));
  const channels = ["whatsapp", "sms", "email"] as const;

  return (
    <div className="grid gap-8 lg:grid-cols-[20rem_1fr]">
      <section className="panel bg-paper grid content-start gap-4">
        <h2 className="text-base font-semibold">Opted-in subscribers</h2>
        <div className="grid gap-2.5">
          {channels.map((ch) => {
            const row = byChannel.get(ch);
            return (
              <div key={ch} className="border-line bg-sand rounded-lg border p-3 text-sm">
                <div className="flex items-center justify-between font-medium">
                  <span className="uppercase">{ch}</span>
                  <span>{row?.active ?? 0} active</span>
                </div>
                <p className="text-muted mt-1 text-xs">
                  {ch === "email" ? `${row?.pending ?? 0} pending confirm · ` : ""}
                  {row?.unsubscribed ?? 0} opted out
                </p>
              </div>
            );
          })}
        </div>
        <p className="border-line bg-sand text-muted rounded-lg border p-3 text-xs leading-relaxed">
          {data.providersConfigured.whatsapp || data.providersConfigured.sms
            ? "Webhook transport is connected for live delivery."
            : "Local sandbox mode: WhatsApp/SMS provider webhook env vars are not set yet, so queued sends log delivery audit records locally."}
        </p>
      </section>

      <div className="grid gap-6">
        <section className="panel bg-paper grid gap-4">
          <h2 className="text-base font-semibold">Send update broadcast</h2>
          <ActionForm action={sendBroadcastAction} className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="Channel"
                name="channel"
                defaultValue="whatsapp"
                options={[
                  ["whatsapp", "WhatsApp (approved template)"],
                  ["sms", "SMS (DLT alert)"],
                  ["email", "Email digest"],
                ]}
              />
              <TextField
                label="Approved template name"
                name="templateName"
                hint="Required for WhatsApp Business / DLT"
              />
            </div>
            <TextField label="Campaign title" name="title" required />
            <TextArea
              label="Message body"
              name="messageBody"
              rows={4}
              hint="Max 500 characters. Recipients always receive a STOP / unsubscribe option."
              required
            />
            <div>
              <SubmitButton className="btn btn-primary">Send update</SubmitButton>
            </div>
          </ActionForm>
        </section>

        <section className="panel bg-paper grid gap-4">
          <h2 className="text-base font-semibold">Recent broadcasts</h2>
          {data.history.length === 0 ? (
            <p className="text-muted text-sm">No broadcasts queued yet.</p>
          ) : (
            <div className="divide-line divide-y">
              {data.history.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm"
                >
                  <div className="max-w-xl">
                    <p className="font-medium">
                      [{item.channel.toUpperCase()}] {item.title}
                    </p>
                    <p className="text-muted mt-1 text-xs">{item.messageBody}</p>
                  </div>
                  <div className="text-right text-xs">
                    <span className="border-line bg-sand rounded-full border px-2.5 py-0.5 font-medium">
                      {item.status}
                    </span>
                    <p className="text-muted mt-1 tabular-nums">
                      {item.sentCount}/{item.recipientCount} sent
                      {item.failedCount > 0 ? ` · ${item.failedCount} failed` : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
