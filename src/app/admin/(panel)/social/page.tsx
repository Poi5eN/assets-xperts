import { ActionForm, SelectField, SubmitButton, TextArea, TextField } from "@/components/ui/form";
import { requireActor } from "@/modules/auth/current";
import { todayIso } from "@/modules/shared/format";
import { createSocialPostAction, deleteSocialPostAction } from "@/modules/social/actions";
import { adminSocialPosts } from "@/modules/social/page-data";
import { SOCIAL_PLATFORM_LABELS, SOCIAL_PLATFORMS } from "@/modules/social/service";

export default async function AdminSocialPage() {
  await requireActor("news:manage");
  const posts = await adminSocialPosts();

  return (
    <>
      <h1 className="display text-3xl">Social media</h1>
      <p className="text-muted mt-2">
        Curated posts from LinkedIn, Instagram, Facebook and pre-leased advertisements.
      </p>

      <section className="panel mt-6">
        <h2 className="text-lg font-semibold">Add post</h2>
        <ActionForm
          action={createSocialPostAction}
          replaceOnSuccess
          className="mt-4 grid gap-3 sm:grid-cols-2"
        >
          <SelectField
            label="Platform"
            name="platform"
            options={SOCIAL_PLATFORMS.map((p) => [p, SOCIAL_PLATFORM_LABELS[p]])}
            defaultValue="linkedin"
          />
          <TextField
            label="Published date"
            name="publishedDate"
            type="date"
            required
            defaultValue={todayIso()}
          />
          <TextField
            label="Post URL"
            name="postUrl"
            type="url"
            required
            hint="https://www.linkedin.com/posts/..."
            className="col-span-full"
          />
          <TextField
            label="Image path or storage key (optional)"
            name="imageStorageKey"
            hint="For example /images/commercial/hero-tower.jpg"
            className="col-span-full"
          />
          <TextArea label="Caption" name="caption" rows={3} required className="col-span-full" />
          <div>
            <SubmitButton>Publish post</SubmitButton>
          </div>
        </ActionForm>
      </section>

      <section className="panel mt-6">
        <h2 className="text-lg font-semibold">Published posts ({posts.length})</h2>
        {posts.length === 0 ? (
          <p className="text-muted mt-2 text-sm">No social posts added yet.</p>
        ) : (
          <ul className="divide-line mt-4 divide-y">
            {posts.map((post) => (
              <li key={post.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-teal">
                    {SOCIAL_PLATFORM_LABELS[post.platform]} ({post.publishedDate})
                  </p>
                  <p className="mt-1 text-sm">{post.caption}</p>
                </div>
                <ActionForm action={deleteSocialPostAction.bind(null, post.id)}>
                  <SubmitButton className="btn btn-quiet text-danger">Delete</SubmitButton>
                </ActionForm>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
