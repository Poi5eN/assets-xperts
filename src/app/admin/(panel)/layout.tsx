import Link from "next/link";

import { signOutAction } from "@/modules/auth/actions";
import { requireActor } from "@/modules/auth/current";
import { can } from "@/modules/auth/policy";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireActor();
  const links = [
    ["/admin", "Dashboard", true],
    ["/admin/properties", "Properties", true],
    ["/admin/relationships", "Relationships", true],
    ["/admin/enquiries", "Enquiries", true],
    ["/admin/insights", "Insights", can(actor, "news:manage")],
    ["/admin/social", "Social media", can(actor, "news:manage")],
    ["/admin/assistant", "Assistant", can(actor, "assistant:docs")],
    ["/admin/updates", "Updates", can(actor, "broadcast:send")],
    ["/admin/taxonomy", "Lists and fields", can(actor, "taxonomy:manage")],
    ["/admin/users", "Users", can(actor, "user:manage")],
  ] as const;
  return (
    <div className="bg-sand/55 min-h-dvh">
      <header className="bg-ink border-b border-white/10 text-white">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-3.5">
          <nav
            aria-label="Admin"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium"
          >
            {links
              .filter(([, , allowed]) => allowed)
              .map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="text-white/85 transition-colors hover:text-white"
                >
                  {label}
                </Link>
              ))}
            <span aria-hidden="true" className="hidden h-4 w-px bg-white/20 sm:inline-block" />
            <Link href="/" className="text-white/65 transition-colors hover:text-white">
              View site
            </Link>
          </nav>
          <form action={signOutAction} className="flex items-center gap-3 text-sm">
            <span className="text-white/70">
              {actor.name} ({actor.role})
            </span>
            <button className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md border border-white/25 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/10 active:scale-[0.98]">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main id="main" className="shell py-8">
        {children}
      </main>
    </div>
  );
}
