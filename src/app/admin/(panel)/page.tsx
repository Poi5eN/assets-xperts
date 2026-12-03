import Link from "next/link";

import { ChangePasswordForm } from "@/components/admin/settings-forms";
import { dashboardData } from "@/modules/admin/page-data";
import { requireActor } from "@/modules/auth/current";
import { formatMonth } from "@/modules/shared/format";

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  const actor = await requireActor();
  const { summary, expiring, today } = await dashboardData(actor);
  const denied = (await searchParams).denied;
  const stats = [
    ["New enquiries", summary.newEnquiries, "/admin/enquiries?status=new"],
    [
      "Oldest unanswered",
      summary.oldestHours === null ? "None" : `${summary.oldestHours} h`,
      "/admin/enquiries?status=new",
    ],
    ["Live listings", summary.published, "/admin/properties?status=published"],
    ["Drafts", summary.drafts, "/admin/properties?status=draft"],
  ] as const;

  return (
    <>
      {denied && (
        <p role="alert" className="text-danger mb-4 font-medium">
          Your role does not allow that page.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display text-3xl">Dashboard</h1>
        <Link href="/admin/properties/new" className="btn btn-dark">
          Add property
        </Link>
      </div>
      <ul className="border-line bg-paper divide-line mt-6 grid divide-y rounded-lg border sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
        {stats.map(([label, value, href]) => (
          <li key={label}>
            <Link href={href} className="hover:bg-sand/50 block p-5 transition-colors">
              <span className="text-muted text-sm">{label}</span>
              <span className="display mt-2 block text-3xl font-semibold tabular-nums">
                {value}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {actor.role === "admin" && (
        <section className="panel mt-6">
          <h2 className="text-lg font-semibold">MOUs expiring within 60 days</h2>
          {expiring.length === 0 ? (
            <p className="text-muted mt-2 text-sm">None.</p>
          ) : (
            <ul className="mt-3 divide-y">
              {expiring.map((item) => (
                <li key={item.id} className="border-line flex justify-between gap-4 py-2 text-sm">
                  <Link href={`/admin/properties/${item.id}`} className="text-teal underline">
                    {item.name}
                  </Link>
                  <span className={item.listingValidUntil! < today ? "text-danger" : undefined}>
                    {item.listingValidUntil! < today ? "Expired" : "Expires"}{" "}
                    {formatMonth(item.listingValidUntil!)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      <section className="panel mt-6">
        <details>
          <summary className="cursor-pointer text-base font-semibold">
            Account security: change password
          </summary>
          <ChangePasswordForm />
        </details>
      </section>
    </>
  );
}
