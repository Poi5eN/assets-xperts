import { AdminSocialPostForm } from "@/components/admin/social-post-form";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { requireActor } from "@/modules/auth/current";
import { todayIso } from "@/modules/shared/format";
import { deleteSocialPostAction } from "@/modules/social/actions";
import { adminSocialPosts } from "@/modules/social/page-data";
import { SOCIAL_PLATFORM_LABELS, SOCIAL_PLATFORMS } from "@/modules/social/service";

export default async function AdminSocialPage() {
  await requireActor("news:manage");
  const posts = await adminSocialPosts();

  return (
    <>
      <h1 className="display text-3xl">Social media</h1>
      <p className="text-muted mt-2">
        Curated posts from LinkedIn, Instagram, Facebook and pre-leased advertisements, plus
        real-time webhook sync via <code className="text-xs">/api/webhooks/social</code>.
      </p>

      <section className="panel mt-6">
        <h2 className="text-lg font-semibold">Add post</h2>
        <AdminSocialPostForm
          today={todayIso()}
          platformOptions={SOCIAL_PLATFORMS.map((p) => [p, SOCIAL_PLATFORM_LABELS[p]])}
        />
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
