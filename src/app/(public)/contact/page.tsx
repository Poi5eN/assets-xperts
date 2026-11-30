import type { Metadata } from "next";

import { EnquiryForm } from "@/components/property/enquiry-form";
import { SiteHeader } from "@/components/site/header";

export const metadata: Metadata = { title: "Enquire" };

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="shell grid gap-10 py-14 lg:grid-cols-2">
        <div>
          <h1 className="display text-4xl sm:text-5xl">Tell us what you need</h1>
          <p className="text-muted mt-4 max-w-md">
            Space to lease, an asset to buy, or a building you want us to take to market: include
            the area, location and timing if you know them.
          </p>
        </div>
        <div className="panel">
          <EnquiryForm />
        </div>
      </main>
    </>
  );
}
