import Image from "next/image";
import Link from "next/link";

import { FloatingAssistantControl } from "@/components/assistant/chat-widget";
import { footerColumns, site, whatsappUrl } from "@/content/site";

export function SiteFooter() {
  const phone = process.env.CONTACT_PHONE?.trim() || undefined;
  const email = process.env.CONTACT_EMAIL?.trim() || undefined;
  const waHref = whatsappUrl(phone, site.whatsappGeneralMessage);

  return (
    <>
      <footer className="bg-ink mt-auto text-white">
        <div className="shell grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="bg-paper inline-flex items-center rounded-lg px-3 py-2"
              aria-label={site.name}
            >
              <Image
                src={site.logoSrc}
                alt={`${site.name} — ${site.tagline}`}
                width={156}
                height={24}
                className="h-6 w-auto"
              />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">{site.footerLine}</p>
          </div>

          <nav aria-label="Explore" className="flex flex-col gap-2.5 text-sm">
            <h2 className="text-xs font-semibold tracking-wider text-white/60 uppercase">
              Explore
            </h2>
            {footerColumns.explore.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-stone inline-flex min-h-8 items-center text-white/85 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Company" className="flex flex-col gap-2.5 text-sm">
            <h2 className="text-xs font-semibold tracking-wider text-white/60 uppercase">
              Company
            </h2>
            {footerColumns.company.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-stone inline-flex min-h-8 items-center text-white/85 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-2.5 text-sm">
            <h2 className="text-xs font-semibold tracking-wider text-white/60 uppercase">
              Reach us
            </h2>
            <p className="text-white/80">{site.region}</p>
            {phone && (
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="hover:text-stone inline-flex min-h-8 items-center text-white/90 transition-colors"
              >
                {phone}
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="hover:text-stone inline-flex min-h-8 items-center text-white/90 transition-colors"
              >
                {email}
              </a>
            )}
            <Link
              href="/contact"
              className="hover:text-stone inline-flex min-h-8 items-center font-medium text-white underline underline-offset-4 transition-colors"
            >
              Send an enquiry
            </Link>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="shell flex flex-wrap items-center justify-between gap-4 py-5 text-xs text-white/65">
            <p>
              © {new Date().getUTCFullYear()} {site.name}. All rights reserved.
            </p>
            <p>Commercial property only · Owned and MOU-managed assets</p>
          </div>
        </div>
      </footer>

      <FloatingAssistantControl whatsappHref={waHref} />
    </>
  );
}
