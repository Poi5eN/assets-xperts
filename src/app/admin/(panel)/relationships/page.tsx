import { ActionForm, CheckField, SelectField, SubmitButton, TextField } from "@/components/ui/form";
import { requireActor } from "@/modules/auth/current";
import {
  createRelationshipAction,
  deleteRelationshipAction,
  toggleRelationshipAction,
} from "@/modules/relationships/actions";
import { adminRelationships } from "@/modules/relationships/page-data";
import { RELATIONSHIP_KIND_LABELS, RELATIONSHIP_KINDS } from "@/modules/relationships/service";

export default async function AdminRelationshipsPage() {
  await requireActor("listing:write");
  const rows = await adminRelationships();

  return (
    <>
      <h1 className="display text-3xl">Our Clients &amp; Relationships</h1>
      <p className="text-muted mt-2">
        Builders and corporate tenants we have worked with. Publishing is locked until written
        permission is confirmed.
      </p>

      <section className="panel mt-6">
        <h2 className="text-lg font-semibold">Add organisation</h2>
        <ActionForm
          action={createRelationshipAction}
          replaceOnSuccess
          className="mt-4 grid gap-3 sm:grid-cols-2"
        >
          <TextField label="Organisation name" name="name" required />
          <SelectField
            label="Type"
            name="kind"
            options={RELATIONSHIP_KINDS.map((k) => [k, RELATIONSHIP_KIND_LABELS[k]])}
            defaultValue="tenant"
          />
          <TextField
            label="Logo path or URL (optional)"
            name="logoUrl"
            hint="/images/partners/google.svg or https://..."
          />
          <TextField label="Sort order" name="sortOrder" type="number" defaultValue={10} />
          <CheckField
            label="Written permission confirmed to display name & logo"
            name="permissionConfirmed"
            className="col-span-full"
          />
          <CheckField label="Publish on home page" name="isPublished" className="col-span-full" />
          <div>
            <SubmitButton>Add organisation</SubmitButton>
          </div>
        </ActionForm>
      </section>

      <section className="panel mt-6">
        <h2 className="text-lg font-semibold">Organisations ({rows.length})</h2>
        {rows.length === 0 ? (
          <p className="text-muted mt-2 text-sm">No organisations added yet.</p>
        ) : (
          <ul className="divide-line mt-4 divide-y">
            {rows.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-semibold">
                    {row.name}{" "}
                    <span className="text-muted text-xs font-normal">
                      ({RELATIONSHIP_KIND_LABELS[row.kind]})
                    </span>
                  </p>
                  <div className="text-muted mt-0.5 flex flex-wrap gap-x-4 text-xs">
                    <span>Permission: {row.permissionConfirmed ? "Confirmed" : "Pending"}</span>
                    <span>Status: {row.isPublished ? "Published" : "Hidden"}</span>
                    <span>Order: {row.sortOrder}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!row.permissionConfirmed ? (
                    <ActionForm
                      action={toggleRelationshipAction.bind(null, row.id, {
                        permissionConfirmed: true,
                        isPublished: true,
                      })}
                    >
                      <SubmitButton className="btn btn-quiet text-teal">
                        Confirm permission &amp; publish
                      </SubmitButton>
                    </ActionForm>
                  ) : (
                    <ActionForm
                      action={toggleRelationshipAction.bind(null, row.id, {
                        permissionConfirmed: true,
                        isPublished: !row.isPublished,
                      })}
                    >
                      <SubmitButton className="btn btn-quiet">
                        {row.isPublished ? "Unpublish" : "Publish"}
                      </SubmitButton>
                    </ActionForm>
                  )}
                  <ActionForm action={deleteRelationshipAction.bind(null, row.id)}>
                    <SubmitButton className="btn btn-quiet text-danger">Delete</SubmitButton>
                  </ActionForm>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
