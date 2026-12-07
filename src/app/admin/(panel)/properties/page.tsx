import Link from "next/link";

import { propertyList } from "@/modules/admin/page-data";
import { requireActor } from "@/modules/auth/current";
import { formatDate, titleCase } from "@/modules/shared/format";

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function Properties({ searchParams }: PageProps<"/admin/properties">) {
  await requireActor("listing:write");
  const search = await searchParams;
  const filters = { q: one(search.q), status: one(search.status), page: Number(one(search.page)) };
  const { rows, total, page, pageCount } = await propertyList(filters);
  const href = (next: number) =>
    `/admin/properties?${new URLSearchParams({
      q: filters.q ?? "",
      status: filters.status ?? "",
      page: String(next),
    })}`;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display text-3xl">Properties</h1>
        <Link href="/admin/properties/new" className="btn btn-dark">
          Add property
        </Link>
      </div>
      <form className="mt-5 flex flex-wrap items-end gap-3">
        <label className="text-sm font-medium">
          Name
          <input name="q" defaultValue={filters.q} className="field" />
        </label>
        <label className="text-sm font-medium">
          Status
          <select name="status" defaultValue={filters.status ?? ""} className="field">
            <option value="">All</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </label>
        <button className="btn btn-quiet">Search</button>
      </form>
      {rows.length === 0 ? (
        <p className="panel text-muted mt-5">
          {total === 0 && !filters.q && !filters.status
            ? "No properties yet. Add the first one."
            : "No property matches this search."}
        </p>
      ) : (
        <div className="panel mt-5 overflow-x-auto p-0 sm:p-0">
          <table className="w-full min-w-176 text-left text-sm">
            <thead className="border-line bg-sand/55 border-b">
              <tr>
                {["Name", "Location", "Status", "Open", "Delivered", "Updated"].map((heading) => (
                  <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-line hover:bg-sand/35 border-b transition-colors last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/properties/${row.id}`}
                      className="text-teal font-semibold underline underline-offset-4"
                    >
                      {row.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{row.location}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
                          row.status === "published"
                            ? "bg-teal/12 text-teal"
                            : row.status === "draft"
                              ? "bg-sand text-ink"
                              : "bg-stone/60 text-muted"
                        }`}
                      >
                        {titleCase(row.status)}
                      </span>
                      {!row.isActive && (
                        <span className="bg-stone/70 text-muted inline-block rounded-md px-2 py-0.5 text-xs font-semibold">
                          Hidden
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{row.open}</td>
                  <td className="px-4 py-3 tabular-nums">{row.delivered}</td>
                  <td className="px-4 py-3 tabular-nums">{formatDate(row.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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
