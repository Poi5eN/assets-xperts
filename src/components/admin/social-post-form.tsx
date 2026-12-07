"use client";

import { useState, useTransition } from "react";

import { ActionForm, SelectField, SubmitButton, TextField } from "@/components/ui/form";
import { createSocialPostAction, fetchSocialPreviewAction } from "@/modules/social/actions";

export function AdminSocialPostForm({
  today,
  platformOptions,
}: {
  today: string;
  platformOptions: readonly [string, string][];
}) {
  const [postUrl, setPostUrl] = useState("");
  const [imageStorageKey, setImageStorageKey] = useState("");
  const [caption, setCaption] = useState("");
  const [previewNote, setPreviewNote] = useState<string | null>(null);
  const [pendingFetch, startFetch] = useTransition();

  function handleFetchPreview() {
    setPreviewNote(null);
    startFetch(async () => {
      const res = await fetchSocialPreviewAction(postUrl);
      if (!res.ok) {
        setPreviewNote(res.error ?? "Unable to fetch preview.");
        return;
      }
      if (res.caption) setCaption(res.caption);
      if (res.imageUrl) setImageStorageKey(res.imageUrl);
      setPreviewNote("Fetched Open Graph caption & image.");
    });
  }

  return (
    <ActionForm
      action={createSocialPostAction}
      replaceOnSuccess
      className="mt-4 grid gap-3 sm:grid-cols-2"
    >
      <SelectField
        label="Platform"
        name="platform"
        options={platformOptions}
        defaultValue="linkedin"
      />
      <TextField
        label="Published date"
        name="publishedDate"
        type="date"
        required
        defaultValue={today}
      />

      <div className="col-span-full flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="block flex-1 text-sm font-medium">
          Post URL <span className="text-danger">*</span>
          <input
            name="postUrl"
            type="url"
            required
            value={postUrl}
            onChange={(e) => setPostUrl(e.target.value)}
            placeholder="https://www.linkedin.com/posts/..."
            className="field"
          />
        </label>
        <button
          type="button"
          onClick={handleFetchPreview}
          disabled={pendingFetch || !postUrl.trim()}
          className="btn btn-quiet shrink-0"
        >
          {pendingFetch ? "Fetching..." : "Auto-fetch from URL"}
        </button>
      </div>
      {previewNote && <p className="text-teal col-span-full text-xs font-medium">{previewNote}</p>}

      <label className="col-span-full block text-sm font-medium">
        Image URL, path or storage key (optional)
        <input
          name="imageStorageKey"
          value={imageStorageKey}
          onChange={(e) => setImageStorageKey(e.target.value)}
          placeholder="Auto-filled from URL or /images/commercial/hero-tower.jpg"
          className="field"
        />
      </label>
      <label className="col-span-full block text-sm font-medium">
        Caption <span className="text-danger">*</span>
        <textarea
          name="caption"
          rows={3}
          required
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="field"
        />
      </label>
      <div>
        <SubmitButton>Publish post</SubmitButton>
      </div>
    </ActionForm>
  );
}
