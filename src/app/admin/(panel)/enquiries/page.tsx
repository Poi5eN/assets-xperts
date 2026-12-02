import Link from "next/link";

import { EnquiryUpdate } from "@/components/admin/enquiry-update";
import { enquiryList } from "@/modules/admin/page-data";
import { requireActor } from "@/modules/auth/current";
import { formatDate, titleCase } from "@/modules/shared/format";

const filters = ["new", "contacted", "qualified", "closed", "spam"];

export default async function Enquiries({ searchParams }: PageProps<"/admin/enquiries">) {
  const actor = await requireActor("enquiry:manage");
  const search = await searchParams;
  const status = typeof search.status === "string" ? search.status : undefined;
  const { rows, page, pageCount, total } = await enquiryList(actor, {
    status,
    page: Number(search.page),
  });
  const href = (next: number) =>
    `/admin/enquiries?${new URLSearchParams({ status: status ?? "", page: String(next) })}`;

  return (
    <>
      <h1 className="display text-3xl">Enquiries</h1>
      <nav aria-label="Filter by status" className="mt-4 flex flex-wrap gap-2">
        {[undefined, ...filters].map((value) => (
          <Link
            key={value ?? "all"}
            href={value ? `/admin/enquiries?status=${value}` : "/admin/enquiries"}
            aria-current={status === value ? "page" : undefined}
            className="btn btn-quiet aria-[current=page]:bg-teal py-1.5 aria-[current=page]:text-white"
          >
            {value ? titleCase(value) : "All"}
          </Link>
        ))}
      </nav>
      <p className="text-muted mt-3 text-sm">{total} found</p>
      {rows.length === 0 && <p className="panel text-muted mt-3">No enquiries here yet.</p>}
      <ul className="mt-3 flex flex-col gap-4">
        {rows.map(({ enquiry, propertyName, propertyId }) => (
          <li key={enquiry.id} className="panel">
            <div className="flex flex-wrap justify-between gap-2">
              <h2 className="font-semibold">
                {enquiry.name}
                <span className="text-muted font-normal">
                  {" "}
                  · {titleCase(enquiry.audience)}
                  {enquiry.company ? ` · ${enquiry.company}` : ""}
                </span>
              </h2>
              <span className="text-muted text-sm">{formatDate(enquiry.createdAt)}</span>
            </div>
            <p className="mt-1 flex flex-wrap gap-4 text-sm">
              {enquiry.phone && (
                <a href={`tel:${enquiry.phone}`} className="text-teal underline">
                  {enquiry.phone}
                </a>
              )}
              {enquiry.email && (
                <a href={`mailto:${enquiry.email}`} className="text-teal underline">
                  {enquiry.email}
                </a>
              )}
              {propertyId ? (
                <Link href={`/admin/properties/${propertyId}`} className="underline">
                  {propertyName}
                </Link>
              ) : (
                <span className="text-muted">General enquiry</span>
              )}
            </p>
            {enquiry.message && (
              <p className="mt-2 text-sm whitespace-pre-line">{enquiry.message}</p>
            )}
            <div className="mt-3">
              <EnquiryUpdate
                id={enquiry.id}
                status={enquiry.status}
                notes={enquiry.internalNotes}
              />
            </div>
          </li>
        ))}
      </ul>
      {pageCount > 1 && (
        <nav aria-label="Pages" className="mt-5 flex items-center gap-3 text-sm">
          {page > 1 && (
            <Link href={href(page - 1)} className="btn btn-quiet">
              Previous
            </Link>
          )}
          Page {page} of {pageCount}
          {page < pageCount && (
            <Link href={href(page + 1)} className="btn btn-quiet">
              Next
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
