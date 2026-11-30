import type { Metadata } from "next";

import { SiteHeader } from "@/components/site/header";

export const metadata: Metadata = { title: "Privacy" };

/* Placeholder. Legal review is required before launch (India's DPDP Act applies). */
export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="shell max-w-3xl py-14">
        <h1 className="display text-4xl">Privacy</h1>
        <p className="mt-6">
          Draft notice, pending legal review. When you send an enquiry we store the details you
          enter so that our team can contact you about it. To stop abuse we also keep a one-way
          fingerprint of your network address for a short period.
        </p>
        <p className="mt-4">To have your details corrected or deleted, send us an enquiry.</p>
      </main>
    </>
  );
}
