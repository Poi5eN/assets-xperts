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
  createManualNewsAction,
  createSourceAction,
  pollFeedsAction,
  toggleSourceAction,
  updateNewsStatusAction,
} from "@/modules/news/actions";
import { formatDate } from "@/modules/shared/format";

type Source = {
  id: string;
  name: string;
  feedUrl: string;
  enabled: boolean;
  termsCheckedOn: string | null;
  consecutiveFailures: number;
};

type Item = {
  id: string;
  contentType: "news" | "article";
  sourceName: string;
  originalUrl: string | null;
  authorName: string | null;
  headline: string;
  sourcePublishedAt: Date;
  summary: string;
  ourNote: string | null;
  status: "new" | "draft" | "published" | "rejected";
  isLate: boolean;
};

export function InsightsAdminPanel({ sources, items }: { sources: Source[]; items: Item[] }) {
  return (
    <div className="mt-6 flex flex-col gap-6">
      <section className="panel" aria-labelledby="sources-h">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="sources-h" className="text-lg font-semibold">
            RSS feed sources
          </h2>
          <ActionForm action={pollFeedsAction}>
            <SubmitButton className="btn btn-primary">Fetch feeds now</SubmitButton>
          </ActionForm>
        </div>

        {sources.length > 0 && (
          <ul className="border-line mt-4 border-t">
            {sources.map((src) => (
              <li
                key={src.id}
                className="border-line flex flex-wrap items-center justify-between gap-3 border-b py-3 text-sm"
              >
                <div>
                  <p className="font-semibold">
                    {src.name}{" "}
                    {src.consecutiveFailures >= 3 && (
                      <span className="text-danger font-medium">
                        · Warning: failed {src.consecutiveFailures} times
                      </span>
                    )}
                  </p>
                  <p className="text-muted text-xs">{src.feedUrl}</p>
                </div>
                <ActionForm action={toggleSourceAction.bind(null, src.id, !src.enabled)}>
                  <SubmitButton className="btn btn-quiet py-1.5">
                    {src.enabled ? "Pause" : "Enable"}
                  </SubmitButton>
                </ActionForm>
              </li>
            ))}
          </ul>
        )}

        <details className="mt-4">
          <summary className="text-teal cursor-pointer text-sm font-semibold">
            Add feed source
          </summary>
          <ActionForm action={createSourceAction} className="mt-3 grid gap-3 sm:grid-cols-2">
            <TextField label="Source name" name="name" required />
            <TextField label="RSS or Atom URL" name="feedUrl" type="url" required />
            <TextField label="Terms checked on" name="termsCheckedOn" type="date" />
            <TextField label="Notes" name="notes" />
            <div className="col-span-full">
              <SubmitButton>Add source</SubmitButton>
            </div>
          </ActionForm>
        </details>
      </section>

      <section className="panel" aria-labelledby="manual-h">
        <h2 id="manual-h" className="text-lg font-semibold">
          Add same-day brief manually
        </h2>
        <ActionForm
          action={createManualNewsAction}
          replaceOnSuccess
          className="mt-4 grid gap-3 sm:grid-cols-2"
        >
          <SelectField
            label="Type"
            name="contentType"
            options={[
              ["news", "News brief"],
              ["article", "Assets Xperts article"],
            ]}
            defaultValue="news"
          />
          <TextField label="Author (for articles)" name="authorName" hint="Optional" />
          <TextField label="Source name" name="sourceName" required defaultValue="Assets Xperts" />
          <TextField
            label="Original article URL (optional for articles)"
            name="originalUrl"
            type="url"
          />
          <TextField label="Headline" name="headline" required className="col-span-full" />
          <TextArea
            label="Fresh summary (40 words max)"
            name="summary"
            rows={2}
            required
            className="col-span-full"
          />
          <TextArea
            label="Full article body (for Articles)"
            name="body"
            rows={5}
            className="col-span-full"
          />
          <TextField
            label="Why it matters (optional, 1 line)"
            name="ourNote"
            className="col-span-full"
          />
          <CheckField
            label="Publish immediately"
            name="publishNow"
            defaultChecked
            className="col-span-full"
          />
          <div className="col-span-full">
            <SubmitButton className="btn btn-primary">Save brief</SubmitButton>
          </div>
        </ActionForm>
      </section>

      <section className="panel" aria-labelledby="items-h">
        <h2 id="items-h" className="text-lg font-semibold">
          Review queue ({items.length})
        </h2>
        {items.length === 0 ? (
          <p className="text-muted mt-3 text-sm">No drafts or published briefs yet.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-4">
            {items.map((item) => (
              <li key={item.id} className="border-line bg-sand rounded-2xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold">
                    {item.sourceName} · {formatDate(item.sourcePublishedAt)}
                    {item.isLate ? " · Late (>24h)" : ""}
                  </span>
                  <span className="bg-paper border-line rounded-full border px-2.5 py-0.5 font-semibold uppercase">
                    {item.status}
                  </span>
                </div>
                <p className="mt-2 font-semibold">{item.headline}</p>
                {item.originalUrl && (
                  <a
                    href={item.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-teal text-xs underline"
                  >
                    Open source article ↗
                  </a>
                )}

                <ActionForm action={updateNewsStatusAction} className="mt-3 grid gap-2">
                  <input type="hidden" name="id" value={item.id} />
                  <TextArea
                    label="Summary (max 40 words)"
                    name="summary"
                    rows={2}
                    defaultValue={item.summary}
                    required
                  />
                  <TextField label="Why it matters" name="ourNote" defaultValue={item.ourNote} />
                  <div className="flex flex-wrap gap-2 pt-1">
                    <SubmitButton name="status" value="published" className="btn btn-primary py-2">
                      Publish
                    </SubmitButton>
                    <SubmitButton name="status" value="draft" className="btn btn-quiet py-2">
                      Save draft
                    </SubmitButton>
                    <SubmitButton name="status" value="rejected" className="btn btn-quiet py-2">
                      Reject
                    </SubmitButton>
                  </div>
                </ActionForm>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
