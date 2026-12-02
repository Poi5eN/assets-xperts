import Form from "next/form";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { ListingsGridSkeleton } from "@/components/ui/loading";
import { sections } from "@/content/site";
import {
  DELIVERY_OUTCOME_LABELS,
  type DeliveryOutcome,
  type Section,
} from "@/modules/listings/domain";
import { listingsForSection } from "@/modules/listings/page-data";

import { ListingCard } from "./listing-card";

type Search = Record<string, string | string[] | undefined>;

async function SectionListingsBody({ section, search }: { section: Section; search: Search }) {
  const copy = sections[section];
  const { filters, results, options } = await listingsForSection(section, search);
  const filtered = Boolean(filters.city || filters.type || filters.minArea || filters.outcome);

  const pageHref = (page: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...filters, page })) {
      if (value !== undefined) query.set(key, String(value));
    }
    return `${copy.href}?${query}`;
  };

  const outcomeHref = (outcome?: DeliveryOutcome) => {
    const query = new URLSearchParams();
    if (filters.city) query.set("city", filters.city);
    if (filters.type) query.set("type", filters.type);
    if (filters.minArea) query.set("minArea", String(filters.minArea));
    if (outcome) query.set("outcome", outcome);
    const qs = query.toString();
    return qs ? `${copy.href}?${qs}` : copy.href;
  };

  const clearParamHref = (omit: "city" | "type" | "minArea" | "outcome") => {
    const query = new URLSearchParams();
    if (omit !== "city" && filters.city) query.set("city", filters.city);
    if (omit !== "type" && filters.type) query.set("type", filters.type);
    if (omit !== "minArea" && filters.minArea) query.set("minArea", String(filters.minArea));
    if (omit !== "outcome" && filters.outcome) query.set("outcome", filters.outcome);
    const qs = query.toString();
    return qs ? `${copy.href}?${qs}` : copy.href;
  };

  const FilterForm = (
    <Form
      action={copy.href}
      key={JSON.stringify(filters)}
      className="grid gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end"
    >
      {filters.outcome && <input type="hidden" name="outcome" value={filters.outcome} />}
      <label className="text-sm font-medium">
        City
        <select name="city" defaultValue={filters.city ?? ""} className="field min-w-44">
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
        <select name="type" defaultValue={filters.type ?? ""} className="field min-w-44">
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
          placeholder="e.g. 5000"
          defaultValue={filters.minArea ?? ""}
          className="field lg:w-44"
        />
      </label>
      <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
        <button className="btn btn-dark flex-1 lg:flex-none">Apply</button>
        {filtered && (
          <Link href={copy.href} className="btn btn-quiet">
            Clear
          </Link>
        )}
      </div>
    </Form>
  );

  return (
    <>
      <div className="bg-sand border-line border-b pb-10">
        <div className="shell">
          {section === "delivered" && (
            <div
              className="flex flex-wrap gap-2"
              role="navigation"
              aria-label="Filter delivered projects by mandate type"
            >
              <Link
                href={outcomeHref(undefined)}
                className={`inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  !filters.outcome
                    ? "bg-teal text-white"
                    : "bg-paper border-line text-ink hover:bg-stone border"
                }`}
              >
                All outcomes
              </Link>
              {(Object.entries(DELIVERY_OUTCOME_LABELS) as [DeliveryOutcome, string][]).map(
                ([outcome, label]) => (
                  <Link
                    key={outcome}
                    href={outcomeHref(outcome)}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      filters.outcome === outcome
                        ? "bg-teal text-white"
                        : "bg-paper border-line text-ink hover:bg-stone border"
                    }`}
                  >
                    {label}
                  </Link>
                ),
              )}
            </div>
          )}

          <div className="bg-paper border-line mt-4 rounded-2xl border p-4 shadow-sm">
            <div className="hidden sm:block">{FilterForm}</div>
            <details className="group sm:hidden" open={filtered}>
              <summary className="flex min-h-11 cursor-pointer items-center justify-between text-sm font-semibold">
                <span>Filter properties</span>
                <span className="text-teal text-xs">
                  {filtered ? (
                    "Active"
                  ) : (
                    <>
                      <span className="group-open:hidden">Show filters</span>
                      <span className="hidden group-open:inline">Hide filters</span>
                    </>
                  )}
                </span>
              </summary>
              <div className="mt-3">{FilterForm}</div>
            </details>

            {filtered && (
              <div className="border-line mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
                <span className="text-muted text-xs font-medium">Active filters:</span>
                {filters.outcome && (
                  <Link
                    href={clearParamHref("outcome")}
                    className="bg-sand hover:bg-stone inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                  >
                    <span>Outcome: {DELIVERY_OUTCOME_LABELS[filters.outcome]}</span>
                    <span aria-hidden="true">✕</span>
                  </Link>
                )}
                {filters.city && (
                  <Link
                    href={clearParamHref("city")}
                    className="bg-sand hover:bg-stone inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                  >
                    <span>City: {filters.city}</span>
                    <span aria-hidden="true">✕</span>
                  </Link>
                )}
                {filters.type && (
                  <Link
                    href={clearParamHref("type")}
                    className="bg-sand hover:bg-stone inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                  >
                    <span>Type: {filters.type}</span>
                    <span aria-hidden="true">✕</span>
                  </Link>
                )}
                {filters.minArea && (
                  <Link
                    href={clearParamHref("minArea")}
                    className="bg-sand hover:bg-stone inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tabular-nums"
                  >
                    <span>Min: {filters.minArea.toLocaleString("en-IN")} sq ft</span>
                    <span aria-hidden="true">✕</span>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <section className="shell py-10 lg:py-14" aria-label="Results">
        <p className="text-muted text-sm font-medium" role="status">
          {results.total} {results.total === 1 ? "property" : "properties"}
        </p>
        {results.items.length ? (
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.items.map((card, index) => (
              <li key={card.id}>
                <ListingCard card={card} section={section} priority={index < 3} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="panel bg-sand mt-6 text-center">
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
                Tell us what you need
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
            <span className="text-muted text-sm tabular-nums">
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
    </>
  );
}

export async function SectionPage({ section, search }: { section: Section; search: Search }) {
  await connection();
  const copy = sections[section];

  return (
    <main id="main">
      <section className="bg-sand pt-10 pb-6 lg:pt-14">
        <div className="shell">
          <h1 className="display text-4xl sm:text-5xl">{copy.title}</h1>
          <p className="text-muted mt-3 max-w-2xl">{copy.intro}</p>
        </div>
      </section>

      <Suspense fallback={<ListingsGridSkeleton count={6} />}>
        <SectionListingsBody section={section} search={search} />
      </Suspense>
    </main>
  );
}
