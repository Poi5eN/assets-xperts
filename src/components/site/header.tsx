import Link from "next/link";

import { sections, site } from "@/lib/site";

import { NavLink } from "./nav-link";

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  return (
    <header
      className={
        overlay
          ? "absolute inset-x-0 top-0 z-20 bg-linear-to-b from-black/60 to-transparent text-white"
          : "bg-ink text-white"
      }
    >
      <a
        href="#main"
        className="bg-lamp text-ink sr-only px-4 py-2 focus:not-sr-only focus:absolute focus:z-50"
      >
        Skip to content
      </a>
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5">
        <Link href="/" className="display text-lg">
          {site.name}
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          {Object.values(sections).map((section) => (
            <NavLink key={section.href} href={section.href}>
              {section.label}
            </NavLink>
          ))}
          <Link href="/contact" className="btn btn-primary py-2">
            Enquire
          </Link>
        </nav>
      </div>
    </header>
  );
}
