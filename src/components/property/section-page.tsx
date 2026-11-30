import Form from "next/form";
import Link from "next/link";
import { connection } from "next/server";

import { SiteHeader } from "@/components/site/header";
import { sections } from "@/lib/site";
import { listingsForSection } from "@/modules/listings/page-data";
import type { Section } from "@/modules/listings/domain";

import { ListingCard } from "./listing-card";

type Search = Record<string, string | string[] | undefined>;

export async function SectionPage({ section, search }: { section: Section; search: Search }) {
  await connection();
  const copy = sections[section];
  const { filters, results, options } = await listingsForSection(section, search);
  const filtered = Boolean(filters.city || filters.type || filters.minArea);

  const pageHref = (page: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...filters, page })) {
      if (value !== undefined) query.set(key, String(value));
    }
    return `${copy.href}?${query}`;
  };

  return (
    <>
      <SiteHeader />
      <main id="main">
        <div className="bg-ink text-white">
          <div className="shell pt-10 pb-12">
            <h1 className="display text-4xl sm:text-6xl">{copy.title}</h1>
            <p className="mt-4 max-w-xl text-white/75">{copy.intro}</p>
          </div>
        </div>

        <div className="border-line bg-mist border-b">
          <Form
            action={copy.href}
            // Re-mounts the inputs when the URL changes, for example after "Clear".
            key={JSON.stringify(filters)}
            className="shell flex flex-wrap items-end gap-4 py-4"
          >
            <label className="text-sm font-medium">
              City
              <select name="city" defaultValue={filters.city ?? ""} className="field min-w-40">
                <option value="">All cities</option>
                {options.cities.map((city) => (
                  <option key={city.slug} value={city.slug}>
                    {city.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Property type
              <select name="type" defaultValue={filters.type ?? ""} className="field min-w-40">
                <option value="">All types</option>
                {options.types.map((type) => (
                  <option key={type.slug} value={type.slug}>
                    {type.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Minimum area (sq ft)
              <input
                name="minArea"
                type="number"
                min={1}
                inputMode="numeric"
                defaultValue={filters.minArea ?? ""}
                className="field w-44"
              />
            </label>
            <button className="btn btn-dark">Apply</button>
            {filtered && (
              <Link href={copy.href} className="btn btn-quiet">
                Clear
              </Link>
            )}
          </Form>
        </div>

        <section className="shell py-10" aria-label="Results">
          <p className="text-muted text-sm" role="status">
            {results.total} {results.total === 1 ? "property" : "properties"}
          </p>
          {results.items.length ? (
            <ul className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {results.items.map((card, index) => (
                <li key={card.id}>
                  <ListingCard card={card} priority={index < 3} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="panel mt-6 text-center">
              <h2 className="text-xl font-semibold">{copy.empty}</h2>
              <p className="text-muted mt-2">
                Tell us what you need and we will get in touch when something fits.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {filtered && (
                  <Link href={copy.href} className="btn btn-quiet">
                    Clear filters
                  </Link>
                )}
                <Link href="/contact" className="btn btn-primary">
                  Send your requirement
                </Link>
              </div>
            </div>
          )}
          {results.pageCount > 1 && (
            <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-4">
              {results.page > 1 && (
                <Link href={pageHref(results.page - 1)} className="btn btn-quiet">
                  Previous
                </Link>
              )}
              <span className="text-muted text-sm">
                Page {results.page} of {results.pageCount}
              </span>
              {results.page < results.pageCount && (
                <Link href={pageHref(results.page + 1)} className="btn btn-quiet">
                  Next
                </Link>
              )}
            </nav>
          )}
        </section>
      </main>
    </>
  );
}
