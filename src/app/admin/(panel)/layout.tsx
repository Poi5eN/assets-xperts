import Link from "next/link";

import { signOutAction } from "@/modules/auth/actions";
import { requireActor } from "@/modules/auth/current";
import { can } from "@/modules/auth/policy";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireActor();
  const links = [
    ["/admin", "Dashboard", true],
    ["/admin/properties", "Properties", true],
    ["/admin/enquiries", "Enquiries", true],
    ["/admin/insights", "Insights", can(actor, "news:manage")],
    ["/admin/assistant", "Assistant", can(actor, "assistant:docs")],
    ["/admin/updates", "Updates", can(actor, "broadcast:send")],
    ["/admin/taxonomy", "Lists and fields", can(actor, "taxonomy:manage")],
    ["/admin/users", "Users", can(actor, "user:manage")],
  ] as const;
  return (
    <>
      <header className="bg-ink text-white">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-4">
          <nav aria-label="Admin" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
            {links
              .filter(([, , allowed]) => allowed)
              .map(([href, label]) => (
                <Link key={href} href={href} className="hover:text-stone">
                  {label}
                </Link>
              ))}
            <Link href="/" className="hover:text-stone text-white/75">
              View site
            </Link>
          </nav>
          <form action={signOutAction} className="flex items-center gap-3 text-sm">
            <span className="text-white/70">
              {actor.name} ({actor.role})
            </span>
            <button className="btn btn-quiet py-1.5">Sign out</button>
          </form>
        </div>
      </header>
      <main id="main" className="shell py-8">
        {children}
      </main>
    </>
  );
}
