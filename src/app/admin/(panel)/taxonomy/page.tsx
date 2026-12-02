import { TaxonomyForm } from "@/components/admin/settings-forms";
import { taxonomyData } from "@/modules/admin/page-data";
import { requireActor } from "@/modules/auth/current";

export default async function Taxonomy() {
  await requireActor("taxonomy:manage");
  const { types, places, attributes } = await taxonomyData();
  const cities = places.filter((p) => p.kind === "city");
  const columns = [
    { title: "Property types", entry: "type" as const, items: types.map((t) => t.name) },
    {
      title: "Locations",
      entry: "location" as const,
      items: cities.flatMap((city) => [
        city.name,
        ...places.filter((p) => p.parentId === city.id).map((p) => `${city.name}: ${p.name}`),
      ]),
    },
    {
      title: "Specification fields",
      entry: "attribute" as const,
      items: attributes.map((a) => `${a.label}${a.unit ? ` (${a.unit})` : ""} · ${a.dataType}`),
    },
  ];
  return (
    <>
      <h1 className="display text-3xl">Lists and fields</h1>
      <p className="text-muted mt-2 max-w-2xl text-sm">
        Manage the dropdown options and building specification fields used across the Add/Edit
        Property forms (Property types, Cities &amp; Micro-markets, and technical specs like parking
        or floor plate). Changes appear immediately across the admin and public filters.
      </p>
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {columns.map((column) => (
          <section key={column.entry} className="panel">
            <h2 className="text-lg font-semibold">{column.title}</h2>
            {column.items.length === 0 && <p className="text-muted mt-2 text-sm">None yet.</p>}
            <ul className="mt-2 text-sm">
              {column.items.map((item) => (
                <li key={item} className="border-line border-b py-1.5">
                  {item}
                </li>
              ))}
            </ul>
            <TaxonomyForm
              entry={column.entry}
              cities={cities.map((c) => [c.id, c.name] as [string, string])}
            />
          </section>
        ))}
      </div>
    </>
  );
}
