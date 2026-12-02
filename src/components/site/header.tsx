import Image from "next/image";
import Link from "next/link";

import { navLinks, site } from "@/content/site";

import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";

export function SiteHeader() {
  return (
    <header className="border-line bg-paper sticky top-0 z-30 h-18 border-b">
      <a
        href="#main"
        className="bg-teal sr-only px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg"
      >
        Skip to content
      </a>
      <div className="shell flex h-full items-center justify-between gap-4">
        <Link
          href="/"
          aria-label={`${site.name} — ${site.tagline}`}
          className="inline-flex min-h-11 shrink-0 items-center transition-opacity hover:opacity-85"
        >
          <Image
            src={site.logoSrc}
            alt={`${site.name} — ${site.tagline}`}
            width={182}
            height={28}
            className="h-7 w-auto sm:h-8"
          />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {navLinks.map((item) => (
            <NavLink key={item.href} href={item.href}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/contact" className="btn btn-primary hidden sm:inline-flex">
            Enquire
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
