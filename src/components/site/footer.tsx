import { connection } from "next/server";
import Link from "next/link";

import { sections, site } from "@/lib/site";

export async function SiteFooter() {
  await connection();
  const phone = process.env.CONTACT_PHONE;
  const email = process.env.CONTACT_EMAIL;
  return (
    <footer className="bg-ink mt-auto text-white">
      <div className="shell grid gap-8 py-14 sm:grid-cols-3">
        <div>
          <p className="display text-xl">{site.name}</p>
          <p className="mt-2 text-sm text-white/70">
            {site.tagline}. Commercial property in {site.region}.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          {Object.values(sections).map((section) => (
            <Link key={section.href} href={section.href} className="hover:text-lamp">
              {section.title}
            </Link>
          ))}
          <Link href="/privacy" className="hover:text-lamp">
            Privacy
          </Link>
        </nav>
        <div className="flex flex-col gap-2 text-sm">
          {phone && (
            <a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-lamp">
              {phone}
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} className="hover:text-lamp">
              {email}
            </a>
          )}
          <Link href="/contact" className="hover:text-lamp">
            Send an enquiry
          </Link>
        </div>
      </div>
    </footer>
  );
}
