import type { Metadata } from "next";
import Image from "next/image";

import { EnquiryForm } from "@/components/property/enquiry-form";
import { MailIcon, PhoneIcon } from "@/components/ui/icons";
import { contactCopy } from "@/content/pages";
import { site, whatsappUrl } from "@/content/site";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const phone = process.env.CONTACT_PHONE?.trim() || undefined;
  const email = process.env.CONTACT_EMAIL?.trim() || undefined;
  const waHref = whatsappUrl(phone, site.whatsappGeneralMessage);

  return (
    <main id="main" className="shell grid gap-10 py-10 lg:grid-cols-12 lg:py-14">
      <div className="flex flex-col gap-6 lg:col-span-6">
        <div>
          <h1 className="display text-4xl sm:text-5xl">
            {contactCopy.title} <span className="font-bold">{contactCopy.titleBold}</span>
          </h1>
          <p className="text-muted mt-4 max-w-lg text-lg leading-relaxed">{contactCopy.line}</p>
        </div>

        <div className="bg-stone relative aspect-[16/9] overflow-hidden rounded-2xl shadow-sm">
          <Image
            src="/images/commercial/exec-lounge.jpg"
            alt="Modern executive workspace managed in Delhi NCR"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>

        <ul className="grid gap-3 sm:grid-cols-3">
          {contactCopy.audiences.map((item) => (
            <li key={item.title} className="border-line bg-sand rounded-xl border p-4">
              <h2 className="text-sm font-semibold">{item.title}</h2>
              <p className="text-muted mt-1 text-xs leading-relaxed">{item.body}</p>
            </li>
          ))}
        </ul>

        {(phone || email || waHref) && (
          <div className="bg-sand border-line flex flex-col gap-3 rounded-2xl border p-6">
            <h2 className="text-sm font-semibold">Direct desk</h2>
            {phone && (
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="text-teal inline-flex items-center gap-2 font-medium hover:underline"
              >
                <PhoneIcon className="size-4" />
                <span>{phone}</span>
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="text-teal inline-flex items-center gap-2 font-medium hover:underline"
              >
                <MailIcon className="size-4" />
                <span>{email}</span>
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary mt-2 self-start"
              >
                {site.whatsappLabel}
              </a>
            )}
          </div>
        )}
      </div>
      <div className="lg:col-span-6">
        <div className="panel bg-sand">
          <h2 className="display text-2xl">Send an enquiry</h2>
          <p className="text-muted mt-1 mb-5 text-sm">
            Every message goes straight to the Assets Xperts operations desk.
          </p>
          <EnquiryForm />
        </div>
      </div>
    </main>
  );
}
