import type { Metadata } from "next";
import Image from "next/image";

import { EnquiryForm } from "@/components/property/enquiry-form";
import { MailIcon, PhoneIcon } from "@/components/ui/icons";
import { contactCopy } from "@/content/pages";
import { site, whatsappUrl } from "@/content/site";
import { intentToAudience } from "@/modules/enquiries/validation";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const params = await searchParams;
  const rawIntent = Array.isArray(params.intent) ? params.intent[0] : params.intent;
  const defaultAudience = intentToAudience(rawIntent);
  const phone = process.env.CONTACT_PHONE?.trim() || undefined;
  const email = process.env.CONTACT_EMAIL?.trim() || "info@assetsxperts.in";
  const officeAddress =
    process.env.OFFICE_ADDRESS?.trim() || "Delhi NCR (Gurugram · Noida · Delhi · Faridabad)";
  const waHref = whatsappUrl(phone, site.whatsappGeneralMessage);

  return (
    <main id="main" className="shell flex min-h-[calc(100dvh-4.5rem)] items-center py-6 lg:py-8">
      <div className="grid w-full items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-5 lg:col-span-6">
          <h1 className="display text-3xl sm:text-4xl lg:text-5xl">
            {contactCopy.title} <span className="font-bold">{contactCopy.titleBold}</span>
          </h1>

          {/* Illustrative stock photo of a commercial meeting space (not presented as our team) */}
          <div className="bg-stone border-line relative min-h-[260px] flex-1 overflow-hidden rounded-xl border lg:min-h-[340px]">
            <Image
              src="/images/commercial/lobby-glass.jpg"
              alt="Commercial building glass lobby — Assets Xperts"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="bg-sand border-line flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <span className="text-muted text-xs font-semibold">Direct desk:</span>
              {phone && (
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="text-teal inline-flex items-center gap-1.5 font-medium hover:underline"
                >
                  <PhoneIcon className="size-3.5" />
                  <span>{phone}</span>
                </a>
              )}
              <a
                href={`mailto:${email}`}
                className="text-teal inline-flex items-center gap-1.5 font-medium hover:underline"
              >
                <MailIcon className="size-3.5" />
                <span>{email}</span>
              </a>
              <span className="text-muted text-xs">{officeAddress}</span>
            </div>
            {waHref && (
              <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-primary">
                {site.whatsappLabel}
              </a>
            )}
          </div>
        </div>
        <div className="flex items-center lg:col-span-6">
          <div className="panel bg-sand w-full p-5 sm:p-6">
            <EnquiryForm
              key={defaultAudience ?? "general"}
              compact
              defaultAudience={defaultAudience}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
